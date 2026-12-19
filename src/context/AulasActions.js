import { makeHTTPRequest } from '../services/Service';
import { ENDPOINTS } from '../config/api';
import { json2AlunoDTO, json2AulaDTO, json2DocumentosDaPesquisa, pesquisaAulas2Json } from '../handler/JsonHandler';
import { alunoDTO2Aluno } from '../mappers/AlunoMapper';
import { aulaDTO2Aula } from '../mappers/AulaMapper';

// Tipos de ação do pedido das aulas de hoje (como o FETCH_USERS_... do professor no T13).
export const FETCH_AULAS_STARTED = 'FETCH_AULAS_STARTED';
export const FETCH_AULAS_SUCCESS = 'FETCH_AULAS_SUCCESS';
export const FETCH_AULAS_FAILURE = 'FETCH_AULAS_FAILURE';

// Vai buscar as aulas de hoje do aluno com sessão iniciada e manda o resultado ao reducer.
export function fetchAulas(uid, idToken, dispatch) {
  const success = (aulas) => dispatch(fetchAulasSuccess(aulas));
  const failure = (codigo) => dispatch(fetchAulasFailure(mensagemErro(codigo)));
  pedirAulasDeHoje(uid, idToken, success, failure);
}

// Aulas de hoje de QUALQUER aluno (o próprio no Início, um amigo no "Ver horário").
// São dois pedidos seguidos:
//   1. GET alunos/{uid}  -> descobre a turma do aluno (ex.: "TurmaB");
//   2. POST :runQuery    -> pede as aulas dessa turma no dia de hoje.
// success recebe a lista de Aula, já ordenada; failure recebe o código do erro.
export function pedirAulasDeHoje(uid, idToken, success, failure) {
  console.log('pedirAulasDeHoje: GET alunos/' + uid);
  // O Firestore só responde a quem mostra o idToken no cabeçalho Authorization.
  const request = {
    method: 'GET',
    headers: { Authorization: 'Bearer ' + idToken },
  };

  // Sucesso do 1.º pedido: JSON -> DTO -> Aluno, lê a turma e faz o 2.º pedido.
  const sucessoAluno = (resposta) => {
    const aluno = alunoDTO2Aluno(json2AlunoDTO(resposta));
    console.log('pedirAulasDeHoje: resposta: turma ' + aluno.turmaId);
    if (!aluno.turmaId) {
      // Aluno sem turma: não tem aulas.
      success([]);
      return;
    }
    pedirAulasDaTurma(aluno.turmaId, idToken, success, failure);
  };
  const falhaAluno = (codigo) => {
    console.log('pedirAulasDeHoje: erro: ' + codigo);
    failure(codigo);
  };

  makeHTTPRequest(ENDPOINTS.FIRESTORE + '/alunos/' + uid, request, sucessoAluno, falhaAluno);
}

// Dia de hoje no formato da base de dados: 1 = segunda ... 7 = domingo.
// Em JavaScript, getDay() dá 0 = domingo, 1 = segunda ... 6 = sábado; por isso o 0 passa a 7.
export function diaDaSemanaHoje() {
  const dia = new Date().getDay();
  if (dia === 0) {
    return 7;
  }
  return dia;
}

// 2.º pedido: pesquisa na coleção aulas as que têm esta turma E o dia de hoje.
function pedirAulasDaTurma(turma, idToken, success, failure) {
  const diaSemana = diaDaSemanaHoje();
  console.log('pedirAulasDaTurma: POST runQuery: turma ' + turma + ', dia ' + diaSemana);

  // runQuery é um POST: a pesquisa vai no corpo do pedido, em JSON (feito pelo JsonHandler).
  const request = {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: 'Bearer ' + idToken,
    },
    body: pesquisaAulas2Json(turma, diaSemana),
  };

  // Dados que chegam: JSON -> AulaDTO -> Aula, para cada documento da resposta.
  const sucessoPesquisa = (resposta) => {
    const aulas = json2DocumentosDaPesquisa(resposta).map((documento) => aulaDTO2Aula(json2AulaDTO(documento)));
    // Ordena pela hora de início. As horas são texto "09:00", e "09:00" < "11:00" funciona com texto.
    // O sort() pede um número: negativo -> a fica antes de b; positivo -> b fica antes de a.
    aulas.sort((a, b) => (a.horaInicio < b.horaInicio ? -1 : 1));
    console.log('pedirAulasDaTurma: resposta: ' + aulas.length + ' aulas');
    success(aulas);
  };
  const falhaPesquisa = (codigo) => {
    console.log('pedirAulasDaTurma: erro: ' + codigo);
    failure(codigo);
  };

  makeHTTPRequest(ENDPOINTS.FIRESTORE + ':runQuery', request, sucessoPesquisa, falhaPesquisa);
}

// Escolhe a aula a decorrer agora ou, se não houver, a próxima de hoje (null se já não há).
// agora -> texto "HH:mm". As aulas vêm ordenadas pela hora de início.
// Igual ao HorarioService.obterProximaAula da app Android.
export function obterProximaAula(aulas, agora) {
  for (let i = 0; i < aulas.length; i++) {
    if (estaADecorrer(aulas[i], agora) || aulas[i].horaInicio >= agora) {
      return aulas[i];
    }
  }
  return null;
}

// true se a aula já começou e ainda não acabou.
export function estaADecorrer(aula, agora) {
  return aula.horaInicio <= agora && agora < aula.horaFim;
}

// Hora atual em texto "HH:mm" (padStart mete o zero à esquerda: 9 -> "09").
export function horaAgora() {
  const d = new Date();
  return String(d.getHours()).padStart(2, '0') + ':' + String(d.getMinutes()).padStart(2, '0');
}

// O pedido começou: o reducer põe loading a true.
export function fetchAulasStarted() {
  console.log('Action: fetchAulasStarted');
  return {
    type: FETCH_AULAS_STARTED,
  };
}

// As aulas chegaram: o reducer guarda-as em data.
export function fetchAulasSuccess(aulas) {
  console.log('Action: fetchAulasSuccess');
  return {
    type: FETCH_AULAS_SUCCESS,
    payload: {
      data: [...aulas],
    },
  };
}

// O pedido falhou: o reducer guarda a mensagem de erro.
export function fetchAulasFailure(message) {
  console.log('Action: fetchAulasFailure');
  return {
    type: FETCH_AULAS_FAILURE,
    payload: {
      error: message,
    },
  };
}

// Traduz o código de erro para uma mensagem que o aluno percebe.
function mensagemErro(codigo) {
  if (codigo === 'NETWORK_ERROR') {
    return 'Não foi possível contactar o servidor. Verifica a ligação à Internet.';
  }
  return 'Não foi possível carregar as aulas de hoje.';
}

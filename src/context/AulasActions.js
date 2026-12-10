import { makeHTTPRequest } from '../services/Service';
import { ENDPOINTS } from '../config/api';

// Tipos de ação do pedido das aulas de hoje (como o FETCH_USERS_... do professor no T13).
export const FETCH_AULAS_STARTED = 'FETCH_AULAS_STARTED';
export const FETCH_AULAS_SUCCESS = 'FETCH_AULAS_SUCCESS';
export const FETCH_AULAS_FAILURE = 'FETCH_AULAS_FAILURE';

// Vai buscar as aulas de hoje de um aluno. São dois pedidos seguidos:
//   1. GET alunos/{uid}  -> descobre a turma do aluno (ex.: "TurmaB");
//   2. POST :runQuery    -> pede as aulas dessa turma no dia de hoje.
// uid -> quem é o aluno; idToken -> prova de que fez login; dispatch -> envia ações ao reducer.
export function fetchAulas(uid, idToken, dispatch) {
  console.log('fetchAulas: GET alunos/' + uid);
  // O Firestore só responde a quem mostra o idToken no cabeçalho Authorization.
  const request = {
    method: 'GET',
    headers: { Authorization: 'Bearer ' + idToken },
  };
  const url = ENDPOINTS.FIRESTORE + '/alunos/' + uid;

  // Sucesso do 1.º pedido: lê a turma e faz o 2.º pedido.
  // O Firestore guarda cada campo dentro de um objeto com o tipo: { turmaId: { stringValue: 'TurmaB' } }.
  const success = (aluno) => {
    const turma = aluno.fields.turmaId.stringValue;
    console.log('fetchAulas: resposta: turma ' + turma);
    pedirAulasDaTurma(turma, idToken, dispatch);
  };
  const failure = (codigo) => {
    console.log('fetchAulas: erro: ' + codigo);
    dispatch(fetchAulasFailure(mensagemErro(codigo)));
  };

  makeHTTPRequest(url, request, success, failure);
}

// 2.º pedido: pesquisa na coleção aulas as que têm esta turma E o dia de hoje.
function pedirAulasDaTurma(turma, idToken, dispatch) {
  // Na base de dados: 1 = segunda ... 7 = domingo.
  // Em JavaScript, getDay() dá 0 = domingo, 1 = segunda ... 6 = sábado; por isso o 0 passa a 7.
  let diaSemana = new Date().getDay();
  if (diaSemana === 0) {
    diaSemana = 7;
  }
  console.log('pedirAulasDaTurma: POST runQuery: turma ' + turma + ', dia ' + diaSemana);

  // Pesquisa do Firestore (structuredQuery): "turmaId igual a turma" E "diaSemana igual a hoje".
  const pesquisa = {
    structuredQuery: {
      from: [{ collectionId: 'aulas' }],
      where: {
        compositeFilter: {
          op: 'AND',
          filters: [
            {
              fieldFilter: {
                field: { fieldPath: 'turmaId' },
                op: 'EQUAL',
                value: { stringValue: turma },
              },
            },
            {
              fieldFilter: {
                field: { fieldPath: 'diaSemana' },
                op: 'EQUAL',
                value: { integerValue: String(diaSemana) },
              },
            },
          ],
        },
      },
    },
  };

  // runQuery é um POST: a pesquisa vai no corpo do pedido, em JSON.
  const request = {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: 'Bearer ' + idToken,
    },
    body: JSON.stringify(pesquisa),
  };

  // A resposta é uma lista; cada elemento tem um "document" com os campos de uma aula.
  const success = (resultado) => {
    const aulas = [];
    for (let i = 0; i < resultado.length; i++) {
      // Se não houver aulas, o Firestore devolve um elemento sem "document": salta-se.
      if (resultado[i].document) {
        aulas.push(converterAula(resultado[i].document));
      }
    }
    // Ordena pela hora de início. As horas são texto "09:00", e "09:00" < "11:00" funciona com texto.
    // O sort() pede um número: negativo -> a fica antes de b; positivo -> b fica antes de a.
    aulas.sort((a, b) => (a.horaInicio < b.horaInicio ? -1 : 1));
    console.log('pedirAulasDaTurma: resposta: ' + aulas.length + ' aulas');
    dispatch(fetchAulasSuccess(aulas));
  };
  const failure = (codigo) => {
    console.log('pedirAulasDaTurma: erro: ' + codigo);
    dispatch(fetchAulasFailure(mensagemErro(codigo)));
  };

  makeHTTPRequest(ENDPOINTS.FIRESTORE + ':runQuery', request, success, failure);
}

// Transforma um documento do Firestore num objeto simples, mais fácil de usar no ecrã.
// { fields: { nome: { stringValue: 'DSSMV' }, ... } } -> { disciplina: 'DSSMV', ... }
function converterAula(documento) {
  const campos = documento.fields;
  return {
    id: documento.name, // caminho do documento: é único, serve de key na lista
    disciplina: campos.nome.stringValue,
    horaInicio: campos.horaInicio.stringValue,
    horaFim: campos.horaFim.stringValue,
    sala: campos.salaId.stringValue,
  };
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

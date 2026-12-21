import { makeHTTPRequest } from '../services/Service';
import { ENDPOINTS } from '../config/api';
import { json2AlunoDTO, json2AulaDTO, json2DocumentosDaPesquisa, pesquisaAulas2Json } from '../handler/JsonHandler';
import { alunoDTO2Aluno } from '../mappers/AlunoMapper';
import { aulaDTO2Aula } from '../mappers/AulaMapper';

export const FETCH_AULAS_STARTED = 'FETCH_AULAS_STARTED';
export const FETCH_AULAS_SUCCESS = 'FETCH_AULAS_SUCCESS';
export const FETCH_AULAS_FAILURE = 'FETCH_AULAS_FAILURE';



export function fetchAulas(uid, idToken, dispatch) {
  const success = (aulas) => dispatch(fetchAulasSuccess(aulas));
  const failure = (codigo) => dispatch(fetchAulasFailure(mensagemErro(codigo)));
  pedirAulasDeHoje(uid, idToken, success, failure);
}



export function pedirAulasDeHoje(uid, idToken, success, failure) {
  console.log('pedirAulasDeHoje: GET alunos/' + uid);
  const request = {
    method: 'GET',
    headers: { Authorization: 'Bearer ' + idToken },
  };

  const sucessoAluno = (resposta) => {
    const aluno = alunoDTO2Aluno(json2AlunoDTO(resposta));
    console.log('pedirAulasDeHoje: resposta: turma ' + aluno.turmaId);
    if (!aluno.turmaId) {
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



export function diaDaSemanaHoje() {
  const dia = new Date().getDay();
  if (dia === 0) {
    return 7;
  }
  return dia;
}



function pedirAulasDaTurma(turma, idToken, success, failure) {
  const diaSemana = diaDaSemanaHoje();
  console.log('pedirAulasDaTurma: POST runQuery: turma ' + turma + ', dia ' + diaSemana);
  const request = {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: 'Bearer ' + idToken,
    },
    body: pesquisaAulas2Json(turma, diaSemana),
  };

  const sucessoPesquisa = (resposta) => {
    const aulas = json2DocumentosDaPesquisa(resposta).map((documento) => aulaDTO2Aula(json2AulaDTO(documento)));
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



export function obterProximaAula(aulas, agora) {
  for (let i = 0; i < aulas.length; i++) {
    if (estaADecorrer(aulas[i], agora) || aulas[i].horaInicio >= agora) {
      return aulas[i];
    }
  }
  return null;
}



export function estaADecorrer(aula, agora) {
  return aula.horaInicio <= agora && agora < aula.horaFim;
}



export function horaAgora() {
  const d = new Date();
  return String(d.getHours()).padStart(2, '0') + ':' + String(d.getMinutes()).padStart(2, '0');
}



export function fetchAulasStarted() {
  console.log('Action: fetchAulasStarted');
  return {
    type: FETCH_AULAS_STARTED,
  };
}



export function fetchAulasSuccess(aulas) {
  console.log('Action: fetchAulasSuccess');
  return {
    type: FETCH_AULAS_SUCCESS,
    payload: {
      data: [...aulas],
    },
  };
}



export function fetchAulasFailure(message) {
  console.log('Action: fetchAulasFailure');
  return {
    type: FETCH_AULAS_FAILURE,
    payload: {
      error: message,
    },
  };
}



function mensagemErro(codigo) {
  if (codigo === 'NETWORK_ERROR') {
    return 'Não foi possível contactar o servidor. Verifica a ligação à Internet.';
  }
  return 'Não foi possível carregar as aulas de hoje.';
}

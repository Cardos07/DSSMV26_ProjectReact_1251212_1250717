import { makeHTTPRequest } from '../services/Service';
import { ENDPOINTS } from '../config/api';
import { json2AlunoDTO, json2AmigoDTO, json2Documentos, json2DocumentosDaPesquisa, pesquisaAlunoPorNumero2Json, amigosDTO2Json, remocaoAmigosDTO2Json } from '../handler/JsonHandler';
import { alunoDTO2Aluno } from '../mappers/AlunoMapper';
import { amigoDTO2Amigo, aluno2Amigo, amigo2AmigoDTO } from '../mappers/AmigoMapper';
import Amigo from '../model/Amigo';

export const FETCH_AMIGOS_STARTED = 'FETCH_AMIGOS_STARTED';
export const FETCH_AMIGOS_SUCCESS = 'FETCH_AMIGOS_SUCCESS';
export const FETCH_AMIGOS_FAILURE = 'FETCH_AMIGOS_FAILURE';
export const ALTERAR_AMIGOS_STARTED = 'ALTERAR_AMIGOS_STARTED';
export const ALTERAR_AMIGOS_SUCCESS = 'ALTERAR_AMIGOS_SUCCESS';
export const ALTERAR_AMIGOS_FAILURE = 'ALTERAR_AMIGOS_FAILURE';



export function fetchAmigos(uid, idToken, dispatch) {
  console.log('fetchAmigos: GET alunos/' + uid + '/amigos');
  const request = {
    method: 'GET',
    headers: { Authorization: 'Bearer ' + idToken },
  };

  const success = (resposta) => {
    const amigos = json2Documentos(resposta).map((documento) => amigoDTO2Amigo(json2AmigoDTO(documento)));
    console.log('fetchAmigos: resposta: ' + amigos.length + ' amigos');
    dispatch(fetchAmigosSuccess(amigos));
  };

  const failure = (codigo) => {
    console.log('fetchAmigos: erro: ' + codigo);
    dispatch(fetchAmigosFailure('Não foi possível carregar os amigos.'));
  };

  makeHTTPRequest(ENDPOINTS.FIRESTORE + '/alunos/' + uid + '/amigos', request, success, failure);
}



export function adicionarAmigo(sessao, numero, dispatch) {
  console.log('adicionarAmigo: GET alunos/' + sessao.uid);
  const request = {
    method: 'GET',
    headers: { Authorization: 'Bearer ' + sessao.idToken },
  };

  const success = (documento) => {
    const eu = aluno2Amigo(alunoDTO2Aluno(json2AlunoDTO(documento)));
    console.log('adicionarAmigo: resposta: eu sou ' + eu.nome);
    procurarAluno(sessao, eu, numero, dispatch);
  };

  const failure = (codigo) => {
    console.log('adicionarAmigo: erro: ' + codigo);
    dispatch(alterarAmigosFailure('Não foi possível adicionar o amigo.'));
  };

  makeHTTPRequest(ENDPOINTS.FIRESTORE + '/alunos/' + sessao.uid, request, success, failure);
}



function procurarAluno(sessao, eu, numero, dispatch) {
  console.log('procurarAluno: POST runQuery: numero ' + numero);
  const request = {
    method: 'POST',
    headers: { Authorization: 'Bearer ' + sessao.idToken, 'Content-Type': 'application/json' },
    body: pesquisaAlunoPorNumero2Json(numero),
  };

  const success = (resultados) => {
    const encontrados = json2DocumentosDaPesquisa(resultados);
    if (encontrados.length === 0) {
      console.log('procurarAluno: resposta: não existe');
      dispatch(alterarAmigosFailure('Não existe um aluno com esse número.'));
      return;
    }
    const amigo = aluno2Amigo(alunoDTO2Aluno(json2AlunoDTO(encontrados[0])));
    console.log('procurarAluno: resposta: encontrou ' + amigo.nome);
    gravarAmizade(sessao, eu, amigo, dispatch);
  };

  const failure = (codigo) => {
    console.log('procurarAluno: erro: ' + codigo);
    dispatch(alterarAmigosFailure('Não foi possível adicionar o amigo.'));
  };

  makeHTTPRequest(ENDPOINTS.FIRESTORE + ':runQuery', request, success, failure);
}



function gravarAmizade(sessao, eu, amigo, dispatch) {
  console.log('gravarAmizade: POST commit: ' + eu.uid + ' <-> ' + amigo.uid);
  const request = {
    method: 'POST',
    headers: { Authorization: 'Bearer ' + sessao.idToken, 'Content-Type': 'application/json' },
    body: amigosDTO2Json([
      { dono: eu.uid, amigoDTO: amigo2AmigoDTO(amigo) },
      { dono: amigo.uid, amigoDTO: amigo2AmigoDTO(eu) },
    ]),
  };

  const success = () => {
    console.log('gravarAmizade: resposta: amizade gravada');
    dispatch(fetchAmigosStarted());
    dispatch(alterarAmigosSuccess('Amigo adicionado.'));
    fetchAmigos(sessao.uid, sessao.idToken, dispatch);
  };

  const failure = (codigo) => {
    console.log('gravarAmizade: erro: ' + codigo);
    dispatch(alterarAmigosFailure('Não foi possível adicionar o amigo.'));
  };

  makeHTTPRequest(ENDPOINTS.FIRESTORE + ':commit', request, success, failure);
}



export function removerAmigo(sessao, amigo, dispatch) {
  console.log('removerAmigo: POST commit: apagar ' + amigo.numero);
  const eu = new Amigo(sessao.uid, null, sessao.numero);
  const request = {
    method: 'POST',
    headers: { Authorization: 'Bearer ' + sessao.idToken, 'Content-Type': 'application/json' },
    body: remocaoAmigosDTO2Json([
      { dono: sessao.uid, amigoDTO: amigo2AmigoDTO(amigo) },
      { dono: amigo.uid, amigoDTO: amigo2AmigoDTO(eu) },
    ]),
  };

  const success = () => {
    console.log('removerAmigo: resposta: amizade apagada');
    dispatch(fetchAmigosStarted());
    dispatch(alterarAmigosSuccess('Amigo removido.'));
    fetchAmigos(sessao.uid, sessao.idToken, dispatch);
  };

  const failure = (codigo) => {
    console.log('removerAmigo: erro: ' + codigo);
    dispatch(alterarAmigosFailure('Não foi possível remover o amigo.'));
  };

  makeHTTPRequest(ENDPOINTS.FIRESTORE + ':commit', request, success, failure);
}



export function fetchAmigosStarted() {
  console.log('Action: fetchAmigosStarted');
  return { type: FETCH_AMIGOS_STARTED };
}



export function fetchAmigosSuccess(amigos) {
  console.log('Action: fetchAmigosSuccess');
  return { type: FETCH_AMIGOS_SUCCESS, payload: { data: [...amigos] } };
}



export function fetchAmigosFailure(message) {
  console.log('Action: fetchAmigosFailure: ' + message);
  return { type: FETCH_AMIGOS_FAILURE, payload: { error: message } };
}



export function alterarAmigosStarted() {
  console.log('Action: alterarAmigosStarted');
  return { type: ALTERAR_AMIGOS_STARTED };
}



export function alterarAmigosSuccess(message) {
  console.log('Action: alterarAmigosSuccess: ' + message);
  return { type: ALTERAR_AMIGOS_SUCCESS, payload: { mensagem: message } };
}



export function alterarAmigosFailure(message) {
  console.log('Action: alterarAmigosFailure: ' + message);
  return { type: ALTERAR_AMIGOS_FAILURE, payload: { aviso: message } };
}

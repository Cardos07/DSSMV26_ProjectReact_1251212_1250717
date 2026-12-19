import { makeHTTPRequest } from '../services/Service';
import { ENDPOINTS } from '../config/api';
import { json2AlunoDTO, json2AmigoDTO, json2Documentos, json2DocumentosDaPesquisa, pesquisaAlunoPorNumero2Json, amigosDTO2Json, remocaoAmigosDTO2Json } from '../handler/JsonHandler';
import { alunoDTO2Aluno } from '../mappers/AlunoMapper';
import { amigoDTO2Amigo, aluno2Amigo, amigo2AmigoDTO } from '../mappers/AmigoMapper';
import Amigo from '../model/Amigo';

// Tipos das actions dos amigos (o reducer compara o action.type com estes).
// FETCH_AMIGOS_...   -> ler a lista de amigos (R do CRUD).
// ALTERAR_AMIGOS_... -> adicionar (C) ou remover (D) um amigo.
export const FETCH_AMIGOS_STARTED = 'FETCH_AMIGOS_STARTED';
export const FETCH_AMIGOS_SUCCESS = 'FETCH_AMIGOS_SUCCESS';
export const FETCH_AMIGOS_FAILURE = 'FETCH_AMIGOS_FAILURE';
export const ALTERAR_AMIGOS_STARTED = 'ALTERAR_AMIGOS_STARTED';
export const ALTERAR_AMIGOS_SUCCESS = 'ALTERAR_AMIGOS_SUCCESS';
export const ALTERAR_AMIGOS_FAILURE = 'ALTERAR_AMIGOS_FAILURE';

// Os amigos estão guardados no Firestore (igual à app Android):
// alunos/{uid do aluno}/amigos/{uid do amigo} -> { nome, numero }

// ---------------------------------------------------------------------------
// R: ler a lista de amigos
// ---------------------------------------------------------------------------
export function fetchAmigos(uid, idToken, dispatch) {
  console.log('fetchAmigos: GET alunos/' + uid + '/amigos');
  const request = {
    method: 'GET',
    headers: { Authorization: 'Bearer ' + idToken },
  };

  const success = (resposta) => {
    // Dados que chegam: JSON -> AmigoDTO -> Amigo, para cada documento.
    // .map(): transforma cada documento do Firestore num Amigo.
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

// ---------------------------------------------------------------------------
// C: adicionar um amigo pelo número de estudante
// ---------------------------------------------------------------------------
// São três pedidos, um a seguir ao outro (cada um começa no success do anterior):
// 1. GET alunos/{uid}  -> o nosso nome e número (vão para a lista do amigo).
// 2. POST :runQuery    -> procura o aluno com aquele número.
// 3. POST :commit      -> grava a amizade dos DOIS lados num só pedido.
export function adicionarAmigo(sessao, numero, dispatch) {
  console.log('adicionarAmigo: GET alunos/' + sessao.uid);
  const request = {
    method: 'GET',
    headers: { Authorization: 'Bearer ' + sessao.idToken },
  };

  // O próprio aluno também passa a Amigo: é assim que fica guardado na lista do outro.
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

// Passo 2 do adicionar: procura na coleção alunos o documento com este número.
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

// Passo 3 do adicionar: grava o amigo na nossa lista e nós na lista do amigo.
// O :commit faz várias escritas de uma vez (ou ficam todas feitas ou nenhuma).
function gravarAmizade(sessao, eu, amigo, dispatch) {
  console.log('gravarAmizade: POST commit: ' + eu.uid + ' <-> ' + amigo.uid);
  // Dados que saem: Amigo -> AmigoDTO -> JSON.
  // O amigo fica na lista do aluno e o aluno fica na lista do amigo.
  const request = {
    method: 'POST',
    headers: { Authorization: 'Bearer ' + sessao.idToken, 'Content-Type': 'application/json' },
    body: amigosDTO2Json([
      { dono: eu.uid, amigoDTO: amigo2AmigoDTO(amigo) },
      { dono: amigo.uid, amigoDTO: amigo2AmigoDTO(eu) },
    ]),
  };

  // Correu bem: volta a pedir a lista, para o amigo novo aparecer no ecrã.
  // A mensagem vai depois do fetchAmigosStarted, porque esse limpa o estado dos amigos.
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

// ---------------------------------------------------------------------------
// D: remover um amigo
// ---------------------------------------------------------------------------
// Apaga a amizade dos DOIS lados num só pedido :commit.
export function removerAmigo(sessao, amigo, dispatch) {
  console.log('removerAmigo: POST commit: apagar ' + amigo.numero);
  // Dados que saem: Amigo -> AmigoDTO -> JSON. Só o uid interessa para apagar.
  // eu -> o próprio aluno, visto como amigo do outro.
  const eu = new Amigo(sessao.uid, null, sessao.numero);
  const request = {
    method: 'POST',
    headers: { Authorization: 'Bearer ' + sessao.idToken, 'Content-Type': 'application/json' },
    body: remocaoAmigosDTO2Json([
      { dono: sessao.uid, amigoDTO: amigo2AmigoDTO(amigo) },
      { dono: amigo.uid, amigoDTO: amigo2AmigoDTO(eu) },
    ]),
  };

  // Correu bem: volta a pedir a lista, para o amigo desaparecer do ecrã.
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

// ---------------------------------------------------------------------------
// Action creators
// ---------------------------------------------------------------------------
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

// Começou a adicionar ou a remover: apaga o aviso antigo e bloqueia o botão.
export function alterarAmigosStarted() {
  console.log('Action: alterarAmigosStarted');
  return { type: ALTERAR_AMIGOS_STARTED };
}

// Adicionar ou remover correu bem: guarda a mensagem ("Amigo adicionado." / "Amigo removido.").
export function alterarAmigosSuccess(message) {
  console.log('Action: alterarAmigosSuccess: ' + message);
  return { type: ALTERAR_AMIGOS_SUCCESS, payload: { mensagem: message } };
}

// Adicionar ou remover correu mal: guarda o aviso SEM apagar a lista de amigos.
export function alterarAmigosFailure(message) {
  console.log('Action: alterarAmigosFailure: ' + message);
  return { type: ALTERAR_AMIGOS_FAILURE, payload: { aviso: message } };
}

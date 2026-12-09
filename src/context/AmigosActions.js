import { makeHTTPRequest } from '../services/Service';
import { ENDPOINTS } from '../config/api';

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
    // Se o aluno ainda não tem amigos, o Firestore devolve {} (sem "documents").
    let documentos = [];
    if (resposta.documents) {
      documentos = resposta.documents;
    }
    // .map(): transforma cada documento do Firestore num amigo simples.
    const amigos = documentos.map(converterAmigo);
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

  const success = (documento) => {
    const eu = converterAluno(documento);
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
  const query = {
    structuredQuery: {
      from: [{ collectionId: 'alunos' }],
      where: {
        fieldFilter: {
          field: { fieldPath: 'numero' },
          op: 'EQUAL',
          value: { stringValue: numero },
        },
      },
      limit: 1, // cada número pertence a um só aluno
    },
  };
  const request = {
    method: 'POST',
    headers: { Authorization: 'Bearer ' + sessao.idToken, 'Content-Type': 'application/json' },
    body: JSON.stringify(query),
  };

  const success = (resultados) => {
    // O runQuery devolve uma lista; só os elementos com "document" são resultados.
    const encontrados = resultados.filter((r) => r.document);
    if (encontrados.length === 0) {
      console.log('procurarAluno: resposta: não existe');
      dispatch(alterarAmigosFailure('Não existe um aluno com esse número.'));
      return;
    }
    const amigo = converterAluno(encontrados[0].document);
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
  const escritas = {
    writes: [
      { update: documentoAmigo(eu.uid, amigo) },
      { update: documentoAmigo(amigo.uid, eu) },
    ],
  };
  const request = {
    method: 'POST',
    headers: { Authorization: 'Bearer ' + sessao.idToken, 'Content-Type': 'application/json' },
    body: JSON.stringify(escritas),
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
  const escritas = {
    writes: [
      { delete: caminhoAmizade(sessao.uid, amigo.uid) },
      { delete: caminhoAmizade(amigo.uid, sessao.uid) },
    ],
  };
  const request = {
    method: 'POST',
    headers: { Authorization: 'Bearer ' + sessao.idToken, 'Content-Type': 'application/json' },
    body: JSON.stringify(escritas),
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
// Funções de apoio (fazem o papel do JsonHandler e do Mapper do Android)
// ---------------------------------------------------------------------------

// Documento da lista de amigos -> { uid, nome, numero }.
// documento.name termina no uid do amigo: ".../alunos/{uid}/amigos/{uidAmigo}".
// split('/') parte o texto pelas barras e pop() tira o último pedaço (o uidAmigo).
function converterAmigo(documento) {
  const campos = documento.fields;
  return {
    uid: documento.name.split('/').pop(),
    nome: campos.nome.stringValue,
    numero: campos.numero.stringValue,
  };
}

// Documento alunos/{uid} -> { uid, nome, numero }.
// Se o aluno não tiver nome, usa-se o número no lugar dele.
function converterAluno(documento) {
  const campos = documento.fields;
  const numero = campos.numero.stringValue;
  let nome = numero;
  if (campos.nome) {
    nome = campos.nome.stringValue;
  }
  return { uid: documento.name.split('/').pop(), nome: nome, numero: numero };
}

// Caminho do documento da amizade, no formato que o :commit pede:
// "projects/mapa-isep/databases/(default)/documents/alunos/{dono}/amigos/{amigo}".
// O ENDPOINTS.FIRESTORE começa por "https://firestore.googleapis.com/v1/";
// o indexOf('projects/') encontra onde começa a parte que interessa.
function caminhoAmizade(uidDono, uidAmigo) {
  const base = ENDPOINTS.FIRESTORE.substring(ENDPOINTS.FIRESTORE.indexOf('projects/'));
  return base + '/alunos/' + uidDono + '/amigos/' + uidAmigo;
}

// Documento a gravar na lista do dono: o caminho (name) e os campos do amigo.
function documentoAmigo(uidDono, amigo) {
  return {
    name: caminhoAmizade(uidDono, amigo.uid),
    fields: {
      nome: { stringValue: amigo.nome },
      numero: { stringValue: amigo.numero },
    },
  };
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

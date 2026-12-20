import { makeHTTPRequest } from '../services/Service';
import { ENDPOINTS } from '../config/api';
import { VALIDADE_PRESENCA_MS } from '../config/biblioteca';
import { json2Contagem, contagemPresencas2Json, presencaDTO2Json } from '../handler/JsonHandler';
import { data2PresencaDTO } from '../mappers/LocalizacaoMapper';

// Tipos das actions do cartão da biblioteca.
export const FETCH_LOTACAO_STARTED = 'FETCH_LOTACAO_STARTED';
export const FETCH_LOTACAO_SUCCESS = 'FETCH_LOTACAO_SUCCESS';
export const FETCH_LOTACAO_FAILURE = 'FETCH_LOTACAO_FAILURE';
export const PERMISSAO_LOCALIZACAO = 'PERMISSAO_LOCALIZACAO';

// ---------------------------------------------------------------------------
// Lotação: quantos alunos foram vistos na biblioteca nos últimos 5 minutos
// ---------------------------------------------------------------------------
// O Firestore conta os documentos de presencas com atualizadoEm >= agora - 5 min
// (:runAggregationQuery com count), sem mandar os documentos todos.
export function fetchLotacao(idToken, dispatch) {
  const limite = new Date(Date.now() - VALIDADE_PRESENCA_MS).toISOString();
  console.log('fetchLotacao: POST runAggregationQuery: desde ' + limite);
  const request = {
    method: 'POST',
    headers: { Authorization: 'Bearer ' + idToken, 'Content-Type': 'application/json' },
    body: contagemPresencas2Json(limite),
  };

  // Dados que chegam: JSON -> número.
  const success = (resposta) => {
    const total = json2Contagem(resposta);
    console.log('fetchLotacao: resposta: ' + total + ' pessoas');
    dispatch(fetchLotacaoSuccess(total));
  };

  const failure = (codigo) => {
    console.log('fetchLotacao: erro: ' + codigo);
    dispatch(fetchLotacaoFailure('Lotação indisponível.'));
  };

  makeHTTPRequest(ENDPOINTS.FIRESTORE + ':runAggregationQuery', request, success, failure);
}

// ---------------------------------------------------------------------------
// Presença do próprio aluno (usado pelo useDetetorPresenca)
// ---------------------------------------------------------------------------
// Marca (ou renova) a presença: PATCH presencas/{uid} com a hora de agora.
// quandoAcabar(ok) é chamada no fim, com true se correu bem.
export function marcarPresenca(sessao, quandoAcabar) {
  console.log('marcarPresenca: PATCH presencas/' + sessao.uid);
  // Dados que saem: Date -> PresencaDTO -> JSON.
  const request = {
    method: 'PATCH',
    headers: { Authorization: 'Bearer ' + sessao.idToken, 'Content-Type': 'application/json' },
    body: presencaDTO2Json(data2PresencaDTO(new Date())),
  };
  const success = () => quandoAcabar(true);
  const failure = (codigo) => {
    console.log('marcarPresenca: erro: ' + codigo);
    quandoAcabar(false);
  };
  makeHTTPRequest(ENDPOINTS.FIRESTORE + '/presencas/' + sessao.uid, request, success, failure);
}

// Tira a presença: DELETE presencas/{uid}.
export function removerPresenca(sessao, quandoAcabar) {
  console.log('removerPresenca: DELETE presencas/' + sessao.uid);
  const request = {
    method: 'DELETE',
    headers: { Authorization: 'Bearer ' + sessao.idToken },
  };
  const success = () => quandoAcabar(true);
  const failure = (codigo) => {
    console.log('removerPresenca: erro: ' + codigo);
    quandoAcabar(false);
  };
  makeHTTPRequest(ENDPOINTS.FIRESTORE + '/presencas/' + sessao.uid, request, success, failure);
}

// ---------------------------------------------------------------------------
// Action creators
// ---------------------------------------------------------------------------
export function fetchLotacaoStarted() {
  console.log('Action: fetchLotacaoStarted');
  return { type: FETCH_LOTACAO_STARTED };
}

export function fetchLotacaoSuccess(total) {
  console.log('Action: fetchLotacaoSuccess: ' + total);
  return { type: FETCH_LOTACAO_SUCCESS, payload: { total: total } };
}

export function fetchLotacaoFailure(message) {
  console.log('Action: fetchLotacaoFailure: ' + message);
  return { type: FETCH_LOTACAO_FAILURE, payload: { error: message } };
}

// Guarda no state se a app tem a permissão de localização precisa (true/false).
// O cartão da biblioteca e o detetor dependem dela.
export function permissaoLocalizacao(concedida) {
  console.log('Action: permissaoLocalizacao: ' + concedida);
  return { type: PERMISSAO_LOCALIZACAO, payload: { concedida: concedida } };
}

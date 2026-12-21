import { makeHTTPRequest } from '../services/Service';
import { ENDPOINTS } from '../config/api';
import { VALIDADE_PRESENCA_MS } from '../config/biblioteca';
import { json2Contagem, contagemPresencas2Json, presencaDTO2Json } from '../handler/JsonHandler';
import { data2PresencaDTO } from '../mappers/LocalizacaoMapper';

export const FETCH_LOTACAO_STARTED = 'FETCH_LOTACAO_STARTED';
export const FETCH_LOTACAO_SUCCESS = 'FETCH_LOTACAO_SUCCESS';
export const FETCH_LOTACAO_FAILURE = 'FETCH_LOTACAO_FAILURE';
export const PERMISSAO_LOCALIZACAO = 'PERMISSAO_LOCALIZACAO';



export function fetchLotacao(idToken, dispatch) {
  const limite = new Date(Date.now() - VALIDADE_PRESENCA_MS).toISOString();
  console.log('fetchLotacao: POST runAggregationQuery: desde ' + limite);
  const request = {
    method: 'POST',
    headers: { Authorization: 'Bearer ' + idToken, 'Content-Type': 'application/json' },
    body: contagemPresencas2Json(limite),
  };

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



export function marcarPresenca(sessao, quandoAcabar) {
  console.log('marcarPresenca: PATCH presencas/' + sessao.uid);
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



export function permissaoLocalizacao(concedida) {
  console.log('Action: permissaoLocalizacao: ' + concedida);
  return { type: PERMISSAO_LOCALIZACAO, payload: { concedida: concedida } };
}

import { makeHTTPRequest } from '../services/Service';
import { ENDPOINTS } from '../config/api';
import { json2Documentos, json2LocalDTO, json2AmigoDTO, json2LocalizacaoDTO, localizacaoDTO2Json } from '../handler/JsonHandler';
import { localDTO2Local } from '../mappers/LocalMapper';
import { amigoDTO2Amigo } from '../mappers/AmigoMapper';
import { localizacaoDTO2Localizacao, localizacao2LocalizacaoDTO } from '../mappers/LocalizacaoMapper';

export const FETCH_LOCAIS_STARTED = 'FETCH_LOCAIS_STARTED';
export const FETCH_LOCAIS_SUCCESS = 'FETCH_LOCAIS_SUCCESS';
export const FETCH_LOCAIS_FAILURE = 'FETCH_LOCAIS_FAILURE';
export const FETCH_AMIGOS_MAPA_SUCCESS = 'FETCH_AMIGOS_MAPA_SUCCESS';



export function fetchLocais(idToken, dispatch) {
  console.log('fetchLocais: GET locais');
  const request = {
    method: 'GET',
    headers: { Authorization: 'Bearer ' + idToken },
  };

  const success = (resposta) => {
    const locais = json2Documentos(resposta)
      .map((documento) => localDTO2Local(json2LocalDTO(documento)))
      .filter((local) => !isNaN(local.latitude) && !isNaN(local.longitude));
    console.log('fetchLocais: resposta: ' + locais.length + ' locais');
    dispatch(fetchLocaisSuccess(locais));
  };

  const failure = (codigo) => {
    console.log('fetchLocais: erro: ' + codigo);
    dispatch(fetchLocaisFailure('Não foi possível carregar os locais do mapa.'));
  };

  makeHTTPRequest(ENDPOINTS.FIRESTORE + '/locais?pageSize=300', request, success, failure);
}



export function enviarLocalizacao(localizacao, idToken) {
  console.log('enviarLocalizacao: PATCH localizacoes/' + localizacao.uid);
  const request = {
    method: 'PATCH',
    headers: { Authorization: 'Bearer ' + idToken, 'Content-Type': 'application/json' },
    body: localizacaoDTO2Json(localizacao2LocalizacaoDTO(localizacao)),
  };
  const success = () => console.log('enviarLocalizacao: resposta: posição guardada');
  const failure = (codigo) => console.log('enviarLocalizacao: erro: ' + codigo);
  makeHTTPRequest(ENDPOINTS.FIRESTORE + '/localizacoes/' + localizacao.uid, request, success, failure);
}



export function fetchAmigosNoMapa(sessao, dispatch) {
  console.log('fetchAmigosNoMapa: GET alunos/' + sessao.uid + '/amigos');
  const request = {
    method: 'GET',
    headers: { Authorization: 'Bearer ' + sessao.idToken },
  };

  const success = (resposta) => {
    const amigos = json2Documentos(resposta).map((documento) => amigoDTO2Amigo(json2AmigoDTO(documento)));
    if (amigos.length === 0) {
      dispatch(fetchAmigosMapaSuccess([]));
      return;
    }

    const noMapa = [];
    let respostas = 0;
    const contarResposta = () => {
      respostas = respostas + 1;
      if (respostas === amigos.length) {
        console.log('fetchAmigosNoMapa: ' + noMapa.length + ' amigos com posição');
        dispatch(fetchAmigosMapaSuccess(noMapa));
      }
    };

    for (let i = 0; i < amigos.length; i++) {
      const amigo = amigos[i];
      const sucessoPosicao = (documento) => {
        const posicao = localizacaoDTO2Localizacao(json2LocalizacaoDTO(documento));
        if (!isNaN(posicao.latitude) && !isNaN(posicao.longitude)) {
          noMapa.push({ amigo: amigo, posicao: posicao });
        }
        contarResposta();
      };
      const falhaPosicao = () => contarResposta();
      makeHTTPRequest(ENDPOINTS.FIRESTORE + '/localizacoes/' + amigo.uid, request, sucessoPosicao, falhaPosicao);
    }
  };

  const failure = (codigo) => console.log('fetchAmigosNoMapa: erro: ' + codigo);

  makeHTTPRequest(ENDPOINTS.FIRESTORE + '/alunos/' + sessao.uid + '/amigos', request, success, failure);
}



export function fetchLocaisStarted() {
  console.log('Action: fetchLocaisStarted');
  return { type: FETCH_LOCAIS_STARTED };
}



export function fetchLocaisSuccess(locais) {
  console.log('Action: fetchLocaisSuccess');
  return { type: FETCH_LOCAIS_SUCCESS, payload: { data: [...locais] } };
}



export function fetchLocaisFailure(message) {
  console.log('Action: fetchLocaisFailure: ' + message);
  return { type: FETCH_LOCAIS_FAILURE, payload: { error: message } };
}



export function fetchAmigosMapaSuccess(lista) {
  console.log('Action: fetchAmigosMapaSuccess');
  return { type: FETCH_AMIGOS_MAPA_SUCCESS, payload: { data: [...lista] } };
}

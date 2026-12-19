import { makeHTTPRequest } from '../services/Service';
import { ENDPOINTS } from '../config/api';
import { json2Documentos, json2LocalDTO, json2AmigoDTO, json2LocalizacaoDTO, localizacaoDTO2Json } from '../handler/JsonHandler';
import { localDTO2Local } from '../mappers/LocalMapper';
import { amigoDTO2Amigo } from '../mappers/AmigoMapper';
import { localizacaoDTO2Localizacao, localizacao2LocalizacaoDTO } from '../mappers/LocalizacaoMapper';

// Tipos das actions do ecrã do Mapa.
export const FETCH_LOCAIS_STARTED = 'FETCH_LOCAIS_STARTED';
export const FETCH_LOCAIS_SUCCESS = 'FETCH_LOCAIS_SUCCESS';
export const FETCH_LOCAIS_FAILURE = 'FETCH_LOCAIS_FAILURE';
export const FETCH_AMIGOS_MAPA_SUCCESS = 'FETCH_AMIGOS_MAPA_SUCCESS';

// ---------------------------------------------------------------------------
// Locais do campus (salas e biblioteca): GET à coleção locais
// ---------------------------------------------------------------------------
export function fetchLocais(idToken, dispatch) {
  console.log('fetchLocais: GET locais');
  const request = {
    method: 'GET',
    headers: { Authorization: 'Bearer ' + idToken },
  };

  // Dados que chegam: JSON -> LocalDTO -> Local. Locais sem coordenadas válidas ficam de fora.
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

  // pageSize: a coleção tem mais locais do que os 20 que o Firestore manda por defeito.
  makeHTTPRequest(ENDPOINTS.FIRESTORE + '/locais?pageSize=300', request, success, failure);
}

// ---------------------------------------------------------------------------
// Posição do próprio aluno: PATCH localizacoes/{uid}
// ---------------------------------------------------------------------------
// localizacao -> objeto Localizacao (uid, latitude, longitude, atualizadoEm).
// Não muda o state: os amigos é que a leem. Se falhar, tenta-se no envio seguinte.
export function enviarLocalizacao(localizacao, idToken) {
  console.log('enviarLocalizacao: PATCH localizacoes/' + localizacao.uid);
  // Dados que saem: Localizacao -> LocalizacaoDTO -> JSON.
  const request = {
    method: 'PATCH',
    headers: { Authorization: 'Bearer ' + idToken, 'Content-Type': 'application/json' },
    body: localizacaoDTO2Json(localizacao2LocalizacaoDTO(localizacao)),
  };
  const success = () => console.log('enviarLocalizacao: resposta: posição guardada');
  const failure = (codigo) => console.log('enviarLocalizacao: erro: ' + codigo);
  makeHTTPRequest(ENDPOINTS.FIRESTORE + '/localizacoes/' + localizacao.uid, request, success, failure);
}

// ---------------------------------------------------------------------------
// Amigos no mapa: a lista de amigos e a última posição de cada um
// ---------------------------------------------------------------------------
// 1. GET alunos/{uid}/amigos          -> quem são os amigos;
// 2. GET localizacoes/{uidAmigo} (um por amigo, ao mesmo tempo) -> onde estão.
// Só depois de TODAS as respostas chegarem é que se faz o dispatch (uma vez só).
// Amigos sem posição (404) ou com erro ficam de fora.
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
    // Chamada depois de cada resposta; quando todas chegaram, manda a lista ao reducer.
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
        // Dados que chegam: JSON -> LocalizacaoDTO -> Localizacao.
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

  // Falhou a lista: fica no mapa o que já lá estava; tenta-se outra vez daqui a 5 s.
  const failure = (codigo) => console.log('fetchAmigosNoMapa: erro: ' + codigo);

  makeHTTPRequest(ENDPOINTS.FIRESTORE + '/alunos/' + sessao.uid + '/amigos', request, success, failure);
}

// ---------------------------------------------------------------------------
// Action creators
// ---------------------------------------------------------------------------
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

// lista -> [{ amigo, posicao }]
export function fetchAmigosMapaSuccess(lista) {
  console.log('Action: fetchAmigosMapaSuccess');
  return { type: FETCH_AMIGOS_MAPA_SUCCESS, payload: { data: [...lista] } };
}

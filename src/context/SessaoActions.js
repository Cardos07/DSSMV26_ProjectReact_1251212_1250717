import { makeHTTPRequest } from '../services/Service';
import { lerSessao } from '../services/SessaoStorage';
import { ENDPOINTS } from '../config/api';
import { login, mudarEcra } from './Actions';
import { json2SessaoRenovadaDTO } from '../handler/JsonHandler';
import { sessaoDTO2Sessao } from '../mappers/SessaoMapper';

export const SESSAO_RENOVADA = 'SESSAO_RENOVADA';
export const SESSAO_EXPIRADA = 'SESSAO_EXPIRADA';



export async function restaurarSessao(dispatch) {
  const sessao = await lerSessao();

  if (sessao === null) {
    console.log('restaurarSessao: não há sessão guardada');
    dispatch(mudarEcra('login'));
    return;
  }

  const entrar = () => {
    console.log('restaurarSessao: sessão reposta');
    dispatch(login(sessao));
  };

  if (Date.now() < sessao.expiraEm) {
    entrar();
    return;
  }

  const depoisDeRenovar = (action) => {
    dispatch(action);
    if (action.type === SESSAO_RENOVADA) {
      dispatch(mudarEcra('inicio'));
    }
  };
  fetchRenovarSessao(sessao, depoisDeRenovar, entrar);
}



export function fetchRenovarSessao(sessao, dispatch, semInternet) {
  console.log('fetchRenovarSessao: POST token');

  const request = {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: 'grant_type=refresh_token&refresh_token=' + encodeURIComponent(sessao.refreshToken),
  };

  const success = (res) => {
    console.log('fetchRenovarSessao: idToken novo recebido');
    dispatch(sessaoRenovada(sessaoDTO2Sessao(json2SessaoRenovadaDTO(res), sessao.numero)));
  };

  const failure = (codigo) => {
    console.log('fetchRenovarSessao: erro: ' + codigo);
    if (codigo === 'NETWORK_ERROR') {
      semInternet();
    } else {
      dispatch(sessaoExpirada());
    }
  };

  makeHTTPRequest(ENDPOINTS.RENOVAR, request, success, failure);
}



export function sessaoRenovada(sessao) {
  console.log('Action: sessaoRenovada');
  return {
    type: SESSAO_RENOVADA,
    payload: {
      sessao: sessao,
    },
  };
}



export function sessaoExpirada() {
  console.log('Action: sessaoExpirada');
  return {
    type: SESSAO_EXPIRADA,
    payload: {
      error: 'A sessão terminou. Inicia sessão novamente.',
    },
  };
}

import { makeHTTPRequest } from '../services/Service';
import { ENDPOINTS } from '../config/api';
import { login } from './Actions';
import { loginDTO2Json, json2SessaoDTO } from '../handler/JsonHandler';
import { credenciais2LoginDTO, sessaoDTO2Sessao } from '../mappers/SessaoMapper';

export const LOGIN_STARTED = 'LOGIN_STARTED';
export const LOGIN_FAILURE = 'LOGIN_FAILURE';



export function fetchLogin(numero, password, dispatch) {
  const numeroLimpo = numero.trim();
  const loginDTO = credenciais2LoginDTO(numeroLimpo, password);
  console.log('fetchLogin: POST signInWithPassword: ' + loginDTO.email);

  const request = {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: loginDTO2Json(loginDTO),
  };

  const success = (res) => {
    console.log('fetchLogin: resposta: login com sucesso, uid ' + res.localId);
    const sessao = sessaoDTO2Sessao(json2SessaoDTO(res), numeroLimpo);
    dispatch(login(sessao));
  };

  const failure = (codigo) => {
    console.log('fetchLogin: erro: ' + codigo);
    dispatch(loginFailure(mensagemErro(codigo)));
  };

  makeHTTPRequest(ENDPOINTS.LOGIN, request, success, failure);
}



export function loginStarted() {
  console.log('Action: loginStarted');
  return {
    type: LOGIN_STARTED,
  };
}



export function loginFailure(message) {
  console.log('Action: loginFailure: ' + message);
  return {
    type: LOGIN_FAILURE,
    payload: {
      error: message,
    },
  };
}



function mensagemErro(codigo) {
  if (
    codigo === 'INVALID_LOGIN_CREDENTIALS' ||
    codigo === 'INVALID_PASSWORD' ||
    codigo === 'EMAIL_NOT_FOUND'
  ) {
    return 'Utilizador ou password incorretos.';
  }
  if (codigo === 'NETWORK_ERROR') {
    return 'Não foi possível contactar o servidor. Verifica a ligação à Internet e tenta novamente.';
  }
  return 'Não foi possível iniciar sessão. Tenta novamente mais tarde.';
}

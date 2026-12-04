import { makeHTTPRequest } from '../services/Service';
import { ENDPOINTS, EMAIL_DOMAIN } from '../config/api';
import { login } from './Actions';

// Tipos de ação do pedido de login (como o FETCH_USERS_... do professor no TP13).
// O sucesso usa a ação LOGIN que já existe no Actions.js.
export const LOGIN_STARTED = 'LOGIN_STARTED';
export const LOGIN_FAILURE = 'LOGIN_FAILURE';

// Faz o pedido de login ao Firebase e, quando chega a resposta, faz dispatch do resultado.
// numero -> número de aluno; password -> password escrita; dispatch -> envia ações ao reducer.
export function fetchLogin(numero, password, dispatch) {
  // Fluxo 2: prepara-se o pedido com o email e a password
  // (no TP13 o professor faz esta parte no componente).
  // O Firebase entra com email: o número de aluno junta-se ao domínio (1250717 -> 1250717@...).
  const email = numero.trim() + EMAIL_DOMAIN;

  const request = {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    // returnSecureToken: true -> o Firebase devolve o idToken para os pedidos seguintes.
    body: JSON.stringify({ email: email, password: password, returnSecureToken: true }),
  };

  // Função executada em caso de sucesso: guarda a sessão (e o reducer muda para o ecrã de início).
  const success = (res) =>
    dispatch(
      login({
        uid: res.localId,
        idToken: res.idToken,
        refreshToken: res.refreshToken,
        numero: numero.trim(),
      }),
    );
  // Fluxo 4: a resposta do Firebase volta aqui. Em caso de falha, transforma-se numa action
  // de falha e faz-se dispatch dela.
  // Função executada em caso de falha: guarda a mensagem de erro para aparecer no ecrã.
  const failure = (codigo) => dispatch(loginFailure(mensagemErro(codigo)));

  // Fluxo 3: o fetchLogin passa o pedido ao Service, que o manda ao Firebase.
  makeHTTPRequest(ENDPOINTS.LOGIN, request, success, failure);
}

// Action: quando acontece alguma coisa, manda-se um aviso a dizer o que aconteceu.
// O login começou: o reducer põe loading a true (caixas e botão ficam bloqueados).
export function loginStarted() {
  return {
    type: LOGIN_STARTED,
  };
}

// Uma action é um objeto com duas partes: o type diz o que aconteceu e o payload leva os dados.
// Usa-se uma função para criar esse objeto, assim não é preciso escrevê-lo à mão de cada vez.
// O login falhou: o reducer guarda a mensagem para aparecer no ecrã.
export function loginFailure(message) {
  return {
    type: LOGIN_FAILURE, // o que aconteceu
    payload: {
      error: message, // os dados
    },
  };
}

// Traduz o código de erro do Firebase para a mesma mensagem da app Android.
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

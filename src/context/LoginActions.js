import { makeHTTPRequest } from '../services/Service';
import { ENDPOINTS, EMAIL_DOMAIN } from '../config/api';
import { login } from './Actions';

export const LOGIN_STARTED = 'LOGIN_STARTED';
export const LOGIN_FAILURE = 'LOGIN_FAILURE';

export function fetchLogin(numero, password, dispatch) {
  const email = numero.trim() + EMAIL_DOMAIN;
  console.log('fetchLogin: POST signInWithPassword: ' + email);

  const request = {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    // returnSecureToken: true -> o Firebase devolve o idToken para os pedidos seguintes.
    body: JSON.stringify({ email: email, password: password, returnSecureToken: true }),
  };

  //quando o pedido de login corre bem
  //o service chama esta função
  const success = (res) => {
    console.log('fetchLogin: resposta: login com sucesso, uid ' + res.localId);
    // O dispatch manda a action que o login criou.
    // O React chama o reducer com o state que tem guardado e com essa action,
    // porque o dispatch foi criado no useReducer (AppProvider.js), ligado ao reducer e ao state.
    dispatch(
      login({
        //login() cria uma action com o tipo login e os dados
        //que a firebase devolveu
        //o dispatch manda essa action ao reducer
        uid: res.localId,
        idToken: res.idToken,
        refreshToken: res.refreshToken,
        numero: numero.trim(),
      }),
    );
  };

  
  // Fluxo 4: a resposta do Firebase volta aqui. Em caso de falha, transforma-se numa action
  // de falha e faz-se dispatch dela.
  // Função executada em caso de falha: guarda a mensagem de erro para aparecer no ecrã.
  const failure = (codigo) => {
    console.log('fetchLogin: erro: ' + codigo);
    dispatch(loginFailure(mensagemErro(codigo)));
  };

  // Fluxo 3: o fetchLogin passa o pedido ao Service, que o manda ao Firebase.
  makeHTTPRequest(ENDPOINTS.LOGIN, request, success, failure);
}

// Action: quando acontece alguma coisa, manda-se um aviso a dizer o que aconteceu.
// O login começou: o reducer põe loading a true (caixas e botão ficam bloqueados).
export function loginStarted() {
  console.log('Action: loginStarted');
  return {
    type: LOGIN_STARTED,
  };
}

// Uma action é um objeto com duas partes: o type diz o que aconteceu e o payload leva os dados.
// Usa-se uma função para criar esse objeto, assim não é preciso escrevê-lo à mão de cada vez.
// O login falhou: o reducer guarda a mensagem para aparecer no ecrã.
export function loginFailure(message) {
  console.log('Action: loginFailure: ' + message);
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

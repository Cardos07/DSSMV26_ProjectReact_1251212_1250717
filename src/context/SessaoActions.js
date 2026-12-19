import { makeHTTPRequest } from '../services/Service';
import { lerSessao } from '../services/SessaoStorage';
import { ENDPOINTS } from '../config/api';
import { login, mudarEcra } from './Actions';
import { json2SessaoRenovadaDTO } from '../handler/JsonHandler';
import { sessaoDTO2Sessao } from '../mappers/SessaoMapper';

export const SESSAO_RENOVADA = 'SESSAO_RENOVADA';
export const SESSAO_EXPIRADA = 'SESSAO_EXPIRADA';


// Corre quando a app abre: com sessão guardada vai para o Início, sem sessão vai para o login.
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

  // O idToken guardado já acabou: renova-o primeiro e só depois abre o Início.
  const depoisDeRenovar = (action) => {
    dispatch(action);
    if (action.type === SESSAO_RENOVADA) {
      dispatch(mudarEcra('inicio'));
    }
  };
  // Sem Internet entra na mesma; o useSessao volta a tentar renovar.
  fetchRenovarSessao(sessao, depoisDeRenovar, entrar);
}


// Troca o refreshToken por um idToken novo, sem pedir a password ao aluno.
// semInternet -> função chamada quando o pedido não chega ao Firebase.
export function fetchRenovarSessao(sessao, dispatch, semInternet) {
  console.log('fetchRenovarSessao: POST token');

  // Este endereço do Firebase recebe um formulário, não JSON.
  const request = {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: 'grant_type=refresh_token&refresh_token=' + encodeURIComponent(sessao.refreshToken),
  };

  const success = (res) => {
    console.log('fetchRenovarSessao: idToken novo recebido');
    dispatch(sessaoRenovada(sessaoDTO2Sessao(json2SessaoRenovadaDTO(res), sessao.numero)));
  };

  // Sem Internet a sessão continua; se o Firebase recusar, o aluno tem de fazer login.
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


// O reducer troca a sessão antiga pela nova e o ecrã aberto fica igual.
export function sessaoRenovada(sessao) {
  console.log('Action: sessaoRenovada');
  return {
    type: SESSAO_RENOVADA,
    payload: {
      sessao: sessao,
    },
  };
}


// O reducer apaga a sessão e o ecrã de login mostra a mensagem.
export function sessaoExpirada() {
  console.log('Action: sessaoExpirada');
  return {
    type: SESSAO_EXPIRADA,
    payload: {
      error: 'A sessão terminou. Inicia sessão novamente.',
    },
  };
}

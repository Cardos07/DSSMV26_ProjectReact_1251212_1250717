import { makeHTTPRequest } from '../services/Service';
import { ENDPOINTS } from '../config/api';


export const FETCH_FOTO_STARTED = 'FETCH_FOTO_STARTED';
export const FETCH_FOTO_SUCCESS = 'FETCH_FOTO_SUCCESS';
export const FETCH_FOTO_FAILURE = 'FETCH_FOTO_FAILURE';


export function fetchFoto(uid, idToken, dispatch){
    const request = {
        method: 'GET',
        headers: { Authorization: 'Bearer ' + idToken },
        //nao leva body porque nao se envia nada
    };

    const url = ENDPOINTS.FIRESTORE + '/alunos/' + uid;

    //Primeiro criam-se o success e o failure: ainda não correm, só ficam prontos.
    //No fim, o makeHTTPRequest recebe-os e envia o pedido.
    //Quando a Firebase responde, o makeHTTPRequest chama o success (correu bem) ou o failure (correu mal).
    //resposta -> o que a Firebase devolve: os dados do aluno (a foto vem lá dentro).
    const success = (resposta) => {
        const foto = resposta.fields.fotoBase64.stringValue;
        dispatch(fetchFotoSuccess(foto));
        //manda ao reducer que muda o estado para o React Voltar a pintar
    }

    //erro -> o que correu mal (ex.: NETWORK_ERROR, quando não há Internet).
    const failure = (erro) => {
        console.log('fetchFoto: erro: ' + erro);
        dispatch(fetchFotoFailure('Não foi possível carregar a foto.'));
    }

    //Envia o pedido; quando a resposta chega, chama o success ou o failure.
    //O makeHTTPRequest chama o success ou o failure que recebeu aqui, os do fetchFoto.
    //Quando a Firebase responde, ele chama success(resposta) e a resposta entra no success.
    //Se der erro, chama failure(erro) e o erro entra no failure.
    //Cada chamada ao makeHTTPRequest só chama as funções que lhe foram entregues nessa chamada.
    makeHTTPRequest(url, request, success, failure);
}

export function fetchFotoStarted() {
  return {
    type: FETCH_FOTO_STARTED,
  };
}

export function fetchFotoSuccess(foto){
    return{
        type: FETCH_FOTO_SUCCESS,
        payload: {
            data : foto,
        }
    }
}

export function fetchFotoFailure(message){
    return {
        type: FETCH_FOTO_FAILURE,
        payload : {
            error : message,
        }
    }
}
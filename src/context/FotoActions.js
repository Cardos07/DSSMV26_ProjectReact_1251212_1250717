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
    console.log('fetchFoto: GET alunos/' + uid);

    //Primeiro criam-se o success e o failure: ainda não correm, só ficam prontos.
    //No fim, o makeHTTPRequest recebe-os e envia o pedido.
    //Quando a Firebase responde, o makeHTTPRequest chama o success (correu bem) ou o failure (correu mal).
    //resposta -> o que a Firebase devolve: os dados do aluno (a foto vem lá dentro).
    const success = (resposta) => {
        console.log('fetchFoto: resposta: tem foto:' + (resposta.fields.fotoBase64 !== undefined));
        if (!resposta.fields.fotoBase64) {
            dispatch(fetchFotoFailure('O aluno ainda não tem foto.'));
            return;
        }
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
  console.log('Action: fetchFotoStarted');
  return {
    type: FETCH_FOTO_STARTED,
  };
}

export function fetchFotoSuccess(foto){
    console.log('Action: fetchFotoSuccess');
    return{
        type: FETCH_FOTO_SUCCESS,
        payload: {
            data : foto,
        }
    }
}

export function fetchFotoFailure(message){
    console.log('Action: fetchFotoFailure: ' + message);
    return {
        type: FETCH_FOTO_FAILURE,
        payload : {
            error : message,
        }
    }
}



export function enviarFoto(uid, idToken, foto, dispatch){
    const request = {
        method: 'PATCH',
        headers: { Authorization: 'Bearer ' + idToken ,'Content-Type': 'application/json'},
        // Regra do Firestore: os campos vão dentro de "fields" e cada valor vai dentro do seu tipo
        // (stringValue para texto, integerValue para números...). A foto é texto base64, por isso stringValue.
        // JSON.stringify transforma o objeto em texto, porque o pedido só leva texto no body.
        body: JSON.stringify({ fields: { fotoBase64: { stringValue: foto } } })
    };

    const url = ENDPOINTS.FIRESTORE + '/alunos/' + uid + '?updateMask.fieldPaths=fotoBase64';
    console.log('enviarFoto: PATCH alunos/' + uid);

    const success = (resposta) => {
        //para se passar ao makeHttpRequest
        console.log('enviarFoto: resposta: foto guardada');
        dispatch(fetchFotoSuccess(foto));

    }

    // erro -> código que a Firebase mandou (ex.: PERMISSION_DENIED, NETWORK_ERROR).
    // O código vai para a consola, para quem programa; o aluno vê uma frase que percebe.
    const failure = (erro) => {
        console.log('enviarFoto: erro: ' + erro);
        dispatch(fetchFotoFailure('Não foi possível mudar a foto.'));
    }

    makeHTTPRequest(url, request, success, failure);


}
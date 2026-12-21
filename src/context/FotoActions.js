import { makeHTTPRequest } from '../services/Service';
import { ENDPOINTS } from '../config/api';
import { json2AlunoDTO, fotoDTO2Json } from '../handler/JsonHandler';
import { alunoDTO2Aluno, aluno2AlunoDTO } from '../mappers/AlunoMapper';
import Aluno from '../model/Aluno';


export const FETCH_FOTO_STARTED = 'FETCH_FOTO_STARTED';
export const FETCH_FOTO_SUCCESS = 'FETCH_FOTO_SUCCESS';
export const FETCH_FOTO_FAILURE = 'FETCH_FOTO_FAILURE';
export const FETCH_FOTO_AMIGO_SUCCESS = 'FETCH_FOTO_AMIGO_SUCCESS';
export const FETCH_TURMA_SUCCESS = 'FETCH_TURMA_SUCCESS';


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
        // Dados que chegam: JSON -> DTO -> objeto (Aluno).
        const aluno = alunoDTO2Aluno(json2AlunoDTO(resposta));
        console.log('fetchFoto: resposta: tem foto:' + (aluno.foto !== null));
        // A turma vem na mesma resposta, por isso não é preciso outro pedido.
        dispatch(fetchTurmaSuccess(aluno.turmaId));
        if (!aluno.foto) {
            dispatch(fetchFotoFailure('O aluno ainda não tem foto.'));
            return;
        }
        dispatch(fetchFotoSuccess(aluno.foto));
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

// Turma do aluno, para o ecrã Perfil.
export function fetchTurmaSuccess(turma) {
  console.log('Action: fetchTurmaSuccess: ' + turma);
  return { type: FETCH_TURMA_SUCCESS, payload: { turma: turma } };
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
    // Dados que saem: objeto (Aluno só com a foto) -> DTO -> JSON.
    const aluno = new Aluno(uid, null, null, null, foto);
    const request = {
        method: 'PATCH',
        headers: { Authorization: 'Bearer ' + idToken ,'Content-Type': 'application/json'},
        // O updateMask no endereço diz ao Firestore para mudar SÓ o fotoBase64 (o resto do aluno fica igual).
        body: fotoDTO2Json(aluno2AlunoDTO(aluno)),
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

// Foto de um amigo (pedida uma vez por amigo; fica guardada no state).
// Sem foto guarda-se null, para não se voltar a pedir.
export function fetchFotoAmigo(uidAmigo, idToken, dispatch) {
  console.log('fetchFotoAmigo: GET alunos/' + uidAmigo);
  const request = {
    method: 'GET',
    headers: { Authorization: 'Bearer ' + idToken },
  };
  const success = (documento) => {
    const aluno = alunoDTO2Aluno(json2AlunoDTO(documento));
    dispatch(fetchFotoAmigoSuccess(uidAmigo, aluno.foto));
  };
  const failure = (codigo) => console.log('fetchFotoAmigo: erro: ' + codigo);
  makeHTTPRequest(ENDPOINTS.FIRESTORE + '/alunos/' + uidAmigo, request, success, failure);
}

export function fetchFotoAmigoSuccess(uid, foto) {
  console.log('Action: fetchFotoAmigoSuccess: ' + uid);
  return { type: FETCH_FOTO_AMIGO_SUCCESS, payload: { uid: uid, foto: foto } };
}

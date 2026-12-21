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
    };

    const url = ENDPOINTS.FIRESTORE + '/alunos/' + uid;
    console.log('fetchFoto: GET alunos/' + uid);

    const success = (resposta) => {
        const aluno = alunoDTO2Aluno(json2AlunoDTO(resposta));
        console.log('fetchFoto: resposta: tem foto:' + (aluno.foto !== null));
        dispatch(fetchTurmaSuccess(aluno.turmaId));
        if (!aluno.foto) {
            dispatch(fetchFotoFailure('O aluno ainda não tem foto.'));
            return;
        }
        dispatch(fetchFotoSuccess(aluno.foto));
    }

    const failure = (erro) => {
        console.log('fetchFoto: erro: ' + erro);
        dispatch(fetchFotoFailure('Não foi possível carregar a foto.'));
    }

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
    const aluno = new Aluno(uid, null, null, null, foto);
    const request = {
        method: 'PATCH',
        headers: { Authorization: 'Bearer ' + idToken ,'Content-Type': 'application/json'},
        body: fotoDTO2Json(aluno2AlunoDTO(aluno)),
    };

    const url = ENDPOINTS.FIRESTORE + '/alunos/' + uid + '?updateMask.fieldPaths=fotoBase64';
    console.log('enviarFoto: PATCH alunos/' + uid);

    const success = (resposta) => {
        console.log('enviarFoto: resposta: foto guardada');
        dispatch(fetchFotoSuccess(foto));

    }

    const failure = (erro) => {
        console.log('enviarFoto: erro: ' + erro);
        dispatch(fetchFotoFailure('Não foi possível mudar a foto.'));
    }

    makeHTTPRequest(url, request, success, failure);

}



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

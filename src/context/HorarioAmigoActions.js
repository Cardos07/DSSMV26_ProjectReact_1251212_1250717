import { pedirAulasDeHoje } from './AulasActions';

// Tipos das actions do ecrã "Horário do amigo".
export const ABRIR_HORARIO_AMIGO = 'ABRIR_HORARIO_AMIGO';
export const FETCH_HORARIO_AMIGO_STARTED = 'FETCH_HORARIO_AMIGO_STARTED';
export const FETCH_HORARIO_AMIGO_SUCCESS = 'FETCH_HORARIO_AMIGO_SUCCESS';
export const FETCH_HORARIO_AMIGO_FAILURE = 'FETCH_HORARIO_AMIGO_FAILURE';

// Aulas de hoje do amigo: os mesmos dois pedidos das aulas do Início (turma e runQuery),
// mas com o uid do amigo.
export function fetchHorarioAmigo(uidAmigo, idToken, dispatch) {
  console.log('fetchHorarioAmigo: ' + uidAmigo);
  const success = (aulas) => dispatch(fetchHorarioAmigoSuccess(aulas));
  const failure = () =>
    dispatch(
      fetchHorarioAmigoFailure('Não foi possível carregar as aulas. Verifica a ligação e tenta novamente.'),
    );
  pedirAulasDeHoje(uidAmigo, idToken, success, failure);
}

// Abre o ecrã do horário de um amigo: guarda qual é o amigo e muda o ecraAtual.
export function abrirHorarioAmigo(amigo) {
  console.log('Action: abrirHorarioAmigo: ' + amigo.nome);
  return { type: ABRIR_HORARIO_AMIGO, payload: { amigo: amigo } };
}

export function fetchHorarioAmigoStarted() {
  console.log('Action: fetchHorarioAmigoStarted');
  return { type: FETCH_HORARIO_AMIGO_STARTED };
}

export function fetchHorarioAmigoSuccess(aulas) {
  console.log('Action: fetchHorarioAmigoSuccess');
  return { type: FETCH_HORARIO_AMIGO_SUCCESS, payload: { data: [...aulas] } };
}

export function fetchHorarioAmigoFailure(message) {
  console.log('Action: fetchHorarioAmigoFailure: ' + message);
  return { type: FETCH_HORARIO_AMIGO_FAILURE, payload: { error: message } };
}

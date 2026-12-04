import { LOGIN, LOGOUT, MUDAR_ECRA } from './Actions';
import { LOGIN_STARTED, LOGIN_FAILURE } from './LoginActions';
import { FETCH_AULAS_STARTED, FETCH_AULAS_SUCCESS, FETCH_AULAS_FAILURE } from './AulasActions';

// Quem recebe a action e decide como o estado muda é o reducer.
// Recebe o estado atual e a ação e devolve um estado NOVO (nunca altera o antigo).
const reducer = (state, action) => {
  console.log('reducer: ' + action.type);
  switch (action.type) {
    // Pedido de login enviado: loading a true (bloqueia caixas e botão) e apaga o erro antigo.
    case LOGIN_STARTED:
      return {
        ...state,
        login: { loading: true, error: null },
      };
    // Fluxo 5: o reducer recebe a action de falha e guarda a mensagem no estado.
    // Pedido de login falhou: loading a false e guarda a mensagem de erro.
    case LOGIN_FAILURE:
      return {
        ...state,
        login: { loading: false, error: action.payload.error },
      };
    // Login com sucesso: guarda a sessão, acaba o loading e passa para o ecrã de início.
    case LOGIN:
      return {
        ...state,
        sessao: action.payload.sessao,
        login: { loading: false, error: null },
        ecraAtual: 'inicio',
      };
    case LOGOUT:
      return {
        ...state,
        sessao: null,
        ecraAtual: 'login',
      };
    // Pedido das aulas enviado: loading a true (aparece a rodinha) e apaga o erro antigo.
    case FETCH_AULAS_STARTED:
      return {
        ...state,
        aulas: { loading: true, error: null, data: [] },
      };
    // As aulas chegaram: guarda a lista em data.
    case FETCH_AULAS_SUCCESS:
      return {
        ...state,
        aulas: { loading: false, error: null, data: [...action.payload.data] },
      };
    // O pedido falhou: guarda a mensagem de erro e a lista fica vazia.
    case FETCH_AULAS_FAILURE:
      return {
        ...state,
        aulas: { loading: false, error: action.payload.error, data: [] },
      };
    case MUDAR_ECRA:
      return {
        ...state,
        ecraAtual: action.payload.ecra,
      };
    default:
      return state;
  }
};

export default reducer;

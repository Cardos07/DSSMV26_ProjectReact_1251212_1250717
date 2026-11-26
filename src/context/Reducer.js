import { LOGIN, LOGOUT, MUDAR_ECRA } from './Actions';

// Recebe o estado atual e a ação e devolve um estado NOVO (nunca altera o antigo).
const reducer = (state, action) => {
  console.log('reducer: ' + action.type);
  switch (action.type) {
    case LOGIN:
      return {
        ...state,
        sessao: action.payload.sessao,
        ecraAtual: 'inicio',
      };
    case LOGOUT:
      return {
        ...state,
        sessao: null,
        ecraAtual: 'login',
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

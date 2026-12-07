import { LOGIN, LOGOUT, MUDAR_ECRA } from './Actions';
import { LOGIN_STARTED, LOGIN_FAILURE } from './LoginActions';
import { FETCH_AULAS_STARTED, FETCH_AULAS_SUCCESS, FETCH_AULAS_FAILURE } from './AulasActions';
import { FETCH_FOTO_STARTED,  FETCH_FOTO_SUCCESS, FETCH_FOTO_FAILURE} from './FotoActions';
//para saber comparar com o action.type

const reducer = (state, action) => {
  //o reducer sabe o state porque é o React que o chama e lho entrega.
  //O dispatch foi criado no useReducer (AppProvider.js), ligado a este reducer e ao state guardado.
  //Quando alguém faz dispatch(action), o React chama reducer(stateGuardado, action).
  console.log('reducer: ' + action.type);
  switch (action.type) {
    case LOGIN_STARTED:
      return {
        ...state,
        login: { loading: true, error: null },
      };
    
    case LOGIN_FAILURE:
      return {
        ...state,
        login: { loading: false, error: action.payload.error },
      };
   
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

    case FETCH_AULAS_STARTED:
      return {
        ...state,
        aulas: { loading: true, error: null, data: [] },
      };

    case FETCH_AULAS_SUCCESS:
      return {
        ...state,
        aulas: { loading: false, error: null, data: [...action.payload.data] },
      };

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

      case FETCH_FOTO_STARTED:
      return {
        ...state,
        foto: { loading: true, error: null, data: null },
      };

      case FETCH_FOTO_SUCCESS:
      return {
        ...state,
        foto: {loading: false, error: null, data: action.payload.data},
      }

      case FETCH_FOTO_FAILURE:
      return {
        ...state,
        foto: {loading: false, error: action.payload.error , data: null},
      }

    default:
      return state;
  }
};

//O reducer devolve um state novo e o React guarda-o no lugar do antigo.
//Como o state mudou, o React volta a correr o AppProvider e o Provider passa a ter um value novo.
//Por isso, o React volta a correr quem usa o useContext(AppContext), como o Ecras,
//que lê o ecraAtual novo e mostra o ecrã certo.
export default reducer;

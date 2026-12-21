import { LOGIN, LOGOUT, MUDAR_ECRA } from './Actions';
import { LOGIN_STARTED, LOGIN_FAILURE } from './LoginActions';
import { SESSAO_RENOVADA, SESSAO_EXPIRADA } from './SessaoActions';
import { FETCH_AULAS_STARTED, FETCH_AULAS_SUCCESS, FETCH_AULAS_FAILURE } from './AulasActions';
import { FETCH_FOTO_STARTED, FETCH_FOTO_SUCCESS, FETCH_FOTO_FAILURE, FETCH_FOTO_AMIGO_SUCCESS, FETCH_TURMA_SUCCESS } from './FotoActions';
import { FETCH_AMIGOS_STARTED, FETCH_AMIGOS_SUCCESS, FETCH_AMIGOS_FAILURE, ALTERAR_AMIGOS_STARTED, ALTERAR_AMIGOS_SUCCESS, ALTERAR_AMIGOS_FAILURE } from './AmigosActions';
import { FETCH_LOCAIS_STARTED, FETCH_LOCAIS_SUCCESS, FETCH_LOCAIS_FAILURE, FETCH_AMIGOS_MAPA_SUCCESS } from './MapaActions';
import { FETCH_LOTACAO_STARTED, FETCH_LOTACAO_SUCCESS, FETCH_LOTACAO_FAILURE, PERMISSAO_LOCALIZACAO } from './BibliotecaActions';
import { ABRIR_HORARIO_AMIGO, FETCH_HORARIO_AMIGO_STARTED, FETCH_HORARIO_AMIGO_SUCCESS, FETCH_HORARIO_AMIGO_FAILURE } from './HorarioAmigoActions';
import initialState from './EstadoInicial';

const reducer = (state, action) => {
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
        ...initialState,
        ecraAtual: 'login',
        biblioteca: { ...initialState.biblioteca, permissao: state.biblioteca.permissao },
      };

    case SESSAO_RENOVADA:
      return {
        ...state,
        sessao: action.payload.sessao,
      };

    case SESSAO_EXPIRADA:
      return {
        ...initialState,
        ecraAtual: 'login',
        login: { loading: false, error: action.payload.error },
        biblioteca: { ...initialState.biblioteca, permissao: state.biblioteca.permissao },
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

    case FETCH_TURMA_SUCCESS:
      return {
        ...state,
        turma: action.payload.turma,
      };

    case FETCH_AMIGOS_STARTED:
      return {
        ...state,
        amigos: { loading: true, error: null, data: [], aviso: null, mensagem: null, alterando: false },
      };

    case FETCH_AMIGOS_SUCCESS:
      return {
        ...state,
        amigos: { ...state.amigos, loading: false, error: null, data: [...action.payload.data] },
      };

    case FETCH_AMIGOS_FAILURE:
      return {
        ...state,
        amigos: { ...state.amigos, loading: false, error: action.payload.error, data: [] },
      };

    case ALTERAR_AMIGOS_STARTED:
      return {
        ...state,
        amigos: { ...state.amigos, aviso: null, mensagem: null, alterando: true },
      };

    case ALTERAR_AMIGOS_SUCCESS:
      return {
        ...state,
        amigos: { ...state.amigos, mensagem: action.payload.mensagem, alterando: false },
      };

    case ALTERAR_AMIGOS_FAILURE:
      return {
        ...state,
        amigos: { ...state.amigos, aviso: action.payload.aviso, mensagem: null, alterando: false },
      };

    case FETCH_LOCAIS_STARTED:
      return {
        ...state,
        locais: { loading: true, error: null, data: [] },
      };

    case FETCH_LOCAIS_SUCCESS:
      return {
        ...state,
        locais: { loading: false, error: null, data: [...action.payload.data] },
      };

    case FETCH_LOCAIS_FAILURE:
      return {
        ...state,
        locais: { loading: false, error: action.payload.error, data: [] },
      };

    case FETCH_AMIGOS_MAPA_SUCCESS:
      return {
        ...state,
        amigosMapa: { ...state.amigosMapa, data: [...action.payload.data] },
      };

    case FETCH_FOTO_AMIGO_SUCCESS:
      return {
        ...state,
        fotosAmigos: { ...state.fotosAmigos, [action.payload.uid]: action.payload.foto },
      };

    case FETCH_LOTACAO_STARTED:
      return {
        ...state,
        biblioteca: { ...state.biblioteca, loading: true, error: null },
      };

    case FETCH_LOTACAO_SUCCESS:
      return {
        ...state,
        biblioteca: { ...state.biblioteca, loading: false, error: null, total: action.payload.total },
      };

    case FETCH_LOTACAO_FAILURE:
      return {
        ...state,
        biblioteca: { ...state.biblioteca, loading: false, error: action.payload.error },
      };

    case PERMISSAO_LOCALIZACAO:
      return {
        ...state,
        biblioteca: { ...state.biblioteca, permissao: action.payload.concedida },
      };

    case ABRIR_HORARIO_AMIGO:
      return {
        ...state,
        horarioAmigo: { amigo: action.payload.amigo, loading: false, error: null, data: [] },
        ecraAtual: 'horarioAmigo',
      };

    case FETCH_HORARIO_AMIGO_STARTED:
      return {
        ...state,
        horarioAmigo: { ...state.horarioAmigo, loading: true, error: null, data: [] },
      };

    case FETCH_HORARIO_AMIGO_SUCCESS:
      return {
        ...state,
        horarioAmigo: { ...state.horarioAmigo, loading: false, error: null, data: [...action.payload.data] },
      };

    case FETCH_HORARIO_AMIGO_FAILURE:
      return {
        ...state,
        horarioAmigo: { ...state.horarioAmigo, loading: false, error: action.payload.error, data: [] },
      };

    default:
      return state;
  }
};



export default reducer;

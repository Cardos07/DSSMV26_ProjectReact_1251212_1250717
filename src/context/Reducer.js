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

    // Volta ao estado inicial: apaga a sessão e os dados do aluno que saiu
    // (senão o próximo aluno a entrar via, por instantes, a foto e os amigos do anterior).
    // A permissão de localização é do telemóvel, não do aluno, por isso mantém-se.
    case LOGOUT:
      return {
        ...initialState,
        ecraAtual: 'login',
        biblioteca: { ...initialState.biblioteca, permissao: state.biblioteca.permissao },
      };

    // O idToken foi renovado: troca só a sessão, o ecrã aberto fica igual.
    case SESSAO_RENOVADA:
      return {
        ...state,
        sessao: action.payload.sessao,
      };

    // O Firebase recusou renovar: igual ao LOGOUT, mas com uma mensagem no ecrã de login.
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

    // Amigos: os três primeiros são iguais aos das aulas (ler a lista).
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

    // Começou a adicionar/remover: apaga o aviso e a mensagem antigos e bloqueia o botão.
    // ...state.amigos -> copia o resto (a lista continua no ecrã).
    case ALTERAR_AMIGOS_STARTED:
      return {
        ...state,
        amigos: { ...state.amigos, aviso: null, mensagem: null, alterando: true },
      };

    // Adicionar/remover correu bem: guarda a mensagem ("Amigo adicionado." / "Amigo removido.").
    case ALTERAR_AMIGOS_SUCCESS:
      return {
        ...state,
        amigos: { ...state.amigos, mensagem: action.payload.mensagem, alterando: false },
      };

    // Adicionar/remover correu mal: guarda o aviso e desbloqueia o botão; a lista fica igual.
    case ALTERAR_AMIGOS_FAILURE:
      return {
        ...state,
        amigos: { ...state.amigos, aviso: action.payload.aviso, mensagem: null, alterando: false },
      };

    // Locais do campus (Mapa): iguais às aulas.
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

    // Amigos com posição (chega de 5 em 5 segundos): troca a lista toda.
    case FETCH_AMIGOS_MAPA_SUCCESS:
      return {
        ...state,
        amigosMapa: { ...state.amigosMapa, data: [...action.payload.data] },
      };

    // Foto de um amigo: junta-a às que já se tinham (fotosAmigos é um objeto uid -> foto).
    case FETCH_FOTO_AMIGO_SUCCESS:
      return {
        ...state,
        fotosAmigos: { ...state.fotosAmigos, [action.payload.uid]: action.payload.foto },
      };

    // Lotação da biblioteca. No STARTED o total antigo fica no ecrã até chegar o novo.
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

    // "Ver horário": guarda o amigo e abre o ecrã do horário.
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

//O reducer devolve um state novo e o React guarda-o no lugar do antigo.
//Como o state mudou, o React volta a correr o AppProvider e o Provider passa a ter um value novo.
//Por isso, o React volta a correr quem usa o useContext(AppContext), como o Ecras,
//que lê o ecraAtual novo e mostra o ecrã certo.
export default reducer;

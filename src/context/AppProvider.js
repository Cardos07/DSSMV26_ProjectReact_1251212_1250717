import { useReducer } from 'react';
import { Provider } from './AppContext';
import reducer from './Reducer';

// Estado inicial: ninguém tem sessão iniciada e começa-se no ecrã de login.
const initialState = {
  sessao: null,
  ecraAtual: 'login',
  // Estado do pedido de login: loading (à espera do Firebase) e error (mensagem a mostrar).
  login: {
    loading: false,
    error: null,
  },
  // Aulas de hoje (ecrã Início): loading, error e data (a lista de aulas), como no T13.
  aulas: {
    loading: false,
    error: null,
    data: [],
  },
};

// Store da aplicação: guarda o estado com useReducer e partilha-o
// (com o dispatch) com todos os componentes filhos através do Provider.
const AppProvider = (props) => {
  const [state, dispatch] = useReducer(reducer, initialState);
  console.log('AppProvider: render: ecra:' + state.ecraAtual);
  return (
    <Provider
      value={{
        state: state,
        dispatch: dispatch,
      }}>
      {props.children}
    </Provider>
  );
};

export default AppProvider;

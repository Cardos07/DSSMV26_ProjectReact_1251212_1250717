import { useReducer } from 'react';
import { Provider } from './AppContext';
import reducer from './Reducer';

// O initialState são os dados com que a app arranca.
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
// Faz-se assim porque, se cada ecrã guardasse as suas coisas,
// ao fim de pouco tempo ninguém sabia onde estava cada valor.
const AppProvider = (props) => {
  // O useReducer do React recebe o reducer e cria um dispatch que fica preso a ele.
  // O state são os dados que a app tem agora. Quando a app abre, o state é igual ao initialState.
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

import { useReducer } from 'react';
import { Provider } from './AppContext';
import reducer from './Reducer';

// Estado inicial: ninguém tem sessão iniciada e começa-se no ecrã de login.
const initialState = {
  sessao: null,
  ecraAtual: 'login',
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

import { useReducer } from 'react';
import { Provider } from './AppContext';
import reducer from './Reducer';
import initialState from './EstadoInicial';


const AppProvider = (props) => {

  const [state, dispatch] = useReducer(reducer, initialState);
  console.log('AppProvider: render: ecra:' + state.ecraAtual);
  return (
    <Provider
      value={{
        state: state,
        dispatch: dispatch,
      }}>



      {/* ===== Componentes que ficam dentro da store (props.children): aqui o Ecras ===== */}
      {props.children}
      {/* ===== Fim dos componentes de dentro ===== */}



    </Provider>
  );
};



export default AppProvider;

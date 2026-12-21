import { useReducer } from 'react';
import { Provider } from './AppContext';
import reducer from './Reducer';
import initialState from './EstadoInicial';


const AppProvider = (props) => {

  const [state, dispatch] = useReducer(reducer, initialState);
  //
  //reducer é a funcao que muda o state
  //Recebe o state atual e um pedido de mudanca
  //o dispatch é a funcao que os ecras usam para mandar um pedido ao reducer
  console.log('AppProvider: render: ecra:' + state.ecraAtual);
  return (
    //O que está no value é o que ele entrega
    <Provider
      value={{
        state: state,
        //A app tem vários ecrãs (login, início e os que vêm depois) e há dados que vários deles 
        // precisam de saber, como quem tem sessão iniciada e que ecrã está aberto.
        //O state são os dados guardados na store, como o ecraAtual e a sessao.
        dispatch: dispatch,
        //entrega o state, que contem os dados guardados aos ecras
        //entrega o dispatch para os ecras saberem mandar mudancas
      }}>



      {/* ===== Componentes que ficam dentro da store (props.children): aqui o Ecras ===== */}
      {props.children}
      {/* ===== Fim dos componentes de dentro ===== */}



    </Provider>
    //o props children é quem ta dentro dele
  );//O {props.children} são os componentes que ficam dentro da store, aqui o Ecras.
};

export default AppProvider;

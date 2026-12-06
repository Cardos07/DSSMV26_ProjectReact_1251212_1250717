import { useReducer } from 'react';
import { Provider } from './AppContext';
import reducer from './Reducer';


const initialState = {
  //Os valores com que a app arranca
  //Diz como estão os dados quando a app abre:
  sessao: null,
  ecraAtual: 'login',
  //ninguém tem sessão e o ecrã é o login.
  login: {
    loading: false,
    error: null,
  },
  aulas: {
    loading: false,
    error: null,
    data: [],
  },
};


const AppProvider = (props) => {


  //O useReducer é uma função do React que serve para guardar dados 
  // que mudam e voltar a desenhar o ecrã quando eles mudam.
  //reducer -->para o React saber que função tem de chamar quando alguém pedir uma mudança.
  //initialState --> para o React saber que valores os dados têm no início.
  //na primeira vez os dados do state sao os do initialState
  // Na primeira vez que o AppProvider é desenhado, o React pega no initialState e guarda-o
  // como o state da store. A partir daí, é o React que fica com ele guardado.
  //dispatch, a função que os ecrãs usam para pedir uma mudança.
  //mas Quando alguém chama o dispatch, o React chama o reducer, 
  // guarda o state novo que ele devolve e volta a desenhar a store e os ecrãs.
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

      {props.children}
    </Provider>
    //o props children é quem ta dentro dele
  );//O {props.children} são os componentes que ficam dentro da store, aqui o Ecras.
};

export default AppProvider;

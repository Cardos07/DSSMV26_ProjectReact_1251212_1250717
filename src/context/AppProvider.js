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
  foto: {
    loading: false,
    error: null,
    data : null,
  },
  // Lista de amigos (como as aulas) e mais três campos para adicionar/remover:
  // aviso -> erro do adicionar/remover (ex.: "Não existe um aluno com esse número.")
  // mensagem -> correu bem ("Amigo adicionado." ou "Amigo removido.")
  // alterando -> true enquanto se adiciona ou remove (o botão fica bloqueado).
  amigos: {
    loading: false,
    error: null,
    data: [],
    aviso: null,
    mensagem: null,
    alterando: false,
  },
};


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

      {props.children}
    </Provider>
    //o props children é quem ta dentro dele
  );//O {props.children} são os componentes que ficam dentro da store, aqui o Ecras.
};

export default AppProvider;

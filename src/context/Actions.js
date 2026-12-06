export const LOGIN = 'LOGIN';
export const LOGOUT = 'LOGOUT';
export const MUDAR_ECRA = 'MUDAR_ECRA';


export const login = (sessao) => {
  //o login cria a action
  //devolve um objeto --> a action
  console.log('Action: login');
  return {
    type: LOGIN,
    //diz o tipo
    payload: {
      //leva os dados
      sessao: sessao,
    },
  };
};

export const logout = () => {
  console.log('Action: logout');
  return {
    type: LOGOUT,
  };
};

// ecra: 'login', 'inicio', 'amigos', ...
export const mudarEcra = (ecra) => {
  console.log('Action: mudarEcra(' + ecra + ')');
  return {
    type: MUDAR_ECRA,
    payload: {
      ecra: ecra,
    },
  };
};

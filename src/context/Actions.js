export const LOGIN = 'LOGIN';
export const LOGOUT = 'LOGOUT';
export const MUDAR_ECRA = 'MUDAR_ECRA';



export const login = (sessao) => {
  console.log('Action: login');
  return {
    type: LOGIN,
    payload: {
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



export const mudarEcra = (ecra) => {
  console.log('Action: mudarEcra(' + ecra + ')');
  return {
    type: MUDAR_ECRA,
    payload: {
      ecra: ecra,
    },
  };
};

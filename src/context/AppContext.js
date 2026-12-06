import React from 'react';


const AppContext = React.createContext();
//Esta linha cria o AppContext
//O createContext é a função do React que cria esse objeto.
//um objeto do React que serve para levar dados de um componente 
// para os componentes que estão dentro dele

export const { Provider } = AppContext;
//O Provider é a peça do AppContext que entrega dados.
export default AppContext;
//para outros ficheiros poderem usar

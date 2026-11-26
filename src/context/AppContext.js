import React from 'react';

// Contexto global da aplicação: o AppProvider coloca aqui o state e o dispatch.
const AppContext = React.createContext();

export const { Provider } = AppContext;
export default AppContext;

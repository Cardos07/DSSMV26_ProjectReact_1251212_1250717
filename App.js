import { useContext, useEffect } from 'react';
import { BackHandler } from 'react-native';
import AppProvider from './src/context/AppProvider';
import AppContext from './src/context/AppContext';
import ScreenLogin from './src/screens/ScreenLogin';
import ScreenInicio from './src/screens/ScreenInicio';
import ScreenPerfil from './src/screens/ScreenPerfil';
import ScreenAmigos from './src/screens/ScreenAmigos';
import ScreenMapa from './src/screens/ScreenMapa';
import ScreenHorarioAmigo from './src/screens/ScreenHorarioAmigo';
import useSessao from './src/hooks/useSessao';
import useDetetorPresenca from './src/hooks/useDetetorPresenca';
import { mudarEcra } from './src/context/Actions';

const Ecras = () => {
  const { state, dispatch } = useContext(AppContext);
  console.log('Ecras: render: ' + state.ecraAtual);

  useSessao();

  useDetetorPresenca();

  useEffect(() => {
    const voltar = () => {
      if (state.ecraAtual === 'abertura' || state.ecraAtual === 'login' || state.ecraAtual === 'inicio') {
        return false;
      }
      if (state.ecraAtual === 'horarioAmigo') {
        dispatch(mudarEcra('amigos'));
      } else {
        dispatch(mudarEcra('inicio'));
      }
      return true;
    };
    const subscricao = BackHandler.addEventListener('hardwareBackPress', voltar);
    return () => subscricao.remove();
  }, [state.ecraAtual, dispatch]);

  if (state.ecraAtual === 'abertura') {
    return null;
  }

  if (state.ecraAtual === 'login') {
    return <ScreenLogin />;
  }

  if (state.ecraAtual === 'inicio') {
    return <ScreenInicio />;
  }

  if(state.ecraAtual === 'perfil'){
    return <ScreenPerfil/>;
  }

  if (state.ecraAtual === 'amigos') {
    return <ScreenAmigos />;
  }

  if (state.ecraAtual === 'mapa') {
    return <ScreenMapa />;
  }

  if (state.ecraAtual === 'horarioAmigo') {
    return <ScreenHorarioAmigo />;
  }

  return <ScreenInicio />;
};



const App = () => {
  return (
    <AppProvider>
      <Ecras />
    </AppProvider>
  );
};



export default App;

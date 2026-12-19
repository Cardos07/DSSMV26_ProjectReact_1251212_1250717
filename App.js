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
import DetetorPresenca from './src/components/DetetorPresenca';
import useSessao from './src/hooks/useSessao';
import { mudarEcra } from './src/context/Actions';


const Ecras = () => {
  // O Ecras usa o useContext para ler o state que está no AppContext.
  // Quando um ecrã faz dispatch, o React chama o reducer, que devolve o state novo.
  // O React guarda-o e, porque o state mudou, volta a correr os componentes que usam
  // o useContext do AppContext, incluindo o Ecras, que lê o ecraAtual novo e mostra o ecrã certo.
  const { state, dispatch } = useContext(AppContext);
  //AppContext um objeto do React que serve para levar dados
  //de um componente para os componentes que estão dentro dele
  //o useContext procura o Provider do AppContext, uma vez que foi esse o Context que 
  //definimos
  //devolve oque ta dentro do value, mas so aproveitamos o state
  //uma vez que definimos isso nos parenteses
  console.log('Ecras: render: ' + state.ecraAtual);

  // Repõe, guarda, termina e renova a sessão. Fica no Ecras porque ele está sempre aberto.
  useSessao();

  // Botão "voltar" do Android: sem isto fechava a app em qualquer ecrã.
  // No login e no Início deixa sair (devolve false); no horário de um amigo volta aos amigos;
  // nos outros ecrãs volta ao Início (devolve true = "já tratei, não feches").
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
    // Ao mudar de ecrã, tira o "voltar" antigo (que ainda tinha o ecraAtual anterior).
    return () => subscricao.remove();
  }, [state.ecraAtual, dispatch]);

  // A app acabou de abrir: ainda não se sabe se mostra o login ou o Início.
  if (state.ecraAtual === 'abertura') {
    return null;
  }

  if (state.ecraAtual === 'login') {
    //Sempre que o state muda, o React volta a correr o Ecras.
    return <ScreenLogin />;
  }

  // Depois do login, o reducer muda o ecraAtual para 'inicio': mostra as aulas de hoje.
  if (state.ecraAtual === 'inicio') {
    return <ScreenInicio />;
  }

  if(state.ecraAtual === 'perfil'){
    return <ScreenPerfil/>;
  }

  // O menu ☰ manda mudarEcra('amigos'): mostra a lista de amigos.
  if (state.ecraAtual === 'amigos') {
    return <ScreenAmigos />;
  }

  // O separador "Mapa" da barra de baixo: o mapa do campus com os amigos.
  if (state.ecraAtual === 'mapa') {
    return <ScreenMapa />;
  }

  // O botão "Ver horário" de um amigo: as aulas de hoje dele.
  if (state.ecraAtual === 'horarioAmigo') {
    return <ScreenHorarioAmigo />;
  }

  // Ecrã desconhecido: mostra o Início, para nunca ficar um ecrã vazio.
  return <ScreenInicio />;
};

// Corre o detetor de presença na biblioteca só quando há sessão (em qualquer ecrã).
// Não desenha nada: fica ao lado do Ecras dentro do AppProvider para poder usar o state.
const Detetor = () => {
  const { state } = useContext(AppContext);
  if (state.sessao === null) {
    return null;
  }
  return <DetetorPresenca />;
};

const App = () => {
  //definimos a funcao App
  //() metemos aqui dentro oque a função recebe
  //o index.js registou o App como o componente com que a app arranca
  //um componente é uma funcao que devolve aquilo que aparece no ecra
  return (
    //a app precisa de guardar dados que os varios ecras usam
    //O AppProvider é o componente que guarda esses dados num só sítio.
    //Os ecrãs que ficam dentro dele podem ler esses dados e pedir para os mudar.
    //estar dentro de appProvider(store) só dá acesso
    <AppProvider>
      <Ecras />
      <Detetor />
    </AppProvider>
    //para por um componente no ecra
    //escreve-se o nome dele entre < />
    //a app devolveu ecras logo o React desenha os Ecras
    //mas primeiro desenha o AppProvider
  );
};

export default App;

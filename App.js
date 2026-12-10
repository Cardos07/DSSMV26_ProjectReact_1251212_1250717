import { useContext } from 'react';
import { View, Text, StyleSheet } from 'react-native';
import AppProvider from './src/context/AppProvider';
import AppContext from './src/context/AppContext';
import ScreenLogin from './src/screens/ScreenLogin';
import ScreenInicio from './src/screens/ScreenInicio';
import MenuConta from './src/components/MenuConta';
import BarraNavegacao from './src/components/BarraNavegacao';
import ScreenPerfil from './src/screens/ScreenPerfil';
import ScreenAmigos from './src/screens/ScreenAmigos';


const Ecras = () => {
  // O Ecras usa o useContext para ler o state que está no AppContext.
  // Quando um ecrã faz dispatch, o React chama o reducer, que devolve o state novo.
  // O React guarda-o e, porque o state mudou, volta a correr os componentes que usam
  // o useContext do AppContext, incluindo o Ecras, que lê o ecraAtual novo e mostra o ecrã certo.
  const { state } = useContext(AppContext);
  //AppContext um objeto do React que serve para levar dados
  //de um componente para os componentes que estão dentro dele
  //o useContext procura o Provider do AppContext, uma vez que foi esse o Context que 
  //definimos
  //devolve oque ta dentro do value, mas so aproveitamos o state
  //uma vez que definimos isso nos parenteses
  console.log('Ecras: render: ' + state.ecraAtual);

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

  // Os outros ecrãs ainda não existem: por agora fica o texto de teste.
  // Tem o MenuConta para se poder voltar ao Início ou terminar sessão.
  // Tem também a barra Início/Mapa no fundo (o ecrã do Mapa vai precisar dela).
  return (
    <View style={styles.ecra}>
      <View style={styles.container}>
        <View style={styles.menu}>
          <MenuConta />
        </View>
        <Text style={styles.texto}>Mapa do ISEP</Text>
        <Text>Ecrã atual: {state.ecraAtual}</Text>
      </View>
      <BarraNavegacao />
    </View>
  );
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
    </AppProvider>
    //para por um componente no ecra
    //escreve-se o nome dele entre < />
    //a app devolveu ecras logo o React desenha os Ecras
    //mas primeiro desenha o AppProvider
  );
};

const styles = StyleSheet.create({
  // Ecrã todo: em cima o conteúdo (flex: 1), em baixo a barra.
  ecra: {
    flex: 1,
  },
  container: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  // Menu no canto superior direito (abaixo da barra de estado).
  menu: {
    position: 'absolute',
    top: 56, // abaixo da barra de estado (horas, bateria)
    right: 16,
    zIndex: 1,
  },
  texto: {
    fontSize: 24,
    fontWeight: 'bold',
  },
});

export default App;

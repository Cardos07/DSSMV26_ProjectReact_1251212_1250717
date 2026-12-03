import { useContext } from 'react';
import { View, Text, StatusBar, StyleSheet } from 'react-native';
import AppProvider from './src/context/AppProvider';
import AppContext from './src/context/AppContext';
import ScreenLogin from './src/screens/ScreenLogin';
import ScreenInicio from './src/screens/ScreenInicio';
import MenuConta from './src/components/MenuConta';

// Escolhe o ecrã a mostrar a partir do ecraAtual guardado no estado global.
// Os ecrãs reais (Login, Inicio, Amigos, ...) vão para src/screens/.
const Ecras = () => {
  const { state } = useContext(AppContext);
  console.log('Ecras: render: ' + state.ecraAtual);

  // Se o ecrã atual for 'login' (é assim que a app começa), mostra o ecrã de login.
  if (state.ecraAtual === 'login') {
    return <ScreenLogin />;
  }

  // Depois do login, o reducer muda o ecraAtual para 'inicio': mostra as aulas de hoje.
  if (state.ecraAtual === 'inicio') {
    return <ScreenInicio />;
  }

  // Os outros ecrãs ainda não existem: por agora fica o texto de teste.
  // Tem o MenuConta para se poder voltar ao Início ou terminar sessão.
  return (
    <View style={styles.container}>
      <View style={styles.menu}>
        <MenuConta />
      </View>
      <Text style={styles.texto}>Mapa do ISEP</Text>
      <Text>Ecrã atual: {state.ecraAtual}</Text>
    </View>
  );
};

const App = () => {
  return (
    <AppProvider>
      <Ecras />
    </AppProvider>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  // Menu no canto superior direito (abaixo da barra de estado).
  menu: {
    position: 'absolute',
    top: StatusBar.currentHeight + 16,
    right: 16,
    zIndex: 1,
  },
  texto: {
    fontSize: 24,
    fontWeight: 'bold',
  },
});

export default App;

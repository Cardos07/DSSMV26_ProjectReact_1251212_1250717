import { useContext } from 'react';
import { View, Text, StyleSheet } from 'react-native';
import AppProvider from './src/context/AppProvider';
import AppContext from './src/context/AppContext';
import ScreenLogin from './src/screens/ScreenLogin';

// Escolhe o ecrã a mostrar a partir do ecraAtual guardado no estado global.
// Os ecrãs reais (Login, Inicio, Amigos, ...) vão para src/screens/.
const Ecras = () => {
  const { state } = useContext(AppContext);
  console.log('Ecras: render: ' + state.ecraAtual);

  // Se o ecrã atual for 'login' (é assim que a app começa), mostra o ecrã de login.
  if (state.ecraAtual === 'login') {
    return <ScreenLogin />;
  }

  // Os outros ecrãs ainda não existem: por agora fica o texto de teste.
  return (
    <View style={styles.container}>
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
  texto: {
    fontSize: 24,
    fontWeight: 'bold',
  },
});

export default App;

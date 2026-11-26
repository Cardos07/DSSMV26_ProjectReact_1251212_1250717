import { useContext } from 'react';
import { View, Text, StyleSheet } from 'react-native';
import AppProvider from './src/context/AppProvider';
import AppContext from './src/context/AppContext';

// Escolhe o ecrã a mostrar a partir do ecraAtual guardado no estado global.
// Os ecrãs reais (Login, Inicio, Amigos, ...) vão para src/screens/.
const Ecras = () => {
  const { state } = useContext(AppContext);
  console.log('Ecras: render: ' + state.ecraAtual);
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

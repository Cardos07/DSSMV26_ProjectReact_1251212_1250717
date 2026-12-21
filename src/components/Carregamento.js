import { View, Text, StyleSheet } from 'react-native';
import { CORES } from '../config/cores';

// Aparece enquanto se espera pela resposta do Firebase.
// É o mesmo que o NewsLoading da aula (TP13): uma View com um Text lá dentro.
const Carregamento = () => {
  console.log('Carregamento: render');
  return (
    <View style={styles.caixa}>



      {/* ===== Texto "A carregar..." ===== */}
      <Text style={styles.texto}>A carregar...</Text>
      {/* ===== Fim do texto ===== */}



    </View>
  );
};










const styles = StyleSheet.create({
  caixa: {
    padding: 12,
    alignItems: 'center',
  },
  texto: {
    fontSize: 16,
    color: CORES.principal,
  },
});

export default Carregamento;

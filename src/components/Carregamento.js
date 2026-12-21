import { View, Text, StyleSheet } from 'react-native';
import { CORES } from '../config/cores';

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

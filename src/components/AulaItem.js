import { View, Text, StyleSheet } from 'react-native';
import { CORES } from '../config/cores';

const AulaItem = (props) => {
  const { aula } = props;
  console.log('AulaItem: render: ' + aula.disciplina);
  return (
    <View style={styles.cartao}>



      {/* ===== Horas: início e fim da aula ===== */}
      <View style={styles.horas}>
        <Text style={styles.hora}>{aula.horaInicio}</Text>
        <Text style={styles.horaFim}>{aula.horaFim}</Text>
      </View>
      {/* ===== Fim das horas ===== */}



      {/* ===== Disciplina e sala ===== */}
      <View style={styles.info}>
        <Text style={styles.disciplina}>{aula.disciplina}</Text>
        <Text>Sala {aula.sala}</Text>
      </View>
      {/* ===== Fim da disciplina e sala ===== */}



    </View>
  );
};










const styles = StyleSheet.create({
  cartao: {
    flexDirection: 'row',
    borderTopColor: CORES.borda,
    borderTopWidth: 1,
    paddingVertical: 12,
  },
  horas: {
    width: 60,
  },
  hora: {
    fontWeight: 'bold',
    color: CORES.principal,
  },
  horaFim: {
    color: CORES.texto,
  },
  info: {
    flex: 1,
  },
  disciplina: {
    fontWeight: 'bold',
    fontSize: 16,
    color: CORES.texto,
  },
});



export default AulaItem;

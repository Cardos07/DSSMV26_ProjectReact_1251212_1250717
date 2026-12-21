import { View, Text, StyleSheet } from 'react-native';
import { CORES } from '../config/cores';

// Cartão de UMA aula: hora à esquerda; disciplina e sala à direita.
// props.aula -> { disciplina, horaInicio, horaFim, sala } (vem do converterAula do AulasActions.js).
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
  // Cada aula é uma linha dentro do cartão "As tuas aulas" do Início.
  // flexDirection: 'row' -> as horas e a informação ficam lado a lado (e não uma por baixo da outra).
  // borderTopWidth: linha fina por cima de cada aula, para as separar umas das outras.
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
  // flex: 1 -> a informação ocupa o espaço que sobra à direita das horas.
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

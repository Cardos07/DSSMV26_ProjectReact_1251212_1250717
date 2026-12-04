import { View, Text, StyleSheet } from 'react-native';
import { CORES } from '../config/cores';

// Cartão de UMA aula: hora à esquerda; disciplina e sala à direita.
// props.aula -> { disciplina, horaInicio, horaFim, sala } (vem do converterAula do AulasActions.js).
const AulaItem = (props) => {
  const { aula } = props;
  console.log('AulaItem: render: ' + aula.disciplina);
  return (
    <View style={styles.cartao}>
      <View style={styles.horas}>
        <Text style={styles.hora}>{aula.horaInicio}</Text>
        <Text style={styles.horaFim}>{aula.horaFim}</Text>
      </View>
      <View style={styles.info}>
        <Text style={styles.disciplina}>{aula.disciplina}</Text>
        <Text>Sala {aula.sala}</Text>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  // flexDirection: 'row' -> as horas e a informação ficam lado a lado (e não uma por baixo da outra).
  cartao: {
    flexDirection: 'row',
    backgroundColor: CORES.cartao,
    borderColor: CORES.borda,
    borderWidth: 1,
    borderRadius: 8,
    padding: 12,
    marginBottom: 10,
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

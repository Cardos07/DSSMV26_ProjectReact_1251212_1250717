import { View, Text, Image, TouchableOpacity, StyleSheet } from 'react-native';
import { CORES } from '../config/cores';

const AmigoItem = (props) => {
  const { amigo } = props;
  console.log('AmigoItem: render: ' + amigo.nome);

  const inicial = amigo.nome.charAt(0).toUpperCase();

  let conteudoCirculo = <Text style={styles.inicial}>{inicial}</Text>;
  if (props.foto) {
    conteudoCirculo = <Image style={styles.foto} source={{ uri: 'data:image/jpeg;base64,' + props.foto }} />;
  }

  return (
    <View style={styles.cartao}>



      {/* ===== Círculo com a foto do amigo ou a primeira letra do nome ===== */}
      <View style={styles.circulo}>{conteudoCirculo}</View>
      {/* ===== Fim do círculo ===== */}



      {/* ===== Nome e número do amigo ===== */}
      <View style={styles.info}>
        <Text style={styles.nome}>{amigo.nome}</Text>
        <Text style={styles.numero}>{amigo.numero}</Text>
      </View>
      {/* ===== Fim do nome e número ===== */}



      {/* ===== Botão "Horário" ===== */}
      <TouchableOpacity style={styles.botaoRemover} onPress={() => props.onVerHorario(amigo)}>
        <Text style={styles.textoHorario}>Horário</Text>
      </TouchableOpacity>
      {/* ===== Fim do botão "Horário" ===== */}



      {/* ===== Botão "Remover" ===== */}
      <TouchableOpacity
        style={styles.botaoRemover}
        onPress={() => props.onRemover(amigo)}
        disabled={props.bloqueado}>
        <Text style={styles.textoRemover}>Remover</Text>
      </TouchableOpacity>
      {/* ===== Fim do botão "Remover" ===== */}



    </View>
  );
};










const styles = StyleSheet.create({
  cartao: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 10,
    padding: 12,
    borderRadius: 24,
    borderWidth: 1,
    borderColor: CORES.borda,
    backgroundColor: CORES.cartao,
  },
  circulo: {
    width: 54,
    height: 54,
    borderRadius: 27,
    borderWidth: 2,
    borderColor: CORES.vermelho,
    backgroundColor: CORES.fundoFoto,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 10,
    overflow: 'hidden',
  },
  foto: {
    width: '100%',
    height: '100%',
  },
  inicial: {
    fontSize: 22,
    fontWeight: '500',
    color: CORES.vermelho,
  },
  info: {
    flex: 1,
  },
  nome: {
    fontSize: 18,
    color: CORES.texto,
  },
  numero: {
    fontSize: 14,
    color: CORES.texto,
  },
  botaoRemover: {
    paddingVertical: 8,
    paddingHorizontal: 12,
  },
  textoHorario: {
    fontSize: 14,
    fontWeight: '500',
    color: CORES.texto,
  },
  textoRemover: {
    fontSize: 14,
    fontWeight: '500',
    color: CORES.vermelho,
  },
});



export default AmigoItem;

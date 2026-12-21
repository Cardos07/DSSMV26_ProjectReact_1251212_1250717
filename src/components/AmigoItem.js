import { View, Text, Image, TouchableOpacity, StyleSheet } from 'react-native';
import { CORES } from '../config/cores';

// Cartão de UM amigo (como o item_amigo.xml da app Android).
// props.amigo     -> { uid, nome, numero } (vem do converterAmigo do AmigosActions.js).
// props.onRemover -> função do ScreenAmigos, chamada quando se toca em "Remover".
// props.onVerHorario -> função do ScreenAmigos, chamada quando se toca em "Horário".
// props.bloqueado -> true enquanto se está a adicionar/remover (o botão não responde).
// props.foto      -> foto do amigo em base64 (vem do state.fotosAmigos); undefined até chegar.
const AmigoItem = (props) => {
  const { amigo } = props;
  console.log('AmigoItem: render: ' + amigo.nome);

  // Primeira letra do nome, em maiúscula, para o círculo quando não há foto.
  const inicial = amigo.nome.charAt(0).toUpperCase();

  // Dentro do círculo: a foto, se já chegou; senão, a primeira letra.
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
      {/* flex: 1 -> o nome e o número ocupam o espaço que sobra no meio. */}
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
      {/* () => props.onRemover(amigo): ao tocar, entrega ao ScreenAmigos o amigo deste cartão. */}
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
  // Cartão branco com borda e cantos de 24 (bg_campus_card.xml); flexDirection 'row' -> tudo lado a lado.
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
  // Círculo de 54 (como a foto do amigo no Android), com borda vermelha.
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
  // A foto enche o círculo; o overflow 'hidden' do círculo corta os cantos.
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

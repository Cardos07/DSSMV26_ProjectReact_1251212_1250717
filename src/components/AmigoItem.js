import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { CORES } from '../config/cores';

// Cartão de UM amigo (como o item_amigo.xml da app Android).
// props.amigo     -> { uid, nome, numero } (vem do converterAmigo do AmigosActions.js).
// props.onRemover -> função do ScreenAmigos, chamada quando se toca em "Remover".
// props.bloqueado -> true enquanto se está a adicionar/remover (o botão não responde).
const AmigoItem = (props) => {
  const { amigo } = props;
  console.log('AmigoItem: render: ' + amigo.nome);

  // Primeira letra do nome, em maiúscula, para o círculo (no lugar da foto).
  const inicial = amigo.nome.charAt(0).toUpperCase();

  return (
    <View style={styles.cartao}>
      <View style={styles.circulo}>
        <Text style={styles.inicial}>{inicial}</Text>
      </View>

      {/* flex: 1 -> o nome e o número ocupam o espaço que sobra no meio. */}
      <View style={styles.info}>
        <Text style={styles.nome}>{amigo.nome}</Text>
        <Text style={styles.numero}>{amigo.numero}</Text>
      </View>

      {/* () => props.onRemover(amigo): ao tocar, entrega ao ScreenAmigos o amigo deste cartão. */}
      <TouchableOpacity
        style={styles.botaoRemover}
        onPress={() => props.onRemover(amigo)}
        disabled={props.bloqueado}>
        <Text style={styles.textoRemover}>Remover</Text>
      </TouchableOpacity>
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
  textoRemover: {
    fontSize: 14,
    fontWeight: '500',
    color: CORES.vermelho,
  },
});

export default AmigoItem;

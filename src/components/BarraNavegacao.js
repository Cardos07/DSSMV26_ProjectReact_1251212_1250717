import { useContext } from 'react';
import { View, Text, Image, TouchableOpacity, StyleSheet } from 'react-native';
import AppContext from '../context/AppContext';
import { mudarEcra } from '../context/Actions';
import { CORES } from '../config/cores';

// Barra de baixo com os botões Início e Mapa (como a do activity_menu_principal.xml da app Android).
// Está em components porque é usada em mais do que um ecrã (Início e, depois, Mapa).
const BarraNavegacao = () => {
  // Só precisa do dispatch para mudar de ecrã (como o MenuConta).
  const { dispatch } = useContext(AppContext);
  console.log('BarraNavegacao: render');

  return (
    <View style={styles.barra}>



      {/* ===== Botão Início ===== */}
      {/* Cada botão manda a action mudarEcra ao reducer, que muda o ecraAtual. */}
      <TouchableOpacity style={styles.botao} onPress={() => dispatch(mudarEcra('inicio'))}>
        <Image style={styles.icone} source={require('../../assets/images/icone_inicio.png')} />
        <Text style={styles.texto}>Início</Text>
      </TouchableOpacity>
      {/* ===== Fim do botão Início ===== */}



      {/* ===== Botão Mapa ===== */}
      <TouchableOpacity
        style={[styles.botao, styles.segundoBotao]}
        onPress={() => dispatch(mudarEcra('mapa'))}>
        <Image style={styles.icone} source={require('../../assets/images/icone_mapa.png')} />
        <Text style={styles.texto}>Mapa</Text>
      </TouchableOpacity>
      {/* ===== Fim do botão Mapa ===== */}



    </View>
  );
};










const styles = StyleSheet.create({
  // Faixa branca no fundo do ecrã, com sombra por cima (elevation 8, como no Android).
  barra: {
    flexDirection: 'row',
    paddingHorizontal: 24,
    paddingVertical: 14,
    backgroundColor: CORES.cartao,
    elevation: 8,
  },
  // flex: 1 -> os dois botões dividem a largura ao meio.
  // flexDirection: 'row' -> ícone e texto lado a lado.
  botao: {
    flex: 1,
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    minHeight: 56,
    borderRadius: 18,
    backgroundColor: CORES.branco,
    elevation: 2,
  },
  segundoBotao: {
    marginLeft: 12,
  },
  icone: {
    width: 24,
    height: 24,
    marginRight: 8,
  },
  texto: {
    fontSize: 14,
    color: CORES.texto,
  },
});

export default BarraNavegacao;

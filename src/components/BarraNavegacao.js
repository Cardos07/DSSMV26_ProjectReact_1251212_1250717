import { useContext } from 'react';
import { View, Text, Image, TouchableOpacity, StyleSheet } from 'react-native';
import AppContext from '../context/AppContext';
import { mudarEcra } from '../context/Actions';
import { CORES } from '../config/cores';

const BarraNavegacao = () => {
  const { dispatch } = useContext(AppContext);
  console.log('BarraNavegacao: render');

  return (
    <View style={styles.barra}>



      {/* ===== Botão Início ===== */}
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
  barra: {
    flexDirection: 'row',
    paddingHorizontal: 24,
    paddingVertical: 14,
    backgroundColor: CORES.cartao,
    elevation: 8,
  },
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

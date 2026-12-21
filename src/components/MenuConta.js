import { useState, useContext } from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import AppContext from '../context/AppContext';
import { logout, mudarEcra } from '../context/Actions';
import { CORES } from '../config/cores';


const MenuConta = () => {

  const [aberto, setAberto] = useState(false);

  const { dispatch } = useContext(AppContext);
  console.log('MenuConta: render: aberto:' + aberto);

  const escolher = (acao) => {
    console.log('MenuConta: escolheu ' + acao.type);

    setAberto(false);
    dispatch(acao);
  };

  return (
    <View>



      {/* ===== Botão do menu (☰) ===== */}
      <TouchableOpacity style={styles.botao} onPress={() => setAberto(!aberto)}>
        <Text style={styles.icone}>☰</Text>
      </TouchableOpacity>
      {/* ===== Fim do botão do menu ===== */}



      {/* ===== Lista de opções: só aparece se aberto for true ===== */}
      {aberto && (
        <View style={styles.menu}>



          {/* ===== Opção Início ===== */}
          <TouchableOpacity style={styles.opcao} onPress={() => escolher(mudarEcra('inicio'))}>
            <Text style={styles.textoOpcao}>Início</Text>
          </TouchableOpacity>
          {/* ===== Fim da opção Início ===== */}



          {/* ===== Opção Perfil ===== */}
          <TouchableOpacity style={styles.opcao} onPress={() => escolher(mudarEcra('perfil'))}>
            <Text style={styles.textoOpcao}>Perfil</Text>
          </TouchableOpacity>
          {/* ===== Fim da opção Perfil ===== */}



          {/* ===== Opção Amigos ===== */}
          <TouchableOpacity style={styles.opcao} onPress={() => escolher(mudarEcra('amigos'))}>
            <Text style={styles.textoOpcao}>Amigos</Text>
          </TouchableOpacity>
          {/* ===== Fim da opção Amigos ===== */}



          {/* ===== Opção "Terminar sessão" ===== */}
          <TouchableOpacity style={styles.opcao} onPress={() => escolher(logout())}>
            <Text style={styles.textoSair}>Terminar sessão</Text>
          </TouchableOpacity>
          {/* ===== Fim da opção "Terminar sessão" ===== */}



        </View>
      )}
      {/* ===== Fim da lista de opções ===== */}



    </View>
  );
};










const styles = StyleSheet.create({
  botao: {
    width: 48,
    height: 48,
    backgroundColor: CORES.branco,
    justifyContent: 'center',
    alignItems: 'center',
  },
  icone: {
    fontSize: 24,
    color: CORES.texto,
  },
  menu: {
    position: 'absolute',
    top: 48,
    right: 0,
    width: 180,
    backgroundColor: CORES.cartao,
    borderColor: CORES.borda,
    borderWidth: 1,
    borderRadius: 8,
    elevation: 6,
  },
  opcao: {
    paddingVertical: 12,
    paddingHorizontal: 16,
  },
  textoOpcao: {
    fontSize: 16,
    color: CORES.texto,
  },
  textoSair: {
    fontSize: 16,
    color: CORES.vermelho,
  },
});



export default MenuConta;

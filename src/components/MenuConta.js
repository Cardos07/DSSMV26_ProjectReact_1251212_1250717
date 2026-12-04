import { useState, useContext } from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import AppContext from '../context/AppContext';
import { logout, mudarEcra } from '../context/Actions';
import { CORES } from '../config/cores';

// Botão ☰ no canto do ecrã que abre um pequeno menu (como o PopupMenu do MenuConta.java da app Android).
// Opções: Início, Perfil, Amigos e Terminar sessão.
const MenuConta = () => {
  // aberto -> true quando o menu está a aparecer. É estado LOCAL (useState): só este componente precisa dele.
  const [aberto, setAberto] = useState(false);

  // Só precisa do dispatch, para mudar de ecrã ou terminar a sessão.
  const { dispatch } = useContext(AppContext);
  console.log('MenuConta: render: aberto:' + aberto);

  // Fecha o menu e envia a ação escolhida ao reducer.
  const escolher = (acao) => {
    console.log('MenuConta: escolheu ' + acao.type);
    setAberto(false);
    dispatch(acao);
  };

  return (
    <View>
      {/* Cada toque no botão troca o aberto: false -> true -> false ... */}
      <TouchableOpacity style={styles.botao} onPress={() => setAberto(!aberto)}>
        <Text style={styles.icone}>☰</Text>
      </TouchableOpacity>

      {/* Renderização condicional: o menu só aparece se aberto for true. */}
      {aberto && (
        <View style={styles.menu}>
          <TouchableOpacity style={styles.opcao} onPress={() => escolher(mudarEcra('inicio'))}>
            <Text style={styles.textoOpcao}>Início</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.opcao} onPress={() => escolher(mudarEcra('perfil'))}>
            <Text style={styles.textoOpcao}>Perfil</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.opcao} onPress={() => escolher(mudarEcra('amigos'))}>
            <Text style={styles.textoOpcao}>Amigos</Text>
          </TouchableOpacity>
          {/* logout(): o reducer apaga a sessão e volta ao ecrã de login. */}
          <TouchableOpacity style={styles.opcao} onPress={() => escolher(logout())}>
            <Text style={styles.textoSair}>Terminar sessão</Text>
          </TouchableOpacity>
        </View>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  botao: {
    padding: 8,
  },
  icone: {
    fontSize: 26,
    color: CORES.principal,
  },
  // position: 'absolute' -> o menu fica POR CIMA do resto do ecrã, colado por baixo do botão.
  // elevation: sombra no Android (e faz o menu ficar à frente da lista).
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

import { useState, useContext } from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import AppContext from '../context/AppContext';
import { logout, mudarEcra } from '../context/Actions';
import { CORES } from '../config/cores';


const MenuConta = () => {

  const [aberto, setAberto] = useState(false);
  //useState: guarda um valor dentro do componente e volta a desenhá-lo quando esse valor muda.
  //const [valor, setValor] = useState(valorInicial);
  //setValor(novo)
  //O React guarda o valor novo no valor,
  //usamos useState porque apenas o MenuConta precisa de saber se ta aberto ou nao

  const { dispatch } = useContext(AppContext);
  //Aqui nao recebemos state porque o MenuConta nao precisa de nada da store
  console.log('MenuConta: render: aberto:' + aberto);

  // Função chamada quando se toca numa opção do menu; recebe a action dessa opção.
  const escolher = (acao) => {
    // Ao escolher uma opção, vai-se para esse ecrã, por isso fecha-se o menu.
    console.log('MenuConta: escolheu ' + acao.type);

    setAberto(false);
    // Manda a action ao reducer (ex.: mudarEcra('perfil') → ecraAtual passa a 'perfil').
    dispatch(acao);
  };


  return (
    <View>



      {/* ===== Botão do menu (☰) ===== */}
      {/* Cada toque no botão troca o aberto: false -> true -> false ... */}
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
          {/* TouchableOpacity: área que se pode tocar.
              onPress={() => ...}: o que corre quando se toca.
              <Text>: o texto que aparece na opção. */}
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
          {/* logout(): o reducer apaga a sessão e volta ao ecrã de login. */}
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
  // Quadrado branco de 48, como o botão do menu da app Android.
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

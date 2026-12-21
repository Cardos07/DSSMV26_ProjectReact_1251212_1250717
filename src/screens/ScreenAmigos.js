import { useState, useContext, useEffect } from 'react';
import { View, Text, TextInput, TouchableOpacity, ScrollView, StyleSheet } from 'react-native';
import Carregamento from '../components/Carregamento';
import AppContext from '../context/AppContext';
import { fetchAmigos, fetchAmigosStarted, adicionarAmigo, removerAmigo, alterarAmigosStarted, alterarAmigosFailure } from '../context/AmigosActions';
import { abrirHorarioAmigo } from '../context/HorarioAmigoActions';
import { fetchFotoAmigo } from '../context/FotoActions';
import AmigoItem from '../components/AmigoItem';
import MenuConta from '../components/MenuConta';
import { CORES } from '../config/cores';

// Ecrã Amigos: ver, adicionar e remover amigos.
const ScreenAmigos = () => {
  // Estado global e dispatch da store.
  const { state, dispatch } = useContext(AppContext);
  const { loading, error, data, aviso, mensagem, alterando } = state.amigos;
  //O data é a lista dos teus amigos.



  // Número escrito na caixa (só este ecrã o usa).
  const [numero, setNumero] = useState('');
  console.log('ScreenAmigos: render: loading:' + loading + ', amigos:' + data.length);



  // Pede a lista de amigos ao servidor.
  const fetchData = () => {
    dispatch(fetchAmigosStarted());
    fetchAmigos(state.sessao.uid, state.sessao.idToken, dispatch);
  };



  // Sem o useEffect, o pedido repetia-se sem parar: chegam os amigos -> o state muda -> o ecrã redesenha-se -> volta a pedir.
  useEffect(() => {
    console.log('ScreenAmigos: useEffect: pede os amigos');
    fetchData();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);



  // Quando a lista de amigos chega (o data muda), pede a foto de cada amigo.
  // [data] -> o useEffect só corre quando o data muda.
  useEffect(() => {
    // amigo -> nome dado a cada elemento do data (1.º o Rui, depois a Ana).
    // Para cada amigo, o fetchFotoAmigo pede ao servidor a foto dele (pelo amigo.uid).
    data.forEach((amigo) => fetchFotoAmigo(amigo.uid, state.sessao.idToken, dispatch));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [data]);



  // Botão "Adicionar": verifica o número e pede ao servidor para juntar o amigo.
  const adicionar = () => {
    const numeroLimpo = numero.trim();
    console.log('ScreenAmigos: adicionar: ' + numeroLimpo);

    if (!temSeteDigitos(numeroLimpo)) {
      dispatch(alterarAmigosFailure('O número deve ter exatamente 7 dígitos.'));
      return;
    }
    if (numeroLimpo === state.sessao.numero) {
      dispatch(alterarAmigosFailure('Não podes adicionar-te a ti próprio.'));
      return;
    }
    // Já é amigo se algum amigo da lista tiver este número.
    if (data.filter((amigo) => amigo.numero === numeroLimpo).length > 0) {
      dispatch(alterarAmigosFailure('Este aluno já é teu amigo.'));
      return;
    }

    dispatch(alterarAmigosStarted());
    adicionarAmigo(state.sessao, numeroLimpo, dispatch);
    setNumero('');
  };



  // Botão "Remover" de um cartão: pede ao servidor para tirar esse amigo.
  const remover = (amigo) => {
    console.log('ScreenAmigos: remover: ' + amigo.numero);
    dispatch(alterarAmigosStarted());
    removerAmigo(state.sessao, amigo, dispatch);
  };



  // Botão "Horário" de um cartão: abre o horário desse amigo.
  const verHorario = (amigo) => dispatch(abrirHorarioAmigo(amigo));



  // Desenha o cartão de cada amigo no ecrã: faz um AmigoItem para cada amigo do data.
  // A foto entra como prop de cada AmigoItem.
  //
  // Corre sempre que o ecrã Amigos é desenhado, porque é chamada no return:
  // 1. O ecrã abre: a lista() corre, mas o data está vazio e não há cartões.
  // 2. O Firebase responde: o reducer põe os amigos no data.
  // 3. O state mudou: o ecrã redesenha-se, a lista() volta a correr e faz os cartões.
  //
  // O ecrã redesenha-se porque o ScreenAmigos ficou registado no Provider com o useContext:
  // o React volta a correr quem está registado, para não mostrar dados velhos.
  const lista = () => {
    if (loading) {
      return <Carregamento />;
    }
    if (error !== null) {
      return <Text style={styles.erro}>{error}</Text>;
    }
    if (data.length === 0) {
      return <Text style={styles.texto}>Ainda não adicionaste amigos.</Text>;
    }
    // Um cartão (AmigoItem) por cada amigo.
    return data.map((amigo) => (
      //O data é a lista dos teus amigos.
      //fomos buscar ao state na linha 16 deste mesmo ficheiro
      <AmigoItem
        key={amigo.uid}
        amigo={amigo}
        onRemover={remover}
        onVerHorario={verHorario}
        bloqueado={alterando}
        foto={state.fotosAmigos[amigo.uid]}
      />
    ));
  };





  // true se o texto tiver 7 caracteres e todos forem algarismos.
  function temSeteDigitos(texto) {
    if (texto.length !== 7) {
      return false;
    }
    for (let i = 0; i < texto.length; i++) {
      if (texto[i] < '0' || texto[i] > '9') {
        return false;
      }
    }
    return true;
  }



  // Texto do botão "Adicionar": muda enquanto o servidor guarda.
  let textoBotao = 'Adicionar';
  if (alterando) {
    textoBotao = 'A guardar...';
  }


  


  return (
    <View style={styles.ecra}>



      {/* ===== Botão do menu ===== */}
      <View style={styles.cabecalho}>
        <MenuConta />
      </View>
      {/* ===== Fim do botão do menu ===== */}



      {/* ===== Zona que desliza (ScrollView): título, cartão "Adicionar amigo" e cartões dos amigos ===== */}
      <ScrollView contentContainerStyle={styles.conteudo}>



        {/* ===== Título ===== */}
        <Text style={styles.titulo}>Os teus amigos</Text>
        {/* ===== Fim do título ===== */}



        {/* ===== Cartão "Adicionar amigo" ===== */}
        <View style={styles.cartao}>
          <Text style={styles.subtitulo}>Adicionar amigo</Text>



          {/* ===== Caixa do número ===== */}
          <TextInput
            style={styles.caixa}
            placeholder="Número de estudante do amigo"
            placeholderTextColor={CORES.texto}
            keyboardType="number-pad"
            maxLength={7}
            value={numero}
            onChangeText={setNumero}
            editable={!alterando}
          />
          {/* ===== Fim da caixa do número ===== */}



          {/* ===== Botão "Adicionar" ===== */}
          <TouchableOpacity style={styles.botao} onPress={adicionar} disabled={alterando}>
            <Text style={styles.textoBotao}>{textoBotao}</Text>
          </TouchableOpacity>
          {/* ===== Fim do botão "Adicionar" ===== */}



          {/* ===== Aviso de erro ===== */}
          {aviso !== null && <Text style={styles.erro}>{aviso}</Text>}
          {/* ===== Fim do aviso de erro ===== */}



          {/* ===== Mensagem de sucesso ===== */}
          {mensagem !== null && <Text style={styles.sucesso}>{mensagem}</Text>}
          {/* ===== Fim da mensagem de sucesso ===== */}



        </View>
        {/* ===== Fim do cartão "Adicionar amigo" ===== */}



        {/* ===== Cartões dos amigos: a lista() devolve um AmigoItem por amigo ===== */}
        <View style={styles.lista}>{lista()}</View>
        {/* ===== Fim dos cartões dos amigos ===== */}



      </ScrollView>
      {/* ===== Fim da zona que desliza ===== */}



    </View>
  );
};










const styles = StyleSheet.create({
  ecra: {
    flex: 1,
    backgroundColor: CORES.fundo,
    paddingTop: 40, // espaço para a barra de estado (horas, bateria)
  },
  // justifyContent: 'flex-end' -> o botão do menu fica encostado à direita.
  cabecalho: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    paddingHorizontal: 24,
    paddingTop: 20,
    zIndex: 1,
  },
  conteudo: {
    paddingHorizontal: 24,
    paddingBottom: 24,
  },
  titulo: {
    marginTop: 28,
    fontSize: 28,
    fontWeight: '500',
    color: CORES.texto,
  },
  // Cartão branco com borda e cantos de 24 (bg_campus_card.xml).
  cartao: {
    marginTop: 24,
    padding: 20,
    borderRadius: 24,
    borderWidth: 1,
    borderColor: CORES.borda,
    backgroundColor: CORES.cartao,
  },
  subtitulo: {
    fontSize: 18,
    fontWeight: '500',
    color: CORES.texto,
  },
  // Caixa de texto com fundo claro e cantos de 14 (bg_campus_input.xml), igual à do login.
  caixa: {
    marginTop: 8,
    minHeight: 56,
    padding: 16,
    fontSize: 16,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: CORES.branco,
    backgroundColor: CORES.fundo,
    color: CORES.texto,
  },
  // Botão vermelho "Adicionar", com texto branco (como no Android).
  botao: {
    marginTop: 12,
    minHeight: 52,
    borderRadius: 16,
    backgroundColor: CORES.vermelho,
    justifyContent: 'center',
    alignItems: 'center',
  },
  textoBotao: {
    fontSize: 16,
    fontWeight: '500',
    color: CORES.branco,
  },
  erro: {
    marginTop: 12,
    padding: 12,
    borderRadius: 12,
    backgroundColor: CORES.fundoErro,
    color: CORES.texto,
  },
  // Igual à caixa do erro, mas com fundo verde claro e texto verde.
  sucesso: {
    marginTop: 12,
    padding: 12,
    borderRadius: 12,
    backgroundColor: CORES.fundoSucesso,
    color: CORES.principal,
  },
  lista: {
    marginTop: 24,
  },
  texto: {
    fontSize: 15,
    color: CORES.texto,
  },
});

export default ScreenAmigos;

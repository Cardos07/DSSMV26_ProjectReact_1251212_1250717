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

const ScreenAmigos = () => {
  const { state, dispatch } = useContext(AppContext);
  const { loading, error, data, aviso, mensagem, alterando } = state.amigos;

  const [numero, setNumero] = useState('');
  console.log('ScreenAmigos: render: loading:' + loading + ', amigos:' + data.length);

  const fetchData = () => {
    dispatch(fetchAmigosStarted());
    fetchAmigos(state.sessao.uid, state.sessao.idToken, dispatch);
  };

  useEffect(() => {
    console.log('ScreenAmigos: useEffect: pede os amigos');
    fetchData();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    data.forEach((amigo) => fetchFotoAmigo(amigo.uid, state.sessao.idToken, dispatch));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [data]);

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
    if (data.filter((amigo) => amigo.numero === numeroLimpo).length > 0) {
      dispatch(alterarAmigosFailure('Este aluno já é teu amigo.'));
      return;
    }

    dispatch(alterarAmigosStarted());
    adicionarAmigo(state.sessao, numeroLimpo, dispatch);
    setNumero('');
  };

  const remover = (amigo) => {
    console.log('ScreenAmigos: remover: ' + amigo.numero);
    dispatch(alterarAmigosStarted());
    removerAmigo(state.sessao, amigo, dispatch);
  };

  const verHorario = (amigo) => dispatch(abrirHorarioAmigo(amigo));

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
    return data.map((amigo) => (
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
    paddingTop: 40,
  },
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

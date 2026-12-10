import { useState, useContext, useEffect } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  ScrollView,
  StyleSheet,
} from 'react-native';
import Carregamento from '../components/Carregamento';
import AppContext from '../context/AppContext';
import {
  fetchAmigos,
  fetchAmigosStarted,
  adicionarAmigo,
  removerAmigo,
  alterarAmigosStarted,
  alterarAmigosFailure,
} from '../context/AmigosActions';
import AmigoItem from '../components/AmigoItem';
import MenuConta from '../components/MenuConta';
import { CORES } from '../config/cores';

// Devolve true se o texto tiver exatamente 7 caracteres e todos forem algarismos (igual ao do LoginForm).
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

// Ecrã Amigos: lista de amigos, adicionar (C) e remover (D).
// Disposição igual à do activity_amigos.xml da app Android.
const ScreenAmigos = () => {
  // Vai buscar à store o estado global e o dispatch (como no ScreenInicio).
  const { state, dispatch } = useContext(AppContext);
  const { loading, error, data, aviso, mensagem, alterando } = state.amigos;

  // Número escrito na caixa. Só este ecrã precisa dele, por isso fica num useState (como no LoginForm).
  const [numero, setNumero] = useState('');
  console.log('ScreenAmigos: render: loading:' + loading + ', amigos:' + data.length);

  // Avisa que o pedido começou e pede a lista. O uid e o idToken vêm da sessão do login.
  const fetchData = () => {
    dispatch(fetchAmigosStarted());
    fetchAmigos(state.sessao.uid, state.sessao.idToken, dispatch);
  };

  // useEffect com [] -> pede a lista só UMA vez, quando o ecrã aparece (como no Início).
  useEffect(() => {
    console.log('ScreenAmigos: useEffect: pede os amigos');
    fetchData();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Chamada quando se carrega em "Adicionar".
  const adicionar = () => {
    const numeroLimpo = numero.trim();
    console.log('ScreenAmigos: adicionar: ' + numeroLimpo);

    // Mesmas regras da app Android, verificadas antes de ir ao Firebase.
    if (!temSeteDigitos(numeroLimpo)) {
      dispatch(alterarAmigosFailure('O número deve ter exatamente 7 dígitos.'));
      return;
    }
    if (numeroLimpo === state.sessao.numero) {
      dispatch(alterarAmigosFailure('Não podes adicionar-te a ti próprio.'));
      return;
    }
    // .filter(): fica só com os amigos que têm este número. Se a lista não ficar vazia, já é amigo.
    if (data.filter((amigo) => amigo.numero === numeroLimpo).length > 0) {
      dispatch(alterarAmigosFailure('Este aluno já é teu amigo.'));
      return;
    }

    dispatch(alterarAmigosStarted());
    adicionarAmigo(state.sessao, numeroLimpo, dispatch);
    setNumero(''); // limpa a caixa
  };

  // Chamada pelo AmigoItem quando se toca em "Remover" (recebe o amigo desse cartão).
  const remover = (amigo) => {
    console.log('ScreenAmigos: remover: ' + amigo.numero);
    dispatch(alterarAmigosStarted());
    removerAmigo(state.sessao, amigo, dispatch);
  };

  // Renderização condicional (como no T13): o que aparece depende do estado do pedido.
  const lista = () => {
    if (loading === true) {
      return <Carregamento />;
    } else {
      if (error !== null) {
        return <Text style={styles.erro}>{error}</Text>;
      } else {
        if (data.length > 0) {
          // Um AmigoItem por cada amigo. key: valor único de cada elemento (o uid do amigo).
          // onRemover={remover}: entrega ao cartão a função que remove o amigo.
          return data.map((amigo) => (
            <AmigoItem key={amigo.uid} amigo={amigo} onRemover={remover} bloqueado={alterando} />
          ));
        } else {
          return <Text style={styles.texto}>Ainda não adicionaste amigos.</Text>;
        }
      }
    }
  };

  return (
    <View style={styles.ecra}>
      {/* Cabeçalho: só o botão do menu, encostado à direita (fora do ScrollView, como no Início). */}
      <View style={styles.cabecalho}>
        <MenuConta />
      </View>

      <ScrollView contentContainerStyle={styles.conteudo}>
        <Text style={styles.titulo}>Os teus amigos</Text>

        {/* Cartão "Adicionar amigo": caixa do número e botão vermelho. */}
        <View style={styles.cartao}>
          <Text style={styles.subtitulo}>Adicionar amigo</Text>
          {/* value={numero}: a caixa mostra sempre o que está no useState (assim o setNumero('') limpa-a). */}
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
          <TouchableOpacity style={styles.botao} onPress={adicionar} disabled={alterando}>
            {alterando ? (
              <Text style={styles.textoBotao}>A guardar...</Text>
            ) : (
              <Text style={styles.textoBotao}>Adicionar</Text>
            )}
          </TouchableOpacity>

          {/* Aviso do adicionar/remover, se houver (caixa rosa). */}
          {aviso !== null && <Text style={styles.erro}>{aviso}</Text>}
          {/* Mensagem de sucesso, se houver (caixa verde). */}
          {mensagem !== null && <Text style={styles.sucesso}>{mensagem}</Text>}
        </View>

        <View style={styles.lista}>{lista()}</View>
      </ScrollView>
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

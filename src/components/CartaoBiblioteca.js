import { useContext, useEffect } from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import AppContext from '../context/AppContext';
import { fetchLotacao, fetchLotacaoStarted, permissaoLocalizacao } from '../context/BibliotecaActions';
import { temPermissaoLocalizacao, pedirPermissaoLocalizacao } from '../helper/PermissaoLocalizacao';
import useAppAtiva from '../hooks/useAppAtiva';
import { CORES } from '../config/cores';

// Cartão "Biblioteca" do Início: quantas pessoas estão lá agora (como o da app Android).
// A lotação vem das presenças que o useDetetorPresenca de cada aluno envia;
// por isso, sem a localização precisa (precisa para ver o Wi-Fi), o cartão pede-a primeiro.
const CartaoBiblioteca = () => {
  const { state, dispatch } = useContext(AppContext);
  const { error, total, permissao } = state.biblioteca;
  const appAtiva = useAppAtiva();
  console.log('CartaoBiblioteca: render: permissao:' + permissao + ', total:' + total);

  // Sempre que a app volta para a frente, confirma a permissão
  // (o aluno pode tê-la tirado ou dado nas definições do telemóvel enquanto estava fora).
  useEffect(() => {
    if (appAtiva) {
      temPermissaoLocalizacao().then((tem) => dispatch(permissaoLocalizacao(tem)));
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [appAtiva]);

  // Com permissão, pede a lotação logo ao abrir. Depois é o detetor que a atualiza no fim de cada ciclo.
  useEffect(() => {
    if (permissao === true) {
      dispatch(fetchLotacaoStarted());
      fetchLotacao(state.sessao.idToken, dispatch);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [permissao]);

  // Botão "Ativar localização": mostra a janela do Android e guarda a resposta no state.
  const ativar = () => {
    pedirPermissaoLocalizacao().then((dada) => dispatch(permissaoLocalizacao(dada)));
  };

  // O texto depende do estado (renderização condicional, como nas aulas).
  const texto = () => {
    if (permissao === false) {
      return 'Para ver a lotação da biblioteca, ativa a localização precisa.';
    }
    if (error !== null) {
      return 'Lotação indisponível.';
    }
    if (permissao === null || total === null) {
      return 'A carregar a lotação…';
    }
    if (total === 1) {
      return '1 pessoa neste momento';
    }
    return total + ' pessoas neste momento';
  };

  return (
    <View style={styles.cartao}>



      {/* ===== Título "Biblioteca" ===== */}
      <Text style={styles.titulo}>Biblioteca</Text>
      {/* ===== Fim do título ===== */}



      {/* ===== Texto com a lotação ou o motivo de não haver lotação ===== */}
      <Text style={styles.texto}>{texto()}</Text>
      {/* ===== Fim do texto ===== */}



      {/* ===== Botão "Ativar localização": só aparece quando falta a permissão ===== */}
      {permissao === false && (
        <TouchableOpacity style={styles.botao} onPress={ativar}>
          <Text style={styles.textoBotao}>Ativar localização</Text>
        </TouchableOpacity>
      )}
      {/* ===== Fim do botão "Ativar localização" ===== */}



    </View>
  );
};










const styles = StyleSheet.create({
  // Cartão branco com borda e cantos de 24 (bg_campus_card.xml), 16 abaixo do das aulas.
  cartao: {
    marginTop: 16,
    padding: 20,
    borderRadius: 24,
    borderWidth: 1,
    borderColor: CORES.borda,
    backgroundColor: CORES.cartao,
  },
  titulo: {
    fontSize: 18,
    fontWeight: '500',
    color: CORES.texto,
  },
  texto: {
    marginTop: 6,
    fontSize: 15,
    color: CORES.texto,
  },
  // Botão sem fundo, encostado à direita (borderlessButtonStyle do Android).
  botao: {
    alignSelf: 'flex-end',
    paddingVertical: 10,
    paddingHorizontal: 12,
  },
  textoBotao: {
    fontSize: 14,
    fontWeight: '500',
    color: CORES.principal,
  },
});

export default CartaoBiblioteca;

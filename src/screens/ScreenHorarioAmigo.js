import { useContext, useEffect } from 'react';
import { View, Text, TouchableOpacity, ScrollView, StyleSheet } from 'react-native';
import Carregamento from '../components/Carregamento';
import AppContext from '../context/AppContext';
import { mudarEcra } from '../context/Actions';
import { fetchHorarioAmigo, fetchHorarioAmigoStarted } from '../context/HorarioAmigoActions';
import MenuConta from '../components/MenuConta';
import { CORES } from '../config/cores';

const ScreenHorarioAmigo = () => {
  const { state, dispatch } = useContext(AppContext);
  const { amigo, loading, error, data } = state.horarioAmigo;
  console.log('ScreenHorarioAmigo: render: loading:' + loading + ', aulas:' + data.length);

  useEffect(() => {
    if (amigo !== null) {
      dispatch(fetchHorarioAmigoStarted());
      fetchHorarioAmigo(amigo.uid, state.sessao.idToken, dispatch);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const voltar = () => dispatch(mudarEcra('amigos'));

  const conteudo = () => {
    if (loading === true) {
      return <Carregamento />;
    }
    if (error !== null) {
      return <Text style={styles.texto}>{error}</Text>;
    }
    if (data.length === 0) {
      return <Text style={styles.texto}>Este amigo não tem aulas hoje.</Text>;
    }
    return data.map((aula) => (
      <Text key={aula.id} style={styles.texto}>
        {aula.horaInicio}–{aula.horaFim} {aula.disciplina} ({aula.sala})
      </Text>
    ));
  };

  return (
    <View style={styles.ecra}>



      {/* ===== Cabeçalho: seta para voltar e botão do menu ===== */}
      <View style={styles.cabecalho}>



        {/* ===== Botão voltar (seta) ===== */}
        <TouchableOpacity style={styles.botaoVoltar} onPress={voltar}>
          <Text style={styles.seta}>←</Text>
        </TouchableOpacity>
        {/* ===== Fim do botão voltar ===== */}



        {/* ===== Botão do menu ===== */}
        <MenuConta />
        {/* ===== Fim do botão do menu ===== */}



      </View>
      {/* ===== Fim do cabeçalho ===== */}



      {/* ===== Título: "AULAS DE HOJE" e nome do amigo ===== */}
      <Text style={styles.rotulo}>AULAS DE HOJE</Text>
      <Text style={styles.titulo}>{amigo !== null ? amigo.nome : ''}</Text>
      {/* ===== Fim do título ===== */}



      {/* ===== Cartão com as aulas de hoje do amigo ===== */}
      <ScrollView style={styles.scroll}>
        <View style={styles.cartao}>{conteudo()}</View>
      </ScrollView>
      {/* ===== Fim do cartão com as aulas ===== */}



    </View>
  );
};










const styles = StyleSheet.create({
  ecra: {
    flex: 1,
    backgroundColor: CORES.fundo,
    paddingTop: 40,
    paddingHorizontal: 24,
  },
  cabecalho: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingTop: 20,
    zIndex: 1,
  },
  botaoVoltar: {
    width: 48,
    height: 48,
    backgroundColor: CORES.branco,
    justifyContent: 'center',
    alignItems: 'center',
  },
  seta: {
    fontSize: 22,
    color: CORES.texto,
  },
  rotulo: {
    marginTop: 28,
    fontSize: 15,
    color: CORES.texto,
  },
  titulo: {
    marginTop: 4,
    fontSize: 28,
    fontWeight: '500',
    color: CORES.texto,
  },
  scroll: {
    flex: 1,
    marginTop: 24,
  },
  cartao: {
    padding: 20,
    borderRadius: 24,
    borderWidth: 1,
    borderColor: CORES.borda,
    backgroundColor: CORES.cartao,
  },
  texto: {
    fontSize: 16,
    color: CORES.texto,
    marginBottom: 6,
  },
});



export default ScreenHorarioAmigo;

import { useContext, useEffect } from 'react';
import { View, Text, Image, ScrollView, StyleSheet } from 'react-native';
import Carregamento from '../components/Carregamento';
import AppContext from '../context/AppContext';
import { fetchAulas, fetchAulasStarted } from '../context/AulasActions';
import AulaItem from '../components/AulaItem';
import MenuConta from '../components/MenuConta';
import BarraNavegacao from '../components/BarraNavegacao';
import CartaoBiblioteca from '../components/CartaoBiblioteca';
import { CORES } from '../config/cores';

const DIAS = ['Domingo', 'Segunda-feira', 'Terça-feira', 'Quarta-feira', 'Quinta-feira', 'Sexta-feira', 'Sábado'];



const ScreenInicio = () => {
  const { state, dispatch } = useContext(AppContext);
  const { loading, error, data } = state.aulas;
  console.log('ScreenInicio: render: loading:' + loading + ', aulas:' + data.length);

  const fetchData = () => {
    dispatch(fetchAulasStarted());
    fetchAulas(state.sessao.uid, state.sessao.idToken, dispatch);
  };

  useEffect(() => {
    console.log('ScreenInicio: useEffect: pede as aulas');
    fetchData();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const hoje = new Date();
  const textoHoje = DIAS[hoje.getDay()] + ', ' + hoje.getDate() + '/' + (hoje.getMonth() + 1);

  const conteudo = () => {
    if (loading === true) {
      return <Carregamento />;

    } else {

      if (error !== null) {
        return <Text style={styles.erro}>{error}</Text>;

      } else {

        if (data.length > 0) {
          return data.map((aula) => <AulaItem key={aula.id} aula={aula} />);

        } else {
          return <Text style={styles.semAulas}>Não tens aulas marcadas para hoje.</Text>;
        }
      }
    }
  };

  return (
    <View style={styles.ecra}>



      {/* ===== Cabeçalho: ícone e "MAPA ISEP" à esquerda, botão do menu à direita ===== */}
      <View style={styles.cabecalho}>
        <View style={styles.marca}>
          <Text style={styles.iconeMarca}>📍</Text>
          <Text style={styles.textoMarca}>MAPA ISEP</Text>
        </View>
        <MenuConta />
      </View>
      {/* ===== Fim do cabeçalho ===== */}



      {/* ===== Zona que desliza (ScrollView): textos, caixa cinzenta, agenda e biblioteca ===== */}
      <ScrollView style={styles.scroll} contentContainerStyle={styles.conteudo}>



        {/* ===== Textos de boas-vindas ===== */}
        <Text style={styles.sobreTitulo}>O TEU ESPAÇO</Text>
        <Text style={styles.titulo}>O teu dia no ISEP.</Text>
        <Text style={styles.texto}>Aulas, salas e caminhos. Tudo começa aqui.</Text>
        {/* ===== Fim dos textos de boas-vindas ===== */}



        {/* ===== Caixa cinzenta "Explora o campus" (o "hero" do Android, bg_campus_hero.xml) ===== */}
        <View style={styles.caixaCinzenta}>
          <Text style={styles.sobreTituloBranco}>EXPLORA O CAMPUS</Text>
          <Text style={styles.tituloBranco}>Encontra o teu{'\n'}próximo destino.</Text>
          <Image
            style={styles.ilustracao}
            source={require('../../assets/images/ilustracao_campus.png')}
            resizeMode="contain"
          />
          <Text style={styles.textoBranco}>Um espaço para te orientares no ISEP.</Text>
        </View>
        {/* ===== Fim da caixa cinzenta ===== */}



        {/* ===== Título "A tua agenda" ===== */}
        <Text style={styles.subtitulo}>A tua agenda</Text>
        {/* ===== Fim do título "A tua agenda" ===== */}



        {/* ===== Cartão branco com as aulas de hoje (bg_campus_card.xml) ===== */}
        <View style={styles.cartao}>
          <Text style={styles.iconeCartao}>🕒</Text>
          <Text style={styles.tituloCartao}>As tuas aulas</Text>
          <Text style={styles.data}>{textoHoje}</Text>
          {conteudo()}
        </View>
        {/* ===== Fim do cartão das aulas ===== */}



        {/* ===== Cartão da biblioteca ===== */}
        <CartaoBiblioteca />
        {/* ===== Fim do cartão da biblioteca ===== */}



      </ScrollView>
      {/* ===== Fim da zona que desliza ===== */}



      {/* ===== Barra de baixo com Início e Mapa (fica sempre no fundo do ecrã) ===== */}
      <BarraNavegacao />
      {/* ===== Fim da barra de baixo ===== */}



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
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 24,
    paddingTop: 20,
    paddingBottom: 16,
    zIndex: 1,
  },
  marca: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  iconeMarca: {
    width: 40,
    height: 40,
    backgroundColor: CORES.branco,
    textAlign: 'center',
    textAlignVertical: 'center',
    fontSize: 18,
  },
  textoMarca: {
    marginLeft: 12,
    fontSize: 14,
    fontWeight: '500',
    letterSpacing: 2,
    color: CORES.texto,
  },
  scroll: {
    flex: 1,
  },
  conteudo: {
    paddingHorizontal: 24,
    paddingTop: 16,
    paddingBottom: 24,
  },
  sobreTitulo: {
    fontSize: 11,
    fontWeight: '500',
    letterSpacing: 2,
    color: CORES.texto,
  },
  titulo: {
    marginTop: 10,
    fontSize: 32,
    fontWeight: '500',
    color: CORES.texto,
  },
  texto: {
    marginTop: 8,
    fontSize: 15,
    lineHeight: 22,
    color: CORES.texto,
  },
  caixaCinzenta: {
    marginTop: 28,
    padding: 24,
    borderRadius: 28,
    backgroundColor: CORES.cinzento,
  },
  sobreTituloBranco: {
    fontSize: 11,
    fontWeight: '500',
    letterSpacing: 1.5,
    color: CORES.branco,
  },
  tituloBranco: {
    marginTop: 12,
    fontSize: 27,
    fontWeight: '500',
    color: CORES.branco,
  },
  ilustracao: {
    width: '100%',
    height: 130,
    marginTop: 16,
  },
  textoBranco: {
    marginTop: 12,
    fontSize: 13,
    color: CORES.branco,
  },
  subtitulo: {
    marginTop: 28,
    fontSize: 20,
    fontWeight: '500',
    color: CORES.texto,
  },
  cartao: {
    marginTop: 12,
    padding: 20,
    borderRadius: 24,
    borderWidth: 1,
    borderColor: CORES.borda,
    backgroundColor: CORES.cartao,
  },
  iconeCartao: {
    fontSize: 24,
  },
  tituloCartao: {
    marginTop: 14,
    fontSize: 18,
    fontWeight: '500',
    color: CORES.texto,
  },
  data: {
    marginTop: 2,
    marginBottom: 8,
    color: CORES.texto,
  },
  erro: {
    backgroundColor: CORES.fundoErro,
    color: CORES.texto,
    padding: 12,
    borderRadius: 12,
  },
  semAulas: {
    marginTop: 6,
    fontSize: 15,
    color: CORES.texto,
  },
});



export default ScreenInicio;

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

// Nomes dos dias pela ordem do getDay() do JavaScript (0 = domingo).
const DIAS = ['Domingo', 'Segunda-feira', 'Terça-feira', 'Quarta-feira', 'Quinta-feira', 'Sexta-feira', 'Sábado'];

// Ecrã Início: mostra as aulas de hoje do aluno com sessão iniciada.
const ScreenInicio = () => {
  // Vai buscar à store o estado global e o dispatch (como no UsersList do T13).
  const { state, dispatch } = useContext(AppContext);
  const { loading, error, data } = state.aulas;
  console.log('ScreenInicio: render: loading:' + loading + ', aulas:' + data.length);

  // Avisa que o pedido começou e pede as aulas. O uid e o idToken vêm da sessão do login.
  const fetchData = () => {
    dispatch(fetchAulasStarted());
    fetchAulas(state.sessao.uid, state.sessao.idToken, dispatch);
  };

  // useEffect com [] -> corre só UMA vez, quando o ecrã aparece (como o componentDidMount).
  // O ESLint queria o fetchData dentro do [], mas aqui queremos mesmo que corra só uma vez
  // (como no exemplo do professor), por isso desliga-se esse aviso só nesta linha.
  useEffect(() => {
    console.log('ScreenInicio: useEffect: pede as aulas');
    fetchData();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Texto com o dia de hoje, por exemplo "Quinta-feira, 3/12".
  const hoje = new Date();
  const textoHoje = DIAS[hoje.getDay()] + ', ' + hoje.getDate() + '/' + (hoje.getMonth() + 1);

  // Renderização condicional (como no T13): o que aparece depende do estado do pedido.
  const conteudo = () => {
    if (loading === true) {
      // A carregar: texto "A carregar..." (como o NewsLoading da aula).
      return <Carregamento />;
    } else {
      if (error !== null) {
        // Falhou: mensagem de erro.
        return <Text style={styles.erro}>{error}</Text>;
      } else {
        if (data.length > 0) {
          // Há aulas: um AulaItem por cada aula. O .map() transforma cada aula num cartão.
          // key: o React precisa de um valor único por elemento da lista.
          return data.map((aula) => <AulaItem key={aula.id} aula={aula} />);
        } else {
          // Não há aulas hoje.
          return <Text style={styles.semAulas}>Não tens aulas marcadas para hoje.</Text>;
        }
      }
    }
  };

  // Disposição igual à do activity_menu_principal.xml da app Android.
  return (
    <View style={styles.ecra}>



      {/* ===== Cabeçalho: ícone e "MAPA ISEP" à esquerda, botão do menu à direita ===== */}
      {/* Fica FORA do ScrollView para estar sempre visível e para o menu abrir por cima do resto. */}
      <View style={styles.cabecalho}>
        <View style={styles.marca}>
          <Text style={styles.iconeMarca}>📍</Text>
          <Text style={styles.textoMarca}>MAPA ISEP</Text>
        </View>
        <MenuConta />
        {/* o screen inicio apresenta o screen Menu */}
      </View>
      {/* ===== Fim do cabeçalho ===== */}



      {/* ===== Zona que desliza (ScrollView): textos, caixa cinzenta, agenda e biblioteca ===== */}
      {/* ScrollView: deixa deslizar o ecrã para baixo quando o conteúdo não cabe todo. */}
      {/* flex: 1 -> o ScrollView ocupa o espaço que sobra, empurrando a barra para o fundo. */}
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
          {/* Mapinha do campus (o illustration_campus.xml do Android, passado a imagem PNG).
              require(...) vai buscar a imagem à pasta assets/images.
              resizeMode="contain": a imagem cabe toda na caixa sem ser cortada. */}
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
  // paddingTop: a app ocupa o ecrã todo, até por baixo da barra de estado (horas, bateria).
  // paddingTop: 40 deixa espaço para essa barra, para o cabeçalho não ficar por baixo dela.
  ecra: {
    flex: 1,
    backgroundColor: CORES.fundo,
    paddingTop: 40,
  },
  // flexDirection: 'row' -> marca e botão lado a lado; space-between -> um em cada ponta.
  // alignItems: 'center' -> ficam alinhados ao meio na vertical.
  // zIndex: o cabeçalho (e o menu que abre dele) fica à frente do ScrollView.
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
  // Quadrado branco com o pin, como o ImageView de 40dp do Android.
  iconeMarca: {
    width: 40,
    height: 40,
    backgroundColor: CORES.branco,
    textAlign: 'center',
    textAlignVertical: 'center',
    fontSize: 18,
  },
  // letterSpacing: espaço entre as letras (no Android era letterSpacing="0.14").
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
  // contentContainerStyle: estilo do que está DENTRO do ScrollView.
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
  // Caixa cinzenta com cantos de 28, como o bg_campus_hero.xml.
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
  // width '100%' -> ocupa a largura da caixa; height 130 como no Android.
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
  // Cartão branco com borda e cantos de 24, como o bg_campus_card.xml.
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

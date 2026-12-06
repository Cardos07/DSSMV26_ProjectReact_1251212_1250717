import { useContext, useEffect } from 'react';
import { View, Text, ActivityIndicator, StatusBar, StyleSheet } from 'react-native';
import AppContext from '../context/AppContext';
import { fetchAulas, fetchAulasStarted } from '../context/AulasActions';
import AulaItem from '../components/AulaItem';
import MenuConta from '../components/MenuConta';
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
      // A carregar: rodinha.
      return <ActivityIndicator size="large" color={CORES.principal} />;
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
          return <Text style={styles.semAulas}>Não tens aulas hoje.</Text>;
        }
      }
    }
  };

  return (
    <View style={styles.ecra}>
      {/* Cabeçalho: título e data à esquerda, botão do menu à direita. */}
      <View style={styles.cabecalho}>
        <View>
          <Text style={styles.titulo}>Aulas de hoje</Text>
          <Text style={styles.data}>{textoHoje}</Text>
        </View>
        <MenuConta />
        {/* o screen inicio apresenta o screen Menu */}
      </View>
      {conteudo()}
    </View>
  );
};

const styles = StyleSheet.create({
  // paddingTop: a app ocupa o ecrã todo, até por baixo da barra de estado (horas, bateria).
  // StatusBar.currentHeight é a altura dessa barra: soma-se para o título não ficar por baixo dela.
  ecra: {
    flex: 1,
    backgroundColor: CORES.fundo,
    padding: 16,
    paddingTop: StatusBar.currentHeight + 16,
  },
  // flexDirection: 'row' -> título e botão lado a lado; space-between -> um em cada ponta.
  // zIndex: o cabeçalho (e o menu que abre dele) fica à frente da lista de aulas.
  cabecalho: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    zIndex: 1,
  },
  titulo: {
    fontSize: 24,
    fontWeight: 'bold',
    color: CORES.principal,
  },
  data: {
    color: CORES.texto,
    marginBottom: 16,
  },
  erro: {
    backgroundColor: CORES.fundoErro,
    color: CORES.texto,
    padding: 12,
    borderRadius: 8,
  },
  semAulas: {
    color: CORES.texto,
    textAlign: 'center',
    marginTop: 24,
  },
});

export default ScreenInicio;

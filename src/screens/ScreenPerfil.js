import AppContext from '../context/AppContext';
import { View, Text, StatusBar, StyleSheet, ActivityIndicator, Image } from 'react-native';
import MenuConta from '../components/MenuConta';
import { useContext, useEffect } from 'react';
import { CORES } from '../config/cores';


const ScreenPerfil = () => {

    const {state} = useContext(AppContext)

    const fetchData = () => {
        dispatch(fetchFotoStarted());
        //muda o state.foto
        //sem ele nao passava a loading e a foto nao aparecia
        fetchFoto(state.sessao.uid, state.sessao.idToken, dispatch);
      };

    


    return (
        <View style={styles.container}>
            {/* Cabeçalho: título à esquerda, botão do menu à direita. */}
            <View style={styles.cabecalho}>
                <Text style={styles.titulo}>Perfil</Text>
                <MenuConta />
            </View>

            {/* Caixa da foto: mostra a rodinha enquanto a foto é buscada, depois a foto. */}
            <View style={styles.fotoCaixa}>
                {state.foto.loading && <ActivityIndicator size="large" color={CORES.principal} />}
                {/* ActivityIndicator é a rodinha */}
                {!state.foto.loading && <Image style={styles.foto} />}
            </View>

            {/* Cartão com os dados do aluno. */}
            <View style={styles.cartao}>
                <Text style={styles.rotulo}>Número de aluno</Text>
                <Text style={styles.valor}>{state.sessao.numero}</Text>
            </View>
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: CORES.fundo,
        padding: 16,
        paddingTop: StatusBar.currentHeight + 16,
    },
    cabecalho: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        zIndex: 1,
        marginBottom: 16,
    },
    titulo: {
        fontSize: 24,
        fontWeight: 'bold',
        color: CORES.principal,
    },
    fotoCaixa: {
        width: 120,
        height: 120,
        borderRadius: 60,
        backgroundColor: CORES.cartao,
        alignSelf: 'center',
        justifyContent: 'center',
        alignItems: 'center',
        overflow: 'hidden',
        marginBottom: 16,
    },
    foto: {
        width: 120,
        height: 120,
    },
    cartao: {
        backgroundColor: CORES.cartao,
        padding: 16,
        borderRadius: 8,
    },
    rotulo: {
        color: CORES.texto,
        marginBottom: 4,
    },
    valor: {
        fontSize: 20,
        fontWeight: 'bold',
        color: CORES.principal,
    },
});

export default ScreenPerfil;
import AppContext from '../context/AppContext';
import { View, Text, StatusBar, StyleSheet, ActivityIndicator, Image, TouchableOpacity } from 'react-native';
import { launchImageLibrary } from 'react-native-image-picker';
import MenuConta from '../components/MenuConta';
import { useContext, useEffect } from 'react';
import { CORES } from '../config/cores';
import { fetchFotoStarted, fetchFoto, enviarFoto } from '../context/FotoActions';


const ScreenPerfil = () => {

    const {state, dispatch} = useContext(AppContext)

    const fetchData = () => {
        dispatch(fetchFotoStarted());
        //muda o state.foto
        //sem ele nao passava a loading e a foto nao aparecia
        fetchFoto(state.sessao.uid, state.sessao.idToken, dispatch);
      };

    // A galeria chama esta função quando fecha e entrega o "resultado".
    // resultado.didCancel -> fica true se a galeria foi fechada sem escolher foto.
    // resultado.errorCode -> vem preenchido se algo correu mal (ex.: falta a permissão para ver as fotos).
    // resultado.assets -> lista das fotos escolhidas. A biblioteca deixa escolher várias,
    // por isso é uma lista; aqui só se escolhe uma, por isso usa-se a [0], que é a primeira.
    const UpdateFoto = (resultado) => {
        if (resultado.didCancel) {
            return;
        }
        const foto = resultado.assets[0].base64;
        dispatch(fetchFotoStarted());
        //mostra a rodinha enquanto a foto é enviada
        enviarFoto(state.sessao.uid, state.sessao.idToken, foto, dispatch);
    }

    // O fetchData só corre quando é chamado.
    // Aqui deve correr quando o ecrã abre, por isso usa-se o useEffect.
    // O [] faz com que corra só da primeira vez que o ecrã aparece.
    useEffect(() => {   
        fetchData();
    }, []);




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
                {/* A foto vem em texto base64; o "data:image/jpeg;base64," diz ao Image que é uma imagem. */}
                {state.foto.data && <Image style={styles.foto} source={{ uri: 'data:image/jpeg;base64,' + state.foto.data }} />}
                {state.foto.error && <Text style={styles.erroFoto}>{state.foto.error}</Text>}
            </View>

            {/* Cartão com os dados do aluno. */}
            <View style={styles.cartao}>
                <Text style={styles.rotulo}>Número de aluno</Text>
                <Text style={styles.valor}>{state.sessao.numero}</Text>
            </View>

            {/* butao mudar foto */}
            <TouchableOpacity style={styles.botao} onPress={() => launchImageLibrary({ includeBase64: true }, UpdateFoto)}>
                {/* launchImageLibrary recebe as opções e a função UpdateFoto (sem ()), que é chamada quando a foto é escolhida */}
                <Text style={styles.icone}>MudarFoto</Text>
                {/* o botao mudar*/}
            </TouchableOpacity>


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

    erroFoto: {
    color: CORES.texto,
    textAlign: 'center',
    padding: 8,
    },

});

export default ScreenPerfil;
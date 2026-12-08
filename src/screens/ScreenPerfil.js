import AppContext from '../context/AppContext';
import { View, Text, StatusBar, StyleSheet, ActivityIndicator, Image, TouchableOpacity } from 'react-native';
import { launchImageLibrary } from 'react-native-image-picker';
import MenuConta from '../components/MenuConta';
import { useContext, useEffect } from 'react';
import { CORES } from '../config/cores';
import { fetchFotoStarted, fetchFoto, enviarFoto } from '../context/FotoActions';


const ScreenPerfil = () => {

    const {state, dispatch} = useContext(AppContext)
    console.log('ScreenPerfil: render: loading:' + state.foto.loading + ', tem foto:' + (state.foto.data !== null));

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
        console.log('ScreenPerfil: UpdateFoto: cancelou:' + resultado.didCancel);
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
        console.log('ScreenPerfil: useEffect: pede a foto');
        fetchData();
        // Queremos que corra só uma vez (como no Início), por isso desliga-se o aviso do ESLint nesta linha.
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);




    return (
        // Disposição igual à do activity_perfil.xml da app Android.
        <View style={styles.container}>
            {/* Cabeçalho: só o botão do menu, encostado à direita. */}
            <View style={styles.cabecalho}>
                <MenuConta />
            </View>

            <Text style={styles.titulo}>O teu perfil</Text>

            {/* Cartão branco com a foto, o botão e o número de aluno, tudo ao centro. */}
            <View style={styles.cartao}>
                {/* Caixa da foto: mostra a rodinha enquanto a foto é buscada, depois a foto. */}
                <View style={styles.fotoCaixa}>
                    {state.foto.loading && <ActivityIndicator size="large" color={CORES.principal} />}
                    {/* ActivityIndicator é a rodinha */}
                    {/* A foto vem em texto base64; o "data:image/jpeg;base64," diz ao Image que é uma imagem. */}
                    {state.foto.data && <Image style={styles.foto} source={{ uri: 'data:image/jpeg;base64,' + state.foto.data }} />}
                    {state.foto.error && <Text style={styles.erroFoto}>{state.foto.error}</Text>}
                </View>

                {/* butao mudar foto */}
                <TouchableOpacity style={styles.botao} onPress={() => launchImageLibrary({ includeBase64: true }, UpdateFoto)}>
                    {/* launchImageLibrary recebe as opções e a função UpdateFoto (sem ()), que é chamada quando a foto é escolhida */}
                    <Text style={styles.textoBotao}>Alterar foto</Text>
                    {/* o botao mudar*/}
                </TouchableOpacity>

                <Text style={styles.rotulo}>Número de estudante</Text>
                <Text style={styles.valor}>{state.sessao.numero}</Text>
            </View>
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: CORES.fundo,
        padding: 24,
        paddingTop: StatusBar.currentHeight + 24,
    },
    // justifyContent: 'flex-end' -> o botão do menu fica encostado à direita.
    cabecalho: {
        flexDirection: 'row',
        justifyContent: 'flex-end',
        zIndex: 1,
    },
    titulo: {
        marginTop: 28,
        fontSize: 28,
        fontWeight: '500',
        color: CORES.texto,
    },
    // Cartão branco com borda e cantos de 24 (bg_campus_card.xml).
    // alignItems: 'center' -> a foto, o botão e os textos ficam ao centro.
    cartao: {
        marginTop: 24,
        padding: 20,
        alignItems: 'center',
        borderRadius: 24,
        borderWidth: 1,
        borderColor: CORES.borda,
        backgroundColor: CORES.cartao,
    },
    // Círculo de 112 com borda vermelha (bg_profile_photo.xml).
    // borderRadius igual a metade da largura -> fica redondo.
    // overflow: 'hidden' -> a foto é cortada pelo círculo.
    fotoCaixa: {
        width: 112,
        height: 112,
        borderRadius: 56,
        borderWidth: 2,
        borderColor: CORES.vermelho,
        backgroundColor: CORES.fundoFoto,
        justifyContent: 'center',
        alignItems: 'center',
        overflow: 'hidden',
    },
    foto: {
        width: 112,
        height: 112,
    },
    // Botão vermelho "Alterar foto", como o btnAlterarFoto do Android.
    botao: {
        marginTop: 12,
        paddingVertical: 10,
        paddingHorizontal: 24,
        borderRadius: 20,
        backgroundColor: CORES.vermelho,
    },
    textoBotao: {
        fontSize: 14,
        fontWeight: '500',
        color: CORES.branco,
    },
    rotulo: {
        marginTop: 16,
        fontSize: 15,
        color: CORES.texto,
    },
    valor: {
        fontSize: 22,
        fontWeight: '500',
        color: CORES.texto,
    },

    erroFoto: {
    color: CORES.texto,
    textAlign: 'center',
    padding: 8,
    },

});

export default ScreenPerfil;
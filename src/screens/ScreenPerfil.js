import AppContext from '../context/AppContext';
import { View, Text, StyleSheet, Image, TouchableOpacity } from 'react-native';
import Carregamento from '../components/Carregamento';
import { launchImageLibrary } from 'react-native-image-picker';
import MenuConta from '../components/MenuConta';
import { useContext, useEffect } from 'react';
import { CORES } from '../config/cores';
import { fetchFotoStarted, fetchFoto, enviarFoto } from '../context/FotoActions';

const OPCOES_FOTO = { mediaType: 'photo', includeBase64: true, maxWidth: 400, maxHeight: 400, quality: 0.7 };


const ScreenPerfil = () => {

    const {state, dispatch} = useContext(AppContext)
    console.log('ScreenPerfil: render: loading:' + state.foto.loading + ', tem foto:' + (state.foto.data !== null));

    const fetchData = () => {
        dispatch(fetchFotoStarted());
        fetchFoto(state.sessao.uid, state.sessao.idToken, dispatch);
      };

    const UpdateFoto = (resultado) => {
        console.log('ScreenPerfil: UpdateFoto: cancelou:' + resultado.didCancel);
        if (resultado.didCancel) {
            return;
        }
        const foto = resultado.assets[0].base64;
        dispatch(fetchFotoStarted());
        enviarFoto(state.sessao.uid, state.sessao.idToken, foto, dispatch);
    }

    useEffect(() => {
        console.log('ScreenPerfil: useEffect: pede a foto');
        fetchData();
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);





    return (
        <View style={styles.container}>



            {/* ===== Botão do menu, encostado à direita ===== */}
            <View style={styles.cabecalho}>
                <MenuConta />
            </View>
            {/* ===== Fim do botão do menu ===== */}



            {/* ===== Título ===== */}
            <Text style={styles.titulo}>O teu perfil</Text>
            {/* ===== Fim do título ===== */}



            {/* ===== Cartão branco: foto, botão "Alterar foto", número e turma, tudo ao centro ===== */}
            <View style={styles.cartao}>



                {/* ===== Caixa da foto ===== */}
                <View style={styles.fotoCaixa}>
                    {state.foto.loading && <Carregamento />}
                    {state.foto.data && <Image style={styles.foto} source={{ uri: 'data:image/jpeg;base64,' + state.foto.data }} />}
                    {state.foto.error && <Text style={styles.erroFoto}>{state.foto.error}</Text>}
                </View>
                {/* ===== Fim da caixa da foto ===== */}



                {/* ===== Botão "Alterar foto" ===== */}
                <TouchableOpacity style={styles.botao} onPress={() => launchImageLibrary(OPCOES_FOTO, UpdateFoto)}>
                    <Text style={styles.textoBotao}>Alterar foto</Text>
                </TouchableOpacity>
                {/* ===== Fim do botão "Alterar foto" ===== */}



                {/* ===== Número de estudante ===== */}
                <Text style={styles.rotulo}>Número de estudante</Text>
                <Text style={styles.valor}>{state.sessao.numero}</Text>
                {/* ===== Fim do número de estudante ===== */}



                {/* ===== Turma: aparece quando a resposta do Firebase chega ===== */}
                <Text style={styles.rotulo}>Turma</Text>
                <Text style={styles.valor}>{state.turma}</Text>
                {/* ===== Fim da turma ===== */}



            </View>
            {/* ===== Fim do cartão branco ===== */}



        </View>
    );
}










const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: CORES.fundo,
        padding: 24,
        paddingTop: 64,
    },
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
    cartao: {
        marginTop: 24,
        padding: 20,
        alignItems: 'center',
        borderRadius: 24,
        borderWidth: 1,
        borderColor: CORES.borda,
        backgroundColor: CORES.cartao,
    },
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
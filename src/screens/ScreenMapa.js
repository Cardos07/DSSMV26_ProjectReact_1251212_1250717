import { useContext, useEffect, useRef, useState } from 'react';
import { View, Text, StyleSheet } from 'react-native';
import MapView, { Marker, Polygon, PROVIDER_GOOGLE } from 'react-native-maps';
import Geolocation from '@react-native-community/geolocation';
import AppContext from '../context/AppContext';
import { fetchLocais, fetchLocaisStarted, enviarLocalizacao, fetchAmigosNoMapa } from '../context/MapaActions';
import { fetchFoto, fetchFotoStarted, fetchFotoAmigo } from '../context/FotoActions';
import { permissaoLocalizacao } from '../context/BibliotecaActions';
import { obterProximaAula, estaADecorrer, horaAgora } from '../context/AulasActions';
import { temPermissaoLocalizacao, pedirPermissaoLocalizacao } from '../helper/PermissaoLocalizacao';
import { legendaVistoHa, distanciaMetros } from '../helper/Tempo';
import useAppAtiva from '../hooks/useAppAtiva';
import Localizacao from '../model/Localizacao';
import MenuConta from '../components/MenuConta';
import BarraNavegacao from '../components/BarraNavegacao';
import MarcadorFoto from '../components/MarcadorFoto';
import { CORES } from '../config/cores';
import { CENTRO_ISEP, ZOOM_INICIAL, ZOOM_MINIMO, ZOOM_MAXIMO, CANTO_SUDOESTE, CANTO_NORDESTE, LIMITE_EXTERIOR, CONTORNO_ISEP } from '../config/campus';

const AZUL_PROPRIO = 'rgb(25, 118, 210)';
const VERMELHO_AMIGO = '#FF0000';
const CINZENTO_ANTIGO = '#888888';
const AZUL_BIBLIOTECA = '#007FFF';

const POSICAO_VELHA_MS = 2 * 60 * 1000;
const DISTANCIA_MINIMA_M = 3;
const TEMPO_MINIMO_MS = 5000;
const INTERVALO_AMIGOS_MS = 5000;

const ScreenMapa = () => {
  const { state, dispatch } = useContext(AppContext);
  const { sessao } = state;
  const appAtiva = useAppAtiva();

  const mapa = useRef(null);
  const ultimoEnvio = useRef(null);
  const fotosPedidas = useRef({});

  const [minhaPosicao, setMinhaPosicao] = useState(null);
  const [agora, setAgora] = useState(Date.now());

  console.log('ScreenMapa: render: locais:' + state.locais.data.length + ', amigos:' + state.amigosMapa.data.length);

  useEffect(() => {
    if (state.locais.data.length === 0) {
      dispatch(fetchLocaisStarted());
      fetchLocais(sessao.idToken, dispatch);
    }
    if (state.foto.data === null && !state.foto.loading) {
      dispatch(fetchFotoStarted());
      fetchFoto(sessao.uid, sessao.idToken, dispatch);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    temPermissaoLocalizacao().then((tem) => {
      if (tem) {
        dispatch(permissaoLocalizacao(true));
      } else {
        pedirPermissaoLocalizacao().then((dada) => dispatch(permissaoLocalizacao(dada)));
      }
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const temPermissao = state.biblioteca.permissao === true;

  useEffect(() => {
    if (!temPermissao || !appAtiva) {
      return undefined;
    }
    console.log('ScreenMapa: liga o GPS');

    const novaPosicao = (posicao) => {
      if (Date.now() - posicao.timestamp > POSICAO_VELHA_MS) {
        return;
      }
      const { latitude, longitude } = posicao.coords;
      setMinhaPosicao({ latitude: latitude, longitude: longitude });

      const ultimo = ultimoEnvio.current;
      const deveEnviar =
        ultimo === null ||
        distanciaMetros(ultimo.latitude, ultimo.longitude, latitude, longitude) >= DISTANCIA_MINIMA_M ||
        Date.now() - ultimo.quando >= TEMPO_MINIMO_MS;
      if (deveEnviar) {
        ultimoEnvio.current = { latitude: latitude, longitude: longitude, quando: Date.now() };
        enviarLocalizacao(new Localizacao(sessao.uid, latitude, longitude, new Date()), sessao.idToken);
      }
    };

    const erro = (e) => console.log('ScreenMapa: GPS erro: ' + e.message);

    const vigia = Geolocation.watchPosition(novaPosicao, erro, {
      enableHighAccuracy: true,
      interval: 1000,
      fastestInterval: 1000,
      distanceFilter: 1,
    });
    return () => {
      console.log('ScreenMapa: desliga o GPS');
      Geolocation.clearWatch(vigia);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [temPermissao, appAtiva]);

  useEffect(() => {
    if (!appAtiva) {
      return undefined;
    }
    const atualizar = () => {
      setAgora(Date.now());
      fetchAmigosNoMapa(sessao, dispatch);
    };
    atualizar();
    const temporizador = setInterval(atualizar, INTERVALO_AMIGOS_MS);
    return () => clearInterval(temporizador);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [appAtiva]);

  useEffect(() => {
    state.amigosMapa.data.forEach((item) => {
      if (!fotosPedidas.current[item.amigo.uid]) {
        fotosPedidas.current[item.amigo.uid] = true;
        fetchFotoAmigo(item.amigo.uid, sessao.idToken, dispatch);
      }
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [state.amigosMapa.data]);

  const mapaPronto = () => {
    if (mapa.current) {
      mapa.current.setMapBoundaries(CANTO_NORDESTE, CANTO_SUDOESTE);
    }
  };

  const biblioteca = state.locais.data.find((local) => local.id === 'Biblioteca');

  const marcadorSala = () => {
    const hora = horaAgora();
    const proxima = obterProximaAula(state.aulas.data, hora);
    if (proxima === null || !proxima.sala) {
      return null;
    }
    const sala = state.locais.data.find(
      (local) => local.id.trim().toLowerCase() === proxima.sala.trim().toLowerCase(),
    );
    if (!sala) {
      return null;
    }
    let estado = 'Próxima aula: ';
    if (estaADecorrer(proxima, hora)) {
      estado = 'Aula atual: ';
    }
    return (
      <Marker
        coordinate={{ latitude: sala.latitude, longitude: sala.longitude }}
        title={estado + proxima.disciplina + ' — ' + sala.nome + ' às ' + proxima.horaInicio}
        pinColor="red"
      />
    );
  };

  return (
    <View style={styles.ecra}>



      {/* ===== Cabeçalho igual ao do Início: "MAPA ISEP" e botão do menu ===== */}
      <View style={styles.cabecalho}>
        <View style={styles.marca}>
          <Text style={styles.iconeMarca}>📍</Text>
          <Text style={styles.textoMarca}>MAPA ISEP</Text>
        </View>
        <MenuConta />
      </View>
      {/* ===== Fim do cabeçalho ===== */}



      {/* ===== Zona do mapa: o mapa e os avisos por cima dele ===== */}
      <View style={styles.zonaMapa}>



        {/* ===== Mapa (MapView) ===== */}
        <MapView
          ref={mapa}
          provider={PROVIDER_GOOGLE}
          style={styles.mapa}
          mapType="satellite"
          initialCamera={{ center: CENTRO_ISEP, zoom: ZOOM_INICIAL, heading: 0, pitch: 0, altitude: 0 }}
          minZoomLevel={ZOOM_MINIMO}
          maxZoomLevel={ZOOM_MAXIMO}
          zoomControlEnabled={true}
          toolbarEnabled={false}
          onMapReady={mapaPronto}>



          {/* ===== Máscara branca: tapa tudo à volta e deixa um "buraco" com a forma do campus ===== */}
          <Polygon
            coordinates={LIMITE_EXTERIOR}
            holes={[CONTORNO_ISEP]}
            fillColor={CORES.branco}
            strokeWidth={0}
            tappable={false}
          />
          {/* ===== Fim da máscara branca ===== */}



          {/* ===== Marcador azul da biblioteca ===== */}
          {biblioteca && (
            <Marker
              coordinate={{ latitude: biblioteca.latitude, longitude: biblioteca.longitude }}
              title={biblioteca.nome}
              pinColor={AZUL_BIBLIOTECA}
            />
          )}
          {/* ===== Fim do marcador da biblioteca ===== */}



          {/* ===== Marcador vermelho da sala da aula atual ou da próxima ===== */}
          {marcadorSala()}
          {/* ===== Fim do marcador da sala ===== */}



          {/* ===== Marcadores dos amigos ===== */}
          {state.amigosMapa.data.map((item) => {
            const legenda = legendaVistoHa(item.posicao.atualizadoEm, agora);
            let foto = null;
            if (state.fotosAmigos[item.amigo.uid]) {
              foto = state.fotosAmigos[item.amigo.uid];
            }
            return (
              <MarcadorFoto
                key={item.amigo.uid}
                coordenadas={{ latitude: item.posicao.latitude, longitude: item.posicao.longitude }}
                titulo={item.amigo.nome}
                nome={item.amigo.nome}
                foto={foto}
                cor={legenda === null ? VERMELHO_AMIGO : CINZENTO_ANTIGO}
                legenda={legenda}
                apagado={legenda !== null}
              />
            );
          })}
          {/* ===== Fim dos marcadores dos amigos ===== */}



          {/* ===== Marcador do próprio aluno, com contorno azul ===== */}
          {minhaPosicao && (
            <MarcadorFoto
              coordenadas={minhaPosicao}
              titulo="A tua localização"
              nome={sessao.numero}
              foto={state.foto.data}
              cor={AZUL_PROPRIO}
              legenda={null}
              apagado={false}
            />
          )}
          {/* ===== Fim do marcador do próprio aluno ===== */}



        </MapView>
        {/* ===== Fim do mapa ===== */}



        {/* ===== Avisos por cima do mapa, em baixo (um por cima do outro, se houver os dois) ===== */}
        <View style={styles.avisos} pointerEvents="none">
          {state.locais.error !== null && <Text style={styles.aviso}>{state.locais.error}</Text>}
          {state.biblioteca.permissao === false && (
            <Text style={styles.aviso}>Sem a localização precisa, a tua posição não aparece no mapa.</Text>
          )}
        </View>
        {/* ===== Fim dos avisos ===== */}



      </View>
      {/* ===== Fim da zona do mapa ===== */}



      {/* ===== Barra de baixo com Início e Mapa ===== */}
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
  zonaMapa: {
    flex: 1,
  },
  mapa: {
    flex: 1,
  },
  avisos: {
    position: 'absolute',
    left: 16,
    right: 16,
    bottom: 16,
  },
  aviso: {
    marginTop: 8,
    padding: 12,
    borderRadius: 12,
    backgroundColor: CORES.fundoErro,
    color: CORES.texto,
  },
});



export default ScreenMapa;

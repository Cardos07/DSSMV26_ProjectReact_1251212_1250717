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

// Cores dos marcadores (iguais às da app Android).
const AZUL_PROPRIO = 'rgb(25, 118, 210)';
const VERMELHO_AMIGO = '#FF0000';
const CINZENTO_ANTIGO = '#888888';
// Cor do pin da biblioteca: o "azure" da Google é o azul com tom 210.
const AZUL_BIBLIOTECA = '#007FFF';

// Regras do envio da posição (iguais às do LocalizacaoAluno da app Android).
const POSICAO_VELHA_MS = 2 * 60 * 1000; // posição guardada há mais de 2 min: ignora-se
const DISTANCIA_MINIMA_M = 3; // só envia se andou 3 m...
const TEMPO_MINIMO_MS = 5000; // ...ou se já passaram 5 s
const INTERVALO_AMIGOS_MS = 5000; // posições dos amigos de 5 em 5 s

// Ecrã Mapa: mapa de satélite do campus com a biblioteca, a sala da próxima aula,
// o próprio aluno e os amigos.
const ScreenMapa = () => {
  const { state, dispatch } = useContext(AppContext);
  const { sessao } = state;
  const appAtiva = useAppAtiva();

  // useRef: guarda um valor entre renders SEM voltar a desenhar o ecrã quando muda.
  const mapa = useRef(null); // o MapView, para limitar a câmara ao campus
  const ultimoEnvio = useRef(null); // { latitude, longitude, quando } do último envio
  const fotosPedidas = useRef({}); // uid -> true, para pedir cada foto só uma vez

  // Posição do próprio aluno (só este ecrã precisa dela, por isso fica num useState).
  const [minhaPosicao, setMinhaPosicao] = useState(null);
  // Hora atual em ms, atualizada de 5 em 5 s, para o "visto há" e a próxima aula mudarem.
  const [agora, setAgora] = useState(Date.now());

  console.log('ScreenMapa: render: locais:' + state.locais.data.length + ', amigos:' + state.amigosMapa.data.length);

  // 1. Ao abrir: pede os locais (se ainda não os tem) e a foto do aluno (para o marcador).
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

  // 2. Permissão de localização: se ainda não foi dada, pede-a uma vez ao abrir o Mapa.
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

  // 3. GPS: só com permissão e com a app à frente. Ao sair do ecrã (ou ir para fundo) desliga-se.
  useEffect(() => {
    if (!temPermissao || !appAtiva) {
      return undefined;
    }
    console.log('ScreenMapa: liga o GPS');

    const novaPosicao = (posicao) => {
      // Posições antigas guardadas pelo telemóvel não contam (podem ser de outro sítio).
      if (Date.now() - posicao.timestamp > POSICAO_VELHA_MS) {
        return;
      }
      const { latitude, longitude } = posicao.coords;
      setMinhaPosicao({ latitude: latitude, longitude: longitude });

      // Envia para o Firestore se é a primeira vez, se andou 3 m ou se passaram 5 s.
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

    // watchPosition: o telemóvel avisa sempre que a posição muda (de 1 em 1 s, a partir de 1 m).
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

  // 4. Amigos: pede as posições já e depois de 5 em 5 s, enquanto o ecrã está aberto e a app à frente.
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

  // 5. Fotos dos amigos: quando aparece um amigo novo no mapa, pede a foto dele (uma vez).
  useEffect(() => {
    state.amigosMapa.data.forEach((item) => {
      if (!fotosPedidas.current[item.amigo.uid]) {
        fotosPedidas.current[item.amigo.uid] = true;
        fetchFotoAmigo(item.amigo.uid, sessao.idToken, dispatch);
      }
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [state.amigosMapa.data]);

  // Quando o mapa está pronto, a câmara fica presa ao campus (não se arrasta para fora).
  const mapaPronto = () => {
    if (mapa.current) {
      mapa.current.setMapBoundaries(CANTO_NORDESTE, CANTO_SUDOESTE);
    }
  };

  // Biblioteca: o local com id "Biblioteca".
  const biblioteca = state.locais.data.find((local) => local.id === 'Biblioteca');

  // Sala da aula atual ou da próxima (igual ao desenharMarcadoresLocais da app Android).
  const marcadorSala = () => {
    const hora = horaAgora();
    const proxima = obterProximaAula(state.aulas.data, hora);
    if (proxima === null || !proxima.sala) {
      return null;
    }
    // O id da sala pode vir com espaços ou maiúsculas diferentes: compara-se sem isso.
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
          {/* Vermelho se a posição é recente; cinzento com "visto há" se tem mais de 5 min. */}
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
  // flex: 1 -> o mapa ocupa o espaço entre o cabeçalho e a barra.
  zonaMapa: {
    flex: 1,
  },
  mapa: {
    flex: 1,
  },
  // position: 'absolute' -> os avisos ficam por cima do mapa, em baixo.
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

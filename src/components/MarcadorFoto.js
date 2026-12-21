import { useState, useEffect } from 'react';
import { View, Text, Image, StyleSheet } from 'react-native';
import { Marker } from 'react-native-maps';
import { CORES } from '../config/cores';

// Marcador do mapa com a foto de um aluno num círculo (como o IconeFotoHelper da app Android).
// props.coordenadas -> { latitude, longitude }
// props.titulo      -> texto ao tocar no marcador
// props.nome        -> para a inicial, quando não há foto
// props.foto        -> foto em base64, ou null
// props.cor         -> cor do contorno (azul o próprio, vermelho os amigos, cinzento posição antiga)
// props.legenda     -> texto por cima (ex.: "visto há 7 min"), ou null
// props.apagado     -> true quando a posição é antiga (foto mais clara)
const MarcadorFoto = (props) => {
  // O Google Maps desenha o marcador como uma imagem. Com tracksViewChanges a true
  // volta a desenhá-lo a cada mudança (gasta bateria); por isso só fica ligado
  // um bocadinho depois de a foto, a cor ou a legenda mudarem.
  const [redesenhar, setRedesenhar] = useState(true);

  useEffect(() => {
    setRedesenhar(true);
    const espera = setTimeout(() => setRedesenhar(false), 1000);
    // Se o marcador sair do ecrã antes de passar 1 s, cancela-se a espera.
    return () => clearTimeout(espera);
  }, [props.foto, props.cor, props.legenda, props.apagado]);

  let inicial = '?';
  if (props.nome) {
    inicial = props.nome.charAt(0).toUpperCase();
  }

  return (
    <Marker
      coordinate={props.coordenadas}
      title={props.titulo}
      tracksViewChanges={redesenhar}
      anchor={{ x: 0.5, y: 1 }}>
      <View style={styles.caixa}>



        {/* ===== Legenda "visto há" por cima do círculo ===== */}
        {props.legenda !== null && <Text style={styles.legenda}>{props.legenda}</Text>}
        {/* ===== Fim da legenda ===== */}



        {/* ===== Círculo com a foto ou a primeira letra do nome ===== */}
        <View style={[styles.circulo, { borderColor: props.cor }, props.apagado && styles.apagado]}>
          {props.foto ? (
            <Image style={styles.foto} source={{ uri: 'data:image/jpeg;base64,' + props.foto }} />
          ) : (
            <Text style={[styles.inicial, { color: props.cor }]}>{inicial}</Text>
          )}
        </View>
        {/* ===== Fim do círculo ===== */}



      </View>
    </Marker>
  );
};










const styles = StyleSheet.create({
  caixa: {
    alignItems: 'center',
  },
  // Caixa branca com o "visto há ...", por cima da foto.
  legenda: {
    marginBottom: 2,
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 6,
    backgroundColor: CORES.branco,
    color: '#444444',
    fontSize: 11,
  },
  circulo: {
    width: 52,
    height: 52,
    borderRadius: 26,
    borderWidth: 3,
    overflow: 'hidden',
    backgroundColor: CORES.branco,
    justifyContent: 'center',
    alignItems: 'center',
  },
  apagado: {
    opacity: 0.6,
  },
  foto: {
    width: '100%',
    height: '100%',
  },
  inicial: {
    fontSize: 22,
    fontWeight: '500',
  },
});

export default MarcadorFoto;

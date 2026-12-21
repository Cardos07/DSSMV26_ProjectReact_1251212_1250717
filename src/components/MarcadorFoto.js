import { useState, useEffect } from 'react';
import { View, Text, Image, StyleSheet } from 'react-native';
import { Marker } from 'react-native-maps';
import { CORES } from '../config/cores';

const MarcadorFoto = (props) => {
  const [redesenhar, setRedesenhar] = useState(true);

  useEffect(() => {
    setRedesenhar(true);
    const espera = setTimeout(() => setRedesenhar(false), 1000);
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

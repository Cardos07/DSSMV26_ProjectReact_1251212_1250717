import WifiManager from 'react-native-wifi-reborn';
import { BSSIDS_BIBLIOTECA } from '../config/biblioteca';

export function sinalDaBiblioteca() {
  return WifiManager.isEnabled()
    .then((ligado) => {
      if (!ligado) {
        console.log('WifiBiblioteca: Wi-Fi desligado');
        return [];
      }
      return procurarRedes();
    })
    .then((redes) => melhorSinal(redes))
    .catch((erro) => {
      console.log('WifiBiblioteca: erro: ' + erro);
      return null;
    });
}



function procurarRedes() {
  const scan = WifiManager.reScanAndLoadWifiList();
  const limite = new Promise((resolver) => setTimeout(() => resolver('TEMPO_ESGOTADO'), 10000));
  return Promise.race([scan, limite]).then((resultado) => {
    if (Array.isArray(resultado)) {
      return resultado;
    }
    console.log('WifiBiblioteca: scan recusado, usa o último');
    return WifiManager.loadWifiList();
  });
}



function melhorSinal(redes) {
  let melhor = null;
  for (let i = 0; i < redes.length; i++) {
    const rede = redes[i];
    if (rede.BSSID && BSSIDS_BIBLIOTECA.includes(rede.BSSID.toLowerCase())) {
      if (melhor === null || rede.level > melhor) {
        melhor = rede.level;
      }
    }
  }
  console.log('WifiBiblioteca: ' + redes.length + ' redes, sinal da biblioteca: ' + melhor);
  return melhor;
}

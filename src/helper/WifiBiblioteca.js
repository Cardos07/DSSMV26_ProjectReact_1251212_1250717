import WifiManager from 'react-native-wifi-reborn';
import { BSSIDS_BIBLIOTECA } from '../config/biblioteca';

// Procura o router da biblioteca nas redes Wi-Fi à volta (como o WifiHelper da app Android).
// Devolve uma Promise com o sinal (dBm) do router da biblioteca mais forte, ou null se não o vê.
// Nunca falha: qualquer problema (Wi-Fi desligado, sem permissão...) conta como "não vê".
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

// Pede um scan novo. O Android só deixa 4 scans a cada 2 minutos: se recusar, a biblioteca
// devolve um texto em vez da lista, e usa-se a lista do último scan (como na app Android).
// Se o scan não acabar em 10 s, também se usa a lista do último scan.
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

// O sinal mais forte entre os routers da biblioteca (null se nenhum aparece).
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

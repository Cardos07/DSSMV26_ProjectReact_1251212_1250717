import { PermissionsAndroid, Linking } from 'react-native';

// Permissão de localização precisa (ACCESS_FINE_LOCATION).
// Sem ela não há GPS no mapa nem scan de Wi-Fi para a biblioteca (o Android esconde as redes).

// Só verifica, sem perguntar nada ao aluno. Devolve uma Promise com true/false.
export function temPermissaoLocalizacao() {
  return PermissionsAndroid.check(PermissionsAndroid.PERMISSIONS.ACCESS_FINE_LOCATION);
}

// Mostra a janela do Android a pedir a permissão. Devolve uma Promise com true/false.
// Se o aluno escolher "aproximada", a precisa não fica dada e devolve false.
// Se o aluno já tinha escolhido "não perguntar outra vez", o Android não mostra a janela:
// nesse caso abrem-se as definições da app, para a ativar lá.
export function pedirPermissaoLocalizacao() {
  return PermissionsAndroid.requestMultiple([
    PermissionsAndroid.PERMISSIONS.ACCESS_FINE_LOCATION,
    PermissionsAndroid.PERMISSIONS.ACCESS_COARSE_LOCATION,
  ]).then((resultado) => {
    const precisa = resultado[PermissionsAndroid.PERMISSIONS.ACCESS_FINE_LOCATION];
    if (precisa === PermissionsAndroid.RESULTS.NEVER_ASK_AGAIN) {
      Linking.openSettings();
    }
    return precisa === PermissionsAndroid.RESULTS.GRANTED;
  });
}

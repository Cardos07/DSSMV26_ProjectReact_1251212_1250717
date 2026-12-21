import { PermissionsAndroid, Linking } from 'react-native';


export function temPermissaoLocalizacao() {
  return PermissionsAndroid.check(PermissionsAndroid.PERMISSIONS.ACCESS_FINE_LOCATION);
}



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

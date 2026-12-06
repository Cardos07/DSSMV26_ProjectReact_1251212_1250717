/**
 * @format
 */

import { AppRegistry } from 'react-native';
//é o objeto onde se regista o componente com que a app arranca
import App from './App';
import { name as appName } from './app.json';

AppRegistry.registerComponent(appName, () => App);
//() => App diz que devolve a App
//o react native chama-a quando a app abre
//o componente que a app mostra quando abre

/* eslint-env jest */
// Os testes correm no computador, onde não há telemóvel.
// Estas imitações substituem as bibliotecas que precisam do telemóvel.
jest.mock('@react-native-async-storage/async-storage', () =>
  require('@react-native-async-storage/async-storage/jest/async-storage-mock'),
);
jest.mock('@react-native-community/geolocation', () => ({ watchPosition: jest.fn(), clearWatch: jest.fn() }));
jest.mock('react-native-image-picker', () => ({ launchImageLibrary: jest.fn() }));
jest.mock('react-native-wifi-reborn', () => ({ isEnabled: jest.fn() }));
jest.mock('react-native-maps', () => ({ __esModule: true, default: 'MapView', Marker: 'Marker', Polygon: 'Polygon', PROVIDER_GOOGLE: 'google' }));

// A chave do Firebase não está no GitHub, por isso os testes usam uma chave falsa.
jest.mock('./src/config/firebase', () => ({ API_KEY: 'chave-de-teste' }), { virtual: true });

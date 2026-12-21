import { API_KEY } from './firebase';

export const EMAIL_DOMAIN = '@alunos.example.com';



export const CAMINHO_FIRESTORE = 'projects/mapa-isep/databases/(default)/documents';



export const ENDPOINTS = {
  LOGIN: `https://identitytoolkit.googleapis.com/v1/accounts:signInWithPassword?key=${API_KEY}`,
  RENOVAR: `https://securetoken.googleapis.com/v1/token?key=${API_KEY}`,
  FIRESTORE: 'https://firestore.googleapis.com/v1/' + CAMINHO_FIRESTORE,
};

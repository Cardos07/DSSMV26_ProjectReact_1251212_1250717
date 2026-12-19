// A chave vem do firebase.js, que fica só no computador (não vai para o GitHub).
import { API_KEY } from './firebase';

// export: deixa outros ficheiros usarem esta variável.
// Fim do email: o login junta-o ao número de aluno (1250717 -> 1250717@alunos.example.com).
export const EMAIL_DOMAIN = '@alunos.example.com';

// Caminho da base de dados dentro do Firebase (projeto mapa-isep).
// O :commit pede os documentos com este caminho no início (sem o https://...).
export const CAMINHO_FIRESTORE = 'projects/mapa-isep/databases/(default)/documents';

// Endereços na internet para onde a app manda pedidos.
// O LOGIN é o endereço do Firebase com a chave colada no fim.
// O RENOVAR troca o refreshToken por um idToken novo.
// FIRESTORE é o início do endereço de todos os documentos da base de dados.
export const ENDPOINTS = {
  LOGIN: `https://identitytoolkit.googleapis.com/v1/accounts:signInWithPassword?key=${API_KEY}`,
  RENOVAR: `https://securetoken.googleapis.com/v1/token?key=${API_KEY}`,
  FIRESTORE: 'https://firestore.googleapis.com/v1/' + CAMINHO_FIRESTORE,
};

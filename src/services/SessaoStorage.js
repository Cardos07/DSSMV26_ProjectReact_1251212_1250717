import AsyncStorage from '@react-native-async-storage/async-storage';
import Sessao from '../model/Sessao';
import { VALIDADE_SESSAO_MS } from '../config/sessao';


const CHAVE_SESSAO = 'sessao';
const CHAVE_ULTIMA_ATIVIDADE = 'ultima_atividade';



export async function guardarSessao(sessao) {
  try {
    await AsyncStorage.setItem(CHAVE_SESSAO, JSON.stringify(sessao));
    await registarAtividade();
    console.log('SessaoStorage: sessão guardada');
  } catch (err) {
    console.log('SessaoStorage: erro ao guardar: ' + err.message);
  }
}



export async function registarAtividade() {
  try {
    await AsyncStorage.setItem(CHAVE_ULTIMA_ATIVIDADE, String(Date.now()));
  } catch (err) {
    console.log('SessaoStorage: erro ao guardar a hora: ' + err.message);
  }
}



export async function lerSessao() {
  try {
    const texto = await AsyncStorage.getItem(CHAVE_SESSAO);
    const ultimaAtividade = Number(await AsyncStorage.getItem(CHAVE_ULTIMA_ATIVIDADE));

    if (texto === null) {
      return null;
    }
    if (Date.now() - ultimaAtividade >= VALIDADE_SESSAO_MS) {
      console.log('SessaoStorage: a sessão guardada já não vale');
      return null;
    }

    const dados = JSON.parse(texto);
    return new Sessao(dados.uid, dados.idToken, dados.refreshToken, dados.numero, dados.expiraEm);
  } catch (err) {
    console.log('SessaoStorage: erro ao ler: ' + err.message);
    return null;
  }
}



export async function apagarSessao() {
  try {
    await AsyncStorage.removeItem(CHAVE_SESSAO);
    await AsyncStorage.removeItem(CHAVE_ULTIMA_ATIVIDADE);
    console.log('SessaoStorage: sessão apagada');
  } catch (err) {
    console.log('SessaoStorage: erro ao apagar: ' + err.message);
  }
}

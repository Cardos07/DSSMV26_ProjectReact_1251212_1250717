// Modelo da sessão: o que a app guarda depois do login.
export default class Sessao {
  constructor(uid, idToken, refreshToken, numero, expiraEm) {
    this.uid = uid;
    this.idToken = idToken;
    this.refreshToken = refreshToken;
    this.numero = numero;
    this.expiraEm = expiraEm; // hora a que o idToken deixa de valer (milissegundos)
  }
}

export default class Sessao {
  constructor(uid, idToken, refreshToken, numero, expiraEm) {
    this.uid = uid;
    this.idToken = idToken;
    this.refreshToken = refreshToken;
    this.numero = numero;
    this.expiraEm = expiraEm;
  }
}

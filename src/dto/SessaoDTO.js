export default class SessaoDTO {
  constructor(localId, idToken, refreshToken, expiresIn) {
    this.localId = localId;
    this.idToken = idToken;
    this.refreshToken = refreshToken;
    this.expiresIn = expiresIn;
  }
}

// DTO da resposta do login (Firebase Auth): o que vem no JSON, com os nomes do JSON.
export default class SessaoDTO {
  constructor(localId, idToken, refreshToken, expiresIn) {
    this.localId = localId; // uid do aluno
    this.idToken = idToken; // prova de login, vai no cabeçalho Authorization
    this.refreshToken = refreshToken;
    this.expiresIn = expiresIn; // segundos até o idToken deixar de valer (texto, ex.: "3600")
  }
}

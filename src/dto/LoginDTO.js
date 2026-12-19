// DTO do pedido de login: os dados no formato que o Firebase Auth pede.
// DTO = objeto só com dados, igual ao que vai no JSON (sem lógica).
export default class LoginDTO {
  constructor(email, password) {
    this.email = email;
    this.password = password;
  }
}

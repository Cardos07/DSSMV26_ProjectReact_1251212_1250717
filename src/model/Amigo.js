// Modelo de um amigo. A posição só existe no ecrã do Mapa (null nos outros sítios).
export default class Amigo {
  constructor(uid, nome, numero) {
    this.uid = uid;
    this.nome = nome;
    this.numero = numero;
  }
}

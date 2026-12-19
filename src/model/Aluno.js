// Modelo de um aluno, como a app o usa.
export default class Aluno {
  constructor(uid, nome, numero, turmaId, foto) {
    this.uid = uid;
    this.nome = nome;
    this.numero = numero;
    this.turmaId = turmaId;
    this.foto = foto; // texto base64 ou null
  }
}

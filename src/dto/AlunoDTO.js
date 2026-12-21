export default class AlunoDTO {
  constructor(uid, nome, numero, turmaId, fotoBase64) {
    this.uid = uid;
    this.nome = nome;
    this.numero = numero;
    this.turmaId = turmaId;
    this.fotoBase64 = fotoBase64;
  }
}

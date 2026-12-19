// DTO de um documento alunos/{uid}/amigos/{uidAmigo} do Firestore.
export default class AmigoDTO {
  constructor(uid, nome, numero) {
    this.uid = uid;
    this.nome = nome;
    this.numero = numero;
  }
}

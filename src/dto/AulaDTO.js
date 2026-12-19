// DTO de um documento da coleção aulas, com os nomes dos campos do Firestore.
export default class AulaDTO {
  constructor(id, nome, diaSemana, horaInicio, horaFim, salaId, turmaId) {
    this.id = id;
    this.nome = nome;
    this.diaSemana = diaSemana;
    this.horaInicio = horaInicio;
    this.horaFim = horaFim;
    this.salaId = salaId;
    this.turmaId = turmaId;
  }
}

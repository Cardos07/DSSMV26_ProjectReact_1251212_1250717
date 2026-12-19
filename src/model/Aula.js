// Modelo de uma aula, como a app a usa (o "nome" do Firestore passa a "disciplina").
export default class Aula {
  constructor(id, disciplina, diaSemana, horaInicio, horaFim, sala) {
    this.id = id;
    this.disciplina = disciplina;
    this.diaSemana = diaSemana; // 1 = segunda ... 7 = domingo
    this.horaInicio = horaInicio; // texto "HH:mm"
    this.horaFim = horaFim;
    this.sala = sala; // id da sala, igual ao id do documento em locais (ex.: "B201")
  }
}

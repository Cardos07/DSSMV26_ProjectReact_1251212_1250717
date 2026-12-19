// DTO de um documento presencas/{uid}: quando o aluno foi visto na biblioteca.
export default class PresencaDTO {
  constructor(atualizadoEm) {
    this.atualizadoEm = atualizadoEm; // texto ISO
  }
}

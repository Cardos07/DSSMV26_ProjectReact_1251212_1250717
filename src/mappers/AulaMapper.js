import Aula from '../model/Aula';


export function aulaDTO2Aula(dto) {
  return new Aula(dto.id, dto.nome, dto.diaSemana, dto.horaInicio, dto.horaFim, dto.salaId);
}

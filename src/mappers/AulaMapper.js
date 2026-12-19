import Aula from '../model/Aula';

// Mapper da aula (igual ao AulaMapper da app Android).

// AulaDTO -> Aula. No Firestore o campo chama-se "nome"; na app é a "disciplina".
export function aulaDTO2Aula(dto) {
  return new Aula(dto.id, dto.nome, dto.diaSemana, dto.horaInicio, dto.horaFim, dto.salaId);
}

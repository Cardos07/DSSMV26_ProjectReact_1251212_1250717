import Local from '../model/Local';


export function localDTO2Local(dto) {
  return new Local(dto.id, dto.nome, dto.latitude, dto.longitude);
}

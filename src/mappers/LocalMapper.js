import Local from '../model/Local';

// Mapper dos locais do campus (igual ao LocalCampusMapper da app Android).

// LocalDTO -> Local.
export function localDTO2Local(dto) {
  return new Local(dto.id, dto.nome, dto.latitude, dto.longitude);
}

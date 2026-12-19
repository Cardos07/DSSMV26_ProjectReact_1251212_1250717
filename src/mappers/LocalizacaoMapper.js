import LocalizacaoDTO from '../dto/LocalizacaoDTO';
import PresencaDTO from '../dto/PresencaDTO';
import Localizacao from '../model/Localizacao';

// Mapper das posições (GPS no mapa e presença na biblioteca).

// LocalizacaoDTO -> Localizacao. A data em texto ISO passa a Date.
export function localizacaoDTO2Localizacao(dto) {
  let atualizadoEm = null;
  if (dto.atualizadoEm) {
    atualizadoEm = new Date(dto.atualizadoEm);
  }
  return new Localizacao(dto.uid, dto.latitude, dto.longitude, atualizadoEm);
}

// Localizacao -> LocalizacaoDTO. A Date passa a texto ISO (o formato do timestampValue).
export function localizacao2LocalizacaoDTO(localizacao) {
  return new LocalizacaoDTO(
    localizacao.uid,
    localizacao.latitude,
    localizacao.longitude,
    localizacao.atualizadoEm.toISOString(),
  );
}

// Momento em que o aluno foi visto na biblioteca -> PresencaDTO.
export function data2PresencaDTO(data) {
  return new PresencaDTO(data.toISOString());
}

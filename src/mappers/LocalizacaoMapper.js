import LocalizacaoDTO from '../dto/LocalizacaoDTO';
import PresencaDTO from '../dto/PresencaDTO';
import Localizacao from '../model/Localizacao';


export function localizacaoDTO2Localizacao(dto) {
  let atualizadoEm = null;
  if (dto.atualizadoEm) {
    atualizadoEm = new Date(dto.atualizadoEm);
  }
  return new Localizacao(dto.uid, dto.latitude, dto.longitude, atualizadoEm);
}



export function localizacao2LocalizacaoDTO(localizacao) {
  return new LocalizacaoDTO(
    localizacao.uid,
    localizacao.latitude,
    localizacao.longitude,
    localizacao.atualizadoEm.toISOString(),
  );
}



export function data2PresencaDTO(data) {
  return new PresencaDTO(data.toISOString());
}

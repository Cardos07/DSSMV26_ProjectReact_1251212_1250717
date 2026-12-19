// DTO de um documento localizacoes/{uid}: a última posição GPS de um aluno.
export default class LocalizacaoDTO {
  constructor(uid, latitude, longitude, atualizadoEm) {
    this.uid = uid;
    this.latitude = latitude;
    this.longitude = longitude;
    this.atualizadoEm = atualizadoEm; // texto ISO, ex.: "2026-12-18T10:00:00.000Z"
  }
}

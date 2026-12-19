// DTO de um documento da coleção locais (salas e biblioteca).
export default class LocalDTO {
  constructor(id, nome, latitude, longitude) {
    this.id = id;
    this.nome = nome;
    this.latitude = latitude;
    this.longitude = longitude;
  }
}

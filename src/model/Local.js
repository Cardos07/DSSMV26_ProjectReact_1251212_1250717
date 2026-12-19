// Modelo de um local do campus (sala ou biblioteca).
export default class Local {
  constructor(id, nome, latitude, longitude) {
    this.id = id;
    this.nome = nome;
    this.latitude = latitude;
    this.longitude = longitude;
  }
}

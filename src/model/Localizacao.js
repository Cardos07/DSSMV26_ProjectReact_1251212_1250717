// Modelo da posição de um aluno no mapa.
export default class Localizacao {
  constructor(uid, latitude, longitude, atualizadoEm) {
    this.uid = uid;
    this.latitude = latitude;
    this.longitude = longitude;
    this.atualizadoEm = atualizadoEm; // Date, ou null se não se sabe
  }
}

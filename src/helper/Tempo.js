// Texto "visto há ..." para um amigo cuja posição tem mais de 5 minutos
// (igual ao AmigosNoMapa da app Android). Devolve null se a posição é recente.
const CINCO_MINUTOS_MS = 5 * 60 * 1000;

export function legendaVistoHa(atualizadoEm, agora) {
  if (atualizadoEm === null) {
    return 'visto há muito tempo';
  }
  const passou = agora - atualizadoEm.getTime();
  if (passou < CINCO_MINUTOS_MS) {
    return null;
  }
  // Math.floor arredonda para baixo: 7,9 min -> 7 min.
  const minutos = Math.floor(passou / 60000);
  if (minutos < 60) {
    return 'visto há ' + minutos + ' min';
  }
  const horas = Math.floor(minutos / 60);
  if (horas < 24) {
    return 'visto há ' + horas + 'h ' + (minutos % 60) + ' min';
  }
  const dias = Math.floor(horas / 24);
  if (dias === 1) {
    return 'visto há 1 dia';
  }
  return 'visto há ' + dias + ' dias';
}

// Distância em metros entre dois pontos (fórmula de Haversine), para saber
// se o aluno andou 3 metros desde o último envio.
export function distanciaMetros(lat1, lon1, lat2, lon2) {
  const raioTerra = 6371000;
  const rad = (graus) => (graus * Math.PI) / 180;
  const dLat = rad(lat2 - lat1);
  const dLon = rad(lon2 - lon1);
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(rad(lat1)) * Math.cos(rad(lat2)) * Math.sin(dLon / 2) * Math.sin(dLon / 2);
  return raioTerra * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

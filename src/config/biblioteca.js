// Dados fixos da deteção da biblioteca (iguais aos do BibliotecaConfig da app Android).

// BSSID (endereço) dos routers da biblioteca, em minúsculas.
export const BSSIDS_BIBLIOTECA = [
  '60:de:f3:11:f4:44',
  '60:de:f3:11:f4:45',
  '60:de:f3:11:f4:46',
  '60:de:f3:58:63:f1',
  '60:de:f3:58:63:f3',
  '60:de:f3:58:63:f5',
];

// Sinal (dBm) a partir do qual se considera que o aluno entrou na biblioteca.
export const LIMIAR_ENTRADA = -65;
// Abaixo deste sinal (ou sem router à vista) considera-se que saiu.
// Ficar entre os dois não muda nada: evita entrar e sair sempre que o sinal oscila.
export const LIMIAR_SAIDA = -75;
// De quanto em quanto tempo se procura o Wi-Fi.
export const INTERVALO_SCAN_MS = 30 * 1000;
// Enquanto o aluno lá está, a hora da presença é renovada de 2 em 2 minutos.
export const RENOVAR_PRESENCA_MS = 2 * 60 * 1000;
// A lotação só conta presenças dos últimos 5 minutos.
export const VALIDADE_PRESENCA_MS = 5 * 60 * 1000;

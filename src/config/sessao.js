// Tempos da sessão (em milissegundos).

// Depois de sair da app, a sessão guardada vale 2 minutos (igual à app Android).
let validade = 2 * 60 * 1000;

// Em desenvolvimento (__DEV__) vale 30 dias, para não repetir o login em cada teste.
// Na versão final (release) o __DEV__ é false e ficam os 2 minutos.
if (__DEV__) {
  validade = 30 * 24 * 60 * 60 * 1000;
}

export const VALIDADE_SESSAO_MS = validade;

// O idToken vale 1 hora: é renovado 5 minutos antes de acabar.
export const MARGEM_RENOVACAO_MS = 5 * 60 * 1000;

// Sem Internet não dá para renovar: tenta outra vez passados 30 segundos.
export const REPETIR_RENOVACAO_MS = 30 * 1000;

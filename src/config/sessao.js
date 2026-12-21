
let validade = 2 * 60 * 1000;

if (__DEV__) {
  validade = 30 * 24 * 60 * 60 * 1000;
}



export const VALIDADE_SESSAO_MS = validade;



export const MARGEM_RENOVACAO_MS = 5 * 60 * 1000;



export const REPETIR_RENOVACAO_MS = 30 * 1000;

// Faz um pedido HTTP (igual ao Service do professor no TP13).
// url -> endereço para onde vai o pedido.
// request -> método (GET, POST...), cabeçalhos e corpo do pedido.
// success -> função chamada com a resposta, se o pedido correr bem.
// failure -> função chamada com o código do erro, se o pedido correr mal.
export function makeHTTPRequest(url, request, success, failure) {
  fetch(url, request)
    .then(res => {
      // O Firebase, quando dá erro, manda o código do erro no corpo da resposta
      // (ex.: INVALID_LOGIN_CREDENTIALS). Lê-se o corpo para ir buscar esse código.
      return res.json().then(body => {
        if (!res.ok) {
          const codigo = body.error && body.error.message ? body.error.message : 'HTTP_' + res.status;
          throw new Error(codigo);
        }
        return body;
      });
    })
    .then(body => success(body))
    // Sem Internet o fetch falha antes de haver resposta: aparece como NETWORK_ERROR.
    .catch(err => failure(err.message === 'Network request failed' ? 'NETWORK_ERROR' : err.message));
}

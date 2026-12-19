// Fluxo 3: manda o pedido ao Firebase e devolve a resposta ao fetchLogin.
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
      // Lê-se como texto primeiro: algumas respostas (ex.: DELETE) vêm sem corpo,
      // e o res.json() rebentava com texto vazio. Sem corpo, fica um objeto vazio.
      return res.text().then(texto => {
        let body = {};
        if (texto) {
          body = JSON.parse(texto);
        }
        if (!res.ok) {
          let codigo = 'HTTP_' + res.status;
          if (body.error && body.error.message) {
            codigo = body.error.message;
          }
          throw new Error(codigo);
        }
        return body;
      });
    })
    .then(body => success(body))
    // Sem Internet o fetch falha antes de haver resposta: aparece como NETWORK_ERROR.
    .catch(err => {
      if (err.message === 'Network request failed') {
        failure('NETWORK_ERROR');
      } else {
        failure(err.message);
      }
    });
}

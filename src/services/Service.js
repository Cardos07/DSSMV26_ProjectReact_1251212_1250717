export function makeHTTPRequest(url, request, success, failure) {
  fetch(url, request)
    .then(res => {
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
    .catch(err => {
      if (err.message === 'Network request failed') {
        failure('NETWORK_ERROR');
      } else {
        failure(err.message);
      }
    });
}

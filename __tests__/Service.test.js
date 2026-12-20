import { makeHTTPRequest } from '../src/services/Service';

const fetchOriginal = global.fetch;
afterEach(() => {
  global.fetch = fetchOriginal;
});

// Faz o pedido com uma resposta falsa e devolve o que a função chamou.
function pedir(resposta) {
  global.fetch = jest.fn(() => resposta);
  return new Promise((resolver) => {
    makeHTTPRequest(
      'https://exemplo.test',
      { method: 'GET' },
      (body) => resolver({ success: body }),
      (codigo) => resolver({ failure: codigo }),
    );
  });
}

const responder = (ok, status, texto) => Promise.resolve({ ok: ok, status: status, text: () => Promise.resolve(texto) });

test('uma resposta boa chama o success com o JSON já lido', async () => {
  expect(await pedir(responder(true, 200, '{"a":1}'))).toEqual({ success: { a: 1 } });
});

test('um erro do Firebase chama o failure com o código do Firebase', async () => {
  const texto = '{"error":{"message":"INVALID_LOGIN_CREDENTIALS"}}';
  expect(await pedir(responder(false, 400, texto))).toEqual({ failure: 'INVALID_LOGIN_CREDENTIALS' });
});

test('a falta de Internet chama o failure com NETWORK_ERROR', async () => {
  expect(await pedir(Promise.reject(new TypeError('Network request failed')))).toEqual({ failure: 'NETWORK_ERROR' });
});

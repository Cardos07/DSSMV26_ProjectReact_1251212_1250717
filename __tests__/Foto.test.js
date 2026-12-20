import { enviarFoto } from '../src/context/FotoActions';

const fetchOriginal = global.fetch;
afterEach(() => {
  global.fetch = fetchOriginal;
});

const responder = (ok, status, texto) => Promise.resolve({ ok: ok, status: status, text: () => Promise.resolve(texto) });

test('enviar a foto faz um PATCH que só muda o campo da foto', async () => {
  global.fetch = jest.fn(() => responder(true, 200, '{}'));
  const action = await new Promise((dispatch) => enviarFoto('uid1', 'token1', 'fotoNova', dispatch));
  const [url, request] = global.fetch.mock.calls[0];
  expect(request.method).toBe('PATCH');
  expect(url).toMatch(/\/alunos\/uid1\?updateMask\.fieldPaths=fotoBase64$/);
  expect(JSON.parse(request.body)).toEqual({ fields: { fotoBase64: { stringValue: 'fotoNova' } } });
  expect(action).toEqual({ type: 'FETCH_FOTO_SUCCESS', payload: { data: 'fotoNova' } });
});

import { adicionarAmigo, removerAmigo } from '../src/context/AmigosActions';
import Amigo from '../src/model/Amigo';

const CAMINHO = 'projects/mapa-isep/databases/(default)/documents';
const sessao = { uid: 'uid1', numero: '1250000', idToken: 'token1' };
const fetchOriginal = global.fetch;

afterEach(() => {
  global.fetch = fetchOriginal;
});

const aluno = (uid, nome, numero) => ({
  name: CAMINHO + '/alunos/' + uid,
  fields: { nome: { stringValue: nome }, numero: { stringValue: numero } },
});

// Cada pedido recebe a resposta seguinte da lista. Espera até chegar a action do tipo pedido.
function correr(respostas, acao, tipoFinal) {
  global.fetch = jest.fn(() => Promise.resolve({ ok: true, status: 200, text: () => Promise.resolve(JSON.stringify(respostas.shift())) }));
  return new Promise((resolver) => {
    const actions = [];
    acao((action) => {
      actions.push(action);
      if (action.type === tipoFinal) {
        resolver(actions);
      }
    });
  });
}

test('adicionar faz os pedidos por ordem, grava nos dois sentidos e volta a pedir a lista', async () => {
  const respostas = [aluno('uid1', 'Ana', '1250000'), [{ document: aluno('uid2', 'Rui', '1251111') }], {}, {}];
  const actions = await correr(respostas, (dispatch) => adicionarAmigo(sessao, '1251111', dispatch), 'FETCH_AMIGOS_SUCCESS');
  const pedidos = global.fetch.mock.calls;
  expect(pedidos.map((p) => p[1].method)).toEqual(['GET', 'POST', 'POST', 'GET']);
  expect(pedidos[2][0]).toMatch(/:commit$/);
  expect(JSON.parse(pedidos[2][1].body).writes).toHaveLength(2);
  expect(actions.map((a) => a.type)).toEqual(['FETCH_AMIGOS_STARTED', 'ALTERAR_AMIGOS_SUCCESS', 'FETCH_AMIGOS_SUCCESS']);
  expect(actions[1].payload.mensagem).toBe('Amigo adicionado.');
});

test('adicionar um número que não existe não grava nada', async () => {
  const respostas = [aluno('uid1', 'Ana', '1250000'), [{ readTime: 'x' }]];
  const actions = await correr(respostas, (dispatch) => adicionarAmigo(sessao, '9999999', dispatch), 'ALTERAR_AMIGOS_FAILURE');
  expect(actions[0].payload.aviso).toBe('Não existe um aluno com esse número.');
  expect(global.fetch).toHaveBeenCalledTimes(2);
});

test('remover apaga nos dois sentidos e volta a pedir a lista', async () => {
  const actions = await correr([{}, {}], (dispatch) => removerAmigo(sessao, new Amigo('uid2', 'Rui', '1251111'), dispatch), 'FETCH_AMIGOS_SUCCESS');
  const pedidos = global.fetch.mock.calls;
  expect(JSON.parse(pedidos[0][1].body).writes).toEqual([
    { delete: CAMINHO + '/alunos/uid1/amigos/uid2' },
    { delete: CAMINHO + '/alunos/uid2/amigos/uid1' },
  ]);
  expect(actions[1].payload.mensagem).toBe('Amigo removido.');
});

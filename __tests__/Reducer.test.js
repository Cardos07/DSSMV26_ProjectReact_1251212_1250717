import reducer from '../src/context/Reducer';
import initialState from '../src/context/EstadoInicial';
import { login, logout } from '../src/context/Actions';
import { fetchAulasStarted, fetchAulasSuccess, fetchAulasFailure } from '../src/context/AulasActions';
import { fetchAmigosSuccess, alterarAmigosFailure } from '../src/context/AmigosActions';
import { permissaoLocalizacao } from '../src/context/BibliotecaActions';
import Sessao from '../src/model/Sessao';
import Amigo from '../src/model/Amigo';

const sessao = new Sessao('uid1', 'token1', 'refresh1', '1250717', 1000);
const amigo = new Amigo('uid2', 'Rui', '1251111');

test('LOGIN guarda a sessão e abre o Início', () => {
  const state = reducer(initialState, login(sessao));
  expect(state.sessao).toBe(sessao);
  expect(state.ecraAtual).toBe('inicio');
});

test('LOGOUT apaga os dados do aluno e mantém só a permissão de localização', () => {
  let state = reducer(initialState, login(sessao));
  state = reducer(state, fetchAmigosSuccess([amigo]));
  state = reducer(state, permissaoLocalizacao(true));
  state = reducer(state, logout());
  expect(state.sessao).toBeNull();
  expect(state.amigos.data).toEqual([]);
  expect(state.ecraAtual).toBe('login');
  expect(state.biblioteca.permissao).toBe(true);
});

test('FETCH_AULAS passa por STARTED, SUCCESS e FAILURE', () => {
  const pedido = reducer(initialState, fetchAulasStarted());
  expect(pedido.aulas.loading).toBe(true);
  const certo = reducer(pedido, fetchAulasSuccess([{ id: 'a1' }]));
  expect(certo.aulas).toEqual({ loading: false, error: null, data: [{ id: 'a1' }] });
  const errado = reducer(pedido, fetchAulasFailure('erro'));
  expect(errado.aulas).toEqual({ loading: false, error: 'erro', data: [] });
});

test('ALTERAR_AMIGOS_FAILURE mostra o aviso e mantém a lista', () => {
  let state = reducer(initialState, fetchAmigosSuccess([amigo]));
  state = reducer(state, alterarAmigosFailure('Este aluno já é teu amigo.'));
  expect(state.amigos.aviso).toBe('Este aluno já é teu amigo.');
  expect(state.amigos.data).toEqual([amigo]);
});

test('o reducer nunca altera o state antigo', () => {
  const copia = JSON.stringify(initialState);
  reducer(initialState, login(sessao));
  expect(JSON.stringify(initialState)).toBe(copia);
});

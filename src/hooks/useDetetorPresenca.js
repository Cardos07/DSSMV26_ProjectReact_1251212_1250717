import { useContext, useEffect, useRef } from 'react';
import AppContext from '../context/AppContext';
import { marcarPresenca, removerPresenca, fetchLotacao } from '../context/BibliotecaActions';
import { sinalDaBiblioteca } from '../helper/WifiBiblioteca';
import useAppAtiva from './useAppAtiva';
import { LIMIAR_ENTRADA, LIMIAR_SAIDA, INTERVALO_SCAN_MS, RENOVAR_PRESENCA_MS } from '../config/biblioteca';

// Espera antes de parar quando a app vai para fundo (igual à app Android):
// se o aluno só trocar de app por um instante, o detetor não para.
const ESPERA_ANTES_DE_PARAR_MS = 2000;

// Detetor de presença na biblioteca (como o DetetorPresenca da app Android).
// Não desenha nada: só corre por trás, em qualquer ecrã, enquanto há sessão,
// a app está à frente e há permissão de localização.
// De 30 em 30 s vê o sinal do router da biblioteca e decide:
//   não estava lá e o sinal é forte (>= -65)        -> marca a presença (PATCH)
//   estava lá e o sinal é fraco (< -75) ou não há   -> tira a presença (DELETE)
//   continua lá e já passaram 2 min                 -> renova a presença (PATCH)
// No fim de cada ciclo atualiza a lotação do cartão da biblioteca.
export default function useDetetorPresenca() {
  const { state, dispatch } = useContext(AppContext);
  const { sessao } = state;
  const temPermissao = state.biblioteca.permissao === true;
  const appAtiva = useAppAtiva();

  // useRef: valores que passam de um ciclo para o outro sem voltar a desenhar nada.
  const presente = useRef(false);
  const ultimaRenovacao = useRef(0);

  useEffect(() => {
    if (sessao === null) {
      // Sessão terminada: o próximo aluno a entrar começa como "fora da biblioteca".
      presente.current = false;
      return undefined;
    }
    if (!temPermissao) {
      return undefined;
    }

    let ativo = true; // passa a false quando o detetor para (o ciclo que estiver a meio não continua)
    let proximo = null; // temporizador do próximo ciclo
    let paragem = null; // temporizador dos 2 s antes de parar

    const agendarProximo = () => {
      if (ativo) {
        proximo = setTimeout(ciclo, INTERVALO_SCAN_MS);
      }
    };

    // Depois de marcar/tirar: guarda o novo estado, atualiza a lotação e agenda o ciclo seguinte.
    const depoisDeEnviar = (novoPresente) => (ok) => {
      if (ok) {
        presente.current = novoPresente;
        if (novoPresente) {
          ultimaRenovacao.current = Date.now();
        }
      }
      fetchLotacao(sessao.idToken, dispatch);
      agendarProximo();
    };

    const ciclo = () => {
      if (!ativo) {
        return;
      }
      sinalDaBiblioteca().then((sinal) => {
        if (!ativo) {
          return;
        }
        const forte = sinal !== null && sinal >= LIMIAR_ENTRADA;
        const fraco = sinal === null || sinal < LIMIAR_SAIDA;
        console.log('DetetorPresenca: sinal ' + sinal + ', presente:' + presente.current);

        if (!presente.current && forte) {
          marcarPresenca(sessao, depoisDeEnviar(true)); // entrou
        } else if (presente.current && fraco) {
          removerPresenca(sessao, depoisDeEnviar(false)); // saiu
        } else if (presente.current && Date.now() - ultimaRenovacao.current >= RENOVAR_PRESENCA_MS) {
          marcarPresenca(sessao, depoisDeEnviar(true)); // continua lá: renova a hora
        } else {
          fetchLotacao(sessao.idToken, dispatch); // nada mudou: só atualiza a lotação
          agendarProximo();
        }
      });
    };

    const parar = () => {
      console.log('DetetorPresenca: para');
      ativo = false;
      clearTimeout(proximo);
      // Ao voltar, o primeiro ciclo marca outra vez se o router estiver perto.
      presente.current = false;
    };

    if (appAtiva) {
      console.log('DetetorPresenca: começa');
      ciclo();
    } else {
      // App em fundo: para daqui a 2 s (se, entretanto, voltar à frente, este efeito é cancelado
      // e volta a correr com appAtiva a true).
      paragem = setTimeout(parar, ESPERA_ANTES_DE_PARAR_MS);
    }

    // Corre quando muda a sessão, a permissão ou o appAtiva, e no logout.
    return () => {
      clearTimeout(paragem);
      ativo = false;
      clearTimeout(proximo);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [sessao, temPermissao, appAtiva]);
}

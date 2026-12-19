import { useContext, useEffect, useRef } from 'react';
import AppContext from '../context/AppContext';
import { logout } from '../context/Actions';
import { restaurarSessao, fetchRenovarSessao } from '../context/SessaoActions';
import { guardarSessao, apagarSessao, registarAtividade } from '../services/SessaoStorage';
import useAppAtiva from '../helper/useAppAtiva';
import { VALIDADE_SESSAO_MS, MARGEM_RENOVACAO_MS, REPETIR_RENOVACAO_MS } from '../config/sessao';

// Trata da sessão em qualquer ecrã: repõe, guarda, termina e renova.
export default function useSessao() {

  const { state, dispatch } = useContext(AppContext);
  const { sessao } = state;
  const appAAbrir = state.ecraAtual === 'abertura';
  const appAtiva = useAppAtiva();

  // Hora a que o aluno saiu da app (null enquanto a app está à frente).
  const saiuEm = useRef(null);


  // Repor: corre uma vez, quando a app abre.
  useEffect(() => {
    restaurarSessao(dispatch);
  }, [dispatch]);


  // Guardar: corre quando a sessão muda (login, renovação ou fim da sessão).
  // Com a app a abrir não faz nada, senão apagava a sessão guardada antes de ela ser lida.
  useEffect(() => {
    if (appAAbrir) {
      return;
    }
    if (sessao === null) {
      apagarSessao();
    } else {
      guardarSessao(sessao);
    }
  }, [sessao, appAAbrir]);


  // Terminar: ao voltar à app depois de passar a VALIDADE_SESSAO_MS, pede o login outra vez.
  useEffect(() => {
    if (sessao === null) {
      saiuEm.current = null;
      return;
    }
    if (!appAtiva) {
      saiuEm.current = Date.now();
      registarAtividade();
      return;
    }
    if (saiuEm.current !== null && Date.now() - saiuEm.current >= VALIDADE_SESSAO_MS) {
      console.log('useSessao: a sessão já não vale');
      dispatch(logout());
    }
    saiuEm.current = null;
  }, [sessao, appAtiva, dispatch]);


  // Renovar: marca a renovação do idToken para 5 minutos antes de ele acabar.
  useEffect(() => {
    if (sessao === null || !appAtiva) {
      return undefined;
    }

    let ativo = true;
    let temporizador = null;

    const marcarRenovacao = (espera) => {
      temporizador = setTimeout(renovar, espera);
    };

    // Com ativo a false, a resposta que chegar atrasada é ignorada.
    const renovar = () => {
      const dispatchSeAtivo = (action) => {
        if (ativo) {
          dispatch(action);
        }
      };
      const semInternet = () => {
        if (ativo) {
          marcarRenovacao(REPETIR_RENOVACAO_MS);
        }
      };
      fetchRenovarSessao(sessao, dispatchSeAtivo, semInternet);
    };

    const falta = sessao.expiraEm - MARGEM_RENOVACAO_MS - Date.now();
    marcarRenovacao(Math.max(falta, 0));

    // Corre quando a sessão muda ou a app vai para trás: cancela a renovação marcada.
    return () => {
      ativo = false;
      clearTimeout(temporizador);
    };
  }, [sessao, appAtiva, dispatch]);
}

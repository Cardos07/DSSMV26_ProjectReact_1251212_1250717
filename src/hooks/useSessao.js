import { useContext, useEffect, useRef } from 'react';
import AppContext from '../context/AppContext';
import { logout } from '../context/Actions';
import { restaurarSessao, fetchRenovarSessao } from '../context/SessaoActions';
import { guardarSessao, apagarSessao, registarAtividade } from '../services/SessaoStorage';
import useAppAtiva from './useAppAtiva';
import { VALIDADE_SESSAO_MS, MARGEM_RENOVACAO_MS, REPETIR_RENOVACAO_MS } from '../config/sessao';

export default function useSessao() {

  const { state, dispatch } = useContext(AppContext);
  const { sessao } = state;
  const appAAbrir = state.ecraAtual === 'abertura';
  const appAtiva = useAppAtiva();

  const saiuEm = useRef(null);

  useEffect(() => {
    restaurarSessao(dispatch);
  }, [dispatch]);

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

  useEffect(() => {
    if (sessao === null || !appAtiva) {
      return undefined;
    }

    let ativo = true;
    let temporizador = null;

    const marcarRenovacao = (espera) => {
      temporizador = setTimeout(renovar, espera);
    };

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

    return () => {
      ativo = false;
      clearTimeout(temporizador);
    };
  }, [sessao, appAtiva, dispatch]);
}

import { useState, useEffect } from 'react';
import { AppState } from 'react-native';

export default function useAppAtiva() {
  const [ativa, setAtiva] = useState(AppState.currentState === 'active');

  useEffect(() => {
    const subscricao = AppState.addEventListener('change', (estado) => {
      console.log('useAppAtiva: ' + estado);
      setAtiva(estado === 'active');
    });
    return () => subscricao.remove();
  }, []);

  return ativa;
}

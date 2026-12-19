import { useState, useEffect } from 'react';
import { AppState } from 'react-native';

// Diz se a app está à frente (true) ou em fundo/fechada (false).
// O AppState avisa sempre que isto muda (ex.: o aluno carrega no botão Home e depois volta).
// Serve para parar o GPS, os pedidos de 5 em 5 s e o detetor quando a app não está à vista.
export default function useAppAtiva() {
  const [ativa, setAtiva] = useState(AppState.currentState === 'active');

  useEffect(() => {
    const subscricao = AppState.addEventListener('change', (estado) => {
      console.log('useAppAtiva: ' + estado);
      setAtiva(estado === 'active');
    });
    // Ao sair do ecrã deixa de ouvir, para não ficarem avisos pendurados.
    return () => subscricao.remove();
  }, []);

  return ativa;
}

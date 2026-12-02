import { View } from 'react-native';
import LoginForm from '../components/LoginForm';

// Ecrã de login: decide como o ecrã é apresentado e onde ficam os componentes.
const ScreenLogin = () => {
  return (
    // flex: 1 -> a View ocupa, de forma invisível, o ecrã todo; as caixas e o botão ficam do mesmo tamanho.
    // justifyContent: 'center' -> como a View tem o tamanho do ecrã, as caixas ficam mesmo no centro do ecrã.
    <View style={{ flex: 1, justifyContent: 'center' }}>
      {/* Mete aqui o LoginForm (caixas, botão e código). */}
      <LoginForm />
    </View>
  );
};

// Quando a app abre e ninguém tem sessão iniciada, tem de aparecer o ecrã de login.
// Quem decide que ecrã aparece é o App.js, que é outro ficheiro.
// Cada ficheiro é fechado e o que está lá dentro não se vê de fora: sem o export default,
// o App.js não conseguia ir buscar o ScreenLogin e o ecrã de login nunca aparecia.
export default ScreenLogin;

import { View, Text, Image, ScrollView, StyleSheet } from 'react-native';
import LoginForm from '../components/LoginForm';
import { CORES } from '../config/cores';

// Ecrã de login: decide como o ecrã é apresentado e onde ficam os componentes.
// Disposição igual à do activity_login.xml da app Android: dois cartões brancos e um rodapé.
const ScreenLogin = () => {
  console.log('ScreenLogin: render');
  return (
    // ScrollView: deixa deslizar o ecrã quando o teclado aparece e o conteúdo não cabe todo.
    // contentContainerStyle: estilo do que está DENTRO do ScrollView.
    <ScrollView style={styles.ecra} contentContainerStyle={styles.conteudo}>



      {/* ===== 1.º cartão: logótipo, nome da app, frase e mapa do campus ===== */}
      <View style={styles.cartao}>
        <View style={styles.marca}>
          {/* require(...) vai buscar uma imagem que está dentro do projeto (pasta assets/images). */}
          <Image style={styles.logo} source={require('../../assets/images/logo.jpg')} />
          <Text style={styles.nomeApp}>Mapa ISEP</Text>
        </View>
        <Text style={styles.texto}>O teu campus, mais perto.</Text>
        {/* resizeMode="contain": a imagem cabe toda na caixa sem ser cortada. */}
        <Image
          style={styles.mapa}
          source={require('../../assets/images/mapa_campus.jpg')}
          resizeMode="contain"
        />
      </View>
      {/* ===== Fim do 1.º cartão ===== */}



      {/* ===== 2.º cartão: o formulário de login (caixas, botão e código) ===== */}
      <View style={[styles.cartao, styles.cartaoLogin]}>
        <LoginForm />
      </View>
      {/* ===== Fim do 2.º cartão ===== */}



      {/* ===== Rodapé ===== */}
      <Text style={styles.rodape}>Instituto Superior de Engenharia do Porto</Text>
      {/* ===== Fim do rodapé ===== */}



    </ScrollView>
  );
};










const styles = StyleSheet.create({
  ecra: {
    flex: 1,
    backgroundColor: CORES.branco,
  },
  // flexGrow: 1 + justifyContent: 'center' -> os cartões ficam ao centro do ecrã na vertical.
  conteudo: {
    flexGrow: 1,
    justifyContent: 'center',
    padding: 24,
    paddingTop: 64, // espaço para a barra de estado (horas, bateria) + margem
  },
  // Cartão branco com borda e cantos de 24, como o bg_campus_card.xml.
  cartao: {
    padding: 18,
    borderRadius: 24,
    borderWidth: 1,
    borderColor: CORES.borda,
    backgroundColor: CORES.cartao,
  },
  // O 2.º cartão tem mais espaço por dentro e fica 20 abaixo do 1.º.
  cartaoLogin: {
    marginTop: 20,
    padding: 24,
  },
  marca: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  logo: {
    width: 48,
    height: 48,
  },
  nomeApp: {
    marginLeft: 12,
    fontSize: 22,
    fontWeight: '500',
    color: CORES.texto,
  },
  texto: {
    marginTop: 12,
    fontSize: 15,
    color: CORES.texto,
  },
  mapa: {
    width: '100%',
    height: 180,
    marginTop: 10,
    borderRadius: 12,
  },
  rodape: {
    marginTop: 24,
    fontSize: 12,
    textAlign: 'center',
    color: CORES.texto,
  },
});

// Quando a app abre e ninguém tem sessão iniciada, tem de aparecer o ecrã de login.
// Quem decide que ecrã aparece é o App.js, que é outro ficheiro.
// Cada ficheiro é fechado e o que está lá dentro não se vê de fora: sem o export default,
// o App.js não conseguia ir buscar o ScreenLogin e o ecrã de login nunca aparecia.
export default ScreenLogin;

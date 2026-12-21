import { View, Text, Image, ScrollView, StyleSheet } from 'react-native';
import LoginForm from '../components/LoginForm';
import { CORES } from '../config/cores';

const ScreenLogin = () => {
  console.log('ScreenLogin: render');
  return (
    <ScrollView style={styles.ecra} contentContainerStyle={styles.conteudo}>



      {/* ===== 1.º cartão: logótipo, nome da app, frase e mapa do campus ===== */}
      <View style={styles.cartao}>
        <View style={styles.marca}>
          <Image style={styles.logo} source={require('../../assets/images/logo.jpg')} />
          <Text style={styles.nomeApp}>Mapa ISEP</Text>
        </View>
        <Text style={styles.texto}>O teu campus, mais perto.</Text>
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
  conteudo: {
    flexGrow: 1,
    justifyContent: 'center',
    padding: 24,
    paddingTop: 64,
  },
  cartao: {
    padding: 18,
    borderRadius: 24,
    borderWidth: 1,
    borderColor: CORES.borda,
    backgroundColor: CORES.cartao,
  },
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



export default ScreenLogin;

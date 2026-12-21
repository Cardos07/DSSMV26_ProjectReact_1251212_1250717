import { useState, useContext } from 'react';
import { View, Text, TextInput, TouchableOpacity, StyleSheet } from 'react-native';
import AppContext from '../context/AppContext';
import { CORES } from '../config/cores';
import { loginStarted, loginFailure, fetchLogin } from '../context/LoginActions';

function temSeteDigitos(texto) {
  if (texto.length !== 7) {
    return false;
  }
  for (let i = 0; i < texto.length; i++) {
    if (texto[i] < '0' || texto[i] > '9') {
      return false;
    }
  }
  return true;
}



const LoginForm = () => {
  const [numero, setNumero] = useState('');

  const [password, setPassword] = useState('');

  const { state, dispatch } = useContext(AppContext);
  const { loading, error } = state.login;
  console.log('LoginForm: render: loading:' + loading + ', erro:' + error);

  const entrar = () => {
    console.log('LoginForm: entrar: numero ' + numero);
    if (!temSeteDigitos(numero.trim())) {
      dispatch(loginFailure('O número de estudante deve ter exatamente 7 dígitos.'));
      return;
    }
    if (password.length === 0) {
      dispatch(loginFailure('Introduz a password.'));
      return;
    }
    if (password.length > 10) {
      dispatch(loginFailure('A password não pode exceder 10 caracteres.'));
      return;
    }

    dispatch(loginStarted());
    fetchLogin(numero, password, dispatch);
  };

  return (
    <View>



      {/* ===== Título e texto do cartão, como no activity_login.xml do Android ===== */}
      <Text style={styles.titulo}>Bem-vindo de volta.</Text>
      <Text style={styles.intro}>Entra com a tua conta de estudante.</Text>
      {/* ===== Fim do título ===== */}



      {/* ===== Caixa do número de estudante ===== */}
      <Text style={styles.rotulo}>Número de estudante</Text>
      <TextInput
        style={styles.caixa}
        placeholder="Número de 7 dígitos"
        placeholderTextColor={CORES.texto}
        keyboardType="number-pad"
        maxLength={7}
        editable={!loading}
        onChangeText={setNumero}
      />
      {/* ===== Fim da caixa do número ===== */}



      {/* ===== Caixa da password ===== */}
      <Text style={styles.rotulo}>Password</Text>
      <TextInput
        style={styles.caixa}
        placeholder="A tua password"
        placeholderTextColor={CORES.texto}
        secureTextEntry={true}
        maxLength={10}
        editable={!loading}
        onChangeText={setPassword}
      />
      {/* ===== Fim da caixa da password ===== */}



      {/* ===== Botão "Entrar" ===== */}
      <TouchableOpacity style={styles.botao} onPress={entrar} disabled={loading}>
        {loading ? <Text style={styles.textoBotao}>A entrar...</Text> : <Text style={styles.textoBotao}>Entrar</Text>}
      </TouchableOpacity>
      {/* ===== Fim do botão "Entrar" ===== */}



      {/* ===== Mensagem de erro (caixa rosa, bg_campus_error.xml do Android) ===== */}
      {error !== null && <Text style={styles.erro}>{error}</Text>}
      {/* ===== Fim da mensagem de erro ===== */}



    </View>
  );
};










const styles = StyleSheet.create({
  titulo: {
    fontSize: 24,
    fontWeight: '500',
    color: CORES.texto,
  },
  intro: {
    marginTop: 6,
    fontSize: 15,
    color: CORES.texto,
  },
  rotulo: {
    marginTop: 20,
    fontSize: 14,
    fontWeight: '500',
    color: CORES.texto,
  },
  caixa: {
    marginTop: 8,
    minHeight: 56,
    padding: 16,
    fontSize: 16,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: CORES.branco,
    backgroundColor: CORES.fundo,
    color: CORES.texto,
  },
  botao: {
    marginTop: 24,
    minHeight: 56,
    borderRadius: 16,
    backgroundColor: CORES.vermelho,
    justifyContent: 'center',
    alignItems: 'center',
  },
  textoBotao: {
    fontSize: 16,
    fontWeight: '500',
    color: CORES.texto,
  },
  erro: {
    marginTop: 12,
    padding: 12,
    borderRadius: 12,
    backgroundColor: CORES.fundoErro,
    color: CORES.texto,
  },
});



export default LoginForm;

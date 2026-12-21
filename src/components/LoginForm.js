import { useState, useContext } from 'react';
import { View, Text, TextInput, TouchableOpacity, StyleSheet } from 'react-native';
import AppContext from '../context/AppContext';
import { CORES } from '../config/cores';
import { loginStarted, loginFailure, fetchLogin } from '../context/LoginActions';

// Devolve true se o texto tiver exatamente 7 caracteres e todos forem algarismos (0 a 9).
// texto.length -> número de caracteres; texto[i] -> o caracter na posição i.
// '0' <= c <= '9' compara caracteres: só os algarismos ficam entre '0' e '9'.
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

// Componente: a parte do ecrã que a pessoa vê e usa (caixas e botão Entrar).
// Parte do login que funciona: caixas, botão e o código.
// Guarda-se na variável LoginForm uma função (o componente).
// Em JavaScript, uma variável pode guardar um número, um texto ou uma função.
// const porque a função não deve mudar.
// () -> valores que a função recebe de fora; aqui não recebe nada.
// => -> separa o que a função recebe ( ) do que ela faz { }.
const LoginForm = () => {
  // Mesma ideia da password, mas para o número de aluno.
  const [numero, setNumero] = useState('');

  // useState cria um par: password (valor, começa vazio '') e setPassword (função que o muda).
  // Usa-se a função e não um = porque, além de mudar o valor, avisa o React para fazer render
  // (voltar a desenhar o ecrã). Uma variável normal mudava sem o ecrã atualizar.
  // Cada letra escrita chama o setPassword, há render e aparece mais uma bola no campo.
  const [password, setPassword] = useState('');

  // useContext vai buscar à store (AppProvider) o estado global e o dispatch.
  // loading -> true enquanto se espera pelo Firebase; error -> mensagem a mostrar (ou null).
  const { state, dispatch } = useContext(AppContext);
  const { loading, error } = state.login;
  console.log('LoginForm: render: loading:' + loading + ', erro:' + error);

  // Função chamada quando se carrega em Entrar.
  // Cria uma função chamada entrar, com o código que corre ao carregar em Entrar.
  // A ligação ao toque está no botão, em onPress={entrar}.
  const entrar = () => {
    console.log('LoginForm: entrar: numero ' + numero);
    // Mesmas regras da app Android: número com 7 dígitos e password entre 1 e 10 caracteres.
    // numero.trim(): o trim() tira os espaços do início e do fim do que foi escrito.
    // Por exemplo, " 1250717 " fica "1250717".
    if (!temSeteDigitos(numero.trim())) {
      // dispatch(loginFailure('...')) entrega ao reducer o objeto que o loginFailure criou.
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

    // Mandar a action chama-se fazer dispatch.
    // Avisa que o login começou (loading a true) e faz o pedido ao Firebase.
    // Quando chegar a resposta, o fetchLogin faz dispatch do sucesso ou do erro.
    dispatch(loginStarted());
    // Fluxo 1: ao carregar em Entrar, o componente entrega o número e a password ao fetchLogin,
    // que está no ficheiro das actions.
    fetchLogin(numero, password, dispatch);
  };

  // Devolve o que aparece no ecrã. O React chama esta função e desenha o que ela devolve.
  return (
    <View>



      {/* ===== Título e texto do cartão, como no activity_login.xml do Android ===== */}
      <Text style={styles.titulo}>Bem-vindo de volta.</Text>
      <Text style={styles.intro}>Entra com a tua conta de estudante.</Text>
      {/* ===== Fim do título ===== */}



      {/* ===== Caixa do número de estudante ===== */}
      <Text style={styles.rotulo}>Número de estudante</Text>
      {/* Caixa para o número de aluno.
          onChangeText: chama o setNumero sempre que o texto muda.
          editable={!loading}: enquanto está a carregar, não deixa escrever.
          maxLength: não deixa escrever mais do que 7 algarismos (como no Android). */}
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
      {/* secureTextEntry: mostra bolas em vez das letras.
          onChangeText: opção da caixa que recebe uma função e a chama sempre que o texto muda.
          Aqui chama o setPassword com o texto novo, que muda a password,
          o que faz o React redesenhar o ecrã. */}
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
      {/* O <Button> do React Native não deixa mudar a cor nem os cantos,
          por isso usa-se um TouchableOpacity (área que se pode tocar) com um Text lá dentro.
          onPress={entrar}: o botão chama a função entrar quando alguém lhe toca.
          disabled={loading}: enquanto está a carregar, o botão não responde.
          Enquanto carrega, mostra "A entrar..." no lugar de "Entrar". */}
      <TouchableOpacity style={styles.botao} onPress={entrar} disabled={loading}>
        {loading ? <Text style={styles.textoBotao}>A entrar...</Text> : <Text style={styles.textoBotao}>Entrar</Text>}
      </TouchableOpacity>
      {/* ===== Fim do botão "Entrar" ===== */}



      {/* ===== Mensagem de erro (caixa rosa, bg_campus_error.xml do Android) ===== */}
      {/* Fluxo 6: o ecrã mostra a mensagem que o reducer guardou no estado. */}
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
  // Caixa de texto com fundo claro e cantos de 14, como o bg_campus_input.xml.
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
  // Botão vermelho com cantos de 16, como o btnLogin do Android.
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

// export default: deixa outros ficheiros usarem o LoginForm.
export default LoginForm;

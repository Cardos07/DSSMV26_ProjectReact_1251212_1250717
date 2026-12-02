import { useState, useContext } from 'react';
import { View, Text, TextInput, Button, ActivityIndicator } from 'react-native';
import AppContext from '../context/AppContext';
import { loginStarted, loginFailure, fetchLogin } from '../context/LoginActions';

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

  // Função chamada quando se carrega em Entrar.
  const entrar = () => {
    // Mesmas regras da app Android: número com 7 dígitos e password entre 1 e 10 caracteres.
    if (!/^\d{7}$/.test(numero.trim())) {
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

    // Avisa que o login começou (loading a true) e faz o pedido ao Firebase.
    // Quando chegar a resposta, o fetchLogin faz dispatch do sucesso ou do erro.
    dispatch(loginStarted());
    fetchLogin(numero, password, dispatch);
  };

  // Devolve o que aparece no ecrã. O React chama esta função e desenha o que ela devolve.
  return (
    <View>
      {/* Caixa para o número de aluno.
          onChangeText: chama o setNumero sempre que o texto muda.
          editable={!loading}: enquanto está a carregar, não deixa escrever. */}
      <TextInput
        placeholder="Número de aluno"
        keyboardType="number-pad"
        editable={!loading}
        onChangeText={setNumero}
      />

      {/* secureTextEntry: mostra bolas em vez das letras.
          onChangeText: opção da caixa que recebe uma função e a chama sempre que o texto muda.
          Aqui chama o setPassword com o texto novo, que muda a password,
          o que faz o React redesenhar o ecrã. */}
      <TextInput
        placeholder="Password"
        secureTextEntry={true}
        editable={!loading}
        onChangeText={setPassword}
      />

      {/* Se houver erro, mostra a mensagem a vermelho. */}
      {error !== null && <Text style={{ color: 'red' }}>{error}</Text>}

      {/* title: texto do botão.
          onPress: opção do botão que recebe uma função e a chama quando se carrega nele.
          disabled={loading}: enquanto está a carregar, o botão não responde. */}
      <Button title="Entrar" onPress={entrar} disabled={loading} />

      {/* Rodinha de carregamento enquanto se espera pelo Firebase. */}
      {loading && <ActivityIndicator />}
    </View>
  );
};

// export default: deixa outros ficheiros usarem o LoginForm.
export default LoginForm;

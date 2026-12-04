import { useState, useContext } from 'react';
import { View, Text, TextInput, Button, ActivityIndicator } from 'react-native';
import AppContext from '../context/AppContext';
import { loginStarted, loginFailure, fetchLogin } from '../context/LoginActions';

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

  // Função chamada quando se carrega em Entrar.
  // Cria uma função chamada entrar, com o código que corre ao carregar em Entrar.
  // A ligação ao toque está no botão, em onPress={entrar}.
  const entrar = () => {
    // Mesmas regras da app Android: número com 7 dígitos e password entre 1 e 10 caracteres.
    // Sem o ^ e o $, a regra só procurava 7 algarismos seguidos em qualquer parte do texto.
    // Assim, 12345678 ou abc1234567 também passavam, porque têm 7 algarismos lá dentro.
    // numero.trim(): o trim() tira os espaços do início e do fim do que foi escrito.
    // Por exemplo, " 1250717 " fica "1250717".
    // .test(...): aplica a regra /^\d{7}$/ ao número e devolve true se ele cumprir a regra
    // ou false se não cumprir.
    if (!/^\d{7}$/.test(numero.trim())) {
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

      {/* Fluxo 6: o ecrã mostra a mensagem que o reducer guardou no estado.
          Se houver erro, mostra a mensagem a vermelho. */}
      {error !== null && <Text style={{ color: 'red' }}>{error}</Text>}

      {/* title: texto do botão.
          onPress: opção do botão que recebe uma função e a chama quando se carrega nele.
          onPress={entrar}: o botão chama a função entrar quando alguém lhe toca.
          disabled={loading}: enquanto está a carregar, o botão não responde. */}
      <Button title="Entrar" onPress={entrar} disabled={loading} />

      {/* Rodinha de carregamento enquanto se espera pelo Firebase. */}
      {loading && <ActivityIndicator />}
    </View>
  );
};

// export default: deixa outros ficheiros usarem o LoginForm.
export default LoginForm;

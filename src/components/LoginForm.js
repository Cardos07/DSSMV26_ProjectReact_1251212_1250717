import { useState } from 'react';
import { View, TextInput, Button } from 'react-native';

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

  // Função chamada quando se carrega em Entrar.
  const entrar = () => {
    // aqui vai o pedido ao Firebase (vem depois)
  };

  // Devolve o que aparece no ecrã. O React chama esta função e desenha o que ela devolve.
  return (
    <View>
      {/* Caixa para o número de aluno.
          onChangeText: chama o setNumero sempre que o texto muda. */}
      <TextInput placeholder="Número de aluno" onChangeText={setNumero} />

      {/* secureTextEntry: mostra bolas em vez das letras.
          onChangeText: opção da caixa que recebe uma função e a chama sempre que o texto muda.
          Aqui chama o setPassword com o texto novo, que muda a password,
          o que faz o React redesenhar o ecrã. */}
      <TextInput
        placeholder="Password"
        secureTextEntry={true}
        onChangeText={setPassword}
      />

      {/* title: texto do botão.
          onPress: opção do botão que recebe uma função e a chama quando se carrega nele. */}
      <Button title="Entrar" onPress={entrar} />
    </View>
  );
};

// export default: deixa outros ficheiros usarem o LoginForm.
export default LoginForm;

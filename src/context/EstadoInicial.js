// Estado com que a app arranca (no logout volta a este, mas com o ecrã de login).
// Está num ficheiro à parte porque o AppProvider e o Reducer precisam dele.
const initialState = {
  //Os valores com que a app arranca
  //Diz como estão os dados quando a app abre:
  sessao: null,
  ecraAtual: 'abertura',
  //ninguém tem sessão; 'abertura' é enquanto se procura a sessão guardada no telemóvel.
  login: {
    loading: false,
    error: null,
  },
  aulas: {
    loading: false,
    error: null,
    data: [],
  },
  foto: {
    loading: false,
    error: null,
    data : null,
  },
  // Turma do aluno (ecrã Perfil).
  turma: null,
  // Lista de amigos (como as aulas) e mais três campos para adicionar/remover:
  // aviso -> erro do adicionar/remover (ex.: "Não existe um aluno com esse número.")
  // mensagem -> correu bem ("Amigo adicionado." ou "Amigo removido.")
  // alterando -> true enquanto se adiciona ou remove (o botão fica bloqueado).
  amigos: {
    loading: false,
    error: null,
    data: [],
    aviso: null,
    mensagem: null,
    alterando: false,
  },
  // Locais do campus (salas e biblioteca), para o Mapa.
  locais: {
    loading: false,
    error: null,
    data: [],
  },
  // Amigos no Mapa: data -> [{ amigo, posicao }].
  amigosMapa: {
    data: [],
  },
  // Fotos dos amigos (usadas no Mapa e na lista de amigos): { uid: foto em base64 ou null }.
  fotosAmigos: {},
  // Cartão da biblioteca: total -> pessoas lá agora (null enquanto não se sabe).
  // permissao -> null (ainda não se verificou), true ou false (localização precisa).
  biblioteca: {
    loading: false,
    error: null,
    total: null,
    permissao: null,
  },
  // Horário do amigo escolhido em "Ver horário".
  horarioAmigo: {
    amigo: null,
    loading: false,
    error: null,
    data: [],
  },
};

export default initialState;

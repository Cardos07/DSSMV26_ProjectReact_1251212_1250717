const initialState = {
  sessao: null,
  ecraAtual: 'abertura',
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
  turma: null,
  amigos: {
    loading: false,
    error: null,
    data: [],
    aviso: null,
    mensagem: null,
    alterando: false,
  },
  locais: {
    loading: false,
    error: null,
    data: [],
  },
  amigosMapa: {
    data: [],
  },
  fotosAmigos: {},
  biblioteca: {
    loading: false,
    error: null,
    total: null,
    permissao: null,
  },
  horarioAmigo: {
    amigo: null,
    loading: false,
    error: null,
    data: [],
  },
};



export default initialState;

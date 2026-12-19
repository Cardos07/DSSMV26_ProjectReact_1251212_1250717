import AmigoDTO from '../dto/AmigoDTO';
import Amigo from '../model/Amigo';

// Mapper do amigo (igual ao AmigoMapper da app Android).

// AmigoDTO -> Amigo.
export function amigoDTO2Amigo(dto) {
  return new Amigo(dto.uid, dto.nome, dto.numero);
}

// Aluno encontrado pela pesquisa -> Amigo (para o guardar na lista de amigos).
export function aluno2Amigo(aluno) {
  return new Amigo(aluno.uid, aluno.nome, aluno.numero);
}

// Amigo -> AmigoDTO (para gravar ou apagar no Firestore).
export function amigo2AmigoDTO(amigo) {
  return new AmigoDTO(amigo.uid, amigo.nome, amigo.numero);
}

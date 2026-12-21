import AmigoDTO from '../dto/AmigoDTO';
import Amigo from '../model/Amigo';


export function amigoDTO2Amigo(dto) {
  return new Amigo(dto.uid, dto.nome, dto.numero);
}



export function aluno2Amigo(aluno) {
  return new Amigo(aluno.uid, aluno.nome, aluno.numero);
}



export function amigo2AmigoDTO(amigo) {
  return new AmigoDTO(amigo.uid, amigo.nome, amigo.numero);
}

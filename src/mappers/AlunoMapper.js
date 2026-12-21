import AlunoDTO from '../dto/AlunoDTO';
import Aluno from '../model/Aluno';


export function alunoDTO2Aluno(dto) {
  let nome = dto.nome;
  if (!nome) {
    nome = dto.numero;
  }
  return new Aluno(dto.uid, nome, dto.numero, dto.turmaId, dto.fotoBase64);
}



export function aluno2AlunoDTO(aluno) {
  return new AlunoDTO(aluno.uid, aluno.nome, aluno.numero, aluno.turmaId, aluno.foto);
}

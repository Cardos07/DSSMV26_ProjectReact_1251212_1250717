import LoginDTO from '../dto/LoginDTO';
import Sessao from '../model/Sessao';
import { EMAIL_DOMAIN } from '../config/api';

// Mapper da sessão: liga os objetos da app aos DTO do login.

// Número e password escritos no ecrã -> LoginDTO (o Firebase pede um email).
export function credenciais2LoginDTO(numero, password) {
  return new LoginDTO(numero + EMAIL_DOMAIN, password);
}

// SessaoDTO (resposta do Firebase) -> Sessao (o que a app guarda no state).
// O Firebase diz quantos segundos faltam; a Sessao guarda a hora a que o idToken acaba.
export function sessaoDTO2Sessao(dto, numero) {
  const expiraEm = Date.now() + Number(dto.expiresIn) * 1000;
  return new Sessao(dto.localId, dto.idToken, dto.refreshToken, numero, expiraEm);
}

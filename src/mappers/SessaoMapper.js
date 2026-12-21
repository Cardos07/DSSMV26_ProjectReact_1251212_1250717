import LoginDTO from '../dto/LoginDTO';
import Sessao from '../model/Sessao';
import { EMAIL_DOMAIN } from '../config/api';


export function credenciais2LoginDTO(numero, password) {
  return new LoginDTO(numero + EMAIL_DOMAIN, password);
}



export function sessaoDTO2Sessao(dto, numero) {
  const expiraEm = Date.now() + Number(dto.expiresIn) * 1000;
  return new Sessao(dto.localId, dto.idToken, dto.refreshToken, numero, expiraEm);
}

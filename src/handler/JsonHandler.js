import { CAMINHO_FIRESTORE } from '../config/api';
import SessaoDTO from '../dto/SessaoDTO';
import AlunoDTO from '../dto/AlunoDTO';
import AmigoDTO from '../dto/AmigoDTO';
import AulaDTO from '../dto/AulaDTO';
import LocalDTO from '../dto/LocalDTO';
import LocalizacaoDTO from '../dto/LocalizacaoDTO';



export function json2SessaoDTO(json) {
  return new SessaoDTO(json.localId, json.idToken, json.refreshToken, json.expiresIn);
}



export function json2SessaoRenovadaDTO(json) {
  return new SessaoDTO(json.user_id, json.id_token, json.refresh_token, json.expires_in);
}



export function json2AlunoDTO(documento) {
  const campos = documento.fields || {};
  return new AlunoDTO(
    idDoDocumento(documento),
    lerTexto(campos, 'nome'),
    lerTexto(campos, 'numero'),
    lerTexto(campos, 'turmaId'),
    lerTexto(campos, 'fotoBase64'),
  );
}



export function json2AmigoDTO(documento) {
  const campos = documento.fields || {};
  return new AmigoDTO(idDoDocumento(documento), lerTexto(campos, 'nome'), lerTexto(campos, 'numero'));
}



export function json2AulaDTO(documento) {
  const campos = documento.fields || {};
  return new AulaDTO(
    documento.name,
    lerTexto(campos, 'nome'),
    Number(lerTexto(campos, 'diaSemana')),
    lerTexto(campos, 'horaInicio'),
    lerTexto(campos, 'horaFim'),
    lerTexto(campos, 'salaId'),
    lerTexto(campos, 'turmaId'),
  );
}



export function json2LocalDTO(documento) {
  const campos = documento.fields || {};
  return new LocalDTO(
    idDoDocumento(documento),
    lerTexto(campos, 'nome'),
    lerNumero(campos.latitude),
    lerNumero(campos.longitude),
  );
}



export function json2LocalizacaoDTO(documento) {
  const campos = documento.fields || {};
  let atualizadoEm = null;
  if (campos.atualizadoEm && campos.atualizadoEm.timestampValue) {
    atualizadoEm = campos.atualizadoEm.timestampValue;
  }
  return new LocalizacaoDTO(
    idDoDocumento(documento),
    lerNumero(campos.latitude),
    lerNumero(campos.longitude),
    atualizadoEm,
  );
}



export function json2Documentos(json) {
  if (json && json.documents) {
    return json.documents;
  }
  return [];
}



export function json2DocumentosDaPesquisa(json) {
  const documentos = [];
  for (let i = 0; i < json.length; i++) {
    if (json[i].document) {
      documentos.push(json[i].document);
    }
  }
  return documentos;
}



export function json2Contagem(json) {
  if (!json || json.length === 0 || !json[0].result) {
    return 0;
  }
  return Number(json[0].result.aggregateFields.total.integerValue);
}



export function loginDTO2Json(dto) {
  return JSON.stringify({ email: dto.email, password: dto.password, returnSecureToken: true });
}



export function fotoDTO2Json(dto) {
  return JSON.stringify({ fields: { fotoBase64: { stringValue: dto.fotoBase64 } } });
}



export function amigosDTO2Json(gravacoes) {
  const writes = gravacoes.map((g) => ({
    update: {
      name: caminhoAmizade(g.dono, g.amigoDTO.uid),
      fields: {
        nome: { stringValue: g.amigoDTO.nome },
        numero: { stringValue: g.amigoDTO.numero },
      },
    },
  }));
  return JSON.stringify({ writes: writes });
}



export function remocaoAmigosDTO2Json(remocoes) {
  const writes = remocoes.map((r) => ({ delete: caminhoAmizade(r.dono, r.amigoDTO.uid) }));
  return JSON.stringify({ writes: writes });
}



export function localizacaoDTO2Json(dto) {
  return JSON.stringify({
    fields: {
      latitude: { doubleValue: dto.latitude },
      longitude: { doubleValue: dto.longitude },
      atualizadoEm: { timestampValue: dto.atualizadoEm },
    },
  });
}



export function presencaDTO2Json(dto) {
  return JSON.stringify({ fields: { atualizadoEm: { timestampValue: dto.atualizadoEm } } });
}



export function pesquisaAlunoPorNumero2Json(numero) {
  return JSON.stringify({
    structuredQuery: {
      from: [{ collectionId: 'alunos' }],
      where: {
        fieldFilter: { field: { fieldPath: 'numero' }, op: 'EQUAL', value: { stringValue: numero } },
      },
      limit: 1,
    },
  });
}



export function pesquisaAulas2Json(turmaId, diaSemana) {
  return JSON.stringify({
    structuredQuery: {
      from: [{ collectionId: 'aulas' }],
      where: {
        compositeFilter: {
          op: 'AND',
          filters: [
            { fieldFilter: { field: { fieldPath: 'turmaId' }, op: 'EQUAL', value: { stringValue: turmaId } } },
            {
              fieldFilter: {
                field: { fieldPath: 'diaSemana' },
                op: 'EQUAL',
                value: { integerValue: String(diaSemana) },
              },
            },
          ],
        },
      },
    },
  });
}



export function contagemPresencas2Json(limite) {
  return JSON.stringify({
    structuredAggregationQuery: {
      structuredQuery: {
        from: [{ collectionId: 'presencas' }],
        where: {
          fieldFilter: {
            field: { fieldPath: 'atualizadoEm' },
            op: 'GREATER_THAN_OR_EQUAL',
            value: { timestampValue: limite },
          },
        },
      },
      aggregations: [{ alias: 'total', count: {} }],
    },
  });
}



function idDoDocumento(documento) {
  return documento.name.split('/').pop();
}



function lerTexto(campos, nome) {
  const campo = campos[nome];
  if (!campo) {
    return null;
  }
  if (campo.stringValue !== undefined) {
    return campo.stringValue;
  }
  if (campo.integerValue !== undefined) {
    return String(campo.integerValue);
  }
  return null;
}



function lerNumero(campo) {
  if (!campo) {
    return NaN;
  }
  if (campo.doubleValue !== undefined) {
    return Number(campo.doubleValue);
  }
  if (campo.integerValue !== undefined) {
    return Number(campo.integerValue);
  }
  if (campo.stringValue !== undefined) {
    return Number(campo.stringValue);
  }
  return NaN;
}



function caminhoAmizade(uidDono, uidAmigo) {
  return CAMINHO_FIRESTORE + '/alunos/' + uidDono + '/amigos/' + uidAmigo;
}

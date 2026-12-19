import { CAMINHO_FIRESTORE } from '../config/api';
import SessaoDTO from '../dto/SessaoDTO';
import AlunoDTO from '../dto/AlunoDTO';
import AmigoDTO from '../dto/AmigoDTO';
import AulaDTO from '../dto/AulaDTO';
import LocalDTO from '../dto/LocalDTO';
import LocalizacaoDTO from '../dto/LocalizacaoDTO';

// JsonHandler: a ÚNICA parte da app que conhece o formato JSON do Firebase (igual ao da app Android).
// Dados que chegam:  JSON -> DTO   (funções json2...)
// Dados que saem:    DTO  -> JSON  (funções ...2Json, devolvem o texto que vai no body)
// O JSON que chega já vem lido pelo Service (res.json()), por isso aqui é um objeto JavaScript.
//
// No Firestore cada campo vem dentro do seu tipo:
// { fields: { nome: { stringValue: 'Ana' }, diaSemana: { integerValue: '3' } } }

// ---------------------------------------------------------------------------
// JSON -> DTO
// ---------------------------------------------------------------------------

// Resposta do login (Firebase Auth) -> SessaoDTO.
export function json2SessaoDTO(json) {
  return new SessaoDTO(json.localId, json.idToken, json.refreshToken, json.expiresIn);
}

// Resposta da renovação -> SessaoDTO (o Firebase usa aqui nomes diferentes dos do login).
export function json2SessaoRenovadaDTO(json) {
  return new SessaoDTO(json.user_id, json.id_token, json.refresh_token, json.expires_in);
}

// Documento alunos/{uid} -> AlunoDTO.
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

// Documento alunos/{uid}/amigos/{uidAmigo} -> AmigoDTO.
export function json2AmigoDTO(documento) {
  const campos = documento.fields || {};
  return new AmigoDTO(idDoDocumento(documento), lerTexto(campos, 'nome'), lerTexto(campos, 'numero'));
}

// Documento da coleção aulas -> AulaDTO.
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

// Documento da coleção locais -> LocalDTO.
export function json2LocalDTO(documento) {
  const campos = documento.fields || {};
  return new LocalDTO(
    idDoDocumento(documento),
    lerTexto(campos, 'nome'),
    lerNumero(campos.latitude),
    lerNumero(campos.longitude),
  );
}

// Documento localizacoes/{uid} -> LocalizacaoDTO.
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

// Resposta de um GET a uma coleção -> lista de documentos.
// Uma coleção vazia vem como {} (sem "documents").
export function json2Documentos(json) {
  if (json && json.documents) {
    return json.documents;
  }
  return [];
}

// Resposta de um :runQuery -> lista de documentos.
// Vem uma lista; sem resultados vem um elemento sem "document", que se salta.
export function json2DocumentosDaPesquisa(json) {
  const documentos = [];
  for (let i = 0; i < json.length; i++) {
    if (json[i].document) {
      documentos.push(json[i].document);
    }
  }
  return documentos;
}

// Resposta do :runAggregationQuery -> número (quantos documentos contou).
export function json2Contagem(json) {
  if (!json || json.length === 0 || !json[0].result) {
    return 0;
  }
  return Number(json[0].result.aggregateFields.total.integerValue);
}

// ---------------------------------------------------------------------------
// DTO -> JSON (texto pronto a pôr no body do pedido)
// ---------------------------------------------------------------------------

// LoginDTO -> JSON do signInWithPassword.
// returnSecureToken: true -> o Firebase devolve o idToken para os pedidos seguintes.
export function loginDTO2Json(dto) {
  return JSON.stringify({ email: dto.email, password: dto.password, returnSecureToken: true });
}

// AlunoDTO -> JSON só com a foto (o PATCH com updateMask muda só este campo).
export function fotoDTO2Json(dto) {
  return JSON.stringify({ fields: { fotoBase64: { stringValue: dto.fotoBase64 } } });
}

// Lista de { dono, amigoDTO } -> JSON do :commit que grava as amizades
// (cada uma em alunos/{dono}/amigos/{amigo}).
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

// Lista de { dono, amigoDTO } -> JSON do :commit que apaga as amizades.
export function remocaoAmigosDTO2Json(remocoes) {
  const writes = remocoes.map((r) => ({ delete: caminhoAmizade(r.dono, r.amigoDTO.uid) }));
  return JSON.stringify({ writes: writes });
}

// LocalizacaoDTO -> JSON do PATCH localizacoes/{uid}.
export function localizacaoDTO2Json(dto) {
  return JSON.stringify({
    fields: {
      latitude: { doubleValue: dto.latitude },
      longitude: { doubleValue: dto.longitude },
      atualizadoEm: { timestampValue: dto.atualizadoEm },
    },
  });
}

// PresencaDTO -> JSON do PATCH presencas/{uid}.
export function presencaDTO2Json(dto) {
  return JSON.stringify({ fields: { atualizadoEm: { timestampValue: dto.atualizadoEm } } });
}

// ---------------------------------------------------------------------------
// Pesquisas (também são JSON que sai)
// ---------------------------------------------------------------------------

// Procura o aluno com este número (cada número pertence a um só aluno, por isso limit 1).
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

// Procura as aulas de uma turma num dia da semana (1 = segunda ... 7 = domingo).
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

// Conta as presenças na biblioteca atualizadas depois de "limite" (texto ISO).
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

// ---------------------------------------------------------------------------
// Funções de apoio (só usadas aqui)
// ---------------------------------------------------------------------------

// O name do documento acaba no id: ".../alunos/{uid}" -> uid.
// split('/') parte o texto pelas barras e pop() tira o último pedaço.
function idDoDocumento(documento) {
  return documento.name.split('/').pop();
}

// Lê um campo de texto (ou número guardado como inteiro); null se não existir.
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

// Lê um número que pode vir como doubleValue, integerValue ou stringValue; NaN se não existir.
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

// Caminho completo de uma amizade, no formato que o :commit pede.
function caminhoAmizade(uidDono, uidAmigo) {
  return CAMINHO_FIRESTORE + '/alunos/' + uidDono + '/amigos/' + uidAmigo;
}

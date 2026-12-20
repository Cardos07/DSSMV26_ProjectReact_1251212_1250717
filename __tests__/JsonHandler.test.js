import { json2AulaDTO, json2SessaoDTO, amigosDTO2Json } from '../src/handler/JsonHandler';
import AmigoDTO from '../src/dto/AmigoDTO';

const CAMINHO = 'projects/mapa-isep/databases/(default)/documents';

test('json2SessaoDTO lê a resposta do login', () => {
  const dto = json2SessaoDTO({ localId: 'uid1', idToken: 't', refreshToken: 'r', expiresIn: '3600' });
  expect(dto).toMatchObject({ localId: 'uid1', idToken: 't', refreshToken: 'r', expiresIn: '3600' });
});

test('json2AulaDTO lê os campos do Firestore', () => {
  const dto = json2AulaDTO({
    name: CAMINHO + '/aulas/a1',
    fields: {
      nome: { stringValue: 'DSSMV' },
      diaSemana: { integerValue: '3' },
      horaInicio: { stringValue: '09:00' },
      horaFim: { stringValue: '11:00' },
      salaId: { stringValue: 'B201' },
      turmaId: { stringValue: 'TurmaB' },
    },
  });
  expect(dto).toMatchObject({ nome: 'DSSMV', diaSemana: 3, horaInicio: '09:00', horaFim: '11:00', salaId: 'B201' });
});

test('amigosDTO2Json grava a amizade nos dois sentidos', () => {
  const json = JSON.parse(amigosDTO2Json([
    { dono: 'uid1', amigoDTO: new AmigoDTO('uid2', 'Rui', '1251111') },
    { dono: 'uid2', amigoDTO: new AmigoDTO('uid1', 'Ana', '1250000') },
  ]));
  expect(json.writes.map((w) => w.update.name)).toEqual([
    CAMINHO + '/alunos/uid1/amigos/uid2',
    CAMINHO + '/alunos/uid2/amigos/uid1',
  ]);
});

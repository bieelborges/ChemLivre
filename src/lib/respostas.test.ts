import { describe, expect, it } from 'vitest';
import { lerDias } from './progresso';
import { CHAVE_RESPOSTAS, agendaDeRevisao, alternarSalva, desempenho, estaSalva, filtrarQuestoes, gravarRespostas, lerRespostas, mesclarRespostas, montarTreino, registrarResposta, type ItemQuestao } from './respostas';

const memoria = () => {
  const m = new Map<string, string>();
  return { getItem: (k: string) => m.get(k) ?? null, setItem: (k: string, v: string) => void m.set(k, v) };
};
const itens: ItemQuestao[] = [1, 2, 3, 4, 5].map((n) => ({ id: `q${n}`, trilha: n < 4 ? 'organica' : 'inorganica', modulo: n < 4 ? 'a' : 'b', tipo: n % 2 ? 'multipla' : 'slider' }));
const tudo = { trilha: null, tipo: null, modulo: null, situacao: 'todas' as const };

describe('respostas guardadas', () => {
  it('guarda a resposta e conta o dia de estudo', () => {
    const a = memoria();
    registrarResposta('q1', false, 2, a, new Date(2026, 11, 28, 10));
    expect(lerRespostas(a).log).toMatchObject([{ q: 'q1', c: false, d: 2 }]);
    expect(lerDias(a)).toEqual(['2026-12-28']);
  });
  it('aguenta armazenamento bloqueado ou corrompido', () => {
    const a = memoria();
    a.setItem(CHAVE_RESPOSTAS, '{"log":[{"q":1},{"q":"x","c":true,"em":"ontem"}],"salvas":"q1"}');
    expect(lerRespostas(a)).toEqual({ log: [], salvas: [] });
    a.setItem(CHAVE_RESPOSTAS, '{');
    expect(lerRespostas(a)).toEqual({ log: [], salvas: [] });
    expect(gravarRespostas({ log: [], salvas: [] }, { getItem: () => null, setItem: () => { throw new Error('cheio'); } })).toBe(false);
  });
  it('salva e tira das salvas sem mexer nas respostas', () => {
    const a = memoria();
    registrarResposta('q1', true, 0, a);
    expect(alternarSalva('q2', a)).toBe(true);
    expect(estaSalva('q2', a)).toBe(true);
    expect(alternarSalva('q2', a)).toBe(false);
    expect(lerRespostas(a).log).toHaveLength(1);
  });
  it('mescla sem repetir e em ordem de data', () => {
    const r1 = { q: 'q1', c: true, em: '2026-12-28T10:00:00.000Z' };
    const r2 = { q: 'q1', c: false, em: '2026-12-27T10:00:00.000Z' };
    expect(mesclarRespostas({ log: [r1], salvas: ['x'] }, { log: [r2, r1], salvas: ['x', 'y'] })).toEqual({ log: [r2, r1], salvas: ['x', 'y'] });
  });
});

describe('praticar', () => {
  const r = { log: [{ q: 'q1', c: false, em: '2026-12-01T00:00:00Z' }, { q: 'q2', c: false, em: '2026-12-01T00:00:00Z' }, { q: 'q2', c: true, em: '2026-12-02T00:00:00Z' }], salvas: ['q5'] };
  const ids = (l: ItemQuestao[]) => l.map((i) => i.id);
  it('filtra por situação, trilha, tipo e módulo; vale a última resposta', () => {
    expect(ids(filtrarQuestoes(itens, { ...tudo, situacao: 'erros' }, r))).toEqual(['q1']);
    expect(ids(filtrarQuestoes(itens, { ...tudo, situacao: 'nao-vistas' }, r))).toEqual(['q3', 'q4', 'q5']);
    expect(ids(filtrarQuestoes(itens, { ...tudo, situacao: 'salvas' }, r))).toEqual(['q5']);
    expect(ids(filtrarQuestoes(itens, { ...tudo, trilha: 'organica', tipo: 'slider' }, r))).toEqual(['q2']);
    expect(ids(filtrarQuestoes(itens, { ...tudo, modulo: 'b' }, r))).toEqual(['q4', 'q5']);
  });
  it('treino traz as não vistas, depois as erradas e por fim as certas', () => {
    expect(ids(montarTreino(itens, r, 10, () => 0))).toEqual(['q3', 'q4', 'q5', 'q1', 'q2']);
    expect(montarTreino(itens, r, 2)).toHaveLength(2);
  });
});

describe('desempenho', () => {
  const hoje = new Date(2026, 11, 28, 15);
  const em = (d: number) => new Date(2026, 11, d, 9).toISOString();
  const log = [...[1, 2, 3].map((n) => ({ q: `q${n}`, c: n === 1, em: em(27) })), { q: 'q4', c: true, em: em(10) }, { q: 'apagada', c: true, em: em(28) }];
  it('conta por período e ignora questão que saiu do site', () => {
    expect(desempenho(itens, log, 7, hoje)).toMatchObject({ feitas: 3, certas: 1, porTrilha: [{ chave: 'organica', feitas: 3, certas: 1 }] });
    expect(desempenho(itens, log, null, hoje).feitas).toBe(4);
  });
  it('sete dias incluem hoje e os seis anteriores', () => {
    expect(desempenho(itens, [{ q: 'q1', c: true, em: em(22) }, { q: 'q2', c: true, em: em(21) }], 7, hoje).feitas).toBe(1);
  });
  it('só pede para rever módulo com três respostas ou mais e menos de 70% certas', () => {
    expect(desempenho(itens, log, null, hoje).rever.map((p) => p.chave)).toEqual(['organica/a']);
  });
});

describe('revisão espaçada', () => {
  const r = (d: number, c: boolean, h = 15) => ({ q: 'q', c, em: new Date(2027, 0, d, h).toISOString() });
  const volta = (...log: ReturnType<typeof r>[]) => agendaDeRevisao(log).get('q');
  it('erro volta em 1 dia e cada acerto na data avança 3, 7 e 14', () => {
    expect(volta(r(1, false))).toBe('2027-01-02');
    expect(volta(r(1, false), r(2, true))).toBe('2027-01-05');
    expect(volta(r(1, false), r(2, true), r(5, true))).toBe('2027-01-12');
    expect(volta(r(1, false), r(2, true), r(5, true), r(12, true))).toBe('2027-01-26');
    expect(volta(r(1, false), r(2, true), r(5, true), r(12, true), r(26, true))).toBeUndefined();
  });
  it('acertar antes da data não avança, errar recomeça e quem só acerta não entra', () => {
    expect(volta(r(1, false), r(1, true, 16))).toBe('2027-01-02');
    expect(volta(r(1, false), r(2, true), r(3, false))).toBe('2027-01-04');
    expect(volta(r(1, true))).toBeUndefined();
  });
  it('o filtro “revisar” traz só o que venceu', () => {
    const itens: ItemQuestao[] = [{ id: 'q', trilha: 't', modulo: 'm', tipo: 'multipla' }];
    const f = { trilha: null, tipo: null, modulo: null, situacao: 'revisar' as const };
    const s = { log: [r(1, false)], salvas: [] };
    expect(filtrarQuestoes(itens, f, s, new Date(2027, 0, 1, 20))).toHaveLength(0);
    expect(filtrarQuestoes(itens, f, s, new Date(2027, 0, 2, 8))).toHaveLength(1);
  });
});

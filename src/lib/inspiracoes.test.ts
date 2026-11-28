// Confere o arquivo de inspirações da página /creditos: todo recurso tem link https, tipo, licença e a ideia que inspirou, e toda
// âncora diz o que a pesquisa NÃO achou. Assim a lista não apodrece sem ninguém perceber.
import { describe, expect, it } from 'vitest';
import dados from '../data/inspiracoes.json';

const todos = [...dados.ancoras.flatMap((a) => a.recursos), ...dados.transversais];

describe('inspirações (/creditos)', () => {
  it('cada recurso tem nome, link https, tipo, licença e ideia', () => {
    for (const r of todos) {
      expect(r.nome.trim(), 'nome').not.toBe('');
      expect(r.url.startsWith('https://'), `${r.nome}: link`).toBe(true);
      for (const campo of ['tipo', 'licenca', 'ideia'] as const) expect(r[campo].trim(), `${r.nome}: ${campo}`).not.toBe('');
    }
  });
  it('cada âncora aponta a lacuna e tem pelo menos um recurso', () => {
    for (const a of dados.ancoras) {
      expect(a.recursos.length, `módulo ${a.modulo}`).toBeGreaterThan(0);
      expect(a.lacuna.trim(), `módulo ${a.modulo}: lacuna`).not.toBe('');
    }
  });
  it('cobre os módulos 1 e 3 a 16 (o 2, VSEPR, já está pronto)', () => {
    expect(dados.ancoras.map((a) => a.modulo)).toEqual([1, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16]);
  });
  it('não declara licença aberta sem tê-la confirmado', () => {
    const abertas = todos.filter((r) => /^(MIT|CC|BSD|Apache)/i.test(r.licenca));
    expect(abertas.map((r) => r.nome)).toEqual(['Mol*']);
  });
});

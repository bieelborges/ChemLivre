import { describe, expect, it } from 'vitest';
import { dados, epimero, equilibrioAnomeros, fracaoAlfa, geometriaCadeia, nomeAldohexose, pontasNaoRedutoras, redutor, rodadas, rotacao, rotacaoDaMistura } from './bioquimica-04-carboidratos';

describe('mutarrotação', () => {
  it('fração de α no equilíbrio, K e ΔG°', () => {
    expect(fracaoAlfa(52.6)).toBeCloseTo(0.363, 3);
    const e = equilibrioAnomeros(); expect(e.K).toBeCloseTo(1.76, 2); expect(e.dG_kJ).toBeCloseTo(-1.4, 2);
  });
  it('perto do valor do livro, 37,3 %', () => expect(Math.abs(fracaoAlfa(52.6) * 100 - dados.rotacoes.fracao_alfa_pct)).toBeLessThan(1.5));
  it('os dois anômeros chegam ao mesmo fim, e o ácido não muda o fim', () => {
    for (const i of [112.2, 18.7]) for (const k of [0.3, 1.6]) { expect(rotacao(0, i, k)).toBeCloseTo(i, 6); expect(rotacao(60, i, k)).toBeCloseTo(52.6, 3); }
  });
  it('questão 2: +65,5 é meio a meio', () => { expect(fracaoAlfa(65.5)).toBeCloseTo(0.5, 2); expect(rotacaoDaMistura(0.5)).toBeCloseTo(65.45, 2); });
});

describe('aldo-hexoses', () => {
  it('epímeros da glicose', () => {
    expect(epimero('glicose', 2)).toBe('D-manose'); expect(epimero('glicose', 3)).toBe('D-alose'); expect(epimero('glicose', 4)).toBe('D-galactose');
  });
  it('controle: C3 não dá galactose, e só C5 dá L-idose, não L-glicose', () => {
    expect(epimero('glicose', 3)).not.toBe('D-galactose'); expect(epimero('glicose', 5)).toBe('L-idose');
  });
  it('os quatro trocados dão L-glicose', () => expect(nomeAldohexose(['E', 'D', 'E', 'E']).completo).toBe('L-glicose'));
  it('os 16 arranjos têm 16 nomes', () => {
    const n = new Set(Array.from({ length: 16 }, (_, i) => nomeAldohexose([8, 4, 2, 1].map((b) => (i & b ? 'D' : 'E'))).completo));
    expect(n.size).toBe(16);
  });
});

describe('ligações e cadeias', () => {
  it('só a sacarose não reduz', () => expect(dados.dissacarideos.filter((d) => !redutor(d.nome)).map((d) => d.nome)).toEqual(['sacarose']));
  it('seis α fecham a volta, duas β repetem', () => { expect(geometriaCadeia('alfa', 7)[6]).toBe(0); expect(geometriaCadeia('beta', 3)).toEqual([0, 180, 0]); });
  it('pontas e rodadas', () => { expect(pontasNaoRedutoras(4)).toBe(5); expect([0, 1, 2, 3, 4].map((r) => rodadas(18, r))).toEqual([18, 9, 6, 5, 4]); });
});

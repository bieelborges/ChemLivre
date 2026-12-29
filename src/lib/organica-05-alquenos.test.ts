import { describe, expect, it } from 'vitest';
import { adicionarHCl, alceno, calor, classeCarbocation, dados, migrar, produtoNoAnel, protonar, reacao, rearranjar, relacaoNoAnel, type Estereo } from './organica-05-alquenos';

describe('cátions (McMurry, p. 191–201)', () => {
  it('propeno: o H⁺ na ponta deixa um cátion secundário; no meio, um primário', () => {
    const p = protonar(alceno('propeno'));
    expect(p.caminhos.map((c) => c.classe)).toEqual(['secundário', 'primário']);
    expect(p.preferido).toMatchObject({ hEm: 1, cation: 2 });
  });
  it('2-metilpropeno + HCl dá só 2-cloro-2-metilpropano: o terc-butila não rearranja', () => {
    expect(classeCarbocation(alceno('2-metilpropeno'), 2)).toBe('terciário');
    expect(rearranjar(alceno('2-metilpropeno'), 2)).toBeNull();
    expect(adicionarHCl('2-metilpropeno').map((p) => p.nome)).toEqual(['2-cloro-2-metilpropano']);
  });
  it('hidreto e metila: dois cloretos em cada caso', () => {
    expect(adicionarHCl('3-metil-1-buteno').map((p) => p.nome)).toEqual(['2-cloro-3-metilbutano', '2-cloro-2-metilbutano']);
    expect(adicionarHCl('3,3-dimetil-1-buteno').map((p) => p.nome)).toEqual(['2-cloro-3,3-dimetilbutano', '2-cloro-2,3-dimetilbutano']);
    expect(rearranjar(alceno('3-metil-1-buteno'), 2)).toMatchObject({ grupo: 'H', depois: 'terciário' });
    expect(rearranjar(alceno('3,3-dimetil-1-buteno'), 2)).toMatchObject({ grupo: 'CH3', depois: 'terciário' });
  });
  it('controle: migrações que não melhoram são recusadas', () => {
    const a = alceno('3-metil-1-buteno');
    expect(migrar(a, 2, 1, 'H')).toMatchObject({ depois: 'primário', melhora: false });
    expect(migrar(a, 2, 3, 'CH3')).toMatchObject({ depois: 'secundário', melhora: false });
  });
});

describe('adições ao anel (p. 217–237)', () => {
  it('bromo dá trans e OsO₄ dá cis', () => {
    expect(relacaoNoAnel(reacao('br2').estereo as Estereo)).toBe('trans');
    expect(relacaoNoAnel(reacao('dihidroxilacao').estereo as Estereo)).toBe('cis');
    expect(produtoNoAnel('br2')).toMatchObject({ c1: { traco: 'Br' }, c2: { cunha: 'Br' } });
    expect(produtoNoAnel('dihidroxilacao')).toMatchObject({ c1: { traco: 'OH' }, c2: { traco: 'OH' } });
  });
  it('controle: se o bromo entrasse sin, o produto seria cis, e não é', () => expect(relacaoNoAnel('sin')).not.toBe(relacaoNoAnel(reacao('br2').estereo as Estereo)));
  it('a mesma água em dois carbonos', () => {
    expect([reacao('oximercuracao').rendimento_pct, reacao('hidroboracao').rendimento_pct]).toEqual([92, 85]);
    expect(produtoNoAnel('oximercuracao').c1.traco).toBe('OH');
    // sin: o H entra em C1 por baixo e o OH em C2 também; o CH₃ sobra em cima, oposto ao OH (trans)
    expect(produtoNoAnel('hidroboracao')).toMatchObject({ c1: { cunha: 'CH₃', traco: 'H' }, c2: { traco: 'OH' } });
  });
  it('só quem passa por carbocátion rearranja', () => {
    for (const r of dados.reacoes) expect(r.rearranja).toBe(r.intermediario === 'carbocátion');
  });
});

it('calores (Tab. 6.2, p. 187): mais grupos, menos calor; cis − trans = 4 kJ/mol', () => {
  expect(calor('cis-2-buteno') - calor('trans-2-buteno')).toBe(4);
  const media = [0, 1, 2, 3, 4].map((s) => { const g = dados.calores_hidrogenacao.filter((c) => c.substituicao === s); return g.reduce((t, c) => t - c.dH_kJ_mol, 0) / g.length; });
  expect([...media].sort((a, b) => b - a)).toEqual(media);
});

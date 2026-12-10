// ============================================================
// isomeria.test.ts — confere o modelo de estereoisômeros do octaedro contra o LIVRO.
// Livro: Miessler, Fischer e Tarr, Química Inorgânica, 5ª ed. (Pearson, 2014), seção 9.3; página impressa = PDF − 15.
// Tabela 9.6 (p. 319): estereoisômeros / pares de enantiômeros. Exemplos 9.1 e 9.2 (p. 320).
// Controles plantados (testes que PRECISAM reprovar o caso errado, senão não protegem nada):
//   · tirar UMA rotação do grupo de 24 tem de estragar pelo menos uma contagem do livro;
//   · deixar um quelato bidentado ocupar sítios trans tem de estragar M(AA)₃ e M(AB)₃.
// ============================================================
import { describe, expect, it } from 'vitest';
import {
  CONTAGENS_DO_LIVRO,
  ESPELHO,
  OPERACOES,
  ROTACOES,
  SITIOS,
  aplicar,
  deltaLambda,
  ehQuiral,
  espelhar,
  isomeros,
  lerFormula,
  operacaoQueLeva,
  saoSobreponiveis,
  sentidoDaHelice,
  type Vec,
} from './isomeria';

describe('o grupo do octaedro', () => {
  it('tem 48 operações, 24 delas rotações (grupo O ⊂ Oh)', () => {
    expect(OPERACOES).toHaveLength(48);
    expect(ROTACOES).toHaveLength(24);
    expect(ROTACOES[0].perm).toEqual([0, 1, 2, 3, 4, 5]); // a identidade vem primeiro
  });
  it('as rotações formam um grupo (fechadas pela composição)', () => {
    const chaves = new Set(ROTACOES.map((r) => r.perm.join()));
    for (const a of ROTACOES) for (const b of ROTACOES) expect(chaves.has(a.perm.map((k) => b.perm[k]).join())).toBe(true);
  });
  it('o espelho é impróprio e troca só +x com −x', () => {
    expect(ESPELHO.det).toBe(-1);
    expect(ESPELHO.perm).toEqual([1, 0, 2, 3, 4, 5]);
  });
});

describe('lerFormula: notação da Tabela 9.6', () => {
  it('lê monodentados, quelatos e repetições', () => {
    expect(lerFormula('MA4B2')).toEqual([['A'], ['A'], ['A'], ['A'], ['B'], ['B']]);
    expect(lerFormula('M(AA)3')).toEqual([['A', 'A'], ['A', 'A'], ['A', 'A']]);
    expect(lerFormula('M(AA)(BB)cd')).toEqual([['A', 'A'], ['B', 'B'], ['c'], ['d']]);
  });
  it('recusa fórmula que não tem 6 doadores', () => {
    expect(() => lerFormula('MA4B')).toThrow();
  });
});

// As linhas da Tabela 9.6 (p. 319) vêm do JSON do bibliógrafo; o nome de cada teste traz o valor e a página.
describe('contagens do livro (Miessler, Tabela 9.6, p. 319, e Exemplos 9.1–9.2, p. 320)', () => {
  for (const c of CONTAGENS_DO_LIVRO) {
    const pagina = c.fonte.match(/p\. [^(]*/)?.[0].trim() ?? '';
    const derivado = c.tipo === 'derivada' ? ' [DERIVADO do texto, não está na tabela]' : '';
    it(`${c.formula}: ${c.estereoisomeros} estereoisômeros, ${c.pares_enantiomeros} pares de enantiômeros (${pagina})${derivado}`, () => {
      const r = isomeros(c.formula);
      expect(r.estereoisomeros).toBe(c.estereoisomeros);
      expect(r.paresEnantiomeros).toBe(c.pares_enantiomeros);
    });
  }
  it('o JSON traz as linhas que o contrato pede', () => {
    const f = CONTAGENS_DO_LIVRO.map((c) => c.formula);
    for (const x of ['MA4B2', 'MA3B3', 'MA2B2C2', 'MABCDEF', 'MA3BCD', 'MA2BCDE', 'MA2B2CD', 'MA3B2C', 'M(AB)3', 'M(AA)(BB)cd', 'M(AA)3'])
      expect(f).toContain(x);
  });
  it('MA₂B₂C₂: 4 aquirais + 1 par quiral = 6 (Exemplo 9.1, p. 320)', () => {
    const r = isomeros('MA2B2C2');
    expect(r.isomeros.filter((i) => !i.quiral)).toHaveLength(4);
    expect(r.diastereoisomeros).toBe(5);
  });
  it('MABCDEF: 15 diastereoisômeros, cada um com o seu enantiômero (p. 318)', () => {
    const r = isomeros('MABCDEF');
    expect(r.diastereoisomeros).toBe(15);
    expect(r.isomeros.every((i) => i.quiral)).toBe(true);
  });
  it('M(AA)(BB)cd: 2 pares quirais + 1 aquiral = 5 (Exemplo 9.2, p. 320)', () => {
    const r = isomeros('M(AA)(BB)cd');
    expect(r.isomeros.filter((i) => !i.quiral)).toHaveLength(1);
  });
});

describe('descritores (cis/trans p. 314; fac/mer p. 317; Δ/Λ p. 321)', () => {
  it('MA₄B₂ dá cis e trans', () => {
    expect(isomeros('MA4B2').isomeros.map((i) => i.descricao).sort()).toEqual(['cis', 'trans']);
  });
  it('MA₃B₃ dá fac e mer', () => {
    expect(isomeros('MA3B3').isomeros.map((i) => i.descricao).sort()).toEqual(['fac', 'mer']);
  });
  it('M(AA)₃ dá Δ e Λ, imagens especulares um do outro', () => {
    const [a, b] = isomeros('M(AA)3').isomeros;
    expect([a.descricao, b.descricao].sort()).toEqual(['Δ', 'Λ']);
    expect(saoSobreponiveis(espelhar(a.arranjo), b.arranjo)).toBe(true);
    expect(saoSobreponiveis(a.arranjo, b.arranjo)).toBe(false);
  });
  it('o espelho troca Δ por Λ em todo arranjo com dois ou mais quelatos', () => {
    for (const f of ['M(AA)3', 'M(AA)(BB)cd', 'M(AB)3']) {
      for (const i of isomeros(f).isomeros) {
        const dl = deltaLambda(i.arranjo);
        if (dl) expect(deltaLambda(espelhar(i.arranjo))).toBe(dl === 'Δ' ? 'Λ' : 'Δ');
      }
    }
  });
  it('o sentido não muda quando o arranjo só gira (é propriedade do isômero, não da vista)', () => {
    const [a] = isomeros('M(AA)3').isomeros;
    const dl = deltaLambda(a.arranjo);
    for (const g of ROTACOES) expect(deltaLambda(aplicar(g, a.arranjo))).toBe(dl);
  });
  it('a conta da hélice dá "mão direita" (Δ) numa hélice direita de verdade, r(t) = (cos t, sen t, t/2)', () => {
    // duas retas: o eixo z (de 0 a 1) e a tangente à hélice em t = 0, que passa por (1, 0, 0) com direção (0, 1, ½)
    const pos: Vec[] = [
      [0, 0, 0],
      [0, 0, 1],
      [1, 0, 0],
      [1, 1, 0.5],
    ];
    expect(sentidoDaHelice([0, 1], [2, 3], pos)).toBe(1);
    // controle: a hélice esquerda (direção (0, −1, ½)) dá Λ
    const esq: Vec[] = [...pos.slice(0, 3), [1, -1, 0.5]];
    expect(sentidoDaHelice([0, 1], [2, 3], esq)).toBe(-1);
  });
});

describe('sobreponíveis e quiralidade', () => {
  it('um isômero girado por qualquer rotação continua sobreponível a ele mesmo', () => {
    for (const i of isomeros('MA2B2C2').isomeros) for (const g of ROTACOES) expect(saoSobreponiveis(i.arranjo, aplicar(g, i.arranjo))).toBe(true);
  });
  it('cis e trans de MA₄B₂ não são sobreponíveis (diastereoisômeros)', () => {
    const [a, b] = isomeros('MA4B2').isomeros;
    expect(saoSobreponiveis(a.arranjo, b.arranjo)).toBe(false);
    expect(ehQuiral(a.arranjo) || ehQuiral(b.arranjo)).toBe(false);
  });
  it('operacaoQueLeva acha a rotação (mesmo isômero) ou a operação imprópria (enantiômero)', () => {
    const [d, l] = isomeros('M(AA)3').isomeros;
    const girado = aplicar(ROTACOES[7], d.arranjo);
    expect(operacaoQueLeva(girado, d.arranjo, true)?.det).toBe(1);
    expect(operacaoQueLeva(l.arranjo, d.arranjo, true)).toBeUndefined();
    expect(operacaoQueLeva(l.arranjo, d.arranjo, false)?.det).toBe(-1);
  });
  it('os sítios são os seis vértices ±x, ±y, ±z (geometria idealizada)', () => {
    expect(SITIOS.map((s) => Math.hypot(...s))).toEqual([1, 1, 1, 1, 1, 1]);
  });
});

describe('controles plantados (têm de REPROVAR o modelo errado)', () => {
  it('tirar uma rotação do grupo estraga pelo menos uma contagem do livro', () => {
    const grupoFalho = ROTACOES.filter((_, k) => k !== 5); // 23 operações: deixa de ser grupo
    const erradas = CONTAGENS_DO_LIVRO.filter((c) => isomeros(c.formula, { grupo: grupoFalho }).estereoisomeros !== c.estereoisomeros);
    expect(erradas.length).toBeGreaterThan(0);
    // e em particular a mais simples que o professor conferiria de cabeça: MA₄B₂ ≠ 2 ou MA₃B₃ ≠ 2 ou MA₂B₂C₂ ≠ 6
    const chaves = ['MA4B2', 'MA3B3', 'MA2B2C2', 'MABCDEF'].filter((f) => isomeros(f, { grupo: grupoFalho }).estereoisomeros !== CONTAGENS_DO_LIVRO.find((c) => c.formula === f)!.estereoisomeros);
    expect(chaves.length).toBeGreaterThan(0);
  });
  it('usar as 48 operações (espelho incluso) apaga os pares de enantiômeros: MABCDEF deixaria de ser 30', () => {
    expect(isomeros('MABCDEF', { grupo: OPERACOES }).estereoisomeros).not.toBe(30);
  });
  it('quelato em sítio trans muda M(AA)₃ (≠ 2) e M(AB)₃ (≠ 4)', () => {
    expect(isomeros('M(AA)3', { permitirQuelatoTrans: true }).estereoisomeros).not.toBe(2);
    expect(isomeros('M(AB)3', { permitirQuelatoTrans: true }).estereoisomeros).not.toBe(4);
  });
});

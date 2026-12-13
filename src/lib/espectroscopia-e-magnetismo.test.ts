// ============================================================
// Testes do modelo do módulo 11. Cada teste reproduz um valor do livro (página IMPRESSA citada) e, onde faz
// sentido, traz um CONTROLE PLANTADO: um modelo errado de propósito que o teste precisa reprovar.
// Miessler = Química Inorgânica, 5ª ed. (pt-BR); Housecroft = Inorganic Chemistry, 2ª ed.
// ============================================================
import { describe, expect, it } from 'vitest';
import {
  DADOS,
  ajustarEspectro,
  combinacoes,
  corDaBanda,
  corPelaTabela,
  cruzamentoD2,
  chiCurie,
  divisaoOh,
  estadosTS,
  faixaDeEpsilon,
  momentosDaTabela,
  muDeChi,
  muSmaisL,
  muSpinOnly,
  microestados,
  nmParaCm,
  reducaoNefelauxetica,
  tabelaDeMicroestados,
  termoFundamental,
  termoFundamentalOh,
  termos,
  termosDoLivro,
  transicoes,
  type ParametrosTS,
} from './espectroscopia-e-magnetismo';

/** Ordena uma lista de rótulos de termo para comparar como multiconjunto. */
const ordenar = (l: string[]) => [...l].sort();

describe('microestados e termos (Miessler p. 398–404)', () => {
  it('p² tem 15 microestados (p. 398) e d² tem 45', () => {
    expect(microestados(1, 2)).toBe(15);
    expect(microestados(2, 2)).toBe(45);
    expect(combinacoes(10, 5)).toBe(252);
  });

  it('a tabela de microestados de p² soma 15 e tem 3 microestados em (ML = 0, MS = 0) (Tab. 11.2, p. 399)', () => {
    const t = tabelaDeMicroestados(1, 2);
    expect([...t.values()].reduce((a, b) => a + b, 0)).toBe(15);
    expect(t.get('0|0')).toBe(3);
    expect(t.get('2|0')).toBe(1);
  });

  it('p² se reduz a 3P, 1D, 1S (Tab. 11.4, p. 402)', () => {
    expect(ordenar(termos(1, 2).map((t) => t.rotulo))).toEqual(ordenar(['1D', '3P', '1S']));
  });

  it('d¹ a d¹⁰ reproduzem a Tab. 11.5 (p. 404), incluindo as equivalências d⁶ = d⁴ etc.', () => {
    for (let n = 1; n <= 10; n++) {
      const calc = termos(2, n).map((t) => t.rotulo);
      expect(ordenar(calc), `d${n}`).toEqual(ordenar(termosDoLivro(n)));
    }
  });

  it('controle plantado: um termo trocado na tabela é percebido', () => {
    const errado = termosDoLivro(2).map((t) => (t === '3P' ? '3D' : t));
    expect(ordenar(termos(2, 2).map((t) => t.rotulo))).not.toEqual(ordenar(errado));
  });

  it('termo fundamental por Hund: p² → 3P (p. 402), d³ → 4F (p. 405), d⁵ → 6S, d⁹ → 2D', () => {
    expect(termoFundamental(1, 2).rotulo).toBe('3P');
    expect(termoFundamental(2, 3).rotulo).toBe('4F');
    expect(termoFundamental(2, 5).rotulo).toBe('6S');
    expect(termoFundamental(2, 9).rotulo).toBe('2D');
    expect(termoFundamental(2, 2).rotulo).toBe('3F');
  });

  it('método rápido em Oh: d⁴ spin baixo → 3H (Exemplo 11.5, p. 405) e spin alto → 5D (p. 411)', () => {
    expect(termoFundamentalOh(4, 'baixo').rotulo).toBe('3H');
    expect(termoFundamentalOh(4, 'alto').rotulo).toBe('5D');
    expect(termoFundamentalOh(3, 'alto').rotulo).toBe('4F');
    expect(termoFundamentalOh(6, 'alto').rotulo).toBe('5D');
    expect(termoFundamentalOh(6, 'baixo').rotulo).toBe('1I');
  });

  it('divisão em Oh (Tab. 11.6, p. 408): F → A2g + T1g + T2g; o número de componentes conserva 2L + 1', () => {
    expect(ordenar(divisaoOh('F'))).toEqual(ordenar(['A2g', 'T1g', 'T2g']));
    const dim = (r: string) => (r.startsWith('A') ? 1 : r.startsWith('E') ? 2 : 3);
    for (const [letra, L] of [['S', 0], ['P', 1], ['D', 2], ['F', 3], ['G', 4], ['H', 5], ['I', 6]] as const)
      expect(divisaoOh(letra).reduce((s, r) => s + dim(r), 0), letra).toBe(2 * L + 1);
  });
});

describe('Tanabe–Sugano d² (Miessler Fig. 11.14, p. 419)', () => {
  const tab = DADOS.tanabe_sugano_d2.tabela_fig_11_14;

  it('limite Δo = 0: os três estados de 3F no chão e 3T1g(P) a 15B (p. 409)', () => {
    const e = estadosTS('d2', 0);
    expect(e.find((s) => s.id === 'T2')!.E).toBeCloseTo(0, 9);
    expect(e.find((s) => s.id === 'A2')!.E).toBeCloseTo(0, 9);
    expect(e.find((s) => s.id === 'T1P')!.E).toBeCloseTo(15, 9);
  });

  it('reproduz ν₁/B e ν₂/B da tabela do livro (Δo/B = 0 a 50)', () => {
    tab.delta_sobre_B.forEach((x, i) => {
      const t = transicoes('d2', x);
      expect(Math.abs(t.nu1 - tab.nu1_sobre_B[i]), `ν₁ em ${x}`).toBeLessThan(0.06);
      // o ponto Δo/B = 10 do livro (21,5) destoa da própria curva (22,5): tolerância maior só nele (ver JSON)
      const tol = x === 10 ? 1.1 : 0.1;
      expect(Math.abs(t.nu2 - tab.nu2_sobre_B[i]), `ν₂ em ${x}`).toBeLessThan(tol);
    });
  });

  it('controles plantados: sem a mistura dos dois 3T1g, ou com 3P − 3F = 12B, a tabela do livro reprova', () => {
    const erros = (p: ParametrosTS) =>
      Math.max(...tab.delta_sobre_B.map((x, i) => Math.abs(transicoes('d2', x, p).nu2 - tab.nu2_sobre_B[i])));
    expect(erros({ acoplamento: 0 })).toBeGreaterThan(3);
    expect(erros({ separacaoP: 12 })).toBeGreaterThan(2);
    expect(erros({})).toBeLessThan(1.1);
  });

  it('campo muito forte: ν₁ e ν₂ crescem como Δo (t2g→eg de um elétron) e ν₃ como 2Δo; ν₃/ν₁ ≈ 2 (p. 419)', () => {
    const a = transicoes('d2', 400);
    const b = transicoes('d2', 500);
    expect((b.nu1 - a.nu1) / 100).toBeCloseTo(1, 2);
    expect((b.nu2 - a.nu2) / 100).toBeCloseTo(1, 2);
    expect((b.nu3 - a.nu3) / 100).toBeCloseTo(2, 2);
    const m = transicoes('d2', 30);
    expect(m.nu3 / m.nu1).toBeGreaterThan(1.9);
    expect(m.nu3 / m.nu1).toBeLessThan(2.2);
  });

  it('3A2g e 3T1g(P) se cruzam (p. 418); os dois 3T1g nunca se cruzam (regra de não cruzamento, p. 408)', () => {
    const xc = cruzamentoD2();
    expect(xc).toBeGreaterThan(5);
    expect(xc).toBeLessThan(25);
    const antes = transicoes('d2', xc - 2);
    const depois = transicoes('d2', xc + 2);
    expect(antes.nu3).toBeLessThan(antes.nu2);
    expect(depois.nu3).toBeGreaterThan(depois.nu2);
    for (let x = 0; x <= 50; x += 0.5) {
      const e = estadosTS('d2', x);
      expect(e.find((s) => s.id === 'T1P')!.E).toBeGreaterThan(e.find((s) => s.id === 'T1F')!.E);
    }
  });
});

describe('do espectro a Δo e B', () => {
  it('[V(H2O)6]3+, 17 800 e 25 700 cm⁻¹ → Δo/B ≈ 31, B ≈ 610 cm⁻¹, Δo ≈ 19 000 cm⁻¹ (Miessler Exemplo 11.7, p. 419)', () => {
    const v = DADOS.espectros.itens.find((e) => e.id === 'V_H2O_6')!;
    const r = ajustarEspectro('d2', v.bandas_cm![0], v.bandas_cm![1])!;
    expect(Math.abs(r.x - 31)).toBeLessThan(1);
    expect(Math.abs(r.B - 610)).toBeLessThan(20);
    expect(Math.abs(r.delta - 19000)).toBeLessThan(500);
    // ν₃ previsto contra a banda do sólido (38 000 cm⁻¹, p. 410): o modelo erra menos de 5%
    expect(Math.abs(r.nu3 - v.banda_solido_cm!) / v.banda_solido_cm!).toBeLessThan(0.05);
  });

  it('[V(H2O)6]3+ pelos números do Housecroft, 17 200 e 25 600 → Δo/B ≈ 29, B ≈ 640, Δo ≈ 18 600 (WE 20.5, p. 577–578)', () => {
    const r = ajustarEspectro('d2', 17200, 25600)!;
    expect(Math.abs(r.x - 29)).toBeLessThan(1.5);
    expect(Math.abs(r.B - 640)).toBeLessThan(30);
    expect(Math.abs(r.delta - 18600)).toBeLessThan(600);
    // ponto lido pelo Housecroft no diagrama: em Δo/B = 29, E₂/B ≈ 40,0 e E₁/B ≈ 26,9
    const t = transicoes('d2', 29);
    expect(t.nu2).toBeCloseTo(40.0, 0);
    expect(t.nu1).toBeCloseTo(26.9, 1);
  });

  it('d⁸ [Ni(en)3]2+ (900, 550, 325 nm; Housecroft WE 20.4, p. 576): ν₁ = Δo e o ν₃ previsto bate com 325 nm', () => {
    const r = ajustarEspectro('d8', nmParaCm(900), nmParaCm(550))!;
    expect(r).not.toBeNull();
    expect(r.delta).toBeCloseTo(nmParaCm(900), 0); // em d⁸, ν₁ = Δo (Miessler p. 417)
    expect(Math.abs(r.nu3 - nmParaCm(325)) / nmParaCm(325)).toBeLessThan(0.03);
  });

  it('d⁸: ν₁ = Δo/B em qualquer campo (Miessler p. 417); controle plantado: usar a fórmula de d² em d⁸ erra', () => {
    for (const x of [5, 10, 20]) expect(transicoes('d8', x).nu1).toBeCloseTo(x, 9);
    expect(Math.abs(transicoes('d2', 10).nu1 - 10)).toBeGreaterThan(1);
  });

  it('razão fora do alcance do modelo devolve null', () => {
    expect(ajustarEspectro('d2', 10000, 9000)).toBeNull();
  });
});

describe('cor de uma banda (Tab. 11.1, p. 396)', () => {
  it('tabela de complementares: 450–490 nm (azul) → laranja; controle plantado: não é azul', () => {
    expect(corPelaTabela(470)).toEqual({ cor: 'azul', complementar: 'laranja' });
    expect(corPelaTabela(470)!.complementar).not.toBe('azul');
    expect(corPelaTabela(800)).toBeNull();
  });

  it('banda no vermelho/infravermelho próximo (≈ 800 nm, como [Cu(H2O)6]2+, p. 396) deixa passar azul: B > R', () => {
    const c = corDaBanda(800, 5000);
    const [r, , b] = [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16));
    expect(b).toBeGreaterThan(r);
  });

  it('banda no verde (≈ 520 nm) deixa uma cor púrpura: R e B maiores que G', () => {
    const c = corDaBanda(520, 4000);
    const [r, g, b] = [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16));
    expect(r).toBeGreaterThan(g);
    expect(b).toBeGreaterThan(g);
  });
});

describe('regras de seleção (Housecroft Tab. 20.4, p. 571)', () => {
  it('classifica pelos exemplos do livro', () => {
    expect(faixaDeEpsilon({ tipo: 'dd', mudaSpin: true, centrossimetrico: true }).exemplo).toContain('Mn');
    expect(faixaDeEpsilon({ tipo: 'dd', mudaSpin: false, centrossimetrico: true }).epsilon).toEqual([1, 10]);
    expect(faixaDeEpsilon({ tipo: 'dd', mudaSpin: false, centrossimetrico: false }).exemplo).toContain('NiCl4');
    expect(faixaDeEpsilon({ tipo: 'tc', mudaSpin: false, centrossimetrico: false }).epsilon).toEqual([1000, 50000]);
  });
});

describe('magnetismo (Miessler p. 351–353)', () => {
  it('μS e μS+L recalculados batem com a Tab. 10.3 (p. 353)', () => {
    const tab = momentosDaTabela();
    const linhaLivro = (ion: string) => tab.find((m) => m.ion === ion)!;
    expect(linhaLivro('V³⁺').muS).toBe(2.83);
    expect(linhaLivro('V³⁺').muSL).toBe(4.47);
    expect(linhaLivro('Co²⁺').muSL).toBe(5.2);
    expect(linhaLivro('Fe²⁺').muSL).toBe(5.48);
    expect(linhaLivro('Mn²⁺').muSL).toBe(5.92);
  });

  it('as colunas do JSON (copiadas do livro) são as que as fórmulas dão', async () => {
    const { MOMENTOS } = await import('./espectroscopia-e-magnetismo');
    for (const m of MOMENTOS.itens) {
      expect(Number(muSpinOnly(m.n_desemparelhados).toFixed(2)), m.ion).toBe(m.mu_spin_only);
      expect(Number(muSmaisL(m.S, m.L).toFixed(2)), m.ion).toBeCloseTo(m.mu_S_mais_L, 2);
    }
  });

  it('controle plantado: μ(S+L) sem o fator 4 no spin reprova a tabela', () => {
    const errado = (S: number, L: number) => Math.sqrt(S * (S + 1) + L * (L + 1));
    expect(Number(errado(1, 3).toFixed(2))).not.toBe(4.47);
  });

  it('Co²⁺ observado (4,1–5,2) fica acima do spin-only e até o S+L: contribuição orbital', () => {
    const co = momentosDaTabela().find((m) => m.ion === 'Co²⁺')!;
    expect(co.observado[0]).toBeGreaterThan(co.muS);
    expect(co.observado[1]).toBeLessThanOrEqual(co.muSL);
  });

  it('lei de Curie: μ = 2,828 √(χT) ida e volta; 1/χ é reta pela origem (p. 351 e nota V, p. 354)', () => {
    const mu = muSpinOnly(1);
    for (const T of [100, 200, 300]) expect(muDeChi(chiCurie(mu, T), T)).toBeCloseTo(mu, 9);
    const inv = (T: number) => 1 / chiCurie(mu, T);
    expect(inv(200) / inv(100)).toBeCloseTo(2, 9);
    // um elétron desemparelhado a 300 K: χ ≈ 1,25 × 10⁻³ cm³ mol⁻¹
    expect(chiCurie(mu, 300)).toBeCloseTo(1.25e-3, 4);
  });
});

describe('efeito nefelauxético (Housecroft eq. 20.9 e Tab. 20.6, p. 578–579)', () => {
  it('[FeF6]3− 19%, [NiF6]4− 10%, [Rh(NH3)6]3+ 39%', () => {
    expect(reducaoNefelauxetica('6 F−', 'Fe(III)')).toBeCloseTo(0.192, 3);
    expect(Math.round(100 * reducaoNefelauxetica('6 F−', 'Ni(II)')!)).toBe(10);
    expect(Math.round(100 * reducaoNefelauxetica('6 NH3', 'Rh(III)')!)).toBe(39);
    expect(reducaoNefelauxetica('6 X', 'Fe(III)')).toBeNull();
  });
});

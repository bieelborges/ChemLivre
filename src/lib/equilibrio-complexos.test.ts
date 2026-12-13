// Testes do modelo do módulo 12: cada número conferido diz de que página do livro vem;
// cada bloco tem um CONTROLE PLANTADO (um caso errado que o teste tem de reprovar).
import { describe, expect, it } from 'vitest';
import {
  CATIONS,
  CRIPTANDOS,
  CU_NH3,
  CU_NH3_BETA,
  CU_NH3_K,
  EXEMPLOS_LABIL,
  FONTES_EXTRAS,
  K,
  KdeDeltaG,
  NOMES_CRIPTANDOS,
  PARES_QUELATO,
  TAB_10_2,
  beta,
  compararPar,
  curvas,
  deltaG,
  deltaParticulas,
  efeitoQuelato,
  escadaEstatistica,
  especieDominante,
  faixaDominante,
  fracoes,
  ligandoMedio,
  logKc,
  melhorCation,
  particulasNoBequer,
  razaoCuAg,
  razaoEstatistica,
  somaUm,
} from './equilibrio-complexos';

describe('β e K (Miessler 5ª ed., p. 385 e p. 349)', () => {
  it('β₁…β₄ do Cu²⁺/NH₃ batem com o derivado do JSON (log β = 4,30; 7,90; 10,90; 13,20)', () => {
    const logs = CU_NH3_BETA.slice(0, 4).map((b) => Math.log10(b));
    [4.3, 7.9, 10.9, 13.2].forEach((v, i) => expect(logs[i]).toBeCloseTo(v, 2));
    expect(CU_NH3_BETA[3]).toBeCloseTo(CU_NH3.betaDoJson.beta4, -10);
    expect(CU_NH3_BETA[4]).toBeCloseTo(CU_NH3.betaDoJson.beta5, -10);
  });
  it('β₄ = 1,6×10¹³ fica na mesma ordem de grandeza do "K₄" = 1×10¹³ da p. 349', () => {
    expect(Math.round(Math.log10(CU_NH3_BETA[3]))).toBe(13);
  });
  it('ida e volta: K(β(K)) = K', () => {
    K(beta(CU_NH3_K)).forEach((k, i) => expect(k).toBeCloseTo(CU_NH3_K[i], 6));
  });
  it('o modelo vai só até n = 5: K₆ não tem número no livro', () => {
    expect(CU_NH3_K).toHaveLength(5);
    expect(typeof CU_NH3.K6).toBe('string');
  });
  it('controle plantado: o K₁ da Tab. 10.1 (17 000) NÃO reproduz o β₄ derivado da p. 385', () => {
    const errado = beta([CU_NH3.K1_tab10_1, ...CU_NH3_K.slice(1)]);
    expect(Math.abs(errado[3] - CU_NH3.betaDoJson.beta4) / CU_NH3.betaDoJson.beta4).toBeGreaterThan(0.1);
  });
});

describe('frações e função de formação', () => {
  it('as frações somam 1 em toda a faixa de log[L]', () => {
    for (const p of curvas(CU_NH3_BETA, -8, 1, 0.25)) expect(somaUm(p.alfas)).toBe(true);
  });
  it('em log[L] = −log K₁ = −4,30, α₀ = α₁ (meio caminho da 1ª etapa)', () => {
    const a = fracoes(CU_NH3_BETA, 10 ** -Math.log10(CU_NH3_K[0]));
    expect(a[0] / a[1]).toBeCloseTo(1, 6);
  });
  it('n̄ vai de 0 (pouco ligante) a perto de 5 (muito ligante) e sempre cresce', () => {
    expect(ligandoMedio(CU_NH3_BETA, 1e-8)).toBeLessThan(0.01);
    expect(ligandoMedio(CU_NH3_BETA, 10)).toBeGreaterThan(4.5);
    const pts = curvas(CU_NH3_BETA, -8, 1, 0.5).map((p) => ligandoMedio(CU_NH3_BETA, 10 ** p.x));
    pts.slice(1).forEach((v, i) => expect(v).toBeGreaterThan(pts[i]));
  });
  it('cada espécie de 0 a 5 domina numa faixa, em ordem crescente de log[L]', () => {
    const faixas = [0, 1, 2, 3, 4, 5].map((n) => faixaDominante(CU_NH3_BETA, n));
    faixas.forEach((f) => expect(f).not.toBeNull());
    faixas.slice(1).forEach((f, i) => expect(f!.de).toBeGreaterThan(faixas[i]!.de));
    // a 5ª NH₃ só domina acima de [NH₃] ≈ 1/K₅ = 3,3 mol/L (K₅ = 0,3, p. 385)
    expect(faixas[5]!.de).toBeCloseTo(Math.log10(1 / CU_NH3_K[4]), 1);
    // e a 1ª troca (M → ML) acontece em log[L] = −log K₁ = −4,30
    expect(faixas[0]!.ate).toBeCloseTo(-Math.log10(CU_NH3_K[0]), 1);
  });
  it('em [NH₃] = 10⁻³ mol/L a espécie dominante é [Cu(NH₃)₃]²⁺ ou vizinha', () => {
    expect([2, 3]).toContain(especieDominante(CU_NH3_BETA, 1e-3));
  });
  it('controle plantado: passar K no lugar de β desloca o ponto α₀ = α₁ e muda n̄', () => {
    const L = 10 ** -Math.log10(CU_NH3_K[0]);
    const certo = ligandoMedio(CU_NH3_BETA, 1e-3);
    const trocado = ligandoMedio(CU_NH3_K, 1e-3);
    expect(Math.abs(certo - trocado)).toBeGreaterThan(1);
    const a = fracoes(CU_NH3_K, L);
    expect(Math.abs(a[0] / a[1] - 1)).toBeLessThan(1e-6); // a 1ª etapa coincide (β₁ = K₁)…
    expect(Math.abs(certo - trocado)).toBeGreaterThan(1); // …mas o resto não
  });
  it('controle plantado: frações sem normalizar reprovam em somaUm', () => {
    const semNormalizar = [1, ...CU_NH3_BETA.map((b, i) => b * 1e-3 ** (i + 1))];
    expect(somaUm(semNormalizar)).toBe(false);
  });
  it('béquer: a soma das partículas é exatamente o total e segue as frações', () => {
    const a = fracoes(CU_NH3_BETA, 1e-3);
    const p = particulasNoBequer(a, 40);
    expect(p.reduce((s, v) => s + v, 0)).toBe(40);
    expect(p.indexOf(Math.max(...p))).toBe(a.indexOf(Math.max(...a)));
  });
});

describe('ΔG° = −RT ln K e ΔG = ΔH − TΔS (Miessler p. 351, Tab. 10.2)', () => {
  it('−RT ln K reproduz o ΔG da tabela com tolerância de 0,4 kJ/mol (K com 2 algarismos no livro)', () => {
    // a 298,15 K: −37,2; −60,5; −43,7; −60,8 kJ/mol contra −37,2; −60,7; −43,9; −61,1 do livro
    for (const l of TAB_10_2.linhas) expect(Math.abs(deltaG(l.K) - l.dG_kJ_mol)).toBeLessThanOrEqual(0.4);
    expect(deltaG(3.3e6)).toBeCloseTo(-37.2, 1);
    expect(deltaG(4.0e10)).toBeCloseTo(-60.52, 1);
  });
  it('ΔH − TΔS reproduz o ΔG do livro com tolerância de 0,2 kJ/mol', () => {
    for (const l of TAB_10_2.linhas) expect(Math.abs(efeitoQuelato(l.dH_kJ_mol, l.dS_J_mol_K).dG - l.dG_kJ_mol)).toBeLessThanOrEqual(0.21);
  });
  it('ida e volta: K(ΔG(K)) = K', () => {
    expect(KdeDeltaG(deltaG(4.5e7)) / 4.5e7).toBeCloseTo(1, 9);
  });
  it('efeito quelato do Cd²⁺: ΔH quase igual, −TΔS decide (Δ(−TΔS) ≈ −24 kJ/mol); K ~10⁴ vezes maior', () => {
    const cd = compararPar(PARES_QUELATO[0].mono, PARES_QUELATO[0].quelato);
    expect(Math.abs(cd.ddH)).toBeLessThan(1);
    expect(cd.dmenosTdS).toBeCloseTo(-(298.15 * (14.1 + 67.3)) / 1000, 5);
    expect(Math.round(Math.log10(cd.razaoK))).toBe(4);
  });
  it('as partículas livres: com en saem mais águas do que entram ligantes (Δn = +2 e +1)', () => {
    expect(deltaParticulas(PARES_QUELATO[0].mono)).toBe(0);
    expect(deltaParticulas(PARES_QUELATO[0].quelato)).toBe(2);
    expect(deltaParticulas(PARES_QUELATO[1].quelato)).toBe(1);
  });
  it('controle plantado: ΔS em kJ (sem dividir por 1000) dá ΔG absurdo', () => {
    const l = TAB_10_2.linhas[0];
    const errado = l.dH_kJ_mol - 298.15 * l.dS_J_mol_K; // unidade misturada
    expect(Math.abs(errado - l.dG_kJ_mol)).toBeGreaterThan(1000);
  });
  it('controle plantado: log₁₀ no lugar de ln erra o ΔG por um fator ≈ 2,3', () => {
    const errado = (-8.314462618 * 298.15 * Math.log10(4.0e10)) / 1000;
    expect(Math.abs(errado - -60.7)).toBeGreaterThan(30);
  });
});

describe('fator estatístico (Cotton & Wilkinson, 3ª ed., p. 649, Tab. 21-3)', () => {
  it('N = 6: K₂/K₁ = 0,417; K₃/K₂ = 0,533; K₄/K₃ = 0,562; K₅/K₄ = 0,533; K₆/K₅ = 0,417', () => {
    [0.417, 0.533, 0.562, 0.533, 0.417].forEach((v, i) => expect(razaoEstatistica(i + 1, 6)).toBeCloseTo(v, 3));
    expect(FONTES_EXTRAS.estatistico.N).toBe(6);
  });
  it('a escada medida do Cu²⁺/NH₃ (p. 385) cai mais rápido que a só estatística', () => {
    const est = escadaEstatistica(CU_NH3_K[0], 5);
    for (let i = 1; i < 5; i++) expect(CU_NH3_K[i]).toBeLessThan(est[i]);
  });
  it('controle plantado: usar só (N − n)/(n + 1) não reproduz a tabela', () => {
    expect(Math.abs((6 - 1) / (1 + 1) - 0.417)).toBeGreaterThan(1);
  });
  it('n fora de 1…N−1 é recusado', () => {
    expect(() => razaoEstatistica(0)).toThrow();
    expect(() => razaoEstatistica(6)).toThrow();
  });
});

describe('Tab. 10.1 (Miessler p. 349–350)', () => {
  it('as razões Cu²⁺/Ag⁺ do texto: NH₃ ~8,5; F⁻ ~12; Cl⁻ 1/1000; Br⁻ 1/22 000', () => {
    expect(razaoCuAg('NH3')).toBeCloseTo(8.5, 1);
    expect(razaoCuAg('F-')).toBeCloseTo(11.8, 1);
    expect(1 / razaoCuAg('Cl-')).toBeCloseTo(1000, 0);
    expect(1 / razaoCuAg('Br-')).toBeCloseTo(22222, -2);
  });
});

describe('criptandos (Miessler p. 257, Fig. 8.7) e macrociclo (Housecroft 2ª ed., p. 186)', () => {
  it('o máximo de cada criptando é o cátion em negrito no livro', () => {
    for (const c of NOMES_CRIPTANDOS) expect(melhorCation(c)).toBe(CRIPTANDOS.maximo_por_criptando_negrito_no_livro[c]);
  });
  it('"<2,0" nunca vira número', () => {
    expect(logKc('C211', 'Rb+')).toBeNull();
    expect(logKc('C322', 'Li+')).toBeNull();
    expect(CATIONS).toHaveLength(5);
  });
  it('controle plantado: o texto do livro (Cs⁺ no maior criptando) não é o máximo da tabela', () => {
    expect(melhorCation('C322')).not.toBe('Cs+');
  });
  it('macrociclo: log K₁ 28,0 × 23,9 (cerca de 10⁴ vezes mais estável)', () => {
    const m = FONTES_EXTRAS.macrociclico;
    expect(m.macrociclo.logK1 - m.aberto.logK1).toBeCloseTo(4.1, 5);
  });
});

describe('estável × lábil (Miessler p. 432)', () => {
  it('o Fe(III) com F⁻ é estável e lábil; o [Co(NH₃)₆]³⁺ em ácido é instável e inerte, como diz o texto', () => {
    const fe = EXEMPLOS_LABIL.find((e) => e.especie.includes('Fe'))!;
    const co = EXEMPLOS_LABIL.find((e) => e.especie.includes('Co'))!;
    expect([fe.termo, fe.cinetica]).toEqual(['estavel', 'labil']);
    expect([co.termo, co.cinetica]).toEqual(['instavel', 'inerte']);
    expect(fe.texto).toMatch(/lábil/);
    expect(co.texto).toMatch(/inerte/);
  });
  it('controle plantado: estabilidade não implica inércia (os dois exemplos têm combinações opostas)', () => {
    expect(EXEMPLOS_LABIL.some((e) => e.termo === 'estavel' && e.cinetica === 'inerte')).toBe(false);
  });
});

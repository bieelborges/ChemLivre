// Testes do modelo do M11 (condutimetria, eletrogravimetria e coulometria). Páginas = impressas de Atkins-FQ8, Skoog-Inst5 (Inst5) e Skoog-Fund8 (Fund8).
import { describe, it, expect } from 'vitest';
import {
  DADOS, FARADAY, IONS, K_LINGANE_MIN, SISTEMAS, SISTEMAS_COULOMETRICOS, V_ANALITO_ML,
  aguaKarlFischerMicrogramas, cargaParaMols, cargaPotenciostatica, cargaTotalPotenciostatica, condutividadeSolucao, constanteDeCelula, constanteLingane,
  corrigirDiluicao, curvaTitulacaoCondutimetrica, decaimentoCorrentePotenciostatica, desvioDeReta, eletroliseCorrenteConstante,
  eletrolisePotencialConstante, eletrolisePotencialControlado, grauDeDissociacao, indiceDoMinimo, inclinacoesDosRamos, lambda0, lambdaMolarLimite,
  massaOuMolsFaraday, molsDeReagente, potencialAplicadoInicial, potencialCobre, tempoAmperostatico, vEquivalencia,
} from './instrumental-condutimetria-coulometria';

describe('condutividades iônicas limite (Atkins-FQ8, Tab. 21.5, p. 1019, ×10 de mS m² para S cm²)', () => {
  it('valores do contrato e conversão de unidade', () => {
    expect(lambda0('H')).toBe(349.6);
    expect(lambda0('OH')).toBe(199.1);
    expect(lambda0('K')).toBe(73.5);
    expect(lambda0('Na')).toBe(50.1);
    expect(lambda0('Cl')).toBe(76.35);
    expect(lambda0('Ac')).toBe(40.9);
    expect(IONS.length).toBeGreaterThanOrEqual(12);
  });
  it('H⁺ e OH⁻ são os mais condutores (Grotthuss, p. 766); controle plantado: Na⁺ não é anômalo', () => {
    const ordenados = [...IONS].sort((a, b) => b.lambda0 - a.lambda0);
    expect(ordenados[0].id === 'H' && ordenados[1].id === 'OH').toBe(true);
    expect(IONS.filter((i) => i.grotthuss).map((i) => i.id).sort()).toEqual(['H', 'OH']);
    expect(IONS.find((i) => i.id === 'Na')!.grotthuss).toBeUndefined();
  });
  it('Λ° do ácido acético = 390,5 S cm²/mol = 39,05 mS m²/mol da Ilustração 21.3 (p. 764)', () => {
    expect(lambdaMolarLimite([{ id: 'H', nu: 1 }], [{ id: 'Ac', nu: 1 }])).toBeCloseTo(390.5, 6);
  });
  it('Λ° do NaCl = 126,45 e do CaCl₂ usa ν = 1 e 2 (Eq. 21.30, p. 763)', () => {
    expect(lambdaMolarLimite([{ id: 'Na', nu: 1 }], [{ id: 'Cl', nu: 1 }])).toBeCloseTo(126.45, 6);
    expect(lambdaMolarLimite([{ id: 'Ca', nu: 1 }], [{ id: 'Cl', nu: 2 }])).toBeCloseTo(119 + 2 * 76.35, 6);
  });
  it('Ilustração 21.3 (p. 764): α = 16,5/390,5 = 0,0423 e Ka ≈ 1,9 × 10⁻⁵ (c = 0,0100 M)', () => {
    const ex = DADOS.condutividades_ionicas_limite.exemplo_atkins;
    const a = grauDeDissociacao(ex.lambda_m_s_cm2_mol, 390.5);
    expect(a).toBeCloseTo(0.0423, 4);
    expect((0.01 * a * a) / (1 - a)).toBeCloseTo(ex.ka, 6 - 0);
  });
});

describe('condutividadeSolucao e constante de célula (Eq. 21.27, p. 762)', () => {
  it('κ = Σ λc: NaCl 0,0100 M → 1,2645 mS/cm; G = κ/K', () => {
    const r = condutividadeSolucao([{ cMolL: 0.01, lambda0: 50.1 }, { cMolL: 0.01, lambda0: 76.35 }], 1);
    expect(r.kappa_mS_cm).toBeCloseTo(1.2645, 6);
    expect(condutividadeSolucao([{ cMolL: 0.01, lambda0: 126.45 }], 2).G_mS).toBeCloseTo(0.63225, 6);
  });
  it('K_cél = l/A e controle plantado: dobrar K halva G', () => {
    expect(constanteDeCelula(2, 1)).toBe(2);
    const e = [{ cMolL: 0.01, lambda0: 126.45 }];
    expect(condutividadeSolucao(e, 2).G_mS / condutividadeSolucao(e, 1).G_mS).toBeCloseTo(0.5, 10);
  });
  it('correção de diluição G·(V₀+V)/V₀', () => {
    expect(corrigirDiluicao(2, 50, 50)).toBe(4);
  });
});

describe('HCl + NaOH: o "V" agudo (calculado por κ = Σ λc; os livros do acervo não imprimem a curva)', () => {
  const curva = curvaTitulacaoCondutimetrica('hcl-naoh', 0.1, V_ANALITO_ML, 0.1);
  const veq = vEquivalencia(0.1, V_ANALITO_ML, 0.1);
  it('o PE está em 50 mL e o mínimo da curva corrigida cai exatamente nele', () => {
    expect(veq).toBeCloseTo(50, 10);
    const k = indiceDoMinimo(curva);
    expect(curva[k].vMl).toBeCloseTo(veq, 8);
  });
  it('no PE só sobram Na⁺ e Cl⁻ (0,05 M cada): κ = 0,05·(50,1 + 76,35) = 6,3225 mS/cm (+ H⁺/OH⁻ de 10⁻⁷ M)', () => {
    const p = curva[20];
    expect(p.kappa).toBeCloseTo(6.3225, 3);
    const h = p.contribuicoes.find((c) => c.id === 'H')!.cMolL;
    expect(h).toBeCloseTo(1e-7, 9);
  });
  it('antes do PE o H⁺ veloz é trocado por Na⁺ lento (queda); depois, o OH⁻ sobra (subida)', () => {
    const { antes, depois } = inclinacoesDosRamos(curva);
    expect(antes).toBeLessThan(0);
    expect(depois).toBeGreaterThan(0);
    expect(Math.abs(antes)).toBeGreaterThan(0.3);
    // inclinação teórica antes: (λNa − λH)·c_A·... em G corrigida: (50,1 − 349,6)·0,1/50 = −0,599 mS/mL
    expect(antes).toBeCloseTo(((50.1 - 349.6) * 0.1) / 50, 2);
    expect(depois).toBeCloseTo(((50.1 + 199.1) * 0.1) / 50, 2);
  });
  it('com a correção de diluição os dois ramos são retas; sem ela a curva é arqueada (controle plantado)', () => {
    const ramo = (campo: 'G' | 'GCorrigida', a: number, b: number) => curva.slice(a, b + 1).map((p) => ({ x: p.vMl, y: p[campo] }));
    expect(desvioDeReta(ramo('GCorrigida', 0, 16))).toBeLessThan(1);
    expect(desvioDeReta(ramo('GCorrigida', 24, 40))).toBeLessThan(1);
    expect(desvioDeReta(ramo('G', 0, 16))).toBeGreaterThan(3);
  });
  it('controle plantado: se λ(H⁺) fosse igual ao do Na⁺ não haveria "V" (ramo antes ~ horizontal)', () => {
    const copia = curva.map((p) => {
      const g = p.contribuicoes.reduce((s, c) => s + (c.id === 'H' ? 50.1 : lambda0(c.id)) * c.cMolL, 0);
      return { ...p, GCorrigida: corrigirDiluicao(g, V_ANALITO_ML, p.vMl) };
    });
    expect(Math.abs(inclinacoesDosRamos(copia).antes)).toBeLessThan(0.05);
  });
  it('a soma das contribuições individuais é o total', () => {
    for (const p of curva) expect(p.contribuicoes.reduce((s, c) => s + c.kappa_mS_cm, 0)).toBeCloseTo(p.kappa, 10);
  });
});

describe('formas dos outros três sistemas (as descrições das questões e da âncora)', () => {
  const ramos = (id: string, c = 0.1) => inclinacoesDosRamos(curvaTitulacaoCondutimetrica(id, c, 50, c));
  it('CH₃COOH + NaOH: sobe devagar antes do PE e mais íngreme depois', () => {
    const r = ramos('hac-naoh');
    expect(r.antes).toBeGreaterThan(0);
    expect(r.depois).toBeGreaterThan(2 * r.antes);
  });
  it('HCl + NH₃: desce antes do PE e fica quase horizontal depois (NH₃ é base fraca)', () => {
    const r = ramos('hcl-nh3');
    expect(r.antes).toBeLessThan(-0.3);
    expect(Math.abs(r.depois)).toBeLessThan(0.03);
  });
  it('AgNO₃ + NaCl: desce suavemente (Ag⁺ 61,9 → Na⁺ 50,1) e sobe depois (NaCl em excesso)', () => {
    const r = ramos('agno3-nacl');
    expect(r.antes).toBeLessThan(0);
    expect(Math.abs(r.antes)).toBeLessThan(0.1);
    expect(r.depois).toBeGreaterThan(0.2);
    expect(r.antes).toBeCloseTo(((50.1 - 61.9) * 0.1) / 50, 3);
  });
  it('no PE do AgNO₃ + NaCl só restam o NaNO₃ e o AgCl em solução de Kps: [Ag⁺] = [Cl⁻] = √Kps', () => {
    const c = curvaTitulacaoCondutimetrica('agno3-nacl', 0.1, 50, 0.1)[20].contribuicoes;
    expect(c.find((x) => x.id === 'Ag')!.cMolL).toBeCloseTo(Math.sqrt(1.82e-10), 8);
    expect(c.find((x) => x.id === 'Cl')!.cMolL).toBeCloseTo(Math.sqrt(1.82e-10), 8);
  });
  it('ácido muito diluído e fraco ainda mostra o cotovelo: HAc 0,001 M tem inclinação depois do PE > antes', () => {
    const r = ramos('hac-naoh', 0.001);
    expect(r.depois).toBeGreaterThan(r.antes);
  });
  it('quatro sistemas, todos 1:1: o PE é cA·VA/cT', () => {
    expect(SISTEMAS).toHaveLength(4);
    expect(vEquivalencia(0.01, 50, 0.05)).toBeCloseTo(10, 10);
  });
});

describe('Lei de Faraday (Fund8, Eq. 22.8, p. 660; F de redox.ts)', () => {
  it('F é o valor CODATA exato; o livro imprime 96 485,3415 (diferença relativa < 1e-6)', () => {
    expect(FARADAY).toBe(96485.33212);
    expect(Math.abs(FARADAY - 96485.3415) / FARADAY).toBeLessThan(1e-6);
  });
  it('1 mol de Cu²⁺ (n = 2) exige 2F e dá 63,546 g; ida e volta consistentes', () => {
    const q = cargaParaMols(1, 2);
    expect(q).toBeCloseTo(2 * FARADAY, 6);
    const r = massaOuMolsFaraday(q, 2, 63.546);
    expect(r.mols).toBeCloseTo(1, 10);
    expect(r.massa_g).toBeCloseTo(63.546, 8);
    expect(massaOuMolsFaraday(q, 2).massa_g).toBeNull();
  });
  it('Problema 24-6a (Inst5, p. 565): 0,800 A depositando 0,100 g de Tl(III) → Tl: t = 177,0 s', () => {
    const q = cargaParaMols(0.1 / 204.38, 3);
    expect(tempoAmperostatico(q, 0.8)).toBeCloseTo(177.0, 0);
  });
  it('Problema 24-8 (p. 565): 101,1 mA por 12 min 36 s oxida As(III): Q = 76,4 C e 0,613% de As₂O₃ em 6,39 g (4 e⁻ por As₂O₃)', () => {
    const q = 0.1011 * (12 * 60 + 36);
    expect(q).toBeCloseTo(76.43, 2);
    const m = massaOuMolsFaraday(q, 4, 197.84).massa_g!;
    expect((100 * m) / 6.39).toBeCloseTo(0.613, 3);
  });
  it('controle plantado: usar n = 1 em vez de 2 dobra a massa (erro típico)', () => {
    const certo = massaOuMolsFaraday(1000, 2, 63.546).massa_g!;
    expect(massaOuMolsFaraday(1000, 1, 63.546).massa_g!).toBeCloseTo(2 * certo, 10);
    expect(massaOuMolsFaraday(1000, 1, 63.546).massa_g!).not.toBeCloseTo(certo, 3);
  });
});

describe('coulometria potenciostática: i(t) = i₀·e^(−kt), Q = i₀/k (Inst5, p. 553 e Fig. 24-4, p. 556)', () => {
  it('i(0) = i₀, i(1/k) = i₀/e e a integral numérica dá i₀/k', () => {
    expect(decaimentoCorrentePotenciostatica(1.5, 0.1, 0)).toBe(1.5);
    expect(decaimentoCorrentePotenciostatica(1.5, 0.1, 10)).toBeCloseTo(1.5 / Math.E, 10);
    let q = 0;
    const dt = 0.01;
    for (let t = 0; t < 200; t += dt) q += 0.5 * (decaimentoCorrentePotenciostatica(1.5, 0.1, t) + decaimentoCorrentePotenciostatica(1.5, 0.1, t + dt)) * dt;
    expect(q).toBeCloseTo(cargaTotalPotenciostatica(1.5, 0.1), 2);
    expect(cargaPotenciostatica(1.5, 0.1, 1e6)).toBeCloseTo(15, 8);
  });
  it('controle plantado: um decaimento linear NÃO teria Q = i₀/k', () => {
    const k = 0.1, i0 = 1.5;
    const linear = (i0 * (1 / k)) / 2; // triângulo até zerar em 1/k
    expect(Math.abs(linear - i0 / k)).toBeGreaterThan(1);
  });
  it('k de Lingane com os valores do livro: 25,8·10⁻⁵·150/(200·2×10⁻³) = 0,0968 min⁻¹ e i(30 min) ≈ 0,08 A (livro: 1,5 → 0,08 A)', () => {
    expect(constanteLingane(1e-5, 150, 200, 2e-3)).toBeCloseTo(0.0968, 4);
    expect(K_LINGANE_MIN).toBeCloseTo(0.0968, 4);
    expect(decaimentoCorrentePotenciostatica(1.5, K_LINGANE_MIN, 30)).toBeCloseTo(0.08, 2);
  });
});

describe('eletrogravimetria do Cu²⁺ (Inst5, Seção 24A-1, p. 552–554)', () => {
  it('E_c de Cu²⁺ 0,0220 M = 0,29 V e E_apl inicial pela Eq. 24-2 = −2,54 V (livro)', () => {
    expect(potencialCobre(0.022)).toBeCloseTo(0.29, 2);
    expect(potencialAplicadoInicial()).toBeCloseTo(DADOS.eletrolise_cobre.eapl_livro_v, 2);
  });
  it('potencial de célula constante: o potencial total do cátodo se desloca para o negativo e η_con ≤ 0 (p. 554)', () => {
    const e0 = eletrolisePotencialConstante(0), e10 = eletrolisePotencialConstante(10), e30 = eletrolisePotencialConstante(30);
    expect(e0.eCatodoTotal_V).toBeCloseTo(0.2913, 3);
    expect(e0.etaCon_V).toBeCloseTo(0, 6);
    expect(e10.eCatodoTotal_V).toBeLessThan(e0.eCatodoTotal_V);
    expect(e30.eCatodoTotal_V).toBeLessThan(e10.eCatodoTotal_V);
    expect(e30.etaCon_V).toBeLessThan(e10.etaCon_V);
    expect(e30.etaCon_V).toBeLessThan(0);
    expect(e30.iA).toBeCloseTo(0.08, 2);
  });
  it('a Eq. 24-1 fecha: E_apl = E_c,total − E_a + η_a − iR em qualquer instante', () => {
    for (const t of [0, 5, 20]) {
      const s = eletrolisePotencialConstante(t);
      const d = DADOS.eletrolise_cobre;
      expect(s.eCatodoTotal_V - d.e0_o2_v + d.eta_o2_v - s.iR_V).toBeCloseTo(s.eApl_V, 10);
    }
  });
  it('potencial controlado: o cátodo fica fixo e |E_apl| diminui conforme a corrente cai', () => {
    const a = eletrolisePotencialControlado(0, 0.1), b = eletrolisePotencialControlado(30, 0.1);
    expect(a.eCatodoTotal_V).toBe(0.1);
    expect(b.eCatodoTotal_V).toBe(0.1);
    expect(Math.abs(b.eApl_V)).toBeLessThan(Math.abs(a.eApl_V));
  });
  it('corrente constante: Cu²⁺ leva toda a corrente até o limite de transporte; depois a fatia de H₂ cresce', () => {
    const ini = eletroliseCorrenteConstante(0), t1 = ini.t1Min;
    expect(t1).toBeGreaterThan(1);
    expect(ini.iH2_A).toBe(0);
    const tarde = eletroliseCorrenteConstante(t1 + 20);
    expect(tarde.iH2_A).toBeGreaterThan(0.5);
    expect(tarde.iCu_A + tarde.iH2_A).toBeCloseTo(1, 10);
    expect(eletroliseCorrenteConstante(t1 + 40).iH2_A).toBeGreaterThan(tarde.iH2_A);
  });
});

describe('titulação coulométrica e Karl Fischer (Inst5, Tab. 24-1/24-2, p. 563; Fund8, p. 589)', () => {
  it('seis reagentes gerados; Br₂ e I₂ usam 2 e⁻ por mol, OH⁻ e Ce⁴⁺ 1 e⁻', () => {
    expect(SISTEMAS_COULOMETRICOS).toHaveLength(6);
    const n = Object.fromEntries(SISTEMAS_COULOMETRICOS.map((s) => [s.id, s.e_por_mol]));
    expect(n).toMatchObject({ OH: 1, H: 1, Ag: 1, Br2: 2, I2: 2, Ce4: 1 });
    expect(SISTEMAS_COULOMETRICOS.filter((s) => s.tabela === '24-1').map((s) => s.id).sort()).toEqual(['Ag', 'H', 'OH']);
  });
  it('1 mA por 1000 s = 1 C → 5,18 µmol de I₂ (2 e⁻ por mol)', () => {
    expect(molsDeReagente(1, 1000, 2) * 1e6).toBeCloseTo(5.1818, 3);
  });
  it('Karl Fischer: 2 e⁻ por H₂O → 1 C corresponde a 93,36 µg de água', () => {
    expect(aguaKarlFischerMicrogramas(1000, 1)).toBeCloseTo((18.015 / (2 * FARADAY)) * 1e6, 6);
    expect(aguaKarlFischerMicrogramas(1000, 1)).toBeCloseTo(93.36, 1);
  });
  it('Karl Fischer: 10 mA durante 20 s = 0,2 C = 18,7 µg; é linear em i e em t; controle plantado: 1 e⁻ por H₂O dobraria o resultado', () => {
    const a = aguaKarlFischerMicrogramas(10, 20);
    expect(a).toBeCloseTo(18.67, 1);
    expect(aguaKarlFischerMicrogramas(20, 20)).toBeCloseTo(2 * a, 8);
    expect(aguaKarlFischerMicrogramas(10, 40)).toBeCloseTo(2 * a, 8);
    const comUmEletron = massaOuMolsFaraday(0.2, 1, 18.015).massa_g! * 1e6;
    expect(comUmEletron).not.toBeCloseTo(a, 0);
  });
});

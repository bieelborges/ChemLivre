// Testes do modelo do módulo 16 (Bioinorgânica). Cada número conferido diz de que página vem;
// cada bloco tem um CONTROLE PLANTADO: um caso errado que o teste precisa reprovar.
import { describe, expect, it } from 'vitest';
import {
  ACELERACAO,
  AFINIDADE_4O_SOBRE_1O,
  CISPLATINA,
  DADOS,
  ETAPAS_ANIDRASE,
  ETIQUETA_ILUSTRATIVA,
  FERRO,
  K_SEM_ENZIMA,
  METAIS,
  NU_PROTEINAS,
  N_HEMOGLOBINA,
  N_MIOGLOBINA,
  P50_ILUSTRATIVO,
  PO2_MAX_ILUSTRATIVO,
  comparacaoAnidrase,
  cruzamento,
  curva,
  escalaVisual,
  formaMaisProxima,
  hillLinear,
  meiaVida,
  posicaoLog,
  proximaEtapa,
  saturacao,
  saturacaoComK,
} from './bioinorganica';

describe('Equação de Hill (Cotton & Wilkinson 3ª ed., p. 870–871)', () => {
  it('n vem do livro: Mb = 1, Hb ≈ 2,8', () => {
    expect(N_MIOGLOBINA).toBe(1);
    expect(N_HEMOGLOBINA).toBeCloseTo(2.8, 5);
  });

  it('S(P₅₀) = 0,5 para qualquer n e qualquer P₅₀', () => {
    for (const P50 of [0.1, 1, 26, 300]) for (const n of [1, 2.8, 4]) expect(saturacao(P50, P50, n)).toBeCloseTo(0.5, 12);
  });

  it('limites: S(0) = 0 e S → 1 com pO₂ muito alto', () => {
    expect(saturacao(0, 1, 2.8)).toBe(0);
    expect(saturacao(1e6, 1, 2.8)).toBeCloseTo(1, 10);
  });

  it('n = 1 dá a hipérbole p/(P₅₀ + p)', () => {
    for (const p of [0.05, 0.3, 1, 2.5]) expect(saturacao(p, 0.4, 1)).toBeCloseTo(p / (0.4 + p), 12);
  });

  it('é a forma do livro f = K·Pⁿ/(1 + K·Pⁿ) com K = 1/P₅₀ⁿ', () => {
    for (const p of [0.2, 1, 3]) expect(saturacao(p, 1.7, 2.8)).toBeCloseTo(saturacaoComK(p, 1.7 ** -2.8, 2.8), 12);
  });

  it('na linearização de Hill a inclinação é n', () => {
    const inc = (hillLinear(2, 1, 2.8) - hillLinear(0.5, 1, 2.8)) / (Math.log10(2) - Math.log10(0.5));
    expect(inc).toBeCloseTo(2.8, 10);
  });

  it('controle plantado: a hipérbole NÃO passa pelo ponto da sigmoide abaixo do P₅₀', () => {
    // em p = P₅₀/2, n = 1 dá 1/3; n = 2,8 dá bem menos (a curva em S começa mais devagar)
    expect(saturacao(0.5, 1, 1)).toBeCloseTo(1 / 3, 12);
    expect(saturacao(0.5, 1, 2.8)).toBeLessThan(0.15);
    expect(saturacao(0.5, 1, 2.8)).not.toBeCloseTo(1 / 3, 2);
  });

  it('reprova entradas sem sentido', () => {
    expect(() => saturacao(-1, 1, 1)).toThrow();
    expect(() => saturacao(1, 0, 1)).toThrow();
    expect(() => saturacao(1, 1, 0)).toThrow();
  });
});

describe('Curvas ilustrativas (escala relativa para a figura, com P₅₀ conferido em Lehninger)', () => {
  it('o JSON traz P₅₀ da mioglobina (2,0 mmHg) e hemoglobina (26 mmHg); a figura segue em escala relativa', () => {
    expect(DADOS.hill.p50_mioglobina_mmHg).toBe(2.0);
    expect(DADOS.hill.p50_hemoglobina_mmHg).toBe(26);
    expect(ETIQUETA_ILUSTRATIVA).toMatch(/ilustrativa/);
  });

  it('a Mb fica acima da Hb em todo o eixo desenhado (o eixo para antes do cruzamento)', () => {
    const { mioglobina: a, hemoglobina: b } = P50_ILUSTRATIVO;
    expect(cruzamento(a, b, N_HEMOGLOBINA)).toBeGreaterThan(PO2_MAX_ILUSTRATIVO);
    const mb = curva(a, N_MIOGLOBINA);
    const hb = curva(b, N_HEMOGLOBINA);
    for (let i = 1; i < mb.length; i++) expect(mb[i].s).toBeGreaterThan(hb[i].s);
  });

  it('controle plantado: com P₅₀ da Mb perto do da Hb, o cruzamento cairia DENTRO do eixo (o teste acima o pegaria)', () => {
    expect(cruzamento(0.6, 1, N_HEMOGLOBINA)).toBeLessThan(PO2_MAX_ILUSTRATIVO);
  });

  it('cooperatividade: afinidade do 4º sítio ≈ 300 × a do 1º (Housecroft p. 837)', () => {
    expect(AFINIDADE_4O_SOBRE_1O).toBe(300);
    expect(AFINIDADE_4O_SOBRE_1O).not.toBe(30); // controle plantado
  });

  it('o efeito Bohr NÃO está no modelo (sem número com fonte)', async () => {
    const m = await import('./bioinorganica');
    expect('efeitoBohr' in m).toBe(false);
  });
});

describe('Ferro do heme (Housecroft p. 837–839; Cotton p. 871)', () => {
  it('desoxi: 40 pm fora do plano (Housecroft p. 837); oxi: no plano', () => {
    expect(FERRO.desoxi.foraDoPlanoPm).toBe(40);
    expect(FERRO.oxi.foraDoPlanoPm).toBe(0);
    expect(FERRO.desoxi.foraDoPlanoPm).not.toBe(75); // controle: 0,75 Å é o deslocamento do Cotton, não o do Housecroft
  });

  it('a forma oxi traz o modelo do Housecroft e avisa a divergência', () => {
    expect(FERRO.oxi.spin).toMatch(/Fe\(III\).*spin baixo/);
    expect(FERRO.oxi.nota).toMatch(/varia entre livros/);
  });

  it('ν(O–O) da oxi-Hb (1107) e da oxi-Mb (1103 cm⁻¹) lembram o superóxido (1140), não O₂ nem peróxido (p. 838–839)', () => {
    expect(NU_PROTEINAS.oxihemoglobina).toBe(1107);
    expect(NU_PROTEINAS.oximioglobina).toBe(1103);
    expect(formaMaisProxima(NU_PROTEINAS.oxihemoglobina).id).toBe('superoxo');
    expect(formaMaisProxima(NU_PROTEINAS.oximioglobina).id).toBe('superoxo');
  });

  it('controle plantado: 1560 cm⁻¹ é O₂ livre e 800 é peróxido', () => {
    expect(formaMaisProxima(1560).id).toBe('O2');
    expect(formaMaisProxima(800).id).toBe('peroxo');
  });
});

describe('Metais-traço (Housecroft p. 831, Tab. 28.1)', () => {
  it('9 metais; Fe 4200 mg e Zn 2300 mg; V é o menor (0,11 mg)', () => {
    expect(METAIS).toHaveLength(9);
    const m = Object.fromEntries(METAIS.map((x) => [x.metal, x.massa_mg]));
    expect(m.Fe).toBe(4200);
    expect(m.Zn).toBe(2300);
    expect(Math.min(...METAIS.map((x) => x.massa_mg))).toBe(0.11);
  });

  it('só o Cr é "alegado" (não comprovado)', () => {
    expect(METAIS.filter((x) => !x.comprovado).map((x) => x.metal)).toEqual(['Cr']);
  });

  it('a escala log cabe todos os valores e preserva a ordem', () => {
    for (const x of METAIS) {
      const t = posicaoLog(x.massa_mg);
      expect(t).toBeGreaterThan(0);
      expect(t).toBeLessThan(1);
    }
    expect(posicaoLog(4200)).toBeGreaterThan(posicaoLog(2300));
    expect(escalaVisual(0.1).tamanho).toBeCloseTo(0.2, 10);
    expect(escalaVisual(10000).tamanho).toBeCloseTo(1, 10);
  });

  it('controle plantado: escala linear esconderia quase tudo (V e Co seriam do mesmo tamanho)', () => {
    const linear = (m: number) => m / 4200;
    expect(linear(3) - linear(0.11)).toBeLessThan(0.001);
    expect(posicaoLog(3) - posicaoLog(0.11)).toBeGreaterThan(0.25);
  });

  it('Fe da Tab. 28.1 (4,2 g) cabe nos 4–5 g de Grotto (2008, p. 390)', () => {
    expect(DADOS.ferro_no_corpo.total_g).toBe('4 a 5');
    const fe = METAIS.find((x) => x.metal === 'Fe')!.massa_mg / 1000;
    expect(fe).toBeGreaterThanOrEqual(4);
    expect(fe).toBeLessThanOrEqual(5);
  });
});

describe('Anidrase carbônica (Housecroft p. 854, Fig. 28.22)', () => {
  it('k sem enzima = 0,037 s⁻¹ e aceleração 10⁷', () => {
    expect(K_SEM_ENZIMA).toBe(0.037);
    expect(ACELERACAO).toBe(1e7);
  });

  it('meia-vida sem enzima ≈ 18,7 s; com a estimativa k × 10⁷, ≈ 1,9 µs', () => {
    const c = comparacaoAnidrase();
    expect(c.meiaVidaSem).toBeCloseTo(18.73, 1);
    expect(c.meiaVidaComEstimada).toBeCloseTo(1.873e-6, 8);
    expect(c.meiaVidaSem / c.meiaVidaComEstimada).toBeCloseTo(1e7, -1);
  });

  it('controle plantado: confundir meia-vida com 1/k erra por ln 2', () => {
    expect(meiaVida(0.037)).not.toBeCloseTo(1 / 0.037, 1);
  });

  it('ciclo em 4 etapas que volta ao Zn–OH⁻', () => {
    expect(ETAPAS_ANIDRASE).toHaveLength(4);
    expect(ETAPAS_ANIDRASE[0].ligante).toBe('OH⁻');
    expect(ETAPAS_ANIDRASE[3].ligante).toBe('OH⁻');
    expect(ETAPAS_ANIDRASE.map((e) => e.ligante)).toContain('HCO₃⁻');
    expect(proximaEtapa(3)).toBe(0);
    expect(proximaEtapa(0, -1)).toBe(3);
  });
});

describe('Cisplatina (Housecroft p. 689, Box 22.10)', () => {
  it('Pt(II) quadrado planar, ligação G–G intrafita; transplatina descrita com fonte', () => {
    expect(CISPLATINA.formula).toBe('cis-[PtCl2(NH3)2]');
    expect(CISPLATINA.geometria).toMatch(/quadrado planar/);
    expect(CISPLATINA.mecanismo).toMatch(/intrafita G–G/);
    expect(CISPLATINA.transplatina).toMatch(/inativa/);
    expect(CISPLATINA.transplatina).not.toContain('PENDENTE_FONTE');
  });
});

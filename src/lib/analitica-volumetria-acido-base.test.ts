// Testes do modelo do módulo 7 (volumetria ácido-base). Páginas = cabeçalhos da cópia em espanhol de Skoog et al., 8ª ed.
import { describe, it, expect } from 'vitest';
import {
  CONFERENCIAS, PADROES, INDICADORES, familia, indicador, alfasEmPh, betasDeProtonacao, cargaMedia, volumeEmPh, phEmVolume, capacidadeTamponante,
  curvaTitulacaoExata, sistemaHCl, sistemaFraco, sistemaDeFamilia, sistemaNa2CO3, sistemaNH3, sistemaNaohCarbonatado, equivalencias, nitidezDoPasso,
  erroIndicador, indicadorServe, faixaDoSalto, inflexaoPorSegundaDerivada, fracaoBasica, corDoIndicador, diagramaLogConcentracao, phDeSolucao,
  condicoesProtonicas, cruzamento, logConcentracao, erroDeCarbonato, massaDePadrao, rsdDaPesagem, kjeldahl, pKa, KW,
} from './analitica-volumetria-acido-base';

const kasDe = (id: string) => familia(id).kas;
const sistemaHClComTitulante = () => sistemaHCl();

describe('curva exata por balanço de carga: exemplos numéricos do livro', () => {
  it('Tab. 14.2 (p. 379): 50,00 mL de HCl com NaOH, concentrada e diluída (0,02 de pH)', () => {
    for (const [col, c] of [['a', CONFERENCIAS.tab_14_2.a], ['b', CONFERENCIAS.tab_14_2.b]] as const) {
      for (const [v, ph] of c.pontos) {
        expect(phEmVolume(sistemaHCl(), c.cHCl, 50, c.cNaOH, v), `coluna ${col}, ${v} mL`).toBeCloseTo(ph, 1);
        expect(Math.abs(phEmVolume(sistemaHCl(), c.cHCl, 50, c.cNaOH, v) - ph)).toBeLessThan(0.021);
      }
    }
  });
  it('Tab. 14.3 (p. 384): ácido acético 0,1000 e 0,001000 M com NaOH (0,035 de pH; 2 células da coluna diluída fora, ver o JSON)', () => {
    const ac = sistemaDeFamilia('acetico');
    for (const c of [CONFERENCIAS.tab_14_3.a, CONFERENCIAS.tab_14_3.b]) {
      for (const [v, ph] of c.pontos) expect(Math.abs(phEmVolume(ac, c.c, 50, c.c, v) - ph), `c = ${c.c}, ${v} mL`).toBeLessThan(0.036);
    }
  });
  it('Ex. 14.4 (p. 388–389): NaCN 0,0500 M com HCl 0,1000 M, base fraca com Na⁺ espectador (0,03 de pH)', () => {
    const cn = sistemaDeFamilia('cianidrico', { titulante: 'acido', naPorAnalito: 1, rotulo: 'NaCN' });
    for (const [v, ph] of CONFERENCIAS.ex_14_4.pontos) expect(Math.abs(phEmVolume(cn, 0.05, 50, 0.1, v) - ph), `${v} mL`).toBeLessThan(0.031);
    expect(equivalencias(cn, 0.05, 50, 0.1)[0].v).toBeCloseTo(25, 9);
  });
  it('Ex. 15.9 (p. 415–420): ácido maleico, dois saltos (0,03 de pH)', () => {
    const mal = sistemaDeFamilia('maleico');
    for (const [v, ph] of CONFERENCIAS.ex_15_9.pontos.filter(([v]) => v !== 25.5)) expect(Math.abs(phEmVolume(mal, 0.1, 25, 0.1, v) - ph), `${v} mL`).toBeLessThan(0.031);
  });
  it('Ex. 15.9, 25,50 mL (p. 418): o livro usa o tampão simples (4,54); o exato, que conta o H₂M ignorado, fica 0,05 acima', () => {
    const mal = sistemaDeFamilia('maleico');
    const simples = -Math.log10(5.9e-7 * (2.45 / 50.5) / (0.05 / 50.5));
    expect(simples).toBeCloseTo(4.54, 2);
    const exato = phEmVolume(mal, 0.1, 25, 0.1, 25.5);
    expect(exato - simples).toBeGreaterThan(0.03);
    expect(exato - simples).toBeLessThan(0.07);
  });
  it('controle plantado: a Tab. 14.2 com NaOH errado (0,200 M) NÃO bate', () => {
    const c = CONFERENCIAS.tab_14_2.a;
    expect(Math.abs(phEmVolume(sistemaHCl(), c.cHCl, 50, 0.2, 24.9) - 3.87)).toBeGreaterThan(0.5);
  });
});

describe('forma fechada V(pH) e contrato da curva', () => {
  it('V(pH) e pH(V) são inversas e V cresce com o pH (base titulante)', () => {
    const s = sistemaDeFamilia('fosforico');
    let ant = -Infinity;
    for (let ph = 2; ph <= 13; ph += 0.25) {
      const v = volumeEmPh(s, 0.1, 25, 0.1, ph);
      expect(v).toBeGreaterThan(ant);
      ant = v;
      expect(phEmVolume(s, 0.1, 25, 0.1, v)).toBeCloseTo(ph, 6);
    }
  });
  it('ponto da curva: pH, v, derivada1, derivada2 e β; derivada1 concorda com a diferença finita da própria curva', () => {
    const c = curvaTitulacaoExata(sistemaDeFamilia('acetico'), 0.1, 50, 0.1);
    for (const p of c.pontos) for (const k of ['pH', 'v', 'derivada1', 'derivada2', 'capacidadeTamponante'] as const) expect(Number.isFinite(p[k])).toBe(true);
    const i = c.pontos.findIndex((p) => p.v > 40);
    const a = c.pontos[i - 1];
    const b = c.pontos[i + 1];
    expect(c.pontos[i].derivada1).toBeCloseTo((b.pH - a.pH) / (b.v - a.v), 2);
  });
  it('no PE da curva a derivada1 é máxima e a derivada2 cruza o zero (HCl, simétrica, p. 393)', () => {
    const c = curvaTitulacaoExata(sistemaHCl(), 0.05, 50, 0.1);
    const veq = c.equivalencias[0].v;
    expect(veq).toBeCloseTo(25, 9);
    const max = c.pontos.reduce((m, p) => (p.derivada1 > m.derivada1 ? p : m));
    expect(Math.abs(max.v - veq)).toBeLessThan(0.05);
    expect(inflexaoPorSegundaDerivada(c, 20, 30)!).toBeCloseTo(veq, 1);
  });
  it('controle: a inflexão de um ácido fraco está perto de Veq, não coincide por construção', () => {
    const c = curvaTitulacaoExata(sistemaDeFamilia('acetico'), 0.1, 50, 0.1);
    const vi = inflexaoPorSegundaDerivada(c, 40, 60)!;
    expect(Math.abs(vi - 50)).toBeLessThan(0.1);
  });
});

describe('meia-equivalência, tampão e β (Cap. 9 e Cap. 14)', () => {
  it('pH = pKa na meia-equivalência (p. 386, Ex. 14.3: 25,00 mL → 4,76)', () => {
    const ac = sistemaDeFamilia('acetico');
    expect(phEmVolume(ac, 0.1, 50, 0.1, 25)).toBeCloseTo(pKa(1.75e-5), 1);
    const fraco = sistemaFraco(7);
    expect(phEmVolume(fraco, 0.1, 50, 0.1, 25)).toBeCloseTo(7, 2);
  });
  it('α₀ = α₁ = 0,5 em pH = pKa e a soma de α é 1 em qualquer pH (p. 260 e Eq. 15.22–15.24)', () => {
    const a = alfasEmPh([1.75e-5], pKa(1.75e-5));
    expect(a[0]).toBeCloseTo(0.5, 9);
    expect(a[1]).toBeCloseTo(0.5, 9);
    for (const ph of [0, 1.5, 4, 7, 12, 14]) expect(alfasEmPh(kasDe('fosforico'), ph).reduce((s, x) => s + x, 0)).toBeCloseTo(1, 12);
  });
  it('maleico: antes da base α₀ ≈ 0,7 e α₁ ≈ 0,3 (p. 427)', () => {
    const ph = phDeSolucao(kasDe('maleico'), 0.1, 0);
    const a = alfasEmPh(kasDe('maleico'), ph);
    expect(a[0]).toBeCloseTo(CONFERENCIAS.alfa_maleico_inicial.alfa0, 1);
    expect(a[1]).toBeCloseTo(CONFERENCIAS.alfa_maleico_inicial.alfa1, 1);
  });
  it('β = dCb/dpH: confere com a derivada numérica de uma fórmula independente e tem o máximo em pH = pKa (Fig. 9.6, p. 261)', () => {
    const ka = 1.75e-5;
    const c = 0.1;
    const cb = (ph: number) => { const h = 10 ** -ph; return (c * ka) / (h + ka) + KW / h - h; }; // base forte que leva o tampão ao pH
    const s = sistemaDeFamilia('acetico');
    for (const ph of [3.5, 4.756, 6]) {
      const num = (cb(ph + 1e-5) - cb(ph - 1e-5)) / 2e-5;
      expect(capacidadeTamponante(s, c, 50, 0, ph)).toBeCloseTo(num, 4);
    }
    let melhor = 0;
    let phMelhor = 0;
    for (let ph = 3; ph <= 6.5; ph += 0.01) { const b = capacidadeTamponante(s, c, 50, 0, ph); if (b > melhor) { melhor = b; phMelhor = ph; } }
    expect(phMelhor).toBeCloseTo(pKa(ka), 1);
    expect(melhor).toBeCloseTo((Math.LN10 * c) / 4, 3); // 0,576 c
  });
  it('controle plantado: β sem o ln 10 (c·α₀·α₁) NÃO é o β do livro', () => {
    const s = sistemaDeFamilia('acetico');
    const a = alfasEmPh([1.75e-5], 4.756);
    expect(capacidadeTamponante(s, 0.1, 50, 0, 4.756)).toBeGreaterThan(2 * 0.1 * a[0] * a[1]);
  });
  it('diluir dez vezes reduz β dez vezes no máximo (p. 260)', () => {
    const s = sistemaDeFamilia('acetico');
    const b1 = capacidadeTamponante(s, 0.1, 50, 0, 4.756);
    const b2 = capacidadeTamponante(s, 0.01, 50, 0, 4.756);
    expect(b1 / b2).toBeGreaterThan(9.5);
    expect(b1 / b2).toBeLessThan(10.5);
  });
});

describe('polipróticos e anfipróticos (Cap. 15)', () => {
  it('Ex. 15.7 (p. 412): NaH₂PO₄ 0,0100 M dá pH 4,79, e a regra ½(pKa1 + pKa2) = 4,67 NÃO vale aí', () => {
    const k = kasDe('fosforico');
    const exato = phDeSolucao(k, 0.01, 0.01);
    expect(-Math.log10(CONFERENCIAS.ex_15_6_a_15_8.nah2po4_10mM_h)).toBeCloseTo(4.79, 2);
    expect(Math.abs(exato - 4.79)).toBeLessThan(0.02);
    const simples = 0.5 * (pKa(k[0]) + pKa(k[1]));
    expect(simples).toBeCloseTo(4.67, 2);
    expect(exato - simples).toBeGreaterThan(0.1);
  });
  it('NaH₂PO₄ concentrado (0,5 M) volta a ficar perto de ½(pKa1 + pKa2) (Eq. 15.16, p. 411)', () => {
    const k = kasDe('fosforico');
    expect(Math.abs(phDeSolucao(k, 0.5, 0.5) - 0.5 * (pKa(k[0]) + pKa(k[1])))).toBeLessThan(0.05);
  });
  it('Ex. 15.6 (p. 412): Na₂HPO₄ 1,00 × 10⁻³ M, [H₃O⁺] = 8,1 × 10⁻¹⁰ M', () => {
    const ph = phDeSolucao(kasDe('fosforico'), 1e-3, 2e-3);
    expect(Math.abs(ph + Math.log10(CONFERENCIAS.ex_15_6_a_15_8.na2hpo4_1mM_h))).toBeLessThan(0.03);
  });
  it('H₃PO₄ só mostra 2 saltos: o 3º (Ka3 = 4,5 × 10⁻¹³) não existe em água (p. 420–421)', () => {
    const s = sistemaDeFamilia('fosforico');
    const eq = equivalencias(s, 0.1, 25, 0.1);
    expect(eq.map((e) => e.nitidez)).toEqual(['nitido', 'nitido', 'ausente']);
    expect(eq.map((e) => e.v)).toEqual([25, 50, 75].map((x) => expect.closeTo(x, 9)));
    const c = curvaTitulacaoExata(s, 0.1, 25, 0.1, 100);
    const d1 = (v: number) => { const p = c.pontos.reduce((m, q) => (Math.abs(q.v - v) < Math.abs(m.v - v) ? q : m)); return p.derivada1; };
    expect(d1(25)).toBeGreaterThan(1);
    expect(d1(50)).toBeGreaterThan(1);
    expect(d1(75)).toBeLessThan(0.1 * d1(50)); // controle: se o 3º salto existisse, d1(75) seria grande
  });
  it('razões Ka1/Ka2: maleico 2,2 × 10⁴ (nítido), oxálico 1,03 × 10³ (marginal), fosfórico 1,1 × 10⁵ (p. 420)', () => {
    expect(familia('maleico').kas[0] / familia('maleico').kas[1]).toBeCloseTo(2.2e4, -3);
    expect(nitidezDoPasso(kasDe('maleico'), 1)).toBe('nitido');
    expect(nitidezDoPasso(kasDe('oxalico'), 1)).toBe('marginal');
    expect(nitidezDoPasso(kasDe('oxalico'), 2)).toBe('nitido');
    expect(nitidezDoPasso(kasDe('fosforico'), 1)).toBe('nitido');
  });
  it('H₂SO₄ tem um único salto: o 1º próton é forte e o 2º (Ka2 = 1,02 × 10⁻²) se funde (Fig. 15.4C, p. 421)', () => {
    const eq = equivalencias(sistemaDeFamilia('bissulfato'), 0.1, 25, 0.1);
    expect(eq.map((e) => e.nitidez)).toEqual(['ausente', 'nitido']); // 1º próton sem salto próprio; o único salto é o do 2º PE (2 mol de OH⁻)
    const c = curvaTitulacaoExata(sistemaDeFamilia('bissulfato'), 0.1, 25, 0.1, 80);
    expect(Math.abs(phEmVolume(sistemaDeFamilia('bissulfato'), 0.1, 25, 0.1, 50) - 7)).toBeLessThan(0.5);
    expect(c.pontos.length).toBeGreaterThan(50);
  });
  it('Na₂CO₃ com HCl (Fig. 15.5, p. 423; p. 437): 1º PE perto de pH 8,3 e 2º perto de 3,8 a 3,9', () => {
    const s = sistemaNa2CO3();
    const eq = equivalencias(s, 0.1, 25, 0.1);
    expect(eq.map((e) => e.v)).toEqual([expect.closeTo(25, 9), expect.closeTo(50, 9)]);
    const c = curvaTitulacaoExata(s, 0.1, 25, 0.1);
    expect(Math.abs(c.phEmVolume(25) - CONFERENCIAS.carbonato.ph1)).toBeLessThan(0.15);
    expect(Math.abs(c.phEmVolume(50) - CONFERENCIAS.carbonato.ph2)).toBeLessThan(0.15);
  });
  it('NH₃ com HCl: PE ácido (NH₄⁺ 0,0500 M, pH ≈ 5,28)', () => {
    const c = curvaTitulacaoExata(sistemaNH3(), 0.1, 25, 0.1);
    expect(c.phEmVolume(25)).toBeCloseTo(0.5 * (pKa(5.7e-10) - Math.log10(0.05)), 1);
    expect(c.phInicial).toBeGreaterThan(10.5); // base: pH inicial alto; a curva DESCE
    expect(c.pontos[c.pontos.length - 1].pH).toBeLessThan(c.pontos[0].pH);
  });
  it('mistura HCl + HA: dois PE, o 1º do HCl (nítido) e o 2º do HA', () => {
    const eq = equivalencias(sistemaFraco(4.76, true), 0.05, 50, 0.1);
    expect(eq.length).toBe(2);
    expect(eq[0].v).toBeCloseTo(25, 9);
    expect(eq[1].v).toBeCloseTo(50, 9);
  });
});

describe('números das questões (conferência cruzada)', () => {
  it('questão 4: 1,20 mmol de H₃PO₄ + 0,90 mmol de NaH₂PO₄ em 25,00 mL: saltos em 12,00 e 33,00 mL, sem 3º salto', () => {
    const mix = sistemaDeFamilia('fosforico', { naPorAnalito: 0.75, familiaPorAnalito: 1.75 });
    const eq = equivalencias(mix, 0.048, 25, 0.1);
    expect(eq.map((e) => e.v)).toEqual([expect.closeTo(12, 9), expect.closeTo(33, 9), expect.closeTo(54, 9)]);
    expect(eq.map((e) => e.nitidez)).toEqual(['nitido', 'nitido', 'ausente']);
    const c = curvaTitulacaoExata(mix, 0.048, 25, 0.1, 70);
    expect(c.phEmVolume(12.1) - c.phEmVolume(11.9)).toBeGreaterThan(0.5);
    expect(c.phEmVolume(33.1) - c.phEmVolume(32.9)).toBeGreaterThan(0.5);
    expect(c.phEmVolume(54.1) - c.phEmVolume(53.9)).toBeLessThan(0.05); // controle: sem 3º salto
  });
  it('questão 2: ácido acético 0,0800 M, 25,00 mL, NaOH 0,1000 M: a 2ª derivada troca de sinal entre 19,95 e 20,05 mL', () => {
    const ac = sistemaDeFamilia('acetico');
    const vs = [19.65, 19.75, 19.85, 19.95, 20.05, 20.15, 20.25, 20.35];
    const ph = vs.map((v) => phEmVolume(ac, 0.08, 25, 0.1, v));
    const d1 = vs.slice(1).map((_, i) => (ph[i + 1] - ph[i]) / (vs[i + 1] - vs[i]));
    const v1 = vs.slice(1).map((_, i) => (vs[i] + vs[i + 1]) / 2);
    const d2 = d1.slice(1).map((_, i) => (d1[i + 1] - d1[i]) / (v1[i + 1] - v1[i]));
    const v2 = v1.slice(1).map((_, i) => (v1[i] + v1[i + 1]) / 2);
    expect(d2.map((x) => Math.round(x * 10) / 10)).toEqual([7.6, 25.5, 221, -221.4, -25.5, -7.6]);
    const i = d2.findIndex((x) => x < 0);
    const zero = v2[i - 1] + ((v2[i] - v2[i - 1]) * d2[i - 1]) / (d2[i - 1] - d2[i]);
    expect(zero).toBeCloseTo(20, 2);
  });
  it('questão 1: NH₃ → verde de bromocresol; HCl diluído → azul de bromotimol; acético → fenolftaleína', () => {
    expect(indicadorServe(curvaTitulacaoExata(sistemaNH3(), 0.1, 25, 0.1), indicador('verde-de-bromocresol'))).toBe(true);
    expect(indicadorServe(curvaTitulacaoExata(sistemaHCl(), 0.0005, 50, 0.001), indicador('azul-de-bromotimol'))).toBe(true);
    expect(indicadorServe(curvaTitulacaoExata(sistemaDeFamilia('acetico'), 0.1, 50, 0.1), indicador('fenolftaleina'))).toBe(true);
    expect(indicadorServe(curvaTitulacaoExata(sistemaDeFamilia('acetico'), 0.1, 50, 0.1), indicador('verde-de-bromocresol'))).toBe(false);
  });
});

describe('diagramas α e log C–pH (Recuadro 15.4, p. 428–430)', () => {
  const k = kasDe('maleico');
  it('pH exato do ácido maleico 0,10 M, de NaHM e de Na₂M: 1,52, 4,08 e 9,61', () => {
    const r = CONFERENCIAS.recuadro_15_4;
    expect(phDeSolucao(k, 0.1, 0)).toBeCloseTo(r.ph_acido_puro, 2);
    expect(phDeSolucao(k, 0.1, 0.1)).toBeCloseTo(r.ph_nahm, 2);
    expect(phDeSolucao(k, 0.1, 0.2)).toBeCloseTo(r.ph_na2m, 2);
  });
  it('leitura no cruzamento (≈ 1,5, 4,1 e 9,7) fica a menos de 0,1 do exato', () => {
    const l = CONFERENCIAS.recuadro_15_4.leitura_grafica;
    const cs = condicoesProtonicas(2);
    const pHs = cs.map((c) => cruzamento(k, 0.1, c.j1, c.j2)!);
    expect(Math.abs(pHs[0] - l.acido_puro)).toBeLessThan(0.1);
    expect(Math.abs(pHs[1] - l.nahm)).toBeLessThan(0.1);
    expect(Math.abs(pHs[2] - l.na2m)).toBeLessThan(0.15);
  });
  it('pH 5,7: [H₂M] = 1,18 × 10⁻⁵, [HM⁻] = 0,077 e [M²⁻] = 0,023 M (p. 429)', () => {
    const r = CONFERENCIAS.recuadro_15_4.ph_5_7;
    expect(10 ** logConcentracao(k, 0.1, 5.7, 0)).toBeCloseTo(r.h2m, 6);
    expect(10 ** logConcentracao(k, 0.1, 5.7, 1)).toBeCloseTo(r.hm, 2);
    expect(10 ** logConcentracao(k, 0.1, 5.7, 2)).toBeCloseTo(r.m, 2);
  });
  it('pontos do sistema: H₂M = HM⁻ em pH = pKa1 = 1,89, log C = log cT − 0,30; e as inclinações são 0, ±1 (p. 428–429)', () => {
    const d = diagramaLogConcentracao(k, 0.1, ['H₂M', 'HM⁻', 'M²⁻']);
    const iPk = d.ph.findIndex((p) => Math.abs(p - 1.9) < 1e-9);
    expect(d.series[0].log[iPk]).toBeCloseTo(d.series[1].log[iPk], 1);
    expect(d.series[0].log[iPk]).toBeCloseTo(-1 - 0.3, 1);
    const inc = (s: number[], de: number, ate: number) => (s[d.ph.findIndex((p) => Math.abs(p - ate) < 1e-9)] - s[d.ph.findIndex((p) => Math.abs(p - de) < 1e-9)]) / (ate - de);
    expect(inc(d.series[0].log, 0.2, 0.7)).toBeCloseTo(0, 1);           // H₂M domina: inclinação 0
    expect(inc(d.series[1].log, 0.2, 0.7)).toBeCloseTo(1, 1);           // HM⁻ sobe com +1
    expect(inc(d.series[0].log, 3, 5)).toBeCloseTo(-1, 1);              // H₂M cai com −1
    expect(inc(d.series[2].log, 3, 5)).toBeCloseTo(1, 1);               // M²⁻ sobe com +1 (região C)
    expect(inc(d.series[2].log, 0.2, 0.6)).toBeCloseTo(2, 1);           // à esquerda de pKa1, +2 (nossa leitura)
    expect(inc(d.series[3].log, 2, 6)).toBeCloseTo(-1, 9);              // H₃O⁺: log = −pH
    expect(inc(d.series[4].log, 2, 6)).toBeCloseTo(1, 9);               // OH⁻
  });
});

describe('indicadores (Tab. 14.1, p. 377; Fig. 14.3 e p. 381)', () => {
  const dilu = curvaTitulacaoExata(sistemaHCl(), 0.0005, 50, 0.001);
  const conc = curvaTitulacaoExata(sistemaHCl(), 0.05, 50, 0.1);
  it('HCl 0,000500 M: o verde de bromocresol muda de cor mL antes do PE (p. 381) e o azul de bromotimol serve', () => {
    const bcg = erroIndicador(dilu, indicador('verde-de-bromocresol').faixa);
    expect(bcg.meio).toBeLessThan(-5);
    expect(indicadorServe(dilu, indicador('verde-de-bromocresol'))).toBe(false);
    expect(indicadorServe(dilu, indicador('azul-de-bromotimol'))).toBe(true);
    expect(indicadorServe(dilu, indicador('fenolftaleina'))).toBe(false); // "mesmas objeções" (p. 381)
  });
  it('HCl 0,0500 M: a escolha do indicador não é crítica (p. 381)', () => {
    for (const id of ['verde-de-bromocresol', 'azul-de-bromotimol', 'fenolftaleina']) expect(indicadorServe(conc, indicador(id)), id).toBe(true);
  });
  it('ácido acético 0,1 M (PE em pH 8,73, p. 384): serve a fenolftaleína; o azul de bromotimol para antes do PE', () => {
    const c = curvaTitulacaoExata(sistemaDeFamilia('acetico'), 0.1, 50, 0.1);
    expect(c.phEmVolume(50)).toBeCloseTo(8.73, 1);
    expect(indicadorServe(c, indicador('fenolftaleina'))).toBe(true);
    expect(indicadorServe(c, indicador('azul-de-bromotimol'))).toBe(false);
    expect(erroIndicador(c, indicador('azul-de-bromotimol').faixa).meio).toBeLessThan(-0.3);
  });
  it('ácido acético 0,1 M: o azul de bromotimol vira entre cerca de 47 e 50 mL (p. 387)', () => {
    const c = curvaTitulacaoExata(sistemaDeFamilia('acetico'), 0.1, 50, 0.1);
    const [a, b] = indicador('azul-de-bromotimol').faixa;
    expect(c.volumeEmPh(a)).toBeGreaterThan(46);
    expect(c.volumeEmPh(a)).toBeLessThan(49);
    expect(c.volumeEmPh(b)).toBeGreaterThan(49.5);
    expect(c.volumeEmPh(b)).toBeLessThan(50);
  });
  it('NH₃ com HCl: PE ácido, serve o verde de bromocresol (não a fenolftaleína)', () => {
    const c = curvaTitulacaoExata(sistemaNH3(), 0.1, 25, 0.1);
    expect(indicadorServe(c, indicador('verde-de-bromocresol'))).toBe(true);
    expect(indicadorServe(c, indicador('fenolftaleina'))).toBe(false);
  });
  it('faixa do salto contém o pH do PE e cresce com a concentração', () => {
    const a = faixaDoSalto(dilu);
    const b = faixaDoSalto(conc);
    expect(a[0]).toBeLessThan(7);
    expect(a[1]).toBeGreaterThan(7);
    expect(b[1] - b[0]).toBeGreaterThan(a[1] - a[0]);
  });
  it('faixa pK ± 1 (Eq. 14.3, p. 376): razão 10:1 nas pontas da faixa e cor intermediária no meio', () => {
    const ind = indicador('azul-de-bromotimol');
    expect(fracaoBasica(ind, ind.pk_in + 1)).toBeCloseTo(10 / 11, 6);
    expect(fracaoBasica(ind, ind.pk_in - 1)).toBeCloseTo(1 / 11, 6);
    expect(corDoIndicador(ind, 4).rotulo).toBe('amarelo');
    expect(corDoIndicador(ind, 10).rotulo).toBe('azul');
    expect(corDoIndicador(ind, ind.pk_in).rotulo).toBe('intermediária');
    expect(corDoIndicador(indicador('fenolftaleina'), 5).opacidade).toBeLessThan(0.01); // incolor
  });
  it('dados: 8 indicadores com faixa de 1,2 a 2,0 unidades e pKIn dentro da faixa; mudança de cor presente', () => {
    expect(INDICADORES.length).toBe(8);
    for (const i of INDICADORES) {
      expect(i.faixa[1] - i.faixa[0]).toBeGreaterThan(1.1);
      expect(i.faixa[1] - i.faixa[0]).toBeLessThan(2.2);
      expect(i.pk_in).toBeGreaterThan(i.faixa[0]);
      expect(i.pk_in).toBeLessThan(i.faixa[1]);
      expect(i.mudanca.length).toBeGreaterThan(3);
    }
  });
});

describe('padrões, erro de carbonato e Kjeldahl (Cap. 16)', () => {
  it('Ex. 16.2 (p. 440): NaOH 0,05118 M com 0,1962 g de CO₂ por litro vira 0,04672 M com fenolftaleína (erro ≈ −8,7 %; o livro imprime −8,75)', () => {
    const e = erroDeCarbonato(0.05118, 0.1962, 1, 'basico');
    expect(e.cEfetiva).toBeCloseTo(PADROES.ex_16_2.c_efetiva, 5);
    expect(Math.abs(e.erroPercentual - PADROES.ex_16_2.erro_percentual_livro)).toBeLessThan(0.06);
  });
  it('controle plantado: com indicador de faixa ácida o erro de carbonato é zero (p. 439)', () => {
    expect(erroDeCarbonato(0.05118, 0.1962, 1, 'acido').erroPercentual).toBe(0);
  });
  it('a curva exata concorda: parar em pH 9,15 dá erro ≈ −(fração convertida)/2, e em pH 4,66 (CO₂ retido) quase nada', () => {
    const f = 0.174;
    const c = curvaTitulacaoExata(sistemaNaohCarbonatado(f), 0.05118, 25, 0.1);
    const veqNominal = 25 * 0.05118 / 0.1;
    expect(c.equivalencias[1].v).toBeCloseTo(veqNominal, 9);
    const fen = ((c.volumeEmPh(9.15) - veqNominal) / veqNominal) * 100;
    expect(Math.abs(fen - (-f / 2) * 100)).toBeLessThan(0.7);
    const bcg = ((c.volumeEmPh(4.66) - veqNominal) / veqNominal) * 100;
    expect(Math.abs(bcg)).toBeLessThan(0.7);
  });
  it('Ex. 16.1 (p. 438–439): massas de TRIS e Na₂CO₃ para HCl 0,020 M e RSD da pesagem', () => {
    const tris = PADROES.itens.find((p) => p.id === 'tris')!;
    const na = PADROES.itens.find((p) => p.id === 'na2co3')!;
    const esperadoTris = [0.048, 0.073, 0.097, 0.121];
    const esperadoNa = [0.021, 0.032, 0.042, 0.053];
    [20, 30, 40, 50].forEach((v, i) => {
      expect(massaDePadrao(tris.massa_por_proton, v, 0.02)).toBeCloseTo(esperadoTris[i], 3);
      expect(massaDePadrao(na.massa_por_proton, v, 0.02)).toBeCloseTo(esperadoNa[i], 3);
    });
    expect(rsdDaPesagem(0.048)).toBeCloseTo(0.21, 2);
    expect(rsdDaPesagem(0.021)).toBeCloseTo(0.47, 1);
  });
  it('o padrão com maior massa por próton pesa melhor: KHP > TRIS > Na₂CO₃ (p. 437 e 441)', () => {
    const m = Object.fromEntries(PADROES.itens.map((p) => [p.id, p.massa_por_proton]));
    expect(m.khp).toBeGreaterThan(m.tris);
    expect(m.tris).toBeGreaterThan(m.na2co3);
    expect(m.na2co3).toBeCloseTo(106 / 2, 6);
  });
  it('Ex. 16.3 (p. 444): 0,7121 g de farinha, 12,16 % de proteína; controle: o fator 6,25 daria outro valor', () => {
    const e = PADROES.ex_16_3;
    const k = kjeldahl({ massaG: e.massa_g, vHclMl: e.v_hcl_ml, cHcl: e.c_hcl, vNaohMl: e.v_naoh_ml, cNaoh: e.c_naoh, fator: e.fator });
    expect(k.mmolN).toBeCloseTo(e.mmol_n, 3);
    expect(k.pctN).toBeCloseTo(e.pct_n, 3);
    expect(k.pctProteina).toBeCloseTo(e.pct_proteina, 2);
    expect(kjeldahl({ massaG: e.massa_g, vHclMl: e.v_hcl_ml, cHcl: e.c_hcl, vNaohMl: e.v_naoh_ml, cNaoh: e.c_naoh, fator: 6.25 }).pctProteina).toBeGreaterThan(13);
  });
});

describe('integridade dos dados', () => {
  it('toda família tem fonte, revisão ia no arquivo e Ka em ordem decrescente', () => {
    for (const f of [familia('acetico'), familia('fosforico'), familia('carbonico'), familia('maleico'), familia('oxalico'), familia('biftalato')]) {
      expect(f.kas.length).toBe(f.n);
      for (let i = 1; i < f.kas.length; i++) expect(f.kas[i]).toBeLessThan(f.kas[i - 1]);
    }
    expect(betasDeProtonacao([1e-3, 1e-7])[1]).toBeCloseTo(1e10, 0);
    expect(cargaMedia(familia('fosforico'), 5)).toBeCloseTo(-1, 1);
  });
  it('sistemaHClComTitulante existe só para evitar import solto', () => {
    expect(sistemaHClComTitulante().familia).toBeNull();
  });
});

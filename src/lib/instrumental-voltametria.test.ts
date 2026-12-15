import { describe, it, expect } from 'vitest';
import {
  DADOS, F_RT, INCLINACAO_NERNST, FARADAY, correnteLimite, ondaVoltametricaHidrodinamica, potencialDaOnda, randlesSevcik, deltaEpReversivel,
  voltamogramaCiclicoSimulado as cv, correntesAposDegrau, correnteCapacitivaVarredura, picoRedissolucaoAnodica, pbPorAdicao,
} from './instrumental-voltametria';

describe('onda voltamétrica estacionária (Inst5, Eq. 25-11 a 25-13, p. 574–575)', () => {
  it('E = E½ quando i = i_l/2', () => {
    expect(potencialDaOnda(0.5, -0.4, 1, 1)).toBeCloseTo(-0.4, 12);
    expect(ondaVoltametricaHidrodinamica(-0.4, -0.4, 1, 10)).toBeCloseTo(5, 10);
    // controle plantado: um E½ errado em 20 mV tira a corrente da metade
    expect(Math.abs(ondaVoltametricaHidrodinamica(-0.42, -0.4, 1, 10) - 5)).toBeGreaterThan(1);
  });
  it('a função e a Eq. 25-13 se invertem; a inclinação é 0,05916/n por década', () => {
    for (const n of [1, 2]) for (const f of [0.1, 0.3, 0.9]) {
      const i = ondaVoltametricaHidrodinamica(potencialDaOnda(f, -0.59, n, 1), -0.59, n, 1);
      expect(i).toBeCloseTo(f, 10);
    }
    // de i/(i_l−i) = 1/9 a 9, são dois logs de 9: 2·log10(9)·0,05916/n
    const faixa = potencialDaOnda(0.1, 0, 2, 1) - potencialDaOnda(0.9, 0, 2, 1);
    expect(faixa).toBeCloseTo(2 * Math.log10(9) * INCLINACAO_NERNST / 2, 10);
    expect(Math.abs(faixa - 2 * Math.log10(9) * 0.1 / 2)).toBeGreaterThan(0.01); // controle: inclinação errada reprovada
  });
  it('i_l é proporcional à concentração e identifica a espécie pelo E½ da Tab. 25-1 (p. 584)', () => {
    const o = DADOS.onda_estacionaria;
    const il = (c: number) => correnteLimite(o.n, o.area_cm2, o.difusao_cm2_s, c * 1e-6, o.delta_cm);
    expect(il(0.4) / il(0.1)).toBeCloseTo(4, 10);
    expect(il(0.4) / il(0.1)).not.toBeCloseTo(2, 1); // controle: raiz de c não serve
    const e = Object.fromEntries(DADOS.tab_25_1.itens.map((x) => [x.id, x.e_meia_onda_V]));
    expect(e).toEqual({ cd: -0.59, pb: -0.4, cu: 0.02 });
  });
});

describe('voltametria cíclica por difusão semi-infinita (Inst5 p. 579–580; Fund8 p. 705–706)', () => {
  const rev = (v: number, n = 1) => cv(v, n, 6, 'reversivel');
  it('ΔEp reversível ≈ 59,2/n mV (Fund8 Eq. 23.15; Inst5 p. 580), independente de v', () => {
    const a = rev(25), b = rev(400);
    expect(Math.abs(a.deltaEp * 1000 - 59.2)).toBeLessThan(2.5); // o modelo dá ~57,7 mV: janela de ±0,30 V, declarado
    expect(b.deltaEp).toBeCloseTo(a.deltaEp, 4);
    const n2 = rev(50, 2);
    expect(Math.abs(n2.deltaEp * 1000 - 29.6)).toBeLessThan(2);
    expect(deltaEpReversivel(1)).toBeCloseTo(0.0592, 6);
    // controle plantado: ΔEp de 100 mV não é reversível
    expect(Math.abs(100 - 59.2)).toBeGreaterThan(2.5);
  });
  it('i_p ∝ √v (4× em v dá 2× em i_p) e coincide com Randles–Ševčík (Fund8 Eq. 23.16, p. 706)', () => {
    const a = rev(25), b = rev(100);
    expect(b.ipc / a.ipc).toBeCloseTo(2, 3);
    expect(Math.abs(b.ipc / a.ipc - 4)).toBeGreaterThan(1); // controle: i_p ∝ v daria 4
    expect(a.ipc / a.ipRandles).toBeGreaterThan(0.99);
    expect(a.ipc / a.ipRandles).toBeLessThan(1.01);
    // 6,0 mM, A = 0,020 cm², D = 1e-5 cm²/s, 50 mV/s → cerca de 22,8 µA
    expect(rev(50).ipRandles).toBeCloseTo(22.8, 0);
    expect(randlesSevcik(2, 0.02, 1e-5, 6e-6, 0.05) / randlesSevcik(1, 0.02, 1e-5, 6e-6, 0.05)).toBeCloseTo(2 ** 1.5, 10);
  });
  it('i_p é proporcional à concentração', () => {
    expect(cv(50, 1, 3, 'reversivel').ipc * 2).toBeCloseTo(cv(50, 1, 6, 'reversivel').ipc, 8);
  });
  it('reversível: |i_pa| ≈ |i_pc| e E°′ no meio entre os picos (Inst5, p. 580)', () => {
    const r = rev(50);
    expect(r.ipcSobreIpa).toBeGreaterThan(0.98);
    expect(r.ipcSobreIpa).toBeLessThan(1.02);
    expect(((r.epa + r.epc) / 2)).toBeCloseTo(DADOS.ferricianeto.e_formal_V_ecs, 2);
    expect(r.epc).toBeLessThan(r.epa);
  });
  it('cinética lenta: ΔEp excede o reversível e CRESCE com v (Fund8, p. 706); i_p/√v cai', () => {
    const lento = [10, 100, 400].map((v) => cv(v, 1, 6, 'quase-reversivel'));
    expect(lento[0].deltaEp).toBeGreaterThan(rev(10).deltaEp);
    expect(lento[1].deltaEp).toBeGreaterThan(lento[0].deltaEp);
    expect(lento[2].deltaEp).toBeGreaterThan(lento[1].deltaEp);
    const irrev = cv(50, 1, 6, 'irreversivel');
    expect(irrev.deltaEp).toBeGreaterThan(lento[1].deltaEp);
    expect(irrev.ipc / irrev.ipRandles).toBeLessThan(0.9);
    // controle: o reversível NÃO muda de ΔEp com v
    expect(Math.abs(rev(400).deltaEp - rev(10).deltaEp)).toBeLessThan(1e-4);
  });
  it('convenção IUPAC: ida (catódica) negativa, volta (anódica) positiva; perfis somam 1 e a camada afina com v', () => {
    const r = rev(50);
    expect(Math.min(...r.corrente)).toBeLessThan(0);
    expect(Math.max(...r.corrente)).toBeGreaterThan(0);
    const k = Math.floor(r.corrente.length / 4);
    expect(r.potencial[0]).toBeGreaterThan(r.potencial[k]);
    expect(r.perfis.ox[k][0] + r.perfis.red[k][0]).toBeCloseTo(1, 5);
    // no começo só há Ox: a superfície ainda está em c* (Nernst: 1/(1+e^−θ) ≈ 1 em E ≫ E°′)
    expect(r.perfis.ox[0][0]).toBeGreaterThan(0.999);
    // a mesma figura em 4× a velocidade tem camada 2× mais fina (x ∝ 1/√v)
    const lenta = rev(25), rapida = rev(100);
    expect(lenta.perfis.xUm[100] / rapida.perfis.xUm[100]).toBeCloseTo(2, 6);
  });
  it('no pico catódico a superfície de um sistema reversível tem [Ox]/c* = 1/(1+e^−θ) (Nernst)', () => {
    const r = rev(50);
    const kpc = r.corrente.indexOf(Math.min(...r.corrente));
    const th = (r.potencial[kpc] - DADOS.ferricianeto.e_formal_V_ecs) * F_RT;
    expect(r.perfis.ox[kpc][0]).toBeCloseTo(1 / (1 + Math.exp(-th)), 2);
  });
});

describe('corrente capacitiva × faradaica (Inst5, p. 582–588)', () => {
  const C = DADOS.capacitiva, cF = C.capacitancia_uF_cm2 * 1e-6 * C.area_cm2;
  const at = (t: number, cUm: number) => correntesAposDegrau(t, 0.05, C.resistencia_ohm, cF, 1, C.area_cm2, C.difusao_cm2_s, cUm * 1e-9);
  it('i_f cai com t^(−1/2) e i_c cai exponencialmente', () => {
    expect(at(0.004, 10).faradaica / at(0.016, 10).faradaica).toBeCloseTo(2, 10);
    expect(at(1e-12, 10).capacitiva).toBeCloseTo(0.05 / C.resistencia_ohm, 10);
    expect(at(C.resistencia_ohm * cF, 10).capacitiva / at(1e-12, 10).capacitiva).toBeCloseTo(Math.exp(-1), 6);
  });
  it('no fim do pulso (50 ms) a capacitiva é desprezível e a faradaica sobra; logo após o degrau é o contrário', () => {
    const fim = at(0.05, 1), logo = at(1e-5, 1);
    expect(fim.capacitiva / fim.faradaica).toBeLessThan(1e-6);
    expect(logo.capacitiva / logo.faradaica).toBeGreaterThan(1);
    // controle plantado: amostrar no início NÃO ajuda
    expect(logo.faradaica / logo.capacitiva).toBeLessThan(1);
  });
  it('na varredura linear a capacitiva é C·A·v e cresce com v', () => {
    expect(correnteCapacitivaVarredura(20, 0.02, 0.05)).toBeCloseTo(20e-6 * 0.02 * 0.05, 15);
    expect(correnteCapacitivaVarredura(20, 0.02, 0.1) / correnteCapacitivaVarredura(20, 0.02, 0.05)).toBeCloseTo(2, 12);
  });
});

describe('redissolução anódica (Inst5, p. 590–591)', () => {
  it('quantidade depositada e pico crescem LINEARMENTE com o tempo e com a concentração', () => {
    const a = picoRedissolucaoAnodica(60, 5), b = picoRedissolucaoAnodica(120, 5), c = picoRedissolucaoAnodica(60, 25);
    expect(b.nMolDepositado / a.nMolDepositado).toBeCloseTo(2, 10);
    expect(c.nMolDepositado / a.nMolDepositado).toBeCloseTo(5, 10);
    expect(b.alturaRelativa).toBeCloseTo(2, 10);
    expect(b.nMolDepositado / a.nMolDepositado).not.toBeCloseTo(Math.SQRT2, 1); // controle: raiz do tempo reprovada
  });
  it('só uma fração pequena é depositada (p. 590) e a carga confere n·F·n_dep', () => {
    const p = picoRedissolucaoAnodica(600, 25);
    expect(p.fracaoDepositada).toBeGreaterThan(0);
    expect(p.fracaoDepositada).toBeLessThan(0.01);
    expect(p.cargaUC).toBeCloseTo(2 * FARADAY * p.nMolDepositado * 1e6, 10);
    expect(p.massaNg).toBeGreaterThan(0);
  });
  it('Pb²⁺ por adição de padrão de um ponto (mesma conta da Analítica, Ex. 8.8): 0,80 → 1,60 µA com 0,10 mL de 1000 ppb em 20,0 mL dá 4,95 ppb', () => {
    expect(pbPorAdicao(0.8, 1.6, 1000, 0.1, 20)).toBeCloseTo(4.95, 2);
    // controle plantado: ignorar a diluição (Vt = Vu) dá 5,00 e é reprovado
    expect(Math.abs(pbPorAdicao(0.8, 1.6, 1000, 0.1, 20) - 5.0)).toBeGreaterThan(0.03);
  });
});

describe('dados com fonte', () => {
  it('todos os blocos têm fonte e revisao = ia', () => {
    const blocos = ['temperatura', 'constantes', 'ferricianeto', 'cinetica', 'onda_estacionaria', 'capacitiva', 'redissolucao', 'interferencias', 'limites_de_deteccao'] as const;
    for (const k of blocos) {
      const b = DADOS[k] as Record<string, unknown>;
      expect(b.revisao).toBe('ia');
      expect(JSON.stringify(b)).toMatch(/Inst5|Fund8|nosso|NOSSO/i);
    }
    expect(DADOS.constantes.randles_sevcik).toBe(2.686e5);
    expect(DADOS.seguranca_mercurio).toContain('PENDENTE_FONTE');
  });
});

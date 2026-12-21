import { describe, it, expect } from 'vitest';
import dados from '../data/analitica-volumetria-precipitacao.json';
import { SAIS as SAIS_ATIV } from './analitica-atividade';
import {
  SAIS, sal, TAB_13_2, MISTURA, MOHR, VOLHARD, agLivre, pAgEmVolume, curvaArgentometrica, curvaVolhard, curvaMisturaDoisHaletos, alturaDoSalto,
  haleto1NaoPrecipitado, fracaoCromato, erroMetodoMohr, ferroParaErroZero, scnNaViragem, volhardCloreto, constanteDeTroca, cargaSuperficial,
  estadoDoFrasco, inflexaoPelaSegundaDerivada, derivadas,
} from './analitica-volumetria-precipitacao';

const AgCl = sal('AgCl').ksp;
const AgI = sal('AgI').ksp;
const AgBr = sal('AgBr').ksp;

describe('dados: Kps do Skoog (Apêndice 2) e comparação com o CRC', () => {
  it('Kps do Skoog: AgCl 1,82e-10 (p. A-7), AgBr 5,0e-13, AgI 8,3e-17, AgSCN 1,1e-12, Ag2CrO4 1,2e-12', () => {
    expect(AgCl).toBe(1.82e-10);
    expect(AgBr).toBe(5.0e-13);
    expect(AgI).toBe(8.3e-17);
    expect(sal('AgSCN').ksp).toBe(1.1e-12);
    expect(sal('Ag2CrO4').ksp).toBe(1.2e-12);
  });
  it('o CRC só entra em comparação e difere do Skoog em menos de 10 %', () => {
    for (const s of SAIS) expect(Math.abs(s.ksp_crc / s.ksp - 1)).toBeLessThan(0.1);
  });
  it('consistência com o módulo 3: mesmo Kps do AgCl', () => {
    expect(SAIS_ATIV.find((s) => s.id === 'AgCl')?.ksp).toBe(AgCl);
  });
  it('a ordem de solubilidade: AgI < AgBr < AgCl (p. 360: valores menores de Kps dão saltos mais agudos)', () => {
    expect(AgI).toBeLessThan(AgBr);
    expect(AgBr).toBeLessThan(AgCl);
  });
  it('controle plantado: sal inexistente reprova', () => {
    expect(() => sal('AgXx')).toThrow();
  });
});

describe('curva de 1 haleto: Tabela 13.2 (Fund8, p. 358)', () => {
  it('50,00 mL de NaCl 0,0500 M com AgNO3 0,1000 M: todos os pontos da tabela, a 0,01 de pAg', () => {
    for (const p of TAB_13_2.pontos) {
      const calc = pAgEmVolume([{ c: TAB_13_2.concentrado.cHaleto, ksp: AgCl }], 50, TAB_13_2.concentrado.cAg, p.v);
      expect(calc).toBeCloseTo(p.pAg, 1);
      expect(Math.abs(calc - p.pAg)).toBeLessThan(0.006);
    }
  });
  it('NaCl 0,00500 M com AgNO3 0,0100 M (2ª coluna): o salto é menor e o pAg_eq é o mesmo', () => {
    for (const p of TAB_13_2.pontos) {
      const calc = pAgEmVolume([{ c: TAB_13_2.diluido.cHaleto, ksp: AgCl }], 50, TAB_13_2.diluido.cAg, p.v);
      expect(Math.abs(calc - p.pAgDiluido)).toBeLessThan(0.006);
    }
  });
  it('p. 358: pAg no ponto de equivalência = ½ pKps = 4,87 e [Ag⁺] = 1,349e-5 M', () => {
    const c = curvaArgentometrica(0.05, 50, 0.1, AgCl);
    expect(c.vEq).toBeCloseTo(25, 10);
    expect(c.pAgEq).toBeCloseTo(4.87, 2);
    expect(pAgEmVolume([{ c: 0.05, ksp: AgCl }], 50, 0.1, 25)).toBeCloseTo(4.87, 2);
    expect(Math.sqrt(AgCl)).toBeCloseTo(1.349e-5, 8);
  });
  it('p. 359 (Fig. 13.4): a mesma ordem de queda; o reagente 10 vezes mais diluído dá salto menor', () => {
    const forte = alturaDoSalto([{ c: 0.05, ksp: AgCl }], 50, 0.1, 25, 0.04);
    const fraco = alturaDoSalto([{ c: 0.005, ksp: AgCl }], 50, 0.01, 25, 0.04);
    expect(forte).toBeGreaterThan(fraco);
    expect(forte).toBeCloseTo(6.87 - 2.88, 1); // 24,00 → 26,00 mL
    expect(fraco).toBeCloseTo(5.87 - 3.88, 1);
  });
  it('p. 360 (Fig. 13.5): Kps menor, salto mais agudo (AgI > AgBr > AgCl)', () => {
    const h = (k: number) => alturaDoSalto([{ c: 0.05, ksp: k }], 50, 0.1, 25, 0.01);
    expect(h(AgI)).toBeGreaterThan(h(AgBr));
    expect(h(AgBr)).toBeGreaterThan(h(AgCl));
  });
  it('a forma fechada de um sal só coincide com a busca numérica', () => {
    const t = 0.05 * 50 / 60;
    const tAg = 0.1 * 10 / 60;
    const D = tAg - t;
    const fechada = (D + Math.sqrt(D * D + 4 * AgCl)) / 2;
    expect(agLivre([{ t, ksp: AgCl }], tAg) / fechada).toBeCloseTo(1, 9);
  });
  it('derivadas: a 1ª tem o extremo (mais negativo) e a 2ª cruza o zero na equivalência (p. 634–635 do Cap. 21 só descreve o fato)', () => {
    const c = curvaArgentometrica(0.05, 50, 0.1, AgCl);
    expect(c.vInflexao).not.toBeNull();
    expect(Math.abs((c.vInflexao as number) - c.vEq)).toBeLessThan(0.1);
    const min = c.derivada1.reduce((m, d) => (d.valor < m.valor ? d : m));
    expect(Math.abs(min.v - c.vEq)).toBeLessThan(0.1);
  });
  it('a segunda derivada de uma reta é zero e não gera inflexão (controle plantado)', () => {
    const reta = Array.from({ length: 12 }, (_, i) => ({ v: i, pAg: 3 - 0.5 * i }));
    const { derivada2 } = derivadas(reta);
    expect(inflexaoPelaSegundaDerivada(derivada2)).toBeNull();
  });
  it('controle plantado: trocar o Kps do AgCl pelo do AgI desloca o pAg_eq (o pAg_eq do AgCl NÃO é 8,04)', () => {
    expect(curvaArgentometrica(0.05, 50, 0.1, AgI).pAgEq).toBeCloseTo(8.04, 2);
    expect(Math.abs(curvaArgentometrica(0.05, 50, 0.1, AgCl).pAgEq - 8.04)).toBeGreaterThan(3);
  });
  it('Ag⁺ titulado com SCN⁻ (Volhard): a curva é o espelho; a inflexão cai em vEq', () => {
    const c = curvaVolhard(0.025, 50, 0.1, sal('AgSCN').ksp);
    expect(c.vEq).toBeCloseTo(12.5, 10);
    expect(Math.abs((c.vInflexao as number) - c.vEq)).toBeLessThan(0.1);
    expect(c.pAgEq).toBeCloseTo(0.5 * -Math.log10(1.1e-12), 6);
  });
});

describe('mistura I⁻ + Cl⁻ (Fund8, Seção 13F.2, p. 360–362, Fig. 13.6)', () => {
  const a = [{ c: MISTURA.cI, ksp: AgI }, { c: MISTURA.cCl, ksp: AgCl }];
  it('p. 360: [I⁻]/[Cl⁻] = Kps(AgI)/Kps(AgCl) = 4,56e-7; [I⁻] = 2,43e-8 M e 7,3e-5 % sem precipitar', () => {
    const r = haleto1NaoPrecipitado(MISTURA.cI, MISTURA.cCl, AgI, AgCl, 50, 0.1);
    expect(AgI / AgCl).toBeCloseTo(MISTURA.razao_i_cl, 9 + 0);
    expect(r.v).toBeCloseTo(25, 10);
    expect(r.x1 / 2.43e-8).toBeCloseTo(1, 2);
    expect((r.fracao * 100) / 7.3e-5).toBeCloseTo(1, 2);
  });
  it('p. 361: o AgCl começa a precipitar em 25,00 mL com pAg = 8,47 (a 0,01)', () => {
    expect(Math.abs(pAgEmVolume(a, 50, 0.1, 25) - MISTURA.pAg_inicio_AgCl)).toBeLessThan(0.01);
  });
  it('p. 362: em 30,00 mL, pAg = 8,38', () => {
    expect(Math.abs(pAgEmVolume(a, 50, 0.1, 30) - MISTURA.pAg_30_mL)).toBeLessThan(0.01);
  });
  it('dois pontos de equivalência: 25,00 mL (iodeto) e 65,00 mL (iodeto + cloreto)', () => {
    const c = curvaMisturaDoisHaletos(MISTURA.cI, AgI, MISTURA.cCl, AgCl, 50, 0.1);
    expect(c.vEq1).toBeCloseTo(25, 10);
    expect(c.vEq2).toBeCloseTo(65, 10);
    expect(Math.abs((c.vInflexao2 as number) - 65)).toBeLessThan(0.15);
    expect(c.vInflexao1).not.toBeNull();
  });
  it('a ordem dos argumentos não importa: o menos solúvel é sempre o 1', () => {
    const c = curvaMisturaDoisHaletos(MISTURA.cCl, AgCl, MISTURA.cI, AgI, 50, 0.1);
    expect(c.vEq1).toBeCloseTo(25, 10);
  });
  it('p. 362 (curva B): com Br⁻ o primeiro salto é menos nítido que com I⁻; depois do 1º PE as duas curvas coincidem', () => {
    const jI = alturaDoSalto(a, 50, 0.1, 25, 0.02);
    const jBr = alturaDoSalto([{ c: MISTURA.cBr, ksp: AgBr }, { c: MISTURA.cCl, ksp: AgCl }], 50, 0.1, 25, 0.02);
    expect(jI).toBeGreaterThan(jBr);
    const doBr = [{ c: MISTURA.cBr, ksp: AgBr }, { c: MISTURA.cCl, ksp: AgCl }];
    expect(Math.abs(pAgEmVolume(a, 50, 0.1, 50) - pAgEmVolume(doBr, 50, 0.1, 50))).toBeLessThan(0.01);
  });
  it('controle plantado: se os dois Kps fossem iguais, não haveria salto separado no 1º PE', () => {
    const iguais = [{ c: 0.05, ksp: AgCl }, { c: 0.08, ksp: AgCl }];
    expect(alturaDoSalto(iguais, 50, 0.1, 25, 0.02)).toBeLessThan(0.1);
  });
});

describe('método de Mohr (Fund8, p. 363)', () => {
  it('p. 363: [Ag⁺] no PE = 1,35e-5 M e cromato para precipitar já no PE = 6,6e-3 M', () => {
    const r = erroMetodoMohr(1, AgCl, sal('Ag2CrO4').ksp, 75);
    expect(r.agNoPE).toBeCloseTo(1.35e-5, 7);
    expect(r.cromatoTeorico).toBeCloseTo(MOHR.cromato_teorico_M, 4);
    expect(r.cromatoTeorico).toBeCloseTo(6.6e-3, 4);
  });
  it('com o cromato teórico o excesso é praticamente zero', () => {
    const r = erroMetodoMohr(6.59e-3, AgCl, sal('Ag2CrO4').ksp, 75, { cAg: 0.1, nEqMmol: 2.5 });
    expect(r.excessoMl as number).toBeLessThan(1e-4);
  });
  it('p. 363: concentração menor de cromato exige excesso de AgNO3: erro positivo (sempre ≥ 0)', () => {
    const r = erroMetodoMohr(MOHR.cromato_exemplo_nosso_M, AgCl, sal('Ag2CrO4').ksp, 75, { cAg: 0.1, nEqMmol: 2.5 });
    expect(r.excessoMl as number).toBeGreaterThan(0.005);
    expect(r.erroRelativoPct as number).toBeGreaterThan(0);
    const menos = erroMetodoMohr(MOHR.cromato_exemplo_nosso_M / 10, AgCl, sal('Ag2CrO4').ksp, 75, { cAg: 0.1, nEqMmol: 2.5 });
    expect(menos.excessoMl as number).toBeGreaterThan(r.excessoMl as number);
  });
  it('p. 363: o erro é importante só abaixo de 0,1 M de reagente (mesma conta, titulante e amostra 10× mais diluídos)', () => {
    const conc = erroMetodoMohr(0.0025, AgCl, sal('Ag2CrO4').ksp, 75, { cAg: 0.1, nEqMmol: 2.5 }).erroRelativoPct as number;
    const dil = erroMetodoMohr(0.0025, AgCl, sal('Ag2CrO4').ksp, 75, { cAg: 0.01, nEqMmol: 0.25 }).erroRelativoPct as number;
    expect(dil).toBeCloseTo(conc * 10, 6);
  });
  it('fração de cromato livre (pKa2 = 6,49, CRC): 50 % em pH 6,49; < 0,1 % em pH 3; ≈ 100 % de 8 a 10', () => {
    expect(fracaoCromato(6.49)).toBeCloseTo(0.5, 10);
    expect(fracaoCromato(3)).toBeLessThan(1e-3);
    expect(fracaoCromato(8)).toBeGreaterThan(0.96);
    expect(fracaoCromato(10)).toBeGreaterThan(0.999);
  });
  it('em pH 3 o excesso é enorme comparado com pH 8 (o indicador "some")', () => {
    const k2 = sal('Ag2CrO4').ksp;
    const ph8 = erroMetodoMohr(0.0025, AgCl, k2, 75, { fracaoLivre: fracaoCromato(8), cAg: 0.1 }).excessoMl as number;
    const ph3 = erroMetodoMohr(0.0025, AgCl, k2, 75, { fracaoLivre: fracaoCromato(3), cAg: 0.1 }).excessoMl as number;
    expect(ph3).toBeGreaterThan(50 * ph8);
  });
  it('controle plantado: o excesso nunca é negativo, mesmo com cromato absurdamente alto', () => {
    expect(erroMetodoMohr(10, AgCl, sal('Ag2CrO4').ksp, 75).excessoMolar).toBeGreaterThanOrEqual(0);
  });
});

describe('método de Volhard (Fund8, p. 365–366, Recuadro 13.3)', () => {
  it('Recuadro 13.3 (p. 365): [SCN⁻] = 1,7e-7 M e [Fe³⁺] = 0,036 M para erro zero', () => {
    const r = ferroParaErroZero(sal('AgSCN').ksp, VOLHARD.fescn_detectavel_M, VOLHARD.kf_fescn);
    expect(r.scn / 1.7e-7).toBeCloseTo(1, 1);
    expect(r.ferro).toBeCloseTo(VOLHARD.ferro_zero_erro_M, 3);
  });
  it('a cor depende do Fe³⁺: com 0,01 M (prática, p. 365) o SCN⁻ da viragem é maior que o do erro zero', () => {
    expect(scnNaViragem(0.01, 6.4e-6, 1.05e3)).toBeGreaterThan(1.7e-7);
  });
  it('p. 366: AgCl é mais solúvel que AgSCN: K da troca > 100', () => {
    expect(constanteDeTroca()).toBeGreaterThan(100);
    expect(constanteDeTroca()).toBeCloseTo(1.82e-10 / 1.1e-12, 6);
  });
  it('p. 366: sem filtrar o AgCl, o cloreto sai BAIXO (negativo); filtrando, o erro é desprezível', () => {
    // 3,000 mmol de Cl⁻, 5,000 mmol de Ag⁺, 100 mL no fim, Fe³⁺ 0,01 M
    const sem = volhardCloreto(3, 5, 100, 0.01, false);
    const com = volhardCloreto(3, 5, 100, 0.01, true);
    expect(sem.erroPct).toBeLessThan(-0.1);
    expect(Math.abs(com.erroPct)).toBeLessThan(0.05);
    expect(sem.scnGastoMmol).toBeGreaterThan(com.scnGastoMmol);
    expect(sem.clDissolvido).toBeGreaterThan(0);
  });
  it('p. 366: para Br⁻ e I⁻ (sais menos solúveis que o AgSCN) o K da troca é < 1: não há desvio', () => {
    expect(constanteDeTroca(AgBr, sal('AgSCN').ksp)).toBeLessThan(1);
    expect(constanteDeTroca(AgI, sal('AgSCN').ksp)).toBeLessThan(1);
  });
  it('controle plantado: se o AgCl fosse MENOS solúvel que o AgSCN, o desvio sumiria', () => {
    const r = volhardCloreto(3, 5, 100, 0.01, false, 1e-14, 1.1e-12);
    expect(Math.abs(r.erroPct)).toBeLessThan(volhardCloreto(3, 5, 100, 0.01, false).erroPct * -0.2);
  });
});

describe('Fajans (p. 364): carga da superfície do AgCl', () => {
  it('antes do PE negativa (Cl⁻ em excesso); depois positiva (Ag⁺ em excesso); no PE neutra', () => {
    expect(cargaSuperficial(20, 25)).toBe('negativa');
    expect(cargaSuperficial(26, 25)).toBe('positiva');
    expect(cargaSuperficial(25, 25)).toBe('neutra');
  });
  it('coerente com o balanço: o sinal de [Ag⁺] − [Cl⁻] muda exatamente em vEq', () => {
    const a = (v: number) => { const x = Math.pow(10, -pAgEmVolume([{ c: 0.05, ksp: AgCl }], 50, 0.1, v)); return x - AgCl / x; };
    expect(a(24.9)).toBeLessThan(0);
    expect(a(25.1)).toBeGreaterThan(0);
  });
  it('controle plantado: um sinal errado seria reprovado (antes do PE NÃO é positiva)', () => {
    expect(cargaSuperficial(10, 25)).not.toBe('positiva');
  });
});

describe('estado do frasco por método', () => {
  it('Mohr: só vermelho depois do volume de viragem; Fajans: rosa só depois do PE; Volhard: vermelho na viragem', () => {
    expect(estadoDoFrasco('mohr', 'AgCl', 24, 25, 25.02).viragem).toBe(false);
    expect(estadoDoFrasco('mohr', 'AgCl', 25.1, 25, 25.02).viragem).toBe(true);
    expect(estadoDoFrasco('fajans', 'AgCl', 25, 25, 25).viragem).toBe(false);
    expect(estadoDoFrasco('fajans', 'AgCl', 25.2, 25, 25).solido).toContain('rosa');
    expect(estadoDoFrasco('volhard', 'AgSCN', 12.6, 12.5, 12.51).liquido).toContain('vermelho');
  });
});

describe('dados: toda constante tem fonte', () => {
  it('cada sal tem Kps do Skoog com página e comparação CRC', () => {
    for (const s of dados.saltos_prata) {
      expect(s.ksp_fonte).toMatch(/A-[78]/);
      expect(s.ksp_crc_fonte).toContain('PDF p. 1315');
      expect(s.revisao).toBe('ia');
    }
  });
  it('fontes externas conferidas: pH das faixas de Fajans e limite superior de Mohr', () => {
    expect(dados.fajans.faixas_ph).toContain('Chemistry LibreTexts');
    expect(dados.mohr.limite_superior).toContain('Chemistry LibreTexts');
  });
});

import { fracoesPrecipitadas, volumesDeLeitura, excessoVolhardMl, leituraLocal } from './analitica-volumetria-precipitacao';

describe('frações precipitadas, malha de leitura e derivadas locais', () => {
  const a = [{ c: 0.05, ksp: AgI }, { c: 0.08, ksp: AgCl }];
  it('em 12,5 mL só o iodeto precipita (metade); em 25 mL o iodeto está todo e o cloreto não começou; em 65 mL tudo', () => {
    const f12 = fracoesPrecipitadas(a, 50, 0.1, 12.5);
    expect(f12[0]).toBeCloseTo(0.5, 6);
    expect(f12[1]).toBe(0);
    const f25 = fracoesPrecipitadas(a, 50, 0.1, 25);
    expect(f25[0]).toBeGreaterThan(0.99999);
    expect(f25[1]).toBeLessThan(1e-4);
    const f65 = fracoesPrecipitadas(a, 50, 0.1, 65);
    expect(f65[0]).toBeGreaterThan(0.9999);
    expect(f65[1]).toBeGreaterThan(0.999);
  });
  it('controle plantado: o cloreto NÃO precipita antes do iodeto terminar (fração do Cl em 20 mL = 0)', () => {
    expect(fracoesPrecipitadas(a, 50, 0.1, 20)[1]).toBe(0);
  });
  it('a malha de leitura inclui cada ponto de equivalência e cresce em ordem', () => {
    const v = volumesDeLeitura([25, 65], 81);
    expect(v).toContain(25);
    expect(v).toContain(65);
    expect([...v].sort((x, y) => x - y)).toEqual(v);
  });
  it('derivada local em 24,99 mL é negativa e muito maior em módulo que em 10 mL', () => {
    const f = (x: number) => pAgEmVolume([{ c: 0.05, ksp: AgCl }], 50, 0.1, x);
    expect(leituraLocal(f, 24.99).d1).toBeLessThan(-1);
    expect(Math.abs(leituraLocal(f, 24.99).d1)).toBeGreaterThan(50 * Math.abs(leituraLocal(f, 10).d1));
  });
  it('excesso de Volhard cresce com menos Fe³⁺ (cor mais difícil)', () => {
    expect(excessoVolhardMl(0.001, 100, 0.1)).toBeGreaterThan(excessoVolhardMl(0.036, 100, 0.1));
  });
});

// Testes do M18 (emissão atômica, ICP-OES, ICP-MS e abertura de amostras). Valores do livro citam a página impressa; cada bloco tem um CONTROLE PLANTADO.
import { describe, it, expect } from 'vitest';
import {
  DADOS, razaoBoltzmannExcitados, energiaEv, razaoExcitados, fracaoNoFundamental, variacaoPor10K, zonaTermica, ganhoSobreChama, zonasDoPlasma,
  massaNominal, diagnosticarInterferenciaIcpMs, posicaoLog, metodoPorId, tetoVasoAberto, ld, melhoresTecnicas, razaoDeLD, linhaLD,
} from './instrumental-icp-preparo';
import * as M17 from './instrumental-absorcao-atomica';

describe('Boltzmann reaproveitado do M17 (Inst5, Eq. 8-1 e Ex. 8-2, p. 188)', () => {
  it('é a mesma função do M17 (não foi recriada)', () => expect(razaoBoltzmannExcitados).toBe(M17.razaoBoltzmannExcitados));
  it('Na: 1,72e-4 a 2500 K, 1,79e-4 a 2510 K, +4 % por 10 K, 99,98 % no fundamental', () => {
    expect(razaoExcitados('na', 2500)).toBeCloseTo(1.72e-4, 6);
    expect(razaoExcitados('na', 2510)).toBeCloseTo(1.79e-4, 6);
    expect(variacaoPor10K('na', 2500)).toBeGreaterThan(0.035);
    expect(variacaoPor10K('na', 2500)).toBeLessThan(0.045);
    expect(fracaoNoFundamental(razaoExcitados('na', 2500))).toBeCloseTo(0.9998, 4);
  });
  it('CONTROLE: com g1/g0 = 2 (rascunho antigo) o valor não é o do livro', () => {
    expect(razaoBoltzmannExcitados(589.3, 2500, 2)).not.toBeCloseTo(1.72e-4, 5);
    expect(DADOS.boltzmann_elementos.itens.find((e) => e.id === 'na')!.g_razao).toBe(3);
  });
  it('energia do Na: hc/λ = 2,10 eV (E = 3,37e-19 J, p. 188)', () => {
    expect(energiaEv(589.3)).toBeCloseTo(2.104, 2);
    expect(energiaEv(589.3) * 1.602177e-19).toBeCloseTo(3.37e-19, 21);
  });
  it('o plasma excita muito mais que a chama, e mais ainda os elementos de energia alta', () => {
    for (const id of ['na', 'ca', 'zn']) {
      expect(ganhoSobreChama(id, 7000)).toBeGreaterThan(1);
      expect(ganhoSobreChama(id, 2500)).toBeCloseTo(1, 10);
    }
    expect(ganhoSobreChama('zn', 7000)).toBeGreaterThan(ganhoSobreChama('na', 7000));
    expect(razaoExcitados('zn', 2500)).toBeLessThan(razaoExcitados('na', 2500) * 1e-7);
  });
  it('a sensibilidade relativa a 10 K cai com a temperatura', () => expect(variacaoPor10K('na', 7000)).toBeLessThan(variacaoPor10K('na', 2500)));
  it('zonas de temperatura: chama até 3000 K, plasma de 6000 a 8000 K (Fund8, p. 860)', () => {
    expect(zonaTermica(2500)).toBe('chama');
    expect(zonaTermica(4000)).toBe('intermediaria');
    expect(zonaTermica(7000)).toBe('plasma');
    // CONTROLE: 4000 K não é plasma de observação
    expect(zonaTermica(4000)).not.toBe('plasma');
  });
  it('Ca e Zn têm g1/g0 pendente (o dado declara)', () => {
    for (const id of ['ca', 'zn']) expect(DADOS.boltzmann_elementos.itens.find((e) => e.id === id)!.g_fonte).toContain('PENDENTE_FONTE');
  });
});

describe('zonas do plasma (Inst5, p. 217–218; Fund8, p. 859–860)', () => {
  it('quatro zonas na ordem núcleo, transição, observação, cauda', () => {
    expect(zonasDoPlasma().map((z) => z.id)).toEqual(['nucleo', 'transparente', 'observacao', 'cauda']);
  });
  it('a zona de observação fica a 15–20 mm e a cauda a cerca de 3000 K', () => {
    expect(zonasDoPlasma()[2].altura).toContain('15 a 20 mm');
    expect(zonasDoPlasma()[3].temperatura).toContain('3000 K');
  });
  it('a tocha tem três tubos e o argônio da amostra é 0,3–1,5 L/min (p. 216–217)', () => {
    expect(DADOS.tocha.tubos_quartzo).toBe(3);
    expect(DADOS.tocha.argonio_da_amostra_l_min).toEqual({ min: 0.3, max: 1.5 });
    expect(DADOS.tocha.consumo_argonio_l_min).toEqual({ min: 5, max: 20 });
  });
});

describe('ICP-MS: interface (Inst5, p. 243, Fig. 11-10)', () => {
  it('pressão cai de 760 torr a cerca de 1 torr e a menos de 1e-4 torr', () => {
    const p = DADOS.interface_icpms.etapas.map((e) => e.pressao_torr);
    expect(p[0]).toBe(760);
    expect(p).toContain(1);
    expect(p[p.length - 1]).toBeLessThanOrEqual(1e-4);
    for (let i = 1; i < p.length; i++) expect(p[i]).toBeLessThanOrEqual(p[i - 1]);
  });
  it('as etapas trazem sampler antes de skimmer', () => {
    const ids = DADOS.interface_icpms.etapas.map((e) => e.id);
    expect(ids.indexOf('sampler')).toBeLessThan(ids.indexOf('skimmer'));
  });
  it('posição logarítmica: 1 torr fica entre 1e-5 e 1e3 a 5/8 do eixo', () => expect(posicaoLog(1, 1e-5, 1e3)).toBeCloseTo(5 / 8, 10));
});

describe('ICP-MS: interferências (Inst5, p. 245–246, Tab. 11-2)', () => {
  it('toda massa declarada confere com a soma dos isótopos (ex.: ⁴⁰Ar¹⁶O⁺ = 56)', () => {
    for (const ion of DADOS.ions_icpms.ions) expect(massaNominal(ion), ion.id).toBe(ion.mz);
  });
  it('CONTROLE: um íon com massa declarada errada seria reprovado', () => {
    const falso = { componentes: [{ simbolo: 'Ar', a: 40 }, { simbolo: 'O', a: 16 }] };
    expect(massaNominal(falso)).not.toBe(57);
  });
  it('m/z 56: ⁴⁰Ar¹⁶O⁺ e ⁴⁰Ca¹⁶O⁺ caem em cima do ⁵⁶Fe⁺ (91,66 %)', () => {
    const d = diagnosticarInterferenciaIcpMs(56, 'HNO3');
    expect(d.interferentes.map((i) => i.id).sort()).toEqual(['aro', 'cao']);
    expect(d.analito?.isotopo).toBe('⁵⁶Fe⁺');
    expect(d.analito?.abundancia_pct).toBe(91.66);
    expect(d.poderSeparar).toBe(false);
  });
  it('m/z 80: ⁴⁰Ar₂⁺ sobre ⁸⁰Se⁺; m/z 40: ⁴⁰Ar⁺ sobre ⁴⁰Ca⁺ (97 %)', () => {
    expect(diagnosticarInterferenciaIcpMs(80).interferentes.map((i) => i.id)).toEqual(['ar2']);
    const ca = diagnosticarInterferenciaIcpMs(40);
    expect(ca.interferentes.map((i) => i.id)).toEqual(['ar']);
    expect(ca.analito?.abundancia_pct).toBe(97);
  });
  it('m/z 57: ⁴⁰ArOH⁺ e ⁴⁰CaOH⁺ sobre o ⁵⁷Fe⁺ (2,19 %), a alternativa ao ⁵⁶Fe⁺ também não é livre', () => {
    const d = diagnosticarInterferenciaIcpMs(57);
    expect(d.interferentes.map((i) => i.id).sort()).toEqual(['aroh', 'caoh']);
    expect(d.analito?.abundancia_pct).toBe(2.19);
  });
  it('m/z 28, 31, 32: N₂⁺ / ²⁸Si⁺, NOH⁺ / ³¹P⁺, O₂⁺ / ³²S⁺', () => {
    expect(diagnosticarInterferenciaIcpMs(28).interferentes[0].id).toBe('n2');
    expect(diagnosticarInterferenciaIcpMs(31).interferentes[0].id).toBe('noh');
    expect(diagnosticarInterferenciaIcpMs(32).interferentes[0].id).toBe('o2');
  });
  it('m/z 75 com HCl: nada de ⁴⁰Ar³⁵Cl⁺ (sem fonte), só a marca [PENDENTE_FONTE]', () => {
    const d = diagnosticarInterferenciaIcpMs(75, 'HCl');
    expect(d.interferentes).toEqual([]);
    expect(d.pendencia).toContain('PENDENTE_FONTE');
    expect(JSON.stringify(DADOS.ions_icpms.ions)).not.toContain('Cl');
    // CONTROLE: com HNO₃ não há marca de pendência
    expect(diagnosticarInterferenciaIcpMs(75, 'HNO3').pendencia).toBeNull();
  });
  it('massa livre (ex.: 100) não tem interferente listado', () => expect(diagnosticarInterferenciaIcpMs(100).poderSeparar).toBe(true));
});

describe('abertura de amostras (Fund8, Cap. 36)', () => {
  it('vaso aberto: HCl 110 °C, H₂SO₄ 340 °C, HClO₄ 203 °C (p. 1057–1058); HNO₃ pendente', () => {
    expect(tetoVasoAberto('hcl')).toBe(110);
    expect(tetoVasoAberto('h2so4')).toBe(340);
    expect(tetoVasoAberto('hclo4')).toBe(203);
    expect(tetoVasoAberto('hno3')).toBeNull();
    expect(DADOS.digestao.acidos.find((a) => a.id === 'hno3')!.ebulicao_fonte).toContain('PENDENTE_FONTE');
  });
  it('micro-ondas: 5 a 10 min, 120 ± 10 psi, 80 atm e 250 °C (p. 1059)', () => {
    const m = metodoPorId('micro');
    expect(m.tempo).toContain('5 a 10 min');
    expect(m.texto).toContain('120 ± 10 psi');
    expect(m.texto).toContain('80 atm');
    expect(m.texto).toContain('250 °C');
  });
  it('fusão: excesso de dez vezes e LiBO₂ a cerca de 900 °C (p. 1063 e 1065); sem nomear As/Hg/Se', () => {
    const f = metodoPorId('fusao');
    expect(f.texto).toContain('dez vezes');
    expect(f.texto).toContain('900 °C');
    expect(f.perdas).not.toMatch(/\bAs\b|\bHg\b|\bSe\b/);
  });
  it('CONTROLE: o método aberto não promete reter voláteis', () => expect(metodoPorId('aberta').perdas).toContain('perdem-se'));
  it('segurança: HF, HClO₄ e reator de alta pressão com fonte', () => {
    expect(DADOS.digestao.seguranca).toHaveLength(3);
    for (const s of DADOS.digestao.seguranca) expect(s.fonte).toContain('Fund8');
  });
});

describe('limites de detecção (Fund8, Tab. 28.4, p. 877)', () => {
  it('Ag: FAAS 3, GFAA 0,02, chama 20, ICP-OES 0,2, ICP-MS 0,003 ng/mL', () => {
    expect([ld('ag', 'faas'), ld('ag', 'gfaa'), ld('ag', 'chama'), ld('ag', 'icpoes'), ld('ag', 'icpms')]).toEqual([3, 0.02, 20, 0.2, 0.003]);
  });
  it('Ba: ICP-OES 0,01 e ICP-MS 0,002 (mapa de fontes)', () => {
    expect(ld('ba', 'icpoes')).toBe(0.01);
    expect(ld('ba', 'icpms')).toBe(0.002);
  });
  it('Ag: o ICP-MS é 1000 vezes mais sensível que a AA de chama', () => expect(razaoDeLD('ag', 'faas', 'icpms')).toBeCloseTo(1000, 6));
  it('melhor técnica: Ag e Pb no ICP-MS; Ca no ICP-OES; Zn no ICP-MS por pouco; Na no forno, com chama e ICP-OES empatados', () => {
    expect(melhoresTecnicas('ag')).toEqual(['icpms']);
    expect(melhoresTecnicas('pb')).toEqual(['icpms']);
    expect(melhoresTecnicas('ca')).toEqual(['icpoes']);
    expect(melhoresTecnicas('zn')).toEqual(['icpms']); // 0,008 contra 0,01 do forno: quase empate
    expect(melhoresTecnicas('na')).toEqual(['gfaa']);
    expect(ld('na', 'chama')).toBe(ld('na', 'icpoes'));
  });
  it('CONTROLE: o ICP-MS não ganha sempre (Ca: 2 ng/mL, pior que a AA de chama)', () => {
    expect(melhoresTecnicas('ca')).not.toContain('icpms');
    expect(ld('ca', 'icpms')).toBeGreaterThan(ld('ca', 'faas'));
  });
  it('a emissão de chama só é boa para o Na (alcalino)', () => {
    expect(ld('na', 'chama')).toBeLessThanOrEqual(ld('na', 'faas'));
    expect(ld('pb', 'chama')).toBeGreaterThan(ld('pb', 'faas'));
  });
  it('seis elementos × cinco técnicas', () => {
    expect(DADOS.limites_tab_28_4.itens).toHaveLength(6);
    for (const l of DADOS.limites_tab_28_4.itens) expect(Object.keys(l.ng_ml)).toHaveLength(5);
    expect(linhaLD('zn').elemento).toBe('Zn');
  });
});

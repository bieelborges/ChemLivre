import { describe, it, expect } from 'vitest';
import dados from '../data/bioquimica-02-estrutura-proteinas.json';
import {
  classificarRamachandran, normalizar, comprimentoHelice_A, parceiroPonteH, pontesH, digerirPeptideo, sitiosDeClivagem, edmanCiclo,
  pareamentosDissulfeto, fracaoNativaEmbaralhada, desfechoAnfinsen, saturacaoHill, linearizacaoHill, p50Efetivo, transicaoTR, entrega,
} from './bioquimica-02-estrutura-proteinas';

describe('dados: fonte e revisão', () => {
  it('tem "revisao": "ia" e fontes com página', () => {
    expect(dados.revisao).toBe('ia');
    expect(dados.helice_alfa.fonte).toMatch(/p\. 121/);
    expect(dados.oxigenio.mioglobina.fonte).toMatch(/p\. 160/);
    expect(dados.proteases.fonte).toMatch(/p\. 100/);
    expect(dados.anfinsen.fonte).toMatch(/p\. 144/);
  });
  it('toda ilha de Ramachandran tem fonte', () => { for (const i of dados.ramachandran.ilhas) expect(i.fonte.length).toBeGreaterThan(10); });
});

describe('Ramachandran', () => {
  it('(−139°, +135°) é folha β antiparalela sem choque (Tab. 4-1, p. 121)', () => {
    expect(classificarRamachandran(-139, 135)).toEqual({ regiao: 'beta-antiparalela', choqueEsterico: false });
  });
  it('hélice α destra no centro da ilha', () => { expect(classificarRamachandran(-57, -47).regiao).toBe('alfa-direita'); });
  it('(0°, 0°) é proibido para Ala (choque) e (+60°, +45°) é a hélice sinistra', () => {
    expect(classificarRamachandran(0, 0).choqueEsterico).toBe(true);
    expect(classificarRamachandran(60, 45).regiao).toBe('alfa-esquerda');
  });
  it('Gly aceita o que o resíduo geral proíbe (região espelhada), Pro exige φ entre −100° e −40°', () => {
    expect(classificarRamachandran(100, 170, 'geral').choqueEsterico).toBe(true);
    expect(classificarRamachandran(100, 170, 'Gly').choqueEsterico).toBe(false);
    expect(classificarRamachandran(-57, -47, 'Pro').choqueEsterico).toBe(false);
    expect(classificarRamachandran(-139, 135, 'Pro').choqueEsterico).toBe(true);
  });
  it('trata a volta em ±180°', () => {
    expect(normalizar(190)).toBe(-170);
    expect(normalizar(-180)).toBe(180);
    expect(classificarRamachandran(-139, -180 + 5).regiao).not.toBe('proibida');
  });
});

describe('hélice α', () => {
  it('80 resíduos medem 120 Å (1,5 Å por resíduo, p. 121–122)', () => { expect(comprimentoHelice_A(80)).toBeCloseTo(120, 9); });
  it('ponte i → i+4 e número de pontes', () => {
    expect(parceiroPonteH(1, 12)).toBe(5);
    expect(parceiroPonteH(9, 12)).toBeNull();
    expect(pontesH(12)).toBe(8);
    expect(pontesH(3)).toBe(0);
  });
  it('3,6 × 1,5 Å = 5,4 Å', () => { expect(dados.helice_alfa.residuos_por_volta * dados.helice_alfa.avanco_por_residuo_A).toBeCloseTo(5.4, 9); });
});

describe('digestão e Edman', () => {
  const hexa = ['Ala', 'Phe', 'Gly', 'Lys', 'Val', 'Tyr'];
  it('tripsina: (Ala,Phe,Gly,Lys) e (Val,Tyr)', () => { expect(digerirPeptideo(hexa, 'tripsina')).toEqual([['Ala', 'Phe', 'Gly', 'Lys'], ['Val', 'Tyr']]); });
  it('quimotripsina: (Ala,Phe) e (Gly,Lys,Val,Tyr), sem aminoácido livre', () => { expect(digerirPeptideo(hexa, 'quimotripsina')).toEqual([['Ala', 'Phe'], ['Gly', 'Lys', 'Val', 'Tyr']]); });
  it('CNBr corta após Met; sem Met não corta', () => {
    expect(digerirPeptideo(['Gly', 'Met', 'Ala', 'Met', 'Ser'], 'cnbr')).toEqual([['Gly', 'Met'], ['Ala', 'Met'], ['Ser']]);
    expect(digerirPeptideo(hexa, 'cnbr')).toEqual([hexa]);
  });
  it('Pro depois do sítio bloqueia a clivagem', () => { expect(sitiosDeClivagem(['Ala', 'Lys', 'Pro', 'Gly'], 'tripsina')).toEqual([]); });
  it('os fragmentos juntos refazem a sequência', () => { expect(digerirPeptideo(hexa, 'tripsina').flat()).toEqual(hexa); });
  it('Edman: o ciclo k libera o resíduo k', () => {
    expect(edmanCiclo(hexa, 1)).toBe('Ala');
    expect(edmanCiclo(hexa, 6)).toBe('Tyr');
    expect(edmanCiclo(hexa, 7)).toBeNull();
  });
});

describe('Anfinsen', () => {
  it('8 Cys podem se parear de 105 jeitos; 1/105 é o nativo', () => {
    expect(pareamentosDissulfeto(8)).toBe(105);
    expect(pareamentosDissulfeto(2)).toBe(1);
    expect(pareamentosDissulfeto(4)).toBe(3);
    expect(pareamentosDissulfeto(7)).toBe(0);
    expect(fracaoNativaEmbaralhada(8)).toBeCloseTo(1 / 105, 12);
    expect(dados.anfinsen.cisteinas).toBe(2 * dados.anfinsen.pontes_dissulfeto);
  });
  it('desfechos', () => {
    expect(desfechoAnfinsen('tirar-juntos').ativa).toBe(true);
    expect(desfechoAnfinsen('oxidar-com-ureia')).toEqual({ ativa: false, embaralhada: true });
    expect(desfechoAnfinsen('so-ureia-sem-redutor').ativa).toBe(false);
  });
});

describe('Hill, Mb e Hb', () => {
  it('θ = 0,5 em pO₂ = P50, para qualquer nH (Mb em 0,26 kPa, p. 160)', () => {
    expect(saturacaoHill(0.26, 0.26, 1)).toBeCloseTo(0.5, 12);
    expect(saturacaoHill(3.5, 3.5, 3)).toBeCloseTo(0.5, 12);
  });
  it('Mb: pO₂ = 4 × P50 dá 80% (hipérbole)', () => { expect(saturacaoHill(1.04, 0.26, 1)).toBeCloseTo(0.8, 9); });
  it('inclinação do gráfico de Hill = nH (Eq. 5-17, p. 167)', () => {
    const a = linearizacaoHill(2, 3.5, 3), b = linearizacaoHill(6, 3.5, 3);
    expect((b.y - a.y) / (b.x - a.x)).toBeCloseTo(3, 9);
    const c = linearizacaoHill(0.1, 0.26, 1), d = linearizacaoHill(0.5, 0.26, 1);
    expect((d.y - c.y) / (d.x - c.x)).toBeCloseTo(1, 9);
  });
  it('Hb: sigmoide perto de 96% nos pulmões e 64% nos tecidos (parametrização com P50 = 3,5 kPa)', () => {
    const e = entrega(7.4, 5);
    expect(e.pulmoes).toBeGreaterThan(0.94); expect(e.pulmoes).toBeLessThan(1);
    expect(e.tecidos).toBeGreaterThan(0.55); expect(e.tecidos).toBeLessThan(0.7);
  });
  it('acidificar (pH 7,2) e mais BPG deslocam a curva para a direita (P50 maior); alcalinizar, para a esquerda', () => {
    expect(p50Efetivo(7.2, 5)).toBeGreaterThan(p50Efetivo(7.4, 5));
    expect(p50Efetivo(7.6, 5)).toBeLessThan(p50Efetivo(7.4, 5));
    expect(p50Efetivo(7.4, 8)).toBeGreaterThan(p50Efetivo(7.4, 5));
    expect(p50Efetivo(7.4, 0)).toBeLessThan(p50Efetivo(7.4, 5));
    expect(p50Efetivo(7.4, 5)).toBeCloseTo(3.5, 9);
  });
  it('mais P50 → menos saturação em dado pO₂ e mais O₂ entregue aos tecidos', () => {
    expect(transicaoTR(4, 7.2, 5).thetaHb).toBeLessThan(transicaoTR(4, 7.4, 5).thetaHb);
    expect(entrega(7.2, 5).entregue).toBeGreaterThan(entrega(7.4, 5).entregue);
  });
  it('a Hb cooperativa entrega mais que uma Hb hipotética não cooperativa de mesmo P50', () => {
    const coop = saturacaoHill(13.3, 3.5, 3) - saturacaoHill(4, 3.5, 3);
    const hip = saturacaoHill(13.3, 3.5, 1) - saturacaoHill(4, 3.5, 1);
    expect(coop).toBeGreaterThan(hip);
  });
  it('a Mb está quase saturada nos tecidos (guarda O₂)', () => { expect(saturacaoHill(4, 0.26, 1)).toBeGreaterThan(0.9); });
});

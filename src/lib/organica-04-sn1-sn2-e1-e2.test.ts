import { describe, it, expect } from 'vitest';
import dados from '../data/organica-04-sn1-sn2-e1-e2.json';
import {
  preverMecanismoDominante, perfilCinetico, fatorVelocidade, avaliarE2Cicloexano, razaoMaxMin,
  NUCLEOFILOS, SOLVENTES, SUBSTRATOS_SN2, SUBSTRATOS_SN1, type Condicao,
} from './organica-04-sn1-sn2-e1-e2';

const c = (o: Partial<Condicao>): Condicao => ({ substrato: '2ario', reagente: 'nu-forte-base-fraca', solvente: 'aprotico-polar', temperatura: 'ambiente', ...o });

describe('matriz de decisão', () => {
  it('vinílico/arílico: sem reação em qualquer condição', () => {
    for (const r of ['nu-forte-base-fraca', 'base-forte-pequena', 'base-forte-impedida', 'nu-fraco-protico'] as const)
      expect(preverMecanismoDominante(c({ substrato: 'vinilico-arilico', reagente: r })).principal).toBe('sem-reacao');
  });
  it('terciário nunca faz SN2', () => {
    for (const r of ['nu-forte-base-fraca', 'base-forte-pequena', 'base-forte-impedida', 'nu-fraco-protico'] as const)
      for (const s of ['aprotico-polar', 'protico-polar'] as const)
        expect(preverMecanismoDominante(c({ substrato: '3ario', reagente: r, solvente: s })).principal).not.toBe('SN2');
  });
  it('secundário + CN⁻ em DMSO: SN2 com inversão', () => {
    const p = preverMecanismoDominante(c({}));
    expect(p.principal).toBe('SN2');
    expect(p.estereoquimica).toMatch(/Inversão/);
    expect(p.etapas).toBe(1);
  });
  it('secundário + base volumosa: E2 Hofmann', () => {
    const p = preverMecanismoDominante(c({ reagente: 'base-forte-impedida' }));
    expect(p.principal).toBe('E2');
    expect(p.regiosseletividade).toBe('Hofmann');
  });
  it('secundário + base forte pequena: E2 Zaitsev com SN2 secundário', () => {
    const p = preverMecanismoDominante(c({ reagente: 'base-forte-pequena', solvente: 'protico-polar' }));
    expect(p).toMatchObject({ principal: 'E2', secundario: 'SN2', regiosseletividade: 'Zaitsev' });
  });
  it('terciário em solvente prótico: SN1/E1; o calor inverte a ordem', () => {
    const frio = preverMecanismoDominante(c({ substrato: '3ario', reagente: 'nu-fraco-protico', solvente: 'protico-polar' }));
    const quente = preverMecanismoDominante(c({ substrato: '3ario', reagente: 'nu-fraco-protico', solvente: 'protico-polar', temperatura: 'aquecimento' }));
    expect([frio.principal, frio.secundario]).toEqual(['SN1', 'E1']);
    expect([quente.principal, quente.secundario]).toEqual(['E1', 'SN1']);
    expect(frio.etapas).toBe(2);
  });
  it('primário + base volumosa: E2 Hofmann; primário + bom Nu: SN2', () => {
    expect(preverMecanismoDominante(c({ substrato: '1ario', reagente: 'base-forte-impedida' })).regiosseletividade).toBe('Hofmann');
    expect(preverMecanismoDominante(c({ substrato: '1ario' })).principal).toBe('SN2');
  });
  it('neopentila e metila', () => {
    expect(preverMecanismoDominante(c({ substrato: 'neopentila' })).principal).toBe('sem-reacao');
    expect(preverMecanismoDominante(c({ substrato: 'metila', reagente: 'base-forte-impedida' })).principal).toBe('SN2');
  });
  it('alílico/benzílico com nucleófilo fraco em solvente prótico ioniza', () => {
    expect(preverMecanismoDominante(c({ substrato: 'alilico-benzilico', reagente: 'nu-fraco-protico', solvente: 'protico-polar' })).principal).toBe('SN1');
  });
  it('nucleófilo fraco em solvente aprótico: sem reação', () => {
    expect(preverMecanismoDominante(c({ reagente: 'nu-fraco-protico' })).principal).toBe('sem-reacao');
  });
});

describe('cinética', () => {
  it('dobrar [Nu] dobra SN2 e E2, e não muda SN1 e E1', () => {
    expect(perfilCinetico('SN2').efeitoDobrarNucleofilo).toBe(2);
    expect(perfilCinetico('E2').efeitoDobrarNucleofilo).toBe(2);
    expect(perfilCinetico('SN1').efeitoDobrarNucleofilo).toBe(1);
    expect(perfilCinetico('E1').efeitoDobrarNucleofilo).toBe(1);
  });
  it('triplicar [Nu] e dobrar [RX]: ×6 em SN2, ×2 em SN1', () => {
    expect(fatorVelocidade('SN2', 2, 3)).toBe(6);
    expect(fatorVelocidade('SN1', 2, 3)).toBe(2);
  });
  it('equações de velocidade', () => {
    expect(perfilCinetico('SN2').equacaoVelocidade).toBe('v = k [RX] [Nu]');
    expect(perfilCinetico('SN1').ordemGlobal).toBe(1);
  });
});

describe('E2 em ciclo-hexano (p. 390–391)', () => {
  it('neomentila: Cl axial, sem inversão, 200× mais rápido, 3-menteno', () => {
    const n = avaliarE2Cicloexano('neomentila');
    expect(n).toMatchObject({ requerInversaoDoAnel: false, velocidadeRelativa: 200, hAntiDisponiveis: 2 });
    expect(n.produto).toMatch(/3-menteno/);
  });
  it('mentila: precisa inverter, um único H anti, 2-menteno', () => {
    const m = avaliarE2Cicloexano('mentila');
    expect(m).toMatchObject({ requerInversaoDoAnel: true, hAntiDisponiveis: 1, velocidadeRelativa: 1 });
    expect(m.produto).toMatch(/2-menteno/);
  });
  it('cis-4-terc-butil: Br axial e reage; trans: equatorial e travado', () => {
    expect(avaliarE2Cicloexano('cis-4-tBu')).toMatchObject({ grupoAbandonadorAxialNaMaisEstavel: true, requerInversaoDoAnel: false, hAntiDisponiveis: 2 });
    expect(avaliarE2Cicloexano('trans-4-tBu')).toMatchObject({ grupoAbandonadorAxialNaMaisEstavel: false, hAntiDisponiveis: 0 });
    expect(avaliarE2Cicloexano('trans-4-tBu').velocidadeRelativa).toBeNull();
  });
});

describe('dados conferidos', () => {
  it('Tab. 11.1: 9 nucleófilos, HS⁻ e CN⁻ no topo, água = 1', () => {
    expect(NUCLEOFILOS).toHaveLength(9);
    expect(NUCLEOFILOS[0].relativa).toBe(1);
    expect(Math.max(...NUCLEOFILOS.map((n) => n.relativa))).toBe(125000);
    expect(NUCLEOFILOS.find((n) => n.id === 'iodeto')!.relativa).toBeGreaterThan(NUCLEOFILOS.find((n) => n.id === 'cloreto')!.relativa);
  });
  it('solventes p. 371: salto de 200 000× do metanol ao HMPA, apróticos acima dos próticos', () => {
    expect(razaoMaxMin(SOLVENTES.map((s) => s.relativa))).toBe(200000);
    const max = (p: boolean) => Math.max(...SOLVENTES.filter((s) => s.protico === p).map((s) => s.relativa));
    expect(Math.min(...SOLVENTES.filter((s) => !s.protico).map((s) => s.relativa))).toBeGreaterThan(max(true));
  });
  it('SN2 cai e SN1 sobe com a substituição', () => {
    const sn2 = Object.fromEntries(SUBSTRATOS_SN2.map((s) => [s.id, s.relativa]));
    expect(sn2.metila).toBeGreaterThan(sn2['1ario']);
    expect(sn2['1ario']).toBeGreaterThan(sn2['2ario']);
    expect(sn2['2ario']).toBeGreaterThan(sn2.neopentila);
    expect(sn2['3ario']).toBe(0);
    const sn1 = Object.fromEntries(SUBSTRATOS_SN1.map((s) => [s.id, s.relativa]));
    expect(sn1['3ario']).toBe(1200000);
    expect(sn1['2ario']).toBe(12);
    expect(sn1['3ario']).toBeGreaterThan(sn1['2ario']);
  });
  it('todo bloco de dados tem fonte e o arquivo é revisao ia', () => {
    expect(dados.revisao).toBe('ia');
    for (const k of ['reatividade_substrato_sn2', 'reatividade_substrato_sn1', 'nucleofilicidade_tab_11_1', 'solventes_sn2_p371', 'casos_cicloexano_e2', 'tbutil_trava', 'etapas_perfil'] as const)
      expect((dados[k] as { fonte: string }).fonte.length).toBeGreaterThan(10);
  });
});

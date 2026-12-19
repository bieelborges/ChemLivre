import { describe, it, expect } from 'vitest';
import dados from '../data/organica-01-estrutura-e-ressonancia.json';
import {
  calcularCargaFormal, inferirHibridizacao, avaliarContribuinteRessonancia, calcularEquilibrioAcidoBase,
  fracaoIonizada, validarSetaCurva, cargaFormalDoAtomo, cargaLiquida, type Estrutura,
} from './organica-01-estrutura-e-ressonancia';

describe('carga formal', () => {
  it('CH3NO2: N +1, O− −1, O= 0', () => {
    const [n, oDup, oSim] = dados.cargas_formais_exemplos[0].atomos;
    expect(calcularCargaFormal(5, n.nao, n.compartilhados)).toBe(1);
    expect(calcularCargaFormal(6, oDup.nao, oDup.compartilhados)).toBe(0);
    expect(calcularCargaFormal(6, oSim.nao, oSim.compartilhados)).toBe(-1);
  });
  it('BF4⁻: B −1; NH4⁺: N +1; H3O⁺: O +1', () => {
    expect(calcularCargaFormal(3, 0, 8)).toBe(-1);
    expect(calcularCargaFormal(5, 0, 8)).toBe(1);
    expect(calcularCargaFormal(6, 2, 6)).toBe(1);
  });
  it('todos os exemplos dão a carga líquida esperada', () => {
    const esperado: Record<string, number> = { nitrometano: 0, bf4: -1, amonio: 1, hidronio: 1 };
    for (const ex of dados.cargas_formais_exemplos) {
      const qtd: Record<string, number> = { nitrometano: 1, bf4: 1, amonio: 1, hidronio: 1 };
      expect(qtd[ex.id]).toBe(1);
      const soma = (ex.id === 'nitrometano')
        ? ex.atomos.reduce((s, a) => s + calcularCargaFormal(({ N: 5, O: 6 } as any)[a.el], a.nao, a.compartilhados), 0)
        : ex.id === 'bf4' ? -1 + 4 * calcularCargaFormal(7, 6, 2)
        : ex.id === 'amonio' ? 1 + 4 * calcularCargaFormal(1, 0, 2)
        : 1 + 3 * calcularCargaFormal(1, 0, 2);
      expect(soma).toBe(esperado[ex.id]);
    }
  });
});

describe('hibridização', () => {
  it('sp3, sp2 e sp', () => {
    expect(inferirHibridizacao(4, 0)).toMatchObject({ hibridizacao: 'sp3', anguloIdealGraus: 109.5, percentualCaraterS: 25 });
    expect(inferirHibridizacao(3, 1)).toMatchObject({ hibridizacao: 'sp2', anguloIdealGraus: 120 });
    expect(inferirHibridizacao(2, 2)).toMatchObject({ hibridizacao: 'sp', anguloIdealGraus: 180, percentualCaraterS: 50 });
  });
  it('rejeita combinações impossíveis', () => {
    expect(() => inferirHibridizacao(4, 1)).toThrow();
    expect(() => inferirHibridizacao(5, 0)).toThrow();
  });
  it('quanto mais caráter s, mais curta a ligação C–C e mais forte a C–H (Tab. 1.2)', () => {
    const [m, e, eno, ino] = dados.hibridizacoes_referencia;
    expect(ino.comprimento_pm).toBeLessThan(eno.comprimento_pm);
    expect(eno.comprimento_pm).toBeLessThan(e.comprimento_pm);
    const ch = dados.ligacoes_CH_por_hibridizacao;
    expect(ch[2].forca_kJ_mol).toBeGreaterThan(ch[1].forca_kJ_mol);
    expect(ch[1].forca_kJ_mol).toBeGreaterThan(ch[0].forca_kJ_mol);
    expect(m.forca_kJ_mol).toBe(436);
  });
});

describe('ressonância (casos do JSON)', () => {
  const caso = (id: string) => dados.estruturas_ressonancia.casos.find((c) => c.id === id)!;
  const av = (id: string, i: number) => avaliarContribuinteRessonancia(caso(id).base as Estrutura, caso(id).candidatas[i] as Estrutura);

  it('cargas calculadas da base do enolato: C⁻ e rede −1', () => {
    const b = caso('enolato').base as Estrutura;
    expect(cargaFormalDoAtomo(b, 'c4')).toBe(-1);
    expect(cargaLiquida(b)).toBe(-1);
  });
  it('enolato: contribuinte com O⁻ é válido e pesa mais que o C⁻', () => {
    expect(av('enolato', 0)).toMatchObject({ valida: true, pesoRelativo: 'principal' });
  });
  it('enolato: carbono com cinco ligações viola o octeto', () => {
    const r = av('enolato', 1);
    expect(r.valida).toBe(false);
    expect(r.erros).toContain('violacao-octeto');
  });
  it('enolato: H que muda de carbono é tautômero, não ressonância', () => {
    const r = av('enolato', 2);
    expect(r.valida).toBe(false);
    expect(r.erros).toContain('movimento-de-atomo');
  });
  it('acetato e alila: contribuintes equivalentes', () => {
    expect(av('acetato', 0).pesoRelativo).toBe('equivalente');
    expect(av('alila', 0).pesoRelativo).toBe('equivalente');
  });
  it('alila com H movido: reprovado; nitrometano: equivalente e N pentavalente reprovado', () => {
    expect(av('alila', 1).erros).toContain('movimento-de-atomo');
    expect(av('nitrometano', 0).pesoRelativo).toBe('equivalente');
    expect(av('nitrometano', 1).erros).toContain('violacao-octeto');
  });
  it('o nitrometano tem N +1 e O −1 na base, rede 0', () => {
    const b = caso('nitrometano').base as Estrutura;
    expect(cargaFormalDoAtomo(b, 'n')).toBe(1);
    expect(cargaFormalDoAtomo(b, 'ob')).toBe(-1);
    expect(cargaLiquida(b)).toBe(0);
  });
});

describe('equilíbrio ácido-base', () => {
  it('ácido acético + OH⁻: ΔpKa 10,98, Keq ≈ 9,55e10, favorece produtos', () => {
    const r = calcularEquilibrioAcidoBase(4.76, 15.74);
    expect(r.deltaPka).toBeCloseTo(10.98, 10);
    expect(r.keq / 9.55e10).toBeCloseTo(1, 2);
    expect(r.favoreceProdutos).toBe(true);
    expect(r.deltaG0_kJmol).toBeCloseTo(-62.7, 0);
  });
  it('etanol + acetato: ΔpKa −11,24, Keq ≈ 5,75e-12', () => {
    const r = calcularEquilibrioAcidoBase(16.0, 4.76);
    expect(r.deltaPka).toBeCloseTo(-11.24, 10);
    expect(r.keq / 5.75e-12).toBeCloseTo(1, 2);
    expect(r.favoreceProdutos).toBe(false);
  });
  it('pKa igual: Keq 1 e ΔG° nulo', () => {
    const r = calcularEquilibrioAcidoBase(9.31, 9.31);
    expect(r.keq).toBe(1);
    expect(Math.abs(r.deltaG0_kJmol)).toBe(0);
  });
  it('Henderson–Hasselbalch: pH = pKa dá 50%', () => {
    expect(fracaoIonizada(4.76, 4.76)).toBeCloseTo(0.5, 10);
    expect(fracaoIonizada(4.76, 6.76)).toBeCloseTo(100 / 101, 6);
  });
  it('o NH2⁻ desprotona o etino (ΔpKa +11), o OH⁻ não', () => {
    const pka = (id: string) => dados.escala_pka.find((x) => x.id === id)!.pka;
    expect(calcularEquilibrioAcidoBase(pka('etino'), pka('nh3')).favoreceProdutos).toBe(true);
    expect(calcularEquilibrioAcidoBase(pka('etino'), pka('h2o')).favoreceProdutos).toBe(false);
  });
});

describe('dados da escala', () => {
  it('toda entrada tem fonte e pka numérico; revisão é ia', () => {
    expect(dados.revisao).toBe('ia');
    for (const x of dados.escala_pka) { expect(x.fonte.length).toBeGreaterThan(10); expect(typeof x.pka).toBe('number'); }
  });
});

describe('setas curvas', () => {
  it('par isolado → orbital vazio é válido', () => expect(validarSetaCurva({ tipo: 'par-isolado' }, { tipo: 'orbital-vazio' }).valida).toBe(true));
  it('par isolado → próton ácido é válido', () => expect(validarSetaCurva({ tipo: 'par-isolado' }, { tipo: 'proton-acido' }).valida).toBe(true));
  it('seta saindo do eletrófilo é reprovada', () => {
    expect(validarSetaCurva({ tipo: 'proton-acido' }, { tipo: 'par-isolado' }).erro).toBe('seta-invertida-eletrofilo-para-nucleofilo');
  });
  it('origem vazia, destino saturado e destino nucleófilo', () => {
    expect(validarSetaCurva({ tipo: 'orbital-vazio' }, { tipo: 'par-isolado' }).erro).toBe('origem-sem-eletrons');
    expect(validarSetaCurva({ tipo: 'par-isolado' }, { tipo: 'carbono-saturado' }).erro).toBe('carbono-pentavalente');
    expect(validarSetaCurva({ tipo: 'par-isolado' }, { tipo: 'carbono-saturado' }, { saidaSimultanea: true }).valida).toBe(true);
    expect(validarSetaCurva({ tipo: 'par-isolado' }, { tipo: 'ligacao-pi' }).valida).toBe(false);
  });
});

import { describe, expect, it } from 'vitest';
import {
  ANFOTEROS, ANIONS, CATIONS, GRUPO_I, aplicarAnfoteros, aplicarGrupoI, centrifugar, compativeis, impedimento, iniciarMarcha, observar, phInicio, pingar, prontoParaChama, separou, sortearAmostra,
  type Cation, type Marcha, type Teste,
  PH_GRUPO_II, PH_GRUPO_III, SULFETOS, concentracaoSulfetoLivre, phMinimoQuantitativo, quaisSulfetosPrecipitam } from './analitica-qualitativa';

const por = (ph: number) => Object.fromEntries(quaisSulfetosPrecipitam(ph).map((r) => [r.id, r]));

describe('[S²⁻] controlado pelo pH (Skoog, Eq. 11.42)', () => {
  it('pH 0,5 e H2S 0,10 mol/L dá ≈ 1,2×10⁻²¹', () => {
    expect(concentracaoSulfetoLivre(0.5)).toBeCloseTo(1.2e-21, 22);
  });
  it('cada unidade de pH muda [S²⁻] por 100×', () => {
    expect(concentracaoSulfetoLivre(3) / concentracaoSulfetoLivre(2)).toBeCloseTo(100, 6);
  });
  it('de pH 0,5 a pH 9 sobe 17 ordens de grandeza', () => {
    expect(Math.log10(concentracaoSulfetoLivre(9) / concentracaoSulfetoLivre(0.5))).toBeCloseTo(17, 6);
  });
});

describe('separação grupo II × grupo III', () => {
  it('em pH 0,5 só CuS, PbS e CdS precipitam, e de forma quantitativa', () => {
    const r = por(PH_GRUPO_II);
    for (const id of ['CuS', 'PbS', 'CdS']) {
      expect(r[id].precipita).toBe(true);
      expect(r[id].quantitativo).toBe(true);
    }
    for (const id of ['ZnS', 'FeS', 'MnS']) expect(r[id].precipita).toBe(false);
  });
  it('em pH 9 os seis precipitam quantitativamente', () => {
    const r = por(PH_GRUPO_III);
    for (const s of SULFETOS) expect(r[s.id].quantitativo).toBe(true);
  });
  it('o pH mínimo nunca diminui na ordem CuS ≤ CdS < ZnS < FeS < MnS', () => {
    const ph = ['CuS', 'CdS', 'ZnS', 'FeS', 'MnS'].map((id) => phMinimoQuantitativo(id)!);
    expect(ph[1]).toBeGreaterThanOrEqual(ph[0]);
    for (let i = 2; i < ph.length; i++) expect(ph[i]).toBeGreaterThan(ph[i - 1]);
  });
  it('a janela é estreita: com Kps do ZnS-β, o ZnS começa a precipitar um pouco acima de pH 0,5', () => {
    expect(por(0.5).ZnS.precipita).toBe(false);
    expect(por(1.0).ZnS.precipita).toBe(true);
  });
});

describe('phInicio', () => {
  it('coincide com a varredura do modelo', () => {
    for (const s of SULFETOS) {
      const ph = phInicio(s.id);
      expect(por(ph - 0.01)[s.id].precipita).toBe(false);
      expect(por(ph + 0.01)[s.id].precipita).toBe(true);
    }
  });
});

describe('marcha dos cátions', () => {
  const TODOS: Cation[] = ['Ag', 'Cu', 'Zn', 'Ba', 'Na'];
  const rodar = (amostra: Cation[], ordem: string[]) => ordem.reduce<Marcha>((m, r) => { const n = pingar(m, r)!; return n.suspenso.length ? centrifugar(n)! : n; }, iniciarMarcha(amostra));
  const CERTA = ['cloreto', 'sulfeto-acido', 'sulfeto-basico', 'carbonato'];
  it('na ordem certa, um cátion por frasco e só o Na⁺ no líquido', () => {
    const m = rodar(TODOS, CERTA);
    expect(CERTA.map((r) => m.frascos[r].map((s) => s.cation).join())).toEqual(['Ag', 'Cu', 'Zn', 'Ba']);
    expect(m.liquido).toEqual(['Na']);
    expect(separou(m) && prontoParaChama(m)).toBe(true);
  });
  it('carbonato primeiro derruba quatro cátions juntos', () => {
    const m = rodar(TODOS, ['carbonato']);
    expect(m.frascos.carbonato).toHaveLength(4);
    expect(separou(m)).toBe(false);
  });
  it('sulfeto em pH 9 antes do ácido mistura Cu e Zn', () => expect(separou(rodar(TODOS, ['cloreto', 'sulfeto-basico']))).toBe(false));
  it('tubo turvo não aceita outro reagente; tubo limpo não precisa de centrífuga', () => {
    const m = pingar(iniciarMarcha(TODOS), 'cloreto')!;
    expect(pingar(m, 'carbonato')).toBeNull();
    expect(centrifugar(iniciarMarcha(TODOS))).toBeNull();
  });
  it('nenhum cátion some nem se duplica, em qualquer ordem', () => {
    for (const a of CERTA) for (const b of CERTA) if (a !== b) {
      const m = rodar(TODOS, [a, b]);
      expect([...m.liquido, ...Object.values(m.frascos).flat().map((s) => s.cation)].sort()).toEqual([...TODOS].sort());
    }
  });
  it('a amostra incógnita tem de 2 a 4 cátions sem repetição', () => {
    for (let i = 0; i < 200; i++) {
      const a = sortearAmostra();
      expect(a.length).toBeGreaterThanOrEqual(2);
      expect(a.length).toBeLessThanOrEqual(4);
      expect(new Set(a).size).toBe(a.length);
      expect(a.every((c) => CATIONS.some((x) => x.id === c))).toBe(true);
    }
  });
});

describe('Grupo I e anfóteros', () => {
  it('a amônia só age depois da água quente e o HNO₃ só depois da amônia', () => {
    expect(aplicarGrupoI(GRUPO_I, 'amonia', 'solido').estado).toEqual(GRUPO_I);
    expect(aplicarGrupoI(GRUPO_I, 'nitrico', 'prata').estado).toEqual(GRUPO_I);
    let e = aplicarGrupoI(GRUPO_I, 'agua', 'solido').estado;
    e = aplicarGrupoI(e, 'cromato', 'quente').estado;
    e = aplicarGrupoI(e, 'amonia', 'solido').estado;
    e = aplicarGrupoI(e, 'nitrico', 'prata').estado;
    expect(Object.values(e).every(Boolean)).toBe(true);
  });
  it('NaOH separa o alumínio; amônia não mexe na mistura, mas dissolve o Cu(OH)₂', () => {
    expect(aplicarAnfoteros(ANFOTEROS, 'amonia', 'mistura').estado).toEqual(ANFOTEROS);
    expect(aplicarAnfoteros(ANFOTEROS, 'tiocianato', 'mistura').estado).toEqual(ANFOTEROS);
    expect(aplicarAnfoteros(ANFOTEROS, 'naoh', 'mistura').estado.aluminioFora).toBe(true);
    expect(aplicarAnfoteros(ANFOTEROS, 'naoh', 'cobre').estado).toEqual(ANFOTEROS);
    expect(aplicarAnfoteros(ANFOTEROS, 'amonia', 'cobre').estado.cobre).toBe(true);
  });
});

describe('ânions', () => {
  const ORDEM: Teste[] = ['hcl', 'bario', 'bario-acido', 'prata', 'nh3-6', 'nh3-15', 'anel'];
  it('os testes possíveis sempre deixam um único ânion, que é a incógnita', () => {
    for (const a of ANIONS) {
      const feitos: Teste[] = [];
      for (const t of ORDEM) if (!impedimento(a, feitos, t)) feitos.push(t);
      expect(compativeis(a, feitos).map((x) => x.id)).toEqual([a.id]);
    }
  });
  it('só o sulfato resiste ao HNO₃ e só o AgI resiste à amônia 15 mol/L', () => {
    expect(ANIONS.filter((a) => observar(a, 'bario-acido') === 'sólido continua').map((a) => a.id)).toEqual(['SO4']);
    expect(ANIONS.filter((a) => observar(a, 'nh3-15') === 'sólido continua').map((a) => a.id)).toEqual(['I']);
  });
  it('o anel marrom fica para o fim', () => {
    const no3 = ANIONS.find((a) => a.id === 'NO3')!;
    expect(impedimento(no3, ['hcl'], 'anel')).not.toBeNull();
    expect(impedimento(no3, ['hcl', 'bario', 'prata'], 'anel')).toBeNull();
  });
});

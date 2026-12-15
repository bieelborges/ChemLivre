import { describe, it, expect } from 'vitest';
import dados from '../data/analitica-gravimetria.json';
import {
  massaMolar, massaMolarDe, supersaturacaoRelativa, ssrDoExperimento, particulasDoDesenho, fatorGravimetrico, teorPercentual,
  fgDoSistema, massaPesadaPorAnalito, erroRelativoPesagem, perdaMassaOxalatoCalcio, perdasEstequiometricas, fracaoDaEspecie, patamares,
  SISTEMAS, TAB_12_1, MECANISMOS,
} from './analitica-gravimetria';

describe('massas molares (IUPAC, CRC 84ª ed.)', () => {
  it('CaC2O4·H2O = 146,11 g/mol; DMG de níquel = 288,91 g/mol', () => {
    expect(massaMolarDe('CaC2O4.H2O')).toBeCloseTo(146.11, 2);
    expect(massaMolarDe('NiDMG2')).toBeCloseTo(288.91, 2);
  });
  it('controle plantado: elemento inexistente reprova', () => {
    expect(() => massaMolar({ Xx: 1 })).toThrow();
  });
});

describe('sobresaturação relativa (Fund8, Eq. 12.1, p. 319)', () => {
  it('(Q − S)/S: Q = 5 e S = 1 dão 4', () => {
    expect(supersaturacaoRelativa(5, 1).ssr).toBeCloseTo(4, 12);
  });
  it('p. 319: (Q − S)/S grande → coloidal; pequeno → cristalino', () => {
    expect(supersaturacaoRelativa(100, 1).regime).toBe('coloidal');
    expect(supersaturacaoRelativa(1.2, 1).regime).toBe('cristalino');
    expect(supersaturacaoRelativa(5, 1).regime).toBe('transicao');
  });
  it('p. 320: diluir, aquecer e gotejar só baixam a ssr', () => {
    const pior = ssrDoExperimento('concentrada', 'fria', 'jato').ssr;
    expect(ssrDoExperimento('diluida', 'fria', 'jato').ssr).toBeLessThan(pior);
    expect(ssrDoExperimento('concentrada', 'quente', 'jato').ssr).toBeLessThan(pior);
    expect(ssrDoExperimento('concentrada', 'fria', 'gotejamento').ssr).toBeLessThan(pior);
    expect(ssrDoExperimento('concentrada', 'fria', 'homogenea').ssr).toBeLessThan(ssrDoExperimento('concentrada', 'fria', 'gotejamento').ssr);
  });
  it('extremos da cena: o pior caso é coloidal e o melhor é cristalino', () => {
    expect(ssrDoExperimento('concentrada', 'fria', 'jato').regime).toBe('coloidal');
    expect(ssrDoExperimento('diluida', 'quente', 'homogenea').regime).toBe('cristalino');
  });
  it('controle plantado: trocar Q por S inverte o sinal e não pode ser lido como regime', () => {
    expect(supersaturacaoRelativa(1, 5).ssr).toBeLessThan(0);
    expect(() => supersaturacaoRelativa(5, 0)).toThrow();
  });
  it('desenho: tamanho cai e número sobe com a ssr (tamanho ∝ 1/ssr, p. 319)', () => {
    const a = particulasDoDesenho(0.1);
    const b = particulasDoDesenho(50);
    expect(b.n).toBeGreaterThan(a.n);
    expect(b.raio).toBeLessThan(a.raio);
  });
});

describe('fator gravimétrico (Fund8, Exemplos 12.1 a 12.3, p. 329–331)', () => {
  it('Ex. 12.1: 0,1132 g de CaO → 0,04045 g de Ca em 100 mL (200,0 mL de amostra)', () => {
    const fg = fgDoSistema('Ca-CaO');
    expect(fg).toBeCloseTo(0.7147, 4);
    const mCa = 0.1132 * fg; // g em 200 mL
    expect((mCa / 200) * 100).toBeCloseTo(0.04045, 3); // o livro usa Ca = 40,078 e CaO = 56,077
  });
  it('Ex. 12.2(a): 0,5394 g de Fe2O3 em 1,1324 g → 33,32% de Fe', () => {
    expect(teorPercentual(0.5394, 1.1324, fgDoSistema('Fe-Fe2O3'))).toBeCloseTo(33.32, 1);
  });
  it('Ex. 12.2(b): 3 Fe2O3 ⇔ 2 Fe3O4 → 0,5214 g e 46,04% de Fe3O4 (p. 330)', () => {
    const fg = fgDoSistema('Fe3O4-Fe2O3');
    expect(fg).toBeCloseTo(0.9666, 3);
    expect(0.5394 * fg).toBeCloseTo(0.5214, 3);
    expect(teorPercentual(0.5394, 1.1324, fg)).toBeCloseTo(46.04, 1);
  });
  it('P / Mg2P2O7 = 2·MM(P)/MM(Mg2P2O7) ≈ 0,27835 e Ni / Ni(DMG)2 ≈ 0,20315', () => {
    expect(fgDoSistema('P-Mg2P2O7')).toBeCloseTo(0.27835, 4);
    expect(fgDoSistema('Ni-NiDMG2')).toBeCloseTo(0.20315, 4);
  });
  it('controle plantado: esquecer a/b erra o Fe3O4/Fe2O3 (daria 1,4499 em vez de 0,9666)', () => {
    const sem = fatorGravimetrico(massaMolarDe('Fe3O4'), massaMolarDe('Fe2O3'), 1, 1);
    expect(sem).toBeCloseTo(1.45, 2);
    expect(Math.abs(sem - fgDoSistema('Fe3O4-Fe2O3'))).toBeGreaterThan(0.4);
  });
  it('quelato de massa molar alta: 1 mg de Ni vira ≈ 4,92 mg de sólido e o erro relativo da balança cai', () => {
    const m = massaPesadaPorAnalito('Ni-NiDMG2');
    expect(m).toBeCloseTo(4.92, 2);
    expect(erroRelativoPesagem(m, 0.1)).toBeLessThan(erroRelativoPesagem(1, 0.1) / 4.9);
  });
  it('todo sistema tem a, b > 0, fonte com página e FG < 1 (a massa pesada excede a do analito)', () => {
    for (const s of SISTEMAS) {
      expect(s.a).toBeGreaterThan(0);
      expect(s.b).toBeGreaterThan(0);
      expect(s.fonte).toMatch(/p\. \d/);
      expect(fgDoSistema(s.id)).toBeLessThan(1.0001);
    }
  });
});

describe('termograma do CaC2O4·H2O (Inst5, Fig. 31-5, p. 707; perdas estequiométricas)', () => {
  it('perdas: 12,33% de H2O, 19,17% de CO e 30,12% de CO2 da massa inicial', () => {
    const p = perdasEstequiometricas();
    expect(p[0].fracao * 100).toBeCloseTo(12.33, 2);
    expect(p[1].fracao * 100).toBeCloseTo(19.17, 2);
    expect(p[2].fracao * 100).toBeCloseTo(30.12, 2);
  });
  it('patamares: 100% → 87,67% (CaC2O4) → 68,50% (CaCO3) → 38,38% (CaO)', () => {
    expect(perdaMassaOxalatoCalcio(50).fracaoMassaRestante).toBeCloseTo(1, 12);
    expect(fracaoDaEspecie('CaC2O4') * 100).toBeCloseTo(87.67, 2);
    expect(fracaoDaEspecie('CaCO3') * 100).toBeCloseTo(68.5, 1);
    expect(fracaoDaEspecie('CaO') * 100).toBeCloseTo(38.38, 2);
  });
  it('a massa nunca sobe com a temperatura e termina em CaO', () => {
    let ant = 2;
    for (let t = 0; t <= 1000; t += 5) {
      const f = perdaMassaOxalatoCalcio(t).fracaoMassaRestante;
      expect(f).toBeLessThanOrEqual(ant + 1e-12);
      ant = f;
    }
    expect(perdaMassaOxalatoCalcio(900).especieDominante).toBe('CaO');
    expect(perdaMassaOxalatoCalcio(500).especieDominante).toBe('CaCO3');
    expect(perdaMassaOxalatoCalcio(300).especieDominante).toBe('CaC2O4');
  });
  it('temperaturas dos rótulos da Fig. 31-5: 100, 226, 346, 420, 660 e 840 °C; patamar de CaO até 980 °C', () => {
    const t = dados.termograma_oxalato.transicoes;
    expect([t[0].de, t[0].ate, t[1].de, t[1].ate, t[2].de, t[2].ate]).toEqual([100, 226, 346, 420, 660, 840]);
    expect(dados.termograma_oxalato.patamar_final_ate_c).toBe(980);
    expect(patamares().map((x) => x.especie)).toEqual(['CaC2O4.H2O', 'CaC2O4', 'CaCO3', 'CaO']);
  });
  it('controle plantado: confundir CO com CO2 muda a 2ª perda de 19,17% para 30,12%', () => {
    expect(perdasEstequiometricas()[1].fracao).not.toBeCloseTo(fracaoDaEspecie('CO2'), 2);
  });
});

describe('tabelas do livro', () => {
  it('Tab. 12.1 (p. 328): 8 geradores; ureia libera OH⁻ para Al, Ga, Th, Bi, Fe, Sn', () => {
    expect(TAB_12_1).toHaveLength(8);
    expect(TAB_12_1[0].reagente).toBe('Ureia');
    expect(TAB_12_1[0].elementos).toBe('Al, Ga, Th, Bi, Fe, Sn');
  });
  it('4 mecanismos de coprecipitação: 2 em equilíbrio e 2 cinéticos (p. 324)', () => {
    expect(MECANISMOS.map((m) => m.controle)).toEqual(['equilíbrio', 'equilíbrio', 'cinética', 'cinética']);
  });
  it('todo bloco de dados traz "revisao": "ia" e fonte', () => {
    expect(dados.supersaturacao.revisao).toBe('ia');
    expect(dados.termograma_oxalato.revisao).toBe('ia');
    expect(dados.precipitacao_homogenea_tab_12_1.revisao).toBe('ia');
    expect(dados.coprecipitacao.revisao).toBe('ia');
    for (const s of dados.sistemas_gravimetricos) expect(s.revisao).toBe('ia');
  });
});

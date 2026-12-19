import { describe, it, expect } from 'vitest';
import {
  contarAlgarismosSignificativos, arredondarOperacao, converterUnidadeDimensional, calcularDensidadeOuVolume, casasDaIncerteza,
  registrarLeitura, posicaoNaAgua, gerarParticulas, SISTEMAS, avaliarSegregacaoResiduo,
} from './quimica-geral-01-materia-medidas-ghs';
import dados from '../data/quimica-geral-01-materia-medidas-ghs.json';

describe('algarismos significativos (Russell, vol. 1, p. 38–40)', () => {
  it('zeros à esquerda não contam; zeros à direita com vírgula contam', () => {
    expect(contarAlgarismosSignificativos('0,00450').significativos).toBe(3);
    expect(contarAlgarismosSignificativos('2,700').significativos).toBe(4);
    expect(contarAlgarismosSignificativos('0,00450').notacaoCientifica).toBe('4,50 × 10⁻³');
  });
  it('zeros finais sem vírgula são ambíguos e não contam; notação científica resolve', () => {
    expect(contarAlgarismosSignificativos('1200').significativos).toBe(2);
    expect(contarAlgarismosSignificativos('1,200e3').significativos).toBe(4);
  });
  it('controle plantado: texto que não é número lança erro', () => {
    expect(() => contarAlgarismosSignificativos('abc')).toThrow();
  });
});

describe('arredondamento nas operações', () => {
  it('soma: menor número de casas decimais (12,4 + 0,58 = 13,0)', () => {
    const r = arredondarOperacao('soma', ['12,4', '0,58']);
    expect(r.resultadoFormatado).toBe('13,0');
    expect(r.casasDecimais).toBe(1);
  });
  it('multiplicação: menor número de algarismos significativos (7,85 × 12,4 = 97,3)', () => {
    const r = arredondarOperacao('multiplicacao', ['7,85', '12,4']);
    expect(r.resultadoExato).toBeCloseTo(97.34, 10);
    expect(r.resultadoFormatado).toBe('97,3');
    expect(r.significativos).toBe(3);
  });
  it('divisão: Ex. 1.6 de Brady (14,2 g / 5,26 cm³ = 2,70 g/cm³, p. 16)', () => {
    expect(arredondarOperacao('divisao', ['14,2', '5,26']).resultadoFormatado).toBe('2,70');
  });
  it('divisão por zero lança erro', () => {
    expect(() => arredondarOperacao('divisao', ['1,0', '0'])).toThrow();
  });
});

describe('incerteza e leitura', () => {
  it('a casa do último algarismo é a da incerteza', () => {
    expect(casasDaIncerteza(0.5)).toBe(1);
    expect(casasDaIncerteza(0.05)).toBe(2);
    expect(casasDaIncerteza(0.0001)).toBe(4);
    expect(casasDaIncerteza(1)).toBe(0);
  });
  it('bureta: 18,33 mL tem 4 algarismos, o último é o duvidoso', () => {
    const r = registrarLeitura(18.33, 0.05);
    expect(r.texto).toBe('18,33');
    expect(r.significativos).toBe(4);
    expect(r.duvidoso).toBe('3');
    expect(r.certos).toBe('18,3');
  });
});

describe('unidades', () => {
  it('1 dm³ = 10³ cm³ (e não 10)', () => {
    expect(converterUnidadeDimensional(1, 'dm3', 'cm3').valorConvertido).toBeCloseTo(1000, 9);
    expect(converterUnidadeDimensional(1, 'L', 'mL').valorConvertido).toBeCloseTo(1000, 9);
  });
  it('densidade: 0,998 g/cm³ = 998 kg/m³', () => {
    expect(converterUnidadeDimensional(0.998, 'g/cm3', 'kg/m3').valorConvertido).toBeCloseTo(998, 9);
  });
  it('temperatura: 25 °C = 298,15 K; abaixo do zero absoluto lança erro', () => {
    expect(converterUnidadeDimensional(25, 'C', 'K').valorConvertido).toBeCloseTo(298.15, 9);
    expect(() => converterUnidadeDimensional(-300, 'C', 'K')).toThrow();
  });
  it('dimensões diferentes não convertem', () => {
    expect(() => converterUnidadeDimensional(1, 'g', 'mL')).toThrow();
  });
});

describe('densidade (Brady, vol. 1, p. 16)', () => {
  it('Ex. 1.6: 14,2 g em 5,26 cm³ → 2,70 g/cm³', () => {
    expect(calcularDensidadeOuVolume({ massa_g: 14.2, volume_cm3: 5.26 }).densidade_g_cm3).toBeCloseTo(2.7, 2);
  });
  it('Ex. 1.7: 3,14 g de cobre ocupam cerca de 0,350 cm³', () => {
    expect(calcularDensidadeOuVolume({ massa_g: 3.14, densidade_g_cm3: 8.96 }).volume_cm3).toBeCloseTo(0.3504, 3);
  });
  it('controle plantado: volume negativo lança erro; faltando mais de uma grandeza também', () => {
    expect(() => calcularDensidadeOuVolume({ massa_g: 5, volume_cm3: -1 })).toThrow();
    expect(() => calcularDensidadeOuVolume({ massa_g: 5 })).toThrow();
  });
  it('posição na água: Al e CH₂Cl₂ afundam; etanol se mistura', () => {
    const d = (id: string) => dados.densidades_referencia.find((x) => x.id === id)!;
    expect(posicaoNaAgua(d('aluminio').densidade_g_cm3)).toBe('afunda');
    expect(posicaoNaAgua(d('diclorometano').densidade_g_cm3, false)).toBe('afunda');
    expect(posicaoNaAgua(d('etanol').densidade_g_cm3, true)).toBe('mistura-se');
    expect(posicaoNaAgua(0.9)).toBe('flutua');
  });
});

describe('sistemas de Johnstone', () => {
  it('são 6, todos com fonte e revisão "ia"', () => {
    expect(SISTEMAS).toHaveLength(6);
    for (const s of SISTEMAS) {
      expect(s.fonte).toBeTruthy();
      expect(s.revisao).toBe('ia');
    }
  });
  it('gelo + água: 2 fases, 1 componente, substância composta', () => {
    const s = SISTEMAS.find((x) => x.id === 'gelo-agua')!;
    expect([s.fases, s.componentes, s.classificacao]).toEqual([2, 1, 'substancia-composta']);
  });
  it('partículas: contagem certa, dentro do quadro e sempre iguais', () => {
    for (const s of SISTEMAS) {
      const specs = s.particulas as Parameters<typeof gerarParticulas>[0];
      const p = gerarParticulas(specs, 300, 180);
      expect(p).toHaveLength(specs.reduce((t, e) => t + e.n, 0));
      for (const q of p) {
        expect(q.x).toBeGreaterThanOrEqual(0);
        expect(q.x).toBeLessThanOrEqual(300);
        expect(q.y).toBeGreaterThanOrEqual(0);
        expect(q.y).toBeLessThanOrEqual(180);
      }
      expect(gerarParticulas(specs, 300, 180)).toEqual(p);
    }
  });
});

describe('segregação de resíduos', () => {
  it('CH₂Cl₂ no frasco de halogenados e Cu²⁺ no de metais pesados: compatível', () => {
    expect(avaliarSegregacaoResiduo('diclorometano', 'diclorometano', 'organico-halogenado').compativel).toBe(true);
    expect(avaliarSegregacaoResiduo('cu-aquoso', 'cu-aquoso', 'metais-pesados').compativel).toBe(true);
  });
  it('controle plantado: ácido nítrico (oxidante) no frasco de solventes inflamáveis é incompatível', () => {
    expect(avaliarSegregacaoResiduo('hno3-diluido', 'etanol', 'organico-nao-halogenado').compativel).toBe(false);
    expect(avaliarSegregacaoResiduo('hno3-diluido', 'hno3-diluido', 'organico-nao-halogenado').compativel).toBe(false);
  });
  it('clorado com não clorado não se misturam; pia nunca', () => {
    expect(avaliarSegregacaoResiduo('diclorometano', 'etanol', 'organico-halogenado').compativel).toBe(false);
    expect(avaliarSegregacaoResiduo('cu-aquoso', 'cu-aquoso', 'pia').compativel).toBe(false);
  });
  it('ácido com base no mesmo frasco: risco de calor', () => {
    expect(avaliarSegregacaoResiduo('hcl-diluido', 'naoh-diluido', 'aquoso-acido').compativel).toBe(false);
  });
  it('reagente desconhecido lança erro', () => {
    expect(() => avaliarSegregacaoResiduo('xx', 'etanol', 'pia')).toThrow();
  });
});

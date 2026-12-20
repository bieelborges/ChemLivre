import { describe, it, expect } from 'vitest';
import dados from '../data/bioquimica-01-agua-tampoes-aminoacidos.json';
import {
  AMINOACIDOS, aminoacidoPorTres, hendersonHasselbalch, fracaoProtonada, bicarbonatoAberto, gruposDoAminoacido, gruposDoPeptideo,
  cargaLiquida, pontoIsoeletrico, pIPorMediaDosFlanqueantes, migracao, curvaCarga,
} from './bioquimica-01-agua-tampoes-aminoacidos';

describe('dados: fonte e revisão', () => {
  it('tem "revisao": "ia" e fontes com página', () => {
    expect(dados.revisao).toBe('ia');
    expect(dados.agua.fonte).toMatch(/p\. 48/);
    expect(dados.tampoes.bicarbonato.fonte).toMatch(/p\. 66–67/);
    expect(dados.aminoacidos_fonte).toMatch(/p\. 77/);
  });
  it('17 aminoácidos, todos com código de 3 e 1 letras distintos', () => {
    expect(AMINOACIDOS).toHaveLength(17);
    expect(new Set(AMINOACIDOS.map((a) => a.tres)).size).toBe(17);
    expect(new Set(AMINOACIDOS.map((a) => a.um)).size).toBe(17);
  });
});

describe('Henderson–Hasselbalch e tampões', () => {
  it('pH = pKa quando [A⁻] = [HA]; +1 com razão 10', () => {
    expect(hendersonHasselbalch(4.76, 1)).toBeCloseTo(4.76, 6);
    expect(hendersonHasselbalch(4.76, 10)).toBeCloseTo(5.76, 6);
  });
  it('sangue normal (livro, p. 67): 4,8 kPa e 24 mM → [CO₂(d)] 1,2 mM, razão 20, pH 7,40', () => {
    const r = bicarbonatoAberto(4.8, 24);
    expect(r.co2Dissolvido_mM).toBeCloseTo(1.2, 6);
    expect(r.razao).toBeCloseTo(20, 6);
    expect(r.pH).toBeCloseTo(7.4, 2);
    expect(r.estado).toBe('normal');
  });
  it('hipoventilação (pCO₂ maior) dá acidose; hiperventilação dá alcalose', () => {
    expect(bicarbonatoAberto(8, 24).estado).toBe('acidose');
    expect(bicarbonatoAberto(2.4, 24).estado).toBe('alcalose');
  });
  it('bicarbonato baixo (12 mM) com pCO₂ normal: razão 10 e pH 7,10', () => {
    expect(bicarbonatoAberto(4.8, 12).pH).toBeCloseTo(7.1, 2);
  });
  it('imidazol da His (pKR 6,00) em pH 7,3: ≈ 4,8 % protonado', () => {
    expect(fracaoProtonada(7.3, 6.0)).toBeCloseTo(0.0477, 3);
  });
});

describe('aminoácidos', () => {
  it('Z(pI) ≈ 0 e pI numérico bate com o da Tab. 3-1 (±0,05: a média dos pK ignora a sobreposição das ionizações) para os 17', () => {
    for (const a of AMINOACIDOS) {
      const g = gruposDoAminoacido(a);
      const pI = pontoIsoeletrico(g);
      expect(Math.abs(cargaLiquida(pI, g))).toBeLessThan(1e-6);
      expect(Math.abs(pI - a.pI)).toBeLessThan(0.05);
    }
  });
  it('média dos pK flanqueantes também reproduz a tabela', () => {
    for (const a of AMINOACIDOS) expect(Math.abs(pIPorMediaDosFlanqueantes(a) - a.pI)).toBeLessThan(0.006);
  });
  it('exemplos do texto: Ala 6,01; Asp 2,77; Lys 9,74; His 7,59', () => {
    const casos: [string, number][] = [['Ala', 6.015], ['Asp', 2.765], ['Lys', 9.74], ['His', 7.585]];
    for (const [t, v] of casos) expect(pIPorMediaDosFlanqueantes(aminoacidoPorTres(t))).toBeCloseTo(v, 3);
  });
  it('carga cai de forma monótona com o pH; Gly vai de +1 a −1', () => {
    const g = gruposDoAminoacido(aminoacidoPorTres('Gly'));
    const c = curvaCarga(g);
    for (let i = 1; i < c.length; i++) expect(c[i].Z).toBeLessThanOrEqual(c[i - 1].Z + 1e-12);
    expect(c[0].Z).toBeGreaterThan(0.99);
    expect(c[c.length - 1].Z).toBeLessThan(-0.99);
  });
  it('His em pH 7,4: carga ≈ +0,03 (quase neutra); Asp negativa; Lys positiva', () => {
    expect(cargaLiquida(7.4, gruposDoAminoacido(aminoacidoPorTres('His')))).toBeCloseTo(0.04, 1);
    expect(cargaLiquida(7.4, gruposDoAminoacido(aminoacidoPorTres('Asp')))).toBeLessThan(-0.9);
    expect(cargaLiquida(7.4, gruposDoAminoacido(aminoacidoPorTres('Lys')))).toBeGreaterThan(0.9);
  });
  it('migração: positivo → cátodo, negativo → ânodo, perto do pI → parado', () => {
    expect(migracao(0.8)).toBe('catodo');
    expect(migracao(-0.8)).toBe('anodo');
    expect(migracao(0.02)).toBe('parado');
  });
});

describe('peptídeos', () => {
  it('Asp-His-Lys: 5 grupos e pI numérico com Z = 0', () => {
    const g = gruposDoPeptideo(['Asp', 'His', 'Lys']);
    expect(g).toHaveLength(5);
    const pI = pontoIsoeletrico(g);
    expect(Math.abs(cargaLiquida(pI, g))).toBeLessThan(1e-6);
  });
  it('Gly-Gly tem pI entre os pK do C-terminal e do N-terminal', () => {
    const g = gruposDoPeptideo(['Gly', 'Gly']);
    const pI = pontoIsoeletrico(g);
    expect(pI).toBeGreaterThan(2.34);
    expect(pI).toBeLessThan(9.6);
  });
});

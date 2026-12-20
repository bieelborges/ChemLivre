import { describe, expect, it } from 'vitest';
import { ALTURA, ESTADOS, GRUPOS, LARGURA, SETAS, cargaLiquida } from './bioquimica-03-sitio';
import { PASSOS_QUIMOTRIPSINA } from './bioquimica-03-enzimas-michaelis-menten';

describe('sítio ativo da quimotripsina', () => {
  it('há um estado para cada um dos 7 passos, na mesma ordem de ids', () => {
    expect(Object.keys(ESTADOS)).toEqual(PASSOS_QUIMOTRIPSINA.map((p: { id: string }) => p.id));
  });
  it('a carga líquida (His57 + O da carbonila) é zero em todos os passos', () => {
    for (const [id, e] of Object.entries(ESTADOS)) expect(cargaLiquida(e), id).toBe(0);
  });
  it('intermediários tetraédricos: O⁻ no buraco do oxiânion, His protonada e Ser ligada', () => {
    for (const id of ['tetraedrico1', 'tetraedrico2']) {
      expect(ESTADOS[id].oxi).toBe('C-O-'); expect(ESTADOS[id].hisProt).toBe(true); expect(ESTADOS[id].serLigada).toBe(true);
    }
  });
  it('acil-enzima: Ser ligada, grupo de saída fora; produto: Ser livre com H', () => {
    expect(ESTADOS.acilenzima.serLigada && ESTADOS.acilenzima.saida === 'fora').toBe(true);
    expect(ESTADOS.produto.serLigada).toBe(false); expect(ESTADOS.produto.serH).toBe(true); expect(ESTADOS.produto.produtoSai).toBe(true);
  });
  it('setas: ids únicos, passos existentes e pontos dentro do desenho', () => {
    expect(new Set(SETAS.map((s) => s.id)).size).toBe(SETAS.length);
    for (const s of SETAS) {
      expect(ESTADOS[s.passo], s.id).toBeDefined();
      for (const [x, y] of [s.de, s.para, s.curva]) { expect(x).toBeGreaterThan(0); expect(x).toBeLessThan(LARGURA); expect(y).toBeGreaterThan(0); expect(y).toBeLessThan(ALTURA); }
      expect(s.texto.length).toBeGreaterThan(20);
    }
  });
  it('grupos tocáveis: 5, com texto', () => {
    expect(GRUPOS).toHaveLength(5);
  });
});

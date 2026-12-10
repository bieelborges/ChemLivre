// ============================================================
// coordenacao-dados.test.ts — confere src/data/coordenacao.json contra CONSTANTES ESCRITAS AQUI, copiadas do livro.
// Por quê: se alguém errar um número no JSON (EDTA com dentição 4, Werner com 5 íons…), o modelo e a tela
// repetiriam o erro sem reclamar. Com a constante escrita no teste, o erro plantado no JSON reprova.
// Livro: Miessler, Fischer e Tarr, Química Inorgânica, 5ª ed. (Pearson, 2014); página impressa = PDF − 15.
//   · EDTA: quatro –COO⁻ (carga −4), hexadentado, dois N e quatro O (p. 312, Tab. 9.3, conferido na imagem).
//   · Werner: 4, 3, 2 e 0 íons (Tab. 9.1, p. 308, conferido na imagem).
//   · Átomos doadores: estruturas das Tabelas 9.3 e 9.4 (p. 312–313) e Tab. 9.2 (p. 311–312).
//   · Geometrias: coordenadas IDEALIZADAS (geometria, não dado de fonte): norma 1 e ângulos ideais.
// Analogia: é a "prova dos nove" da conta: refazer por outro caminho e ver se dá o mesmo.
// ============================================================
import { describe, expect, it } from 'vitest';
import dados from '../data/coordenacao.json';
import { LIGANTES } from './nomenclatura';

interface Lig {
  id: string;
  carga: number;
  dentição: number;
  atomo_doador: string;
  nome_como_ligante: string;
}
interface Geo {
  nc: number;
  nome: string;
  angulos_ideais: string[];
  coordenadas_idealizadas?: number[][];
}
const LIGS = dados.ligantes as unknown as Lig[];
const GEOS = dados.geometrias as unknown as Geo[];
const lig = (id: string) => {
  const l = LIGS.find((x) => x.id === id);
  if (!l) throw new Error(`ligante ${id} ausente`);
  return l;
};
/** átomos doadores como multiconjunto ordenado ("N,O,N" → "N,N,O") */
const doadores = (s: string) => s.split(',').map((x) => x.trim()).sort().join(',');

describe('ligantes: constantes do livro', () => {
  it('EDTA: carga −4, hexadentado, doadores N₂O₄ (p. 312)', () => {
    const e = lig('EDTA');
    expect(e.carga).toBe(-4);
    expect(e['dentição']).toBe(6);
    expect(doadores(e.atomo_doador)).toBe('N,N,O,O,O,O');
  });
  it('dentição de en, dien, trien (Tab. 9.3, p. 312) e dos bidentados da Tab. 9.4 (p. 313)', () => {
    const esperado: Record<string, number> = { en: 2, dien: 3, trien: 4, acac: 2, bipy: 2, phen: 2, ox: 2, NH3: 1, Cl: 1 };
    for (const [id, d] of Object.entries(esperado)) expect(lig(id)['dentição'], id).toBe(d);
  });
  it('átomos doadores (Tab. 9.2–9.4, p. 311–313)', () => {
    const esperado: Record<string, string> = {
      NH3: 'N',
      H2O: 'O',
      CN: 'C',
      CO: 'C',
      'NO2-N': 'N',
      'NO2-O': 'O',
      'SCN-S': 'S',
      'NCS-N': 'N',
      en: 'N,N',
      dien: 'N,N,N',
      trien: 'N,N,N,N',
      acac: 'O,O',
      bipy: 'N,N',
      phen: 'N,N',
      ox: 'O,O',
    };
    for (const [id, d] of Object.entries(esperado)) expect(doadores(lig(id).atomo_doador), id).toBe(d);
  });
  it('dentição = número de átomos doadores, em todos os ligantes', () => {
    for (const l of LIGS) expect(l.atomo_doador.split(',').length, l.id).toBe(l['dentição']);
  });
  it('cargas: acac −1, ox −2, en 0, CN −1 (Tab. 9.2–9.4)', () => {
    expect(lig('acac').carga).toBe(-1);
    expect(lig('ox').carga).toBe(-2);
    expect(lig('en').carga).toBe(0);
    expect(lig('CN').carga).toBe(-1);
  });
});

describe('Werner (Tab. 9.1, p. 308)', () => {
  it('íons em solução: 4, 3, 2, 0', () => {
    const w = dados.isomeria.estrutural_numeros_werner.itens;
    expect(w.map((x) => [x.composto, x.ions])).toEqual([
      ['[Co(NH₃)₆]Cl₃', 4],
      ['[Co(NH₃)₅Cl]Cl₂', 3],
      ['[Co(NH₃)₄Cl₂]Cl', 2],
      ['[Co(NH₃)₃Cl₃]', 0],
    ]);
  });
  it('coerência: íons = 1 cátion complexo + cloretos fora dos colchetes (0 se neutro)', () => {
    for (const { composto, ions } of dados.isomeria.estrutural_numeros_werner.itens) {
      const fora = composto.split(']')[1];
      const sub: Record<string, number> = { '': 1, '₂': 2, '₃': 3 };
      const n = fora.startsWith('Cl') ? sub[fora.slice(2)] : 0;
      expect(n === 0 ? 0 : n + 1, composto).toBe(ions);
    }
  });
});

describe('geometrias idealizadas', () => {
  const comCoordenadas = GEOS.filter((g) => g.coordenadas_idealizadas);
  const graus = (a: number[], b: number[]) => (Math.acos(Math.max(-1, Math.min(1, a[0] * b[0] + a[1] * b[1] + a[2] * b[2]))) * 180) / Math.PI;
  const angulos = (g: Geo) => {
    const c = g.coordenadas_idealizadas!;
    const s = new Set<number>();
    for (let i = 0; i < c.length; i++) for (let j = i + 1; j < c.length; j++) s.add(Math.round(graus(c[i], c[j]) * 10) / 10);
    return [...s].sort((a, b) => a - b);
  };
  it('nc e número de coordenadas, de cada forma (constantes escritas aqui)', () => {
    const esperado: Record<string, number> = {
      linear: 2,
      'trigonal plana': 3,
      tetraédrica: 4,
      'quadrada plana': 4,
      'bipirâmide trigonal': 5,
      'pirâmide quadrada': 5,
      octaédrica: 6,
    };
    for (const [nome, nc] of Object.entries(esperado)) {
      const g = GEOS.find((x) => x.nome === nome);
      expect(g, nome).toBeDefined();
      expect(g!.nc, nome).toBe(nc);
      expect(g!.coordenadas_idealizadas!.length, nome).toBe(nc);
    }
  });
  it('todo sítio sobre a esfera unitária (norma 1)', () => {
    for (const g of comCoordenadas)
      for (const v of g.coordenadas_idealizadas!) expect(Math.hypot(...v), g.nome).toBeCloseTo(1, 4);
  });
  it('ângulos ligante–metal–ligante idealizados (constantes escritas aqui)', () => {
    const esperado: Record<string, number[]> = {
      linear: [180],
      'trigonal plana': [120],
      tetraédrica: [109.5],
      'quadrada plana': [90, 180],
      'bipirâmide trigonal': [90, 120, 180],
      'pirâmide quadrada': [90, 180],
      octaédrica: [90, 180],
    };
    for (const [nome, a] of Object.entries(esperado)) expect(angulos(GEOS.find((x) => x.nome === nome)!), nome).toEqual(a);
  });
  it('os ângulos anunciados em angulos_ideais aparecem mesmo nas coordenadas', () => {
    for (const g of comCoordenadas) {
      const medidos = angulos(g);
      for (const t of g.angulos_ideais) {
        const v = Number(t.replace('°', '').replace(',', '.'));
        expect(medidos.some((m) => Math.abs(m - v) < 0.1), `${g.nome}: ${t}`).toBe(true);
      }
    }
  });
});

describe('nomes de ligante: JSON e nomenclatura.ts dizem o mesmo', () => {
  it('o nome do modelo é o começo de nome_como_ligante no JSON', () => {
    for (const [id, L] of Object.entries(LIGANTES)) {
      const j = lig(id).nome_como_ligante.split(/ \(|;| \//)[0].trim();
      expect(j, id).toBe(L.nome);
    }
  });
  it('carga e dentição do modelo são as do JSON', () => {
    for (const [id, L] of Object.entries(LIGANTES)) {
      expect(L.carga, id).toBe(lig(id).carga);
      expect(L.denticao, id).toBe(lig(id)['dentição']);
    }
  });
});

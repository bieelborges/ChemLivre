// ============================================================
// solidos-ionicos.test.ts — confere o modelo do módulo 6 contra o LIVRO.
// Livro: Miessler, Fischer e Tarr, Química Inorgânica, 5ª ed. (Pearson, 2014), cap. 7; página impressa = PDF − 15.
// Termoquímica: CRC Handbook (texto local, © 2000), "Lattice Energies", p. 12-22 a 12-24.
// Controles plantados (um teste que PRECISA reprovar o caso errado, senão ele não protege nada):
//   · trocar a fração do vértice de ⅛ para ¼ tem de dar fórmula e Z errados;
//   · trocar o sinal da afinidade eletrônica tem de "abrir" o ciclo de Born–Haber.
// ============================================================
import { describe, expect, it } from 'vitest';
import {
  ESTRUTURAS,
  FRACAO,
  LACUNAS,
  bandasDeHuckel,
  cargaDaRede,
  cicloBornHaber,
  classeDoSolido,
  classePelaLacuna,
  coeficienteHuckel,
  contagemNaCelula,
  correcaoCrc,
  explicarFracao,
  madelung,
  ocupacaoDaBanda,
  podeFazerEtapa,
  proporcaoDasCargas,
  redeComDefeito,
  tipoPelaPosicao,
} from './solidos-ionicos';

describe('contagemNaCelula: reproduz o Z e a fórmula do Miessler (7.1.2, p. 219–221)', () => {
  it('NaCl: Z = 4, Na₄Cl₄ → NaCl, 4:4 (Fig. 7.7a, p. 219–220)', () => {
    const r = contagemNaCelula('NaCl');
    expect(r.z).toBe(4);
    expect(r.formulaDaCelula).toBe('Na₄Cl₄');
    expect(r.formulaMinima).toBe('NaCl');
    expect(r.ions.map((i) => i.total)).toEqual([4, 4]);
  });
  it('CsCl: Z = 1, 1:1 (Fig. 7.7b, p. 220)', () => {
    const r = contagemNaCelula('CsCl');
    expect(r.z).toBe(1);
    expect(r.formulaMinima).toBe('CsCl');
  });
  it('CaF₂ (fluorita): Z = 4, Ca₄F₈, 4:8 (Fig. 7.9a, p. 220–221)', () => {
    const r = contagemNaCelula('CaF2');
    expect(r.z).toBe(4);
    expect(r.formulaDaCelula).toBe('Ca₄F₈');
    expect(r.formulaMinima).toBe('CaF₂');
  });
  it('ZnS (blenda): Z = 4, 4:4 (Fig. 7.8a, p. 220)', () => {
    const r = contagemNaCelula('ZnS-blenda');
    expect(r.z).toBe(4);
    expect(r.formulaDaCelula).toBe('Zn₄S₄');
    expect(r.formulaMinima).toBe('ZnS');
  });
  it('o Z calculado bate com o campo "z" e com "n_na_celula" do JSON, em todas as estruturas', () => {
    for (const e of ESTRUTURAS) {
      const r = contagemNaCelula(e);
      expect(r.z).toBe(e.z);
      for (const ion of e.ions) expect(r.ions.find((i) => i.id === ion.id)?.total).toBe(Number(ion.n_na_celula));
    }
  });
  it('toda célula é neutra (soma das cargas × quantidade = 0)', () => {
    for (const e of ESTRUTURAS) expect(contagemNaCelula(e).cargaTotal).toBe(0);
  });
  it('o "tipo" escrito no JSON concorda com a coordenada (quantas coordenadas estão na borda)', () => {
    for (const e of ESTRUTURAS) for (const ion of e.ions) for (const p of ion.posicoes) expect(tipoPelaPosicao(p.xyz)).toBe(p.tipo);
  });
  it('NaCl por parcelas: Cl⁻ = 8 × ⅛ + 6 × ½; Na⁺ = 12 × ¼ + 1 × 1', () => {
    const r = contagemNaCelula('NaCl');
    const cl = r.ions.find((i) => i.id === 'Cl-')!;
    const na = r.ions.find((i) => i.id === 'Na+')!;
    expect(cl.parcelas.map((p) => [p.tipo, p.quantos])).toEqual([['vertice', 8], ['face', 6]]);
    expect(na.parcelas.map((p) => [p.tipo, p.quantos])).toEqual([['aresta', 12], ['interior', 1]]);
  });
  it('CONTROLE PLANTADO: vértice valendo ¼ (em vez de ⅛) dá Z e fórmula errados', () => {
    const errado = { ...FRACAO, vertice: 1 / 4 };
    const nacl = contagemNaCelula('NaCl', errado);
    expect(nacl.formulaDaCelula).not.toBe('Na₄Cl₄'); // Cl⁻ viraria 8 × ¼ + 3 = 5
    expect(nacl.cargaTotal).not.toBe(0);
    const cscl = contagemNaCelula('CsCl', errado);
    expect(cscl.formulaMinima).not.toBe('CsCl'); // Cl⁻ viraria 2
  });
  it('explicarFracao: acerto diz o porquê; erro aponta a fração de outro lugar', () => {
    expect(explicarFracao('vertice', 1 / 8).certo).toBe(true);
    const e = explicarFracao('vertice', 1 / 4);
    expect(e.certo).toBe(false);
    expect(e.motivo).toContain('8');
    expect(e.motivo).toContain('aresta');
  });
});

describe('Madelung (Miessler, Tab. 7.2, p. 225)', () => {
  it('NaCl 1,74756; CsCl 1,76267; CaF₂ 2,51939', () => {
    expect(madelung('NaCl')?.M).toBe(1.74756);
    expect(madelung('CsCl')?.M).toBe(1.76267);
    expect(madelung('CaF2')?.M).toBe(2.51939);
  });
  it('TiO₂ (rutilo): 2,3850 (Miessler, Tab. 7.2, p. 225); estrutura inexistente → null', () => {
    expect(madelung('TiO2-rutilo')?.M).toBe(2.385);
    expect(madelung('inexistente')).toBeNull();
  });
});

describe('cicloBornHaber', () => {
  it('LiF do livro: 161 + 79 + 520 − 328 − 1050 = −618 kJ/mol (Miessler, p. 223)', () => {
    const r = cicloBornHaber('LiF-miessler');
    expect(r.etapas[r.etapas.length - 1].ate).toBe(-618);
    expect(r.dhRede).toBe(-1050);
    expect(r.fecha).toBe(true);
  });
  it('NaCl: rede pelo ciclo = −787,27 kJ/mol; com a correção do CRC (−2,48, p. 12-22) dá ≈ 789,75 contra U_BFHC 790 (CRC, p. 12-24)', () => {
    const r = cicloBornHaber('NaCl');
    expect(r.dhRede).toBeCloseTo(-787.27, 1);
    expect(r.uEquivalente!).toBeCloseTo(789.75, 1);
    expect(r.diferenca).toBeLessThanOrEqual(5);
    expect(r.fecha).toBe(true);
    expect(r.energiaDeRede).toBeGreaterThan(0); // o site mostra a energia liberada como positiva
  });
  it('CaF₂: rede pelo ciclo = −2643,51; com a correção do CRC (−3,72) ≈ 2647,2 contra U_BFHC 2651 (CRC, p. 12-24), dentro de 5 kJ/mol', () => {
    const r = cicloBornHaber('CaF2');
    expect(r.dhRede).toBeCloseTo(-2643.51, 1);
    expect(r.uEquivalente!).toBeCloseTo(2647.2, 0);
    expect(r.fecha).toBe(true);
  });
  it('a correção do CRC é −RT (AB) e −1,5 RT (AB₂): −2,48 e −3,72 kJ/mol a 298 K', () => {
    expect(correcaoCrc(1, 1)).toBeCloseTo(-2.48, 2);
    expect(correcaoCrc(1, 2)).toBeCloseTo(-3.72, 2);
    expect(proporcaoDasCargas('2+/1−')).toEqual({ a: 1, b: 2 });
    expect(proporcaoDasCargas('1+/1−')).toEqual({ a: 1, b: 1 });
  });
  it('a escada é contínua (cada degrau parte de onde o anterior parou) e termina na ΔfH', () => {
    for (const id of ['NaCl', 'CaF2', 'LiF-miessler']) {
      const r = cicloBornHaber(id);
      for (let i = 1; i < r.etapas.length; i++) expect(r.etapas[i].de).toBeCloseTo(r.etapas[i - 1].ate, 9);
      expect(r.etapas[r.etapas.length - 1].ate).toBeCloseTo(r.dhf, 6);
    }
  });
  it('CONTROLE PLANTADO: afinidade com o sinal trocado abre o ciclo do LiF e tira o NaCl da tolerância', () => {
    expect(cicloBornHaber('LiF-miessler', { 4: -1 }).fecha).toBe(false);
    expect(cicloBornHaber('NaCl', { 4: -1 }).fecha).toBe(false);
  });
  it('ordem do desenho: não ioniza antes de sublimar; a rede só no fim', () => {
    expect(podeFazerEtapa(3, []).pode).toBe(false);
    expect(podeFazerEtapa(3, []).motivo).toMatch(/sublime/);
    expect(podeFazerEtapa(2, []).pode).toBe(true);
    expect(podeFazerEtapa(5, [1, 2, 3]).pode).toBe(false);
    expect(podeFazerEtapa(5, [2, 1, 3, 4]).pode).toBe(true);
    expect(podeFazerEtapa(1, [1]).pode).toBe(false);
  });
});

describe('bandasDeHuckel: E_k = α + 2β cos(kπ/(N+1)) (unidade β; Miessler, 7.3, p. 227–228)', () => {
  it('N = 1: um nível em α; N = 2: α ± β (largura 2|β|)', () => {
    expect(bandasDeHuckel(1).energias).toEqual([expect.closeTo(0, 12)]);
    const b2 = bandasDeHuckel(2);
    expect(b2.energias[0]).toBeCloseTo(-1, 12);
    expect(b2.energias[1]).toBeCloseTo(1, 12);
    expect(b2.largura).toBeCloseTo(2, 12);
  });
  it('cada nível é autovalor de verdade: H·c = E·c na cadeia de N = 7 (conferência independente da fórmula)', () => {
    const n = 7;
    for (let k = 1; k <= n; k++) {
      const x = 2 * Math.cos((k * Math.PI) / (n + 1)); // E = α + xβ
      for (let j = 1; j <= n; j++) {
        const viz = (j > 1 ? coeficienteHuckel(n, k, j - 1) : 0) + (j < n ? coeficienteHuckel(n, k, j + 1) : 0);
        expect(viz).toBeCloseTo(x * coeficienteHuckel(n, k, j), 10); // (H − α)c / β = soma dos vizinhos
      }
    }
  });
  it('a largura cresce com N e tende a 4|β| (nunca passa)', () => {
    let antes = 0;
    for (const n of [1, 2, 4, 8, 16, 32, 64, 1000]) {
      const l = bandasDeHuckel(n).largura;
      expect(l).toBeGreaterThanOrEqual(antes);
      expect(l).toBeLessThan(4);
      antes = l;
    }
    expect(bandasDeHuckel(1000).largura).toBeCloseTo(4, 3);
  });
  it('os níveis são simétricos em torno de α e estão em ordem', () => {
    const e = bandasDeHuckel(9).energias;
    for (let i = 0; i < e.length; i++) expect(e[i] + e[e.length - 1 - i]).toBeCloseTo(0, 12);
    for (let i = 1; i < e.length; i++) expect(e[i]).toBeGreaterThan(e[i - 1]);
  });
  it('ocupação: 1 e⁻/átomo deixa a banda pela metade (nível vazio colado: conduz); 2 e⁻/átomo enche a banda', () => {
    const b = bandasDeHuckel(32);
    const meia = ocupacaoDaBanda(b, 1);
    expect(meia.cheios).toBe(16);
    expect(meia.bandaCheia).toBe(false);
    expect(meia.distanciaAoVazio!).toBeLessThan(0.2);
    expect(meia.fermi).toBeCloseTo(0, 9); // banda meio cheia: E_F no meio (α)
    const cheia = ocupacaoDaBanda(b, 2);
    expect(cheia.bandaCheia).toBe(true);
    expect(cheia.distanciaAoVazio).toBeNull();
    expect(ocupacaoDaBanda(bandasDeHuckel(3), 1).meioCheio).toBe(true);
  });
});

describe('classe do sólido (Miessler, 7.3 e Tab. 7.3, p. 227–229)', () => {
  it('Si 1,11 eV e Ge 0,664 eV são semicondutores', () => {
    expect(classeDoSolido('Si')).toMatchObject({ lacuna: 1.11, classe: 'semicondutor' });
    expect(classeDoSolido('Ge')).toMatchObject({ lacuna: 0.664, classe: 'semicondutor' });
  });
  it('ZnS 3,8 eV fica como "lacuna larga" (o livro não dá corte para isolante)', () => {
    expect(classeDoSolido('ZnS')).toMatchObject({ classe: 'lacuna-larga' });
  });
  it('diamante 5,4 eV (CRC Seção 12, PDF p. 2045) fica como "lacuna larga"', () => {
    const d = classeDoSolido('C (diamante)');
    expect(d).toMatchObject({ lacuna: 5.4, classe: 'lacuna-larga' });
  });
  it('lacuna zero = condutor', () => expect(classePelaLacuna(0).classe).toBe('condutor'));
  it('toda lacuna numérica do JSON tem fonte com página', () => {
    for (const l of LACUNAS.filter((x) => typeof x.lacuna_ev === 'number')) expect(l.fonte).toMatch(/p\. \d+/);
  });
});

describe('redeComDefeito: Schottky e Frenkel conservam a carga (CRC, glossário, p. 2-43)', () => {
  it('retículo perfeito 6 × 5 é neutro', () => expect(cargaDaRede(redeComDefeito('frenkel'))).toBe(0));
  it('Schottky: dois vazios (um de cada carga), dois íons vão para a superfície', () => {
    const r = redeComDefeito('schottky');
    expect(r.vazios.map((v) => v.ion).sort()).toEqual(['anion', 'cation']);
    const movidos = r.sitios.filter((s) => s.move);
    expect(movidos).toHaveLength(2);
    for (const m of movidos) expect(m.ate.x).toBe(r.colunas); // coluna da superfície
    // na superfície o tabuleiro continua: cátion em x + y par
    for (const m of movidos) expect((m.ate.x + m.ate.y) % 2 === 0).toBe(m.ion === 'cation');
    expect(cargaDaRede(r)).toBe(0);
  });
  it('Frenkel: um vazio e um íon num interstício (fora de qualquer nó do retículo)', () => {
    const r = redeComDefeito('frenkel');
    expect(r.vazios).toHaveLength(1);
    expect(r.intersticial).not.toBeNull();
    expect(Number.isInteger(r.intersticial!.x)).toBe(false);
    expect(r.sitios.filter((s) => s.move)).toHaveLength(1);
  });
});

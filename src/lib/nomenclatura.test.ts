// ============================================================
// nomenclatura.test.ts — confere o construtor de nomes contra os exemplos do LIVRO (e as decisões declaradas).
// Livro: Miessler, Fischer e Tarr, Química Inorgânica, 5ª ed. (Pearson, 2014), seção 9.2, p. 314–315, e respostas, p. 616.
// Onde o nome do modelo difere do livro por DECISÃO (sem elisão: "tetra-amino" e não "tetramino"), o teste diz isso no nome.
// DECISÃO (14/12/2026): NH₃ = "amina" (IUPAC/SBQ e Tab. 9.2 p. 312); o livro usa "amino" na regra 5 (p. 314). Os nomes do livro nos títulos valem só como referência.
// Controle plantado: desligar a ordem alfabética tem de produzir um nome diferente do livro.
// ============================================================
import { describe, expect, it } from 'vitest';
import dados from '../data/coordenacao.json';
import { cargaDoComplexo, chaveAlfabetica, juntar, LIGANTES, nomeDoComplexo, nomeDoSal, prefixo, romano, type Complexo } from './nomenclatura';

const nome = (c: Complexo) => nomeDoComplexo(c).nome;

describe('peças', () => {
  it('as 11 regras do JSON estão lá, cada uma com página', () => {
    expect(dados.nomenclatura.regras.map((r) => r.n)).toEqual([1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11]);
    for (const r of dados.nomenclatura.regras) expect(r.fonte).toMatch(/p\. \d+/);
  });
  it('prefixos simples e compostos da tabela da p. 314', () => {
    expect(prefixo(2, false)).toBe('di');
    expect(prefixo(4, false)).toBe('tetra');
    expect(prefixo(2, true)).toBe('bis');
    expect(prefixo(3, true)).toBe('tris');
    expect(prefixo(4, true)).toBe('tetraquis');
    expect(prefixo(1, false)).toBe('');
  });
  it('sem elisão, com hífen entre vogais iguais (tetra-amino, p. 314, regra 7; penta-aqua, p. 616)', () => {
    expect(juntar('tetra', 'amina')).toBe('tetra-amina');
    expect(juntar('penta', 'aqua')).toBe('penta-aqua');
    expect(juntar('di', 'amina')).toBe('diamina');
    expect(juntar('tetra', 'cloro')).toBe('tetracloro');
  });
  it('antes de h, o h cai, sem hífen: tetra + hidroxo = tetraidroxo ("Tetraidroxiferrato(III)", p. 616)', () => {
    expect(juntar('tetra', 'hidroxo')).toBe('tetraidroxo');
    expect(nome({ metal: 'Fe', estadoDeOxidacao: 3, ligantes: [{ id: 'OH', quantidade: 4 }] })).toBe('tetraidroxoferrato(III)');
  });
  it('a ordem alfabética ignora localizadores e acentos', () => {
    expect(chaveAlfabetica("2,2'-bipiridina")).toBe('bipiridina');
    expect(chaveAlfabetica('1,10-fenantrolina')).toBe('fenantrolina');
  });
  it('algarismos romanos do sistema de Stock', () => {
    expect([0, 1, 2, 3, 4, 6].map(romano)).toEqual(['0', 'I', 'II', 'III', 'IV', 'VI']);
  });
  it('carga e dentição dos ligantes vêm do JSON do bibliógrafo', () => {
    expect(LIGANTES.Cl.carga).toBe(-1);
    expect(LIGANTES.en.denticao).toBe(2);
    expect(LIGANTES.ox.carga).toBe(-2);
  });
  it('carga da esfera = estado de oxidação + cargas dos ligantes', () => {
    expect(cargaDoComplexo({ estadoDeOxidacao: 3, ligantes: [{ id: 'NH3', quantidade: 4 }, { id: 'Cl', quantidade: 2 }] })).toBe(1);
    expect(cargaDoComplexo({ estadoDeOxidacao: 2, ligantes: [{ id: 'Cl', quantidade: 4 }] })).toBe(-2);
  });
});

describe('nomes iguais aos do livro', () => {
  it('[Co(en)₂Cl₂]⁺ = diclorobis(etilenodiamina)cobalto(III) (regra 3, p. 314)', () => {
    expect(nome({ metal: 'Co', estadoDeOxidacao: 3, ligantes: [{ id: 'en', quantidade: 2 }, { id: 'Cl', quantidade: 2 }] })).toBe('diclorobis(etilenodiamina)cobalto(III)');
  });
  it("[Fe(bipy)₃]²⁺ = tris(2,2'-bipiridina)ferro(II) (regra 3, p. 314)", () => {
    expect(nome({ metal: 'Fe', estadoDeOxidacao: 2, ligantes: [{ id: 'bipy', quantidade: 3 }] })).toBe("tris(2,2'-bipiridina)ferro(II)");
  });
  it('[PtCl₄]²⁻ = tetracloroplatinato(II) (regra 6, p. 314)', () => {
    expect(nome({ metal: 'Pt', estadoDeOxidacao: 2, ligantes: [{ id: 'Cl', quantidade: 4 }], carga: -2 })).toBe('tetracloroplatinato(II)');
  });
  it('[PtCl₆]²⁻ = hexacloroplatinato(IV) (regra 6, p. 314)', () => {
    expect(nome({ metal: 'Pt', estadoDeOxidacao: 4, ligantes: [{ id: 'Cl', quantidade: 6 }] })).toBe('hexacloroplatinato(IV)');
  });
  it('[FeCl₄]⁻ = tetracloroferrato(III) (regra 9, p. 315)', () => {
    expect(nome({ metal: 'Fe', estadoDeOxidacao: 3, ligantes: [{ id: 'Cl', quantidade: 4 }] })).toBe('tetracloroferrato(III)');
  });
  it('[Au(CN)₂]⁻ = dicianoaurato(I) (regra 9, p. 315)', () => {
    expect(nome({ metal: 'Au', estadoDeOxidacao: 1, ligantes: [{ id: 'CN', quantidade: 2 }] })).toBe('dicianoaurato(I)');
  });
  it('[PtCl₂(NH₃)₂] = diaminodicloroplatina(II) (regra 7 e Fig. 9.5, p. 314)  [no site: NH₃ = "amina", decisão do Gabriel: IUPAC/SBQ]', () => {
    expect(nome({ metal: 'Pt', estadoDeOxidacao: 2, ligantes: [{ id: 'Cl', quantidade: 2 }, { id: 'NH3', quantidade: 2 }] })).toBe('diaminadicloroplatina(II)');
  });
  it('[CoCl₂(NH₃)₄]⁺ = tetra-aminodiclorocobalto(III) (regra 7, p. 314; a regra 4 elide: "tetramino")  [no site: NH₃ = "amina", decisão do Gabriel: IUPAC/SBQ]', () => {
    expect(nome({ metal: 'Co', estadoDeOxidacao: 3, ligantes: [{ id: 'Cl', quantidade: 2 }, { id: 'NH3', quantidade: 4 }] })).toBe('tetra-aminadiclorocobalto(III)');
  });
  it('Fe(acac)₃ = tris(acetilacetonato)ferro(III) (Exemplo 9.2a, p. 315)', () => {
    expect(nome({ metal: 'Fe', estadoDeOxidacao: 3, ligantes: [{ id: 'acac', quantidade: 3 }] })).toBe('tris(acetilacetonato)ferro(III)');
  });
  it('[Pt(ox)₂]²⁻ = bis(oxalato)platinato(II) (respostas, 9.1c, p. 616)', () => {
    expect(nome({ metal: 'Pt', estadoDeOxidacao: 2, ligantes: [{ id: 'ox', quantidade: 2 }] })).toBe('bis(oxalato)platinato(II)');
  });
  it('[Cr(H₂O)₅Br]²⁺ = penta-aquabromocromo(III) (respostas, 9.1d, p. 616)', () => {
    expect(nome({ metal: 'Cr', estadoDeOxidacao: 3, ligantes: [{ id: 'Br', quantidade: 1 }, { id: 'H2O', quantidade: 5 }] })).toBe('penta-aquabromocromo(III)');
  });
  it('[CrCl₃(NH₃)₃] = triaminotriclorocromo(III) (respostas, 9.1a, p. 616)  [no site: NH₃ = "amina", decisão do Gabriel: IUPAC/SBQ]', () => {
    expect(nome({ metal: 'Cr', estadoDeOxidacao: 3, ligantes: [{ id: 'Cl', quantidade: 3 }, { id: 'NH3', quantidade: 3 }] })).toBe('triaminatriclorocromo(III)');
  });
});

describe('sais (regra 1, p. 314) e estado de oxidação junto ao metal (Exercício 9.2c, p. 315)', () => {
  it('[Ag(NH₃)₂]Cl = cloreto de diaminoprata(I) (regra 1, p. 314)  [no site: NH₃ = "amina", decisão do Gabriel: IUPAC/SBQ]', () => {
    const s = nomeDoSal({ metal: 'Ag', estadoDeOxidacao: 1, ligantes: [{ id: 'NH3', quantidade: 2 }] }, 'Cl');
    expect(s.nome).toBe('cloreto de diaminaprata(I)');
    expect(s.formula).toBe('[Ag(NH₃)₂]Cl');
  });
  it('K[Co(NH₃)₂Br₄] = diaminotetrabromocobaltato(III) de potássio (Exercício 9.2c, p. 315)  [no site: NH₃ = "amina", decisão do Gabriel: IUPAC/SBQ]', () => {
    const s = nomeDoSal({ metal: 'Co', estadoDeOxidacao: 3, ligantes: [{ id: 'Br', quantidade: 4 }, { id: 'NH3', quantidade: 2 }] }, 'K');
    expect(s.nome).toBe('diaminatetrabromocobaltato(III) de potássio');
    expect(s.formula).toBe('K[Co(NH₃)₂Br₄]');
  });
  it('[Co(NH₃)₆]Cl₃: decisão sem elisão dá "cloreto de hexa-aminocobalto(III)" (o livro elide: "hexaminocobalto", p. 314)  [no site: NH₃ = "amina", decisão do Gabriel: IUPAC/SBQ]', () => {
    const s = nomeDoSal({ metal: 'Co', estadoDeOxidacao: 3, ligantes: [{ id: 'NH3', quantidade: 6 }] }, 'Cl');
    expect(s.nome).toBe('cloreto de hexa-aminacobalto(III)');
    expect(s.formula).toBe('[Co(NH₃)₆]Cl₃');
  });
  it('[Cu(NH₃)₄]SO₄: "sulfato de tetra-aminocobre(II)" (o livro elide: "tetraminocobre", p. 314)  [no site: NH₃ = "amina", decisão do Gabriel: IUPAC/SBQ]', () => {
    const s = nomeDoSal({ metal: 'Cu', estadoDeOxidacao: 2, ligantes: [{ id: 'NH3', quantidade: 4 }] }, 'SO4');
    expect(s.nome).toBe('sulfato de tetra-aminacobre(II)');
    expect(s.formula).toBe('[Cu(NH₃)₄]SO₄');
  });
  it('a quantidade de contraíons fecha a carga: K₃[Fe(CN)₆]', () => {
    expect(nomeDoSal({ metal: 'Fe', estadoDeOxidacao: 3, ligantes: [{ id: 'CN', quantidade: 6 }] }, 'K').formula).toBe('K₃[Fe(CN)₆]');
  });
  it('recusa carga informada que não fecha e contraíon de mesmo sinal', () => {
    expect(() => nomeDoComplexo({ metal: 'Co', estadoDeOxidacao: 3, ligantes: [{ id: 'NH3', quantidade: 6 }], carga: 2 })).toThrow();
    expect(() => nomeDoSal({ metal: 'Co', estadoDeOxidacao: 3, ligantes: [{ id: 'NH3', quantidade: 6 }] }, 'K')).toThrow();
  });
});

describe('a montagem passo a passo (o que a tela mostra)', () => {
  const r = nomeDoComplexo({ metal: 'Co', estadoDeOxidacao: 3, ligantes: [{ id: 'Cl', quantidade: 2 }, { id: 'NH3', quantidade: 4 }] });
  it('cinco passos, nas regras 5 → 4 → 3 → 2 → 6', () => {
    expect(r.passos.map((p) => p.regra)).toEqual([5, 4, 3, 2, 6]);
  });
  it('o último passo é o nome inteiro', () => {
    expect(r.passos.at(-1)!.partes.map((p) => p.texto).join('')).toBe(r.nome);
  });
  it('o passo da regra 4 troca a ordem (cloro, amino → amino, cloro)', () => {
    expect(r.passos[0].partes.map((p) => p.texto)).toEqual(['cloro', 'amina']);
    expect(r.passos[1].partes.map((p) => p.texto)).toEqual(['amina', 'cloro']);
    expect(r.passos[1].novas.length).toBeGreaterThan(0);
  });
  it('número de coordenação conta a dentição: [Co(en)₃]³⁺ tem NC 6', () => {
    expect(nomeDoComplexo({ metal: 'Co', estadoDeOxidacao: 3, ligantes: [{ id: 'en', quantidade: 3 }] }).numeroDeCoordenacao).toBe(6);
  });
});

describe('controle plantado (tem de REPROVAR o modelo errado)', () => {
  it('sem a ordem alfabética, [CoCl₂(NH₃)₄]⁺ sai "diclorotetra-amino…", diferente do livro  [no site: NH₃ = "amina", decisão do Gabriel: IUPAC/SBQ]', () => {
    const c: Complexo = { metal: 'Co', estadoDeOxidacao: 3, ligantes: [{ id: 'Cl', quantidade: 2 }, { id: 'NH3', quantidade: 4 }] };
    const errado = nomeDoComplexo(c, { ordemAlfabetica: false }).nome;
    expect(errado).not.toBe('tetra-aminadiclorocobalto(III)');
    expect(errado).toBe('diclorotetra-aminacobalto(III)');
  });
  it('sem a ordem alfabética, o exemplo do Exercício 9.2c também sai errado', () => {
    const c: Complexo = { metal: 'Co', estadoDeOxidacao: 3, ligantes: [{ id: 'Br', quantidade: 4 }, { id: 'NH3', quantidade: 2 }] };
    expect(nomeDoSal(c, 'K', { ordemAlfabetica: false }).nome).not.toBe('diaminatetrabromocobaltato(III) de potássio');
  });
});

// ============================================================
// acidos-e-bases.test.ts — confere o modelo do módulo 5 contra o LIVRO.
// Livro: Miessler, Fischer e Tarr, Química Inorgânica, 5ª ed. (Pearson, 2014), cap. 6; página impressa = PDF − 15.
// Controle plantado: trocar duro↔mole de uma espécie TEM de mudar o veredito (se o teste não reprovasse, ele não protegeria nada).
// ============================================================
import { describe, expect, it } from 'vitest';
import {
  ACIDOS,
  BASES,
  ESPECIES,
  cargaDa,
  durezaAbsoluta,
  energiasDeFronteira,
  escalasComparaveis,
  especie,
  janelaDoSolvente,
  lacunaHomoLumo,
  nivelamento,
  nivelamentoEmAgua,
  parHsab,
  pKaEmAgua,
  type Especie,
} from './acidos-e-bases';

describe('classes duro/intermediário/mole: reproduzem as Tabelas 6.14 e 6.15 (Miessler, p. 202)', () => {
  const duros = ['H+', 'Li+', 'Na+', 'K+', 'Mg2+', 'Ca2+', 'Al3+', 'Cr3+', 'Fe3+', 'BF3', 'F-', 'Cl-', 'OH-', 'H2O', 'O2-', 'NH3'];
  const meios = ['Fe2+', 'Co2+', 'Ni2+', 'Cu2+', 'Zn2+', 'Br-', 'py', 'NO2-'];
  const moles = ['Cu+', 'Ag+', 'Au+', 'Cd2+', 'Hg2+', 'Pd2+', 'Pt2+', 'I-', 'S2-', 'CN-', 'CO', 'PR3', 'R2S'];
  for (const id of duros) it(`${id} é duro (Tab. 6.14/6.15, p. 202)`, () => expect(especie(id)?.classe_hsab).toBe('duro'));
  for (const id of meios) it(`${id} é intermediário, coluna "de fronteira" (Tab. 6.14/6.15, p. 202)`, () => expect(especie(id)?.classe_hsab).toBe('intermediario'));
  for (const id of moles) it(`${id} é mole (Tab. 6.14/6.15, p. 202)`, () => expect(especie(id)?.classe_hsab).toBe('mole'));
  it('toda espécie do JSON está em uma dessas listas (nenhuma sobra sem teste)', () => {
    expect(duros.length + meios.length + moles.length).toBe(ESPECIES.length);
  });
  it('papéis: 22 ácidos e 15 bases... conferidos pela própria lista', () => {
    expect(ACIDOS.every((a) => a.papel === 'acido')).toBe(true);
    expect(BASES.every((b) => b.papel === 'base')).toBe(true);
    expect(ACIDOS.length + BASES.length).toBe(ESPECIES.length);
  });
});

describe('parHsab: a regra duro–duro / mole–mole', () => {
  it('Li⁺ com F⁻: duro–duro, favorável (LiF é o haleto de lítio menos solúvel, p. 199–200)', () => {
    expect(parHsab('Li+', 'F-').veredito).toBe('favoravel');
  });
  it('Ag⁺ com I⁻: mole–mole, favorável (AgI é o haleto de prata menos solúvel, Ksp 8,3×10⁻¹⁷, p. 199–200)', () => {
    const r = parHsab('Ag+', 'I-');
    expect(r.favoravel).toBe(true);
    expect(r.veredito).toBe('favoravel');
  });
  it('Ag⁺ com F⁻: mole–duro, desfavorável (AgF é solúvel, Ksp 205, p. 199–200)', () => {
    const r = parHsab('Ag+', 'F-');
    expect(r.favoravel).toBe(false);
    expect(r.veredito).toBe('desfavoravel');
  });
  it('Hg²⁺ com S²⁻ é favorável e Al³⁺ com O²⁻ é favorável (Tab. 6.14/6.15, p. 202)', () => {
    expect(parHsab('Hg2+', 'S2-').veredito).toBe('favoravel');
    expect(parHsab('Al3+', 'O2-').veredito).toBe('favoravel');
  });
  it('Hg²⁺ com O²⁻ é desfavorável (mole–duro); o livro compara S²⁻ "mais mole que O²⁻" (p. 202)', () => {
    expect(parHsab('Hg2+', 'O2-').veredito).toBe('desfavoravel');
  });
  it('H⁺ com OH⁻ é duro–duro (Exemplo 6.4, p. 202)', () => {
    expect(parHsab('H+', 'OH-').favoravel).toBe(true);
  });
  it('intermediário nunca é "errado": Zn²⁺, Ni²⁺, Cu²⁺ (p. 201) com qualquer base → "depende"', () => {
    for (const a of ['Zn2+', 'Ni2+', 'Cu2+', 'Fe2+', 'Co2+']) {
      for (const b of BASES) {
        const r = parHsab(a, b);
        expect(r.veredito).toBe('depende');
        expect(r.favoravel).toBe(false);
      }
    }
  });
  it('base de fronteira (Br⁻, piridina, NO₂⁻) também dá "depende" (Tab. 6.14, p. 202)', () => {
    for (const b of ['Br-', 'py', 'NO2-']) for (const a of ACIDOS) expect(parHsab(a, b).veredito).toBe('depende');
  });
  it('as ressalvas do livro viajam com o par: Cl⁻ (p. 201) e Fe³⁺ (p. 201)', () => {
    expect(parHsab('Na+', 'Cl-').ressalvas.some((t) => t.includes('p. 201'))).toBe(true);
    expect(parHsab('Fe3+', 'F-').ressalvas.length).toBe(1);
    expect(parHsab('Na+', 'F-').ressalvas.length).toBe(0);
  });
  it('simetria da regra: para toda combinação sem intermediário, favorável ⇔ mesma classe', () => {
    for (const a of ACIDOS) for (const b of BASES) {
      if (a.classe_hsab === 'intermediario' || b.classe_hsab === 'intermediario') continue;
      expect(parHsab(a, b).favoravel).toBe(a.classe_hsab === b.classe_hsab);
    }
  });
  it('papel trocado é erro (base no lugar do ácido)', () => {
    expect(() => parHsab('F-', 'Li+')).toThrow();
  });

  // CONTROLE PLANTADO: se Ag⁺ fosse "duro", o par Ag⁺ + I⁻ passaria a ser desfavorável. O teste tem de ver a diferença.
  it('controle plantado: trocar Ag⁺ de mole para duro INVERTE o veredito com I⁻', () => {
    const real = especie('Ag+')!;
    const trocado: Especie = { ...real, classe_hsab: 'duro' };
    expect(parHsab(real, 'I-').veredito).toBe('favoravel');
    expect(parHsab(trocado, 'I-').veredito).toBe('desfavoravel');
    expect(parHsab(trocado, 'F-').veredito).toBe('favoravel');
  });
  it('controle plantado: trocar F⁻ de duro para mole inverte Li⁺ + F⁻', () => {
    const f = { ...especie('F-')!, classe_hsab: 'mole' as const };
    expect(parHsab('Li+', f).veredito).toBe('desfavoravel');
  });
});

describe('cargaDa: lê a carga do sobrescrito', () => {
  it('H⁺ +1, Mg²⁺ +2, Al³⁺ +3, F⁻ −1, O²⁻ −2, NO₂⁻ −1, BF₃ 0', () => {
    expect(cargaDa('H⁺')).toBe(1);
    expect(cargaDa('Mg²⁺')).toBe(2);
    expect(cargaDa('Al³⁺')).toBe(3);
    expect(cargaDa('F⁻')).toBe(-1);
    expect(cargaDa('O²⁻')).toBe(-2);
    expect(cargaDa('NO₂⁻')).toBe(-1);
    expect(cargaDa('BF₃')).toBe(0);
  });
});

describe('janelaDoSolvente: 0 até o pKíon do próprio solvente (Tab. 6.2, p. 169)', () => {
  const casos: [string, number][] = [
    ['H2SO4', 3.4],
    ['H2O', 14.0],
    ['CH3COOH', 14.45],
    ['CH3OH', 16.6],
    ['NH3', 27],
    ['CH3CN', 34.4],
  ];
  for (const [id, pk] of casos) it(`${id}: janela de 0 a ${pk} (Tab. 6.2, p. 169)`, () => {
    expect(janelaDoSolvente(id)).toEqual({ solvente: id, min: 0, max: pk, aproximada: false });
  });
  it('HF: pKíon "~12" é aproximado (Tab. 6.2, p. 169)', () => {
    expect(janelaDoSolvente('HF')).toMatchObject({ max: 12, aproximada: true });
  });
  it('apróticos (THF, éter, hidrocarbonetos) não têm janela (p. 170–171)', () => {
    for (const id of ['THF', 'Et2O', 'hidrocarbonetos']) expect(janelaDoSolvente(id)).toBeNull();
  });
  it('escalas só se comparam dentro do mesmo solvente (p. 170–171)', () => {
    expect(escalasComparaveis('H2O', 'H2O')).toBe(true);
    expect(escalasComparaveis('H2O', 'NH3')).toBe(false);
  });
  // CONTROLE PLANTADO: a janela da amônia NÃO é a da água
  it('controle plantado: a janela da NH₃ (27) é diferente da da água (14); trocá-las reprovaria', () => {
    expect(janelaDoSolvente('NH3')!.max).not.toBe(janelaDoSolvente('H2O')!.max);
  });
});

describe('nivelamento: o solvente corta a escala (p. 170–171)', () => {
  it('em água, HClO₄ (CRC: pKa −1,6; p. 8-45) é nivelado e "vira" H₃O⁺', () => {
    expect(pKaEmAgua('HClO4')).toBe(-1.6);
    const r = nivelamentoEmAgua('HClO4')!;
    expect(r.estado).toBe('nivelado');
    expect(r.vira).toBe('H₃O⁺');
  });
  it('em água, HSCN (CRC: −1,8) e HClO₃ (Miessler, p. 181: −1) são nivelados', () => {
    expect(nivelamentoEmAgua('HSCN')!.estado).toBe('nivelado');
    expect(nivelamentoEmAgua('HClO3')!.estado).toBe('nivelado');
  });
  it('H₂SO₄, 1ª ionização: o livro dá "<0" (p. 181) → nivelado; HCl e HNO₃ nivelados pelo livro (p. 171) mesmo sem pKa', () => {
    expect(nivelamentoEmAgua('H2SO4')!.estado).toBe('nivelado');
    expect(nivelamentoEmAgua('HCl')!.estado).toBe('nivelado');
    expect(nivelamentoEmAgua('HNO3')!.estado).toBe('nivelado');
  });
  it('em água, HBF₄ (0,5), HSO₄⁻ (1,99), H₃PO₄ (2,16), HF (3,2) ficam dentro da janela: diferenciados (CRC, p. 8-44 e 8-45)', () => {
    for (const id of ['HBF4', 'HSO4-', 'H3PO4', 'HF']) expect(nivelamentoEmAgua(id)!.estado).toBe(id === 'HF' ? 'diferenciado' : 'diferenciado');
  });
  it('HCN (9,21) é diferenciado e a própria água (13,995) ainda cabe na janela 0–14', () => {
    expect(nivelamentoEmAgua('HCN')!.estado).toBe('diferenciado');
    expect(nivelamentoEmAgua('H2O')!.estado).toBe('diferenciado');
  });
  it('um ácido de pKa 20 não ioniza em água (fora da janela, p. 170)', () => {
    expect(nivelamento('H2O', 20).estado).toBe('nao-ioniza');
  });
  it('em amônia líquida, o NH₄⁺ é o ácido que nivela (p. 170) e um ácido de pKa 20 ainda é diferenciado', () => {
    expect(nivelamento('NH3', -2).vira).toBe('NH₄⁺');
    expect(nivelamento('NH3', 20).estado).toBe('diferenciado');
  });
  it('solventes apróticos não nivelam (p. 171)', () => {
    expect(nivelamento('THF', -5).estado).toBe('sem-nivelamento');
  });
  it('ácidos sem número e sem dito do livro ficam sem veredito (nada inventado)', () => {
    expect(nivelamentoEmAgua('HBr')).toBeNull();
  });
  // CONTROLE PLANTADO: o mesmo pKa 20 muda de estado conforme o solvente
  it('controle plantado: pKa 20 é "não ioniza" na água e "diferenciado" na amônia; se o modelo ignorasse o solvente, reprovaria', () => {
    expect(nivelamento('H2O', 20).estado).not.toBe(nivelamento('NH3', 20).estado);
  });
});

describe('orbitais de fronteira: HOMO = −I e LUMO = −A (Fig. 6.15 e Tab. 6.16, p. 204–205)', () => {
  it('NH₃: I = 10,7 e A = −5,6 → HOMO −10,7 e LUMO +5,6 eV', () => {
    expect(energiasDeFronteira('NH3')).toEqual({ homo: -10.7, lumo: 5.6 });
  });
  it('dureza absoluta bate com a tabela: Li⁺ 35,12; F⁻ 7,01; I⁻ 3,70 eV (p. 205)', () => {
    expect(durezaAbsoluta('Li+')).toBeCloseTo(35.12, 1);
    expect(durezaAbsoluta('F-')).toBeCloseTo(7.01, 1);
    expect(durezaAbsoluta('I-')).toBeCloseTo(3.7, 1);
  });
  it('duro–duro (Li⁺/F⁻) tem lacuna HOMO–LUMO muito maior que mole–mole (Au⁺/I⁻), como na Fig. 6.15 (p. 204)', () => {
    const duro = lacunaHomoLumo('Li+', 'F-')!;
    const mole = lacunaHomoLumo('Au+', 'I-')!;
    expect(duro).toBeCloseTo(12.03, 1);
    expect(mole).toBeCloseTo(1.22, 1);
    expect(duro).toBeGreaterThan(mole);
  });
  it('espécie sem I e A na tabela não tem fronteira (nada inventado)', () => {
    expect(energiasDeFronteira('Ag+')).toBeNull();
    expect(lacunaHomoLumo('Ag+', 'I-')).toBeNull();
  });
  // CONTROLE PLANTADO: com duro e mole trocados, a ordem das lacunas inverte; o teste tem de perceber
  it('controle plantado: cruzar as classes (Li⁺/I⁻ e Au⁺/F⁻) NÃO reproduz a lacuna do par do mesmo tipo', () => {
    expect(lacunaHomoLumo('Li+', 'I-')!).toBeLessThan(lacunaHomoLumo('Li+', 'F-')!);
    expect(lacunaHomoLumo('Au+', 'F-')!).toBeGreaterThan(lacunaHomoLumo('Au+', 'I-')!);
  });
});

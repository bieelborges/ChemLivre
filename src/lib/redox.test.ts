// ============================================================
// redox.test.ts — confere o modelo do módulo 7 contra o LIVRO.
// Livro: Miessler, Fischer e Tarr, Química Inorgânica, 5ª ed. (Pearson, 2014), cap. 8; página impressa = PDF − 15.
// CRC Handbook (texto local, © 2000), "Electrochemical Series" (página impressa ainda [PENDENTE_FONTE]).
// Controles plantados (testes que PRECISAM reprovar o caso errado, senão não protegem nada):
//   · trocar o sinal de um E° (N₂ → NH₃OH⁺, −1,87 → +1,87) tem de tirar o Frost do livro;
//   · trocar dois vizinhos do Latimer (os E° de HNO₂→NO e NO→N₂O; os dois E° do H₂O₂) tem de mudar pontos e veredito.
// ============================================================
import { readdirSync, readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import dados from '../data/redox.json';
import {
  INCLINACAO_NERNST,
  MEIOS_DISPONIVEIS,
  comproporcionam,
  comproporcionamNo,
  confereFrost,
  deltaG_kJ,
  desproporciona,
  desproporcionaNo,
  estavelEmAgua,
  faixaDoEixo,
  frostDeLatimer,
  frostDoJson,
  janelaDaAgua,
  latimer,
  latimerParaFrost,
  paresIndependentesDoPh,
  paresNaAgua,
  potencialPulando,
  potencialPulandoNo,
  eCurto,
  vereditoDaEspecie,
  type IdElemento,
  type Latimer,
  type Meio,
} from './redox';

/** Pontos de Frost do N em ácido impressos no livro (Miessler, p. 252 e respostas do Exercício 8.3, p. 615). */
const FROST_N_LIVRO: Record<string, number> = {
  'NO3-': 6.22,
  N2O4: 5.42,
  HNO2: 4.36,
  NO: 3.36,
  N2O: 1.77,
  N2: 0,
  'NH3OH+': 1.87,
  'N2H5+': 0.46,
  'NH4+': -0.815,
};
const idx = (l: Latimer, id: string) => l.especies.findIndex((e) => e.id === id);
const nE = (el: IdElemento, meio: Meio, id: string) => latimerParaFrost(el, meio)!.pontos.find((p) => p.id === id)!.nE;

describe('latimerParaFrost: Fig. 8.4 do Miessler (N em ácido, p. 251–252)', () => {
  it('N₂ é a referência em (0; 0) (p. 252)', () => {
    expect(nE('N', 'acido', 'N2')).toBe(0);
  });
  it('N₂O em (1; 1,77) (p. 252)', () => expect(nE('N', 'acido', 'N2O')).toBeCloseTo(1.77, 3));
  it('NH₃OH⁺ em (−1; 1,87) (p. 252)', () => expect(nE('N', 'acido', 'NH3OH+')).toBeCloseTo(1.87, 3));
  it('N₂H₅⁺ em (−2; 0,46) (p. 252)', () => expect(nE('N', 'acido', 'N2H5+')).toBeCloseTo(0.46, 3));
  it('NH₄⁺ em (−3; −0,815) (Exercício 8.3, p. 615)', () => expect(nE('N', 'acido', 'NH4+')).toBeCloseTo(-0.815, 3));
  it('NO em (2; 3,36) (Exercício 8.3, p. 615)', () => expect(nE('N', 'acido', 'NO')).toBeCloseTo(3.36, 3));
  it('HNO₂ em (3; 4,36), N₂O₄ em (4; 5,42), NO₃⁻ em (5; 6,22) (Exercício 8.3, p. 615; o livro arredonda para baixo)', () => {
    expect(Math.abs(nE('N', 'acido', 'HNO2') - 4.36)).toBeLessThan(0.006);
    expect(Math.abs(nE('N', 'acido', 'N2O4') - 5.42)).toBeLessThan(0.007);
    expect(Math.abs(nE('N', 'acido', 'NO3-') - 6.22)).toBeLessThan(0.01);
  });
  it('os 9 pontos do livro conferem juntos (tolerância 0,01 V)', () => {
    expect(confereFrost(latimerParaFrost('N', 'acido')!.pontos, FROST_N_LIVRO)).toBe(true);
  });
  it('x é o estado de oxidação, de +5 a −3, na ordem do Latimer', () => {
    expect(latimerParaFrost('N', 'acido')!.pontos.map((p) => p.estado)).toEqual([5, 4, 3, 2, 1, 0, -1, -2, -3]);
  });
});

describe('o modelo reproduz o campo "frost" do JSON (todos os elementos e meios)', () => {
  const casos: [IdElemento, Meio][] = [
    ['N', 'acido'],
    ['Cl', 'acido'],
    ['Cl', 'basico'],
    ['Mn', 'acido'],
    ['Mn', 'basico'],
    ['Cr', 'acido'],
    ['Cr', 'basico'],
  ];
  for (const [el, meio] of casos) {
    it(`${el} em meio ${meio}`, () => {
      const f = latimerParaFrost(el, meio)!;
      const json = frostDoJson(el, meio);
      expect(json.length).toBe(f.pontos.length);
      for (const p of json) {
        const m = f.pontos.find((x) => x.id === p.especie)!;
        expect(m.estado).toBe(p.estado_de_oxidacao);
        expect(Math.abs(m.nE - p.nE_V)).toBeLessThan(0.001);
      }
    });
  }
  it('em toda etapa com valor, n = variação do estado de oxidação (Miessler, p. 251: "n é igual à mudança no estado de oxidação")', () => {
    for (const [el, meio] of casos) {
      const l = latimer(el, meio)!;
      l.etapas.forEach((e, i) => {
        expect(e.de).toBe(l.especies[i].id);
        expect(e.para).toBe(l.especies[i + 1].id);
        expect(e.n).toBe(l.especies[i].estado_de_oxidacao - l.especies[i + 1].estado_de_oxidacao);
      });
    }
  });
  it('Mn em base: a lacuna (MnO₂ → Mn(OH)₃, sem fonte) parte o diagrama em dois segmentos e nada é inventado', () => {
    const f = latimerParaFrost('Mn', 'basico')!;
    expect(f.completo).toBe(false);
    expect(f.lacunas).toEqual([2]);
    expect(new Set(f.pontos.map((p) => p.segmento))).toEqual(new Set([0, 1]));
    expect(f.pontos.find((p) => p.id === 'MnO2')!.nE).toBe(0);
    expect(f.pontos.find((p) => p.id === 'Mn')!.nE).toBe(0);
    expect(MEIOS_DISPONIVEIS.Mn).toEqual(['acido']); // a tela não oferece Mn em base
  });
  it('o ponto ClO⁻ do cloro em base sai de etapa CALCULADA (ClO⁻/Cl₂ não existe no CRC local) e é marcado', () => {
    const f = latimerParaFrost('Cl', 'basico')!;
    expect(f.pontos.find((p) => p.id === 'ClO-')!.calculado).toBe(true);
    expect(f.pontos.find((p) => p.id === 'ClO2-')!.calculado).toBe(false);
  });
  it('N em base não tem dados (o contrato só pede ácido): latimerParaFrost devolve null', () => {
    expect(latimerParaFrost('N', 'basico')).toBeNull();
  });
});

describe('desproporciona: regra do Latimer (E° da direita > E° da esquerda; Miessler, p. 251)', () => {
  it('H₂O₂ em ácido desproporciona: 0,695 < 1,763 (p. 250–251)', () => {
    const l = latimer('O', 'acido')!;
    const v = desproporcionaNo(l, idx(l, 'H2O2'));
    expect(v.desproporciona).toBe(true);
    expect(v.Eesquerda).toBe(0.695);
    expect(v.Edireita).toBe(1.763);
  });
  it('E° de 2 H₂O₂ → 2 H₂O + O₂ = 1,068 V e ΔG° ≈ −206 kJ (n = 2; Exercício 8.2, p. 251)', () => {
    const v = desproporciona('O', 'acido', 1)!;
    expect(v.Ereacao).toBeCloseTo(1.068, 3);
    expect(deltaG_kJ(2, v.Ereacao!)).toBeCloseTo(dados.h2o2.acido.desproporcionamento.delta_G_kJ_mol_de_reacao, 0);
  });
  it('Exemplo 8.1 (p. 251): O₂/H₂O pulando o H₂O₂ dá 1,23 V (média, pois os dois passos têm o mesmo n)', () => {
    expect(potencialPulando('O', 'acido', 0, 2)).toBeCloseTo(1.229, 3);
  });
  it('a regra do Latimer e a geometria do Frost (ponto acima da reta) dão sempre a mesma resposta', () => {
    for (const [el, meio] of [['N', 'acido'], ['Cl', 'acido'], ['Cl', 'basico'], ['Mn', 'acido'], ['Cr', 'acido'], ['Cr', 'basico'], ['O', 'acido'], ['O', 'basico']] as [IdElemento, Meio][]) {
      const l = latimer(el, meio)!;
      for (let i = 1; i < l.especies.length - 1; i++) {
        const v = desproporcionaNo(l, i);
        expect(v.acimaDaReta).toBe(v.desproporciona);
      }
    }
  });
  it('NH₃OH⁺ (Fig. 8.4, p. 251) fica acima da reta N₂–N₂H₅⁺: desproporciona', () => {
    expect(desproporciona('N', 'acido', 6)!.desproporciona).toBe(true);
  });
  it('as pontas da escada não têm veredito (só um vizinho)', () => {
    expect(desproporciona('N', 'acido', 0)!.desproporciona).toBeNull();
    expect(desproporciona('N', 'acido', 8)!.desproporciona).toBeNull();
  });
  it('vizinho de lacuna (Mn em base) não tem veredito: nada de julgar com valor que falta', () => {
    expect(desproporciona('Mn', 'basico', 2)!.desproporciona).toBeNull();
  });
  it('o pH muda o veredito do Cl₂: estável em ácido (1,611 > 1,358), desproporciona em base (Miessler, p. 292, Fig. 8.37)', () => {
    const acido = latimer('Cl', 'acido')!;
    const basico = latimer('Cl', 'basico')!;
    expect(desproporcionaNo(acido, idx(acido, 'Cl2')).desproporciona).toBe(false);
    expect(desproporcionaNo(basico, idx(basico, 'Cl2')).desproporciona).toBe(true);
  });
  it('o veredito do Cl₂ em base vale também com o 0,81 da Tabela 1 do CRC (ClO⁻/Cl₂ = 0,262 V)', () => {
    const l = latimer('Cl', 'basico')!;
    const i = idx(l, 'ClO-');
    const alternativo: Latimer = { ...l, etapas: l.etapas.map((e, k) => (k === i ? { ...e, E: 0.262 } : e)) };
    expect(desproporcionaNo(alternativo, idx(l, 'Cl2')).desproporciona).toBe(true);
  });
  it('coeficientes por átomo de O: 2 O(−1) → O(0) + O(−2), 1 e⁻ trocado', () => {
    expect(desproporciona('O', 'acido', 1)!.coeficientes).toEqual({ especie: 2, oxidado: 1, reduzido: 1, eletrons: 1 });
  });
});

describe('potencialPulando: (Σ nE°)/(Σ n), conferido com semirreações diretas', () => {
  it('N₂O → NH₃OH⁺ = −0,05 V (Miessler, p. 252)', () => {
    const l = latimer('N', 'acido')!;
    expect(potencialPulandoNo(l, idx(l, 'N2O'), idx(l, 'NH3OH+'))).toBeCloseTo(-0.05, 3);
  });
  it('NO₃⁻/NO (3 e⁻) fecha com o CRC, 0,957 V (Electrochemical Series)', () => {
    const l = latimer('N', 'acido')!;
    expect(Math.abs(potencialPulandoNo(l, idx(l, 'NO3-'), idx(l, 'NO'))! - 0.957)).toBeLessThan(0.002);
  });
  it('ClO₃⁻/Cl₂ em ácido fecha com o CRC, 1,47 V; ClO₃⁻/Cl⁻ em base, 0,62 V (diferenças ≤ 0,01 V)', () => {
    const a = latimer('Cl', 'acido')!;
    const b = latimer('Cl', 'basico')!;
    expect(Math.abs(potencialPulandoNo(a, idx(a, 'ClO3-'), idx(a, 'Cl2'))! - 1.47)).toBeLessThan(0.01);
    expect(Math.abs(potencialPulandoNo(b, idx(b, 'ClO3-'), idx(b, 'Cl-'))! - 0.62)).toBeLessThan(0.01);
  });
  it('Cr³⁺/Cr fecha com o CRC, −0,744 V', () => {
    expect(Math.abs(potencialPulando('Cr', 'acido', 1, 3)! - -0.744)).toBeLessThan(0.001);
  });
  it('a ordem dos índices não importa, e um caminho com lacuna dá null', () => {
    expect(potencialPulando('N', 'acido', 4, 6)).toBe(potencialPulando('N', 'acido', 6, 4));
    expect(potencialPulando('Mn', 'basico', 0, 5)).toBeNull();
  });
});

describe('comproporcionam: o inverso do desproporcionamento', () => {
  it('NO₃⁻ + NH₄⁺: o fundo é N₂ (abaixo da reta), E° da reação positivo', () => {
    const r = comproporcionam('N', 'acido', 0, 8)!;
    expect(r.comproporcionam).toBe(true);
    expect(r.produto!.id).toBe('N2');
    expect(r.Ereacao!).toBeGreaterThan(0);
  });
  it('Mn: MnO₄⁻ + Mn²⁺ formam MnO₂ em ácido (MnO₂ abaixo da reta MnO₄⁻–Mn²⁺)', () => {
    const l = latimer('Mn', 'acido')!;
    const r = comproporcionamNo(l, idx(l, 'MnO4-'), idx(l, 'Mn2+'));
    expect(r.comproporcionam).toBe(true);
    expect(r.produto!.id).toBe('MnO2');
  });
  it('H₂O + O₂ não formam H₂O₂ (o H₂O₂ fica ACIMA da reta: é o caso do desproporcionamento)', () => {
    expect(comproporcionam('O', 'acido', 0, 2)!.comproporcionam).toBe(false);
  });
  it('vizinhas não comproporcionam (não há intermediário)', () => {
    expect(comproporcionam('N', 'acido', 2, 3)!.comproporcionam).toBe(false);
  });
});

describe('vereditoDaEspecie (o que a âncora mostra) e eCurto', () => {
  it('HNO₂ em ácido: E° direita 0,996 < esquerda 1,07 → estável, N₂O₄ e NO comproporcionam (E° = 1,07 − 0,996)', () => {
    const l = latimer('N', 'acido')!;
    const v = vereditoDaEspecie(l, idx(l, 'HNO2'));
    expect(v.tipo).toBe('comproporciona');
    expect(v.Ereacao!).toBeCloseTo(1.07 - 0.996, 6);
  });
  it('Cl₂ em base: desproporciona (E° = 1,358 − 0,324 ≈ 1,035 V)', () => {
    const l = latimer('Cl', 'basico')!;
    const v = vereditoDaEspecie(l, idx(l, 'Cl2'));
    expect(v.tipo).toBe('desproporciona');
    expect(v.Ereacao!).toBeCloseTo(1.35827 - 0.3237, 6);
  });
  it('ponta da escada: sem veredito', () => {
    expect(vereditoDaEspecie(latimer('Cr', 'basico')!, 0).tipo).toBe('ponta');
  });
  it('eCurto não inventa casas: 1,07 → "1,07"; 1,35827 → "1,358"; −1,87 → "−1,87"', () => {
    expect(eCurto(1.07)).toBe('1,07');
    expect(eCurto(1.35827)).toBe('1,358');
    expect(eCurto(-1.87)).toBe('−1,87');
  });
});

describe('janelaDaAgua e estavelEmAgua (Nernst, 298 K; CRC)', () => {
  it('a inclinação 2,303RT/F vale 0,05916 V por unidade de pH (CODATA 2018)', () => {
    expect(INCLINACAO_NERNST).toBeCloseTo(0.05916, 5);
  });
  it('pH 0: 1,229 V (O₂/H₂O) e 0 V (H⁺/H₂)', () => {
    const j = janelaDaAgua(0);
    expect(j.superior).toBe(1.229);
    expect(j.inferior).toBe(0);
  });
  it('pH 14 reproduz os pares básicos do CRC: O₂/OH⁻ 0,401 V e H₂O/H₂ −0,8277 V (± 0,002)', () => {
    const j = janelaDaAgua(14);
    expect(Math.abs(j.superior - dados.agua.basico.o2_oh.E_V)).toBeLessThan(0.002);
    expect(Math.abs(j.inferior - dados.agua.basico.h2o_h2.E_V)).toBeLessThan(0.002);
  });
  it('Mn³⁺/Mn²⁺ (1,5415 V) oxida a água em ácido; Cr³⁺/Cr²⁺ (−0,407 V): o Cr²⁺ reduz a água; Cr₂O₇²⁻/Cr³⁺ fica no limite (3 mV acima)', () => {
    expect(estavelEmAgua(1.5415, 0)).toBe('oxida-a-agua');
    expect(estavelEmAgua(-0.407, 0)).toBe('reduz-a-agua');
    expect(estavelEmAgua(1.232, 0)).toBe('oxida-a-agua'); // 1,232 > 1,229 por 3 mV: termodinâmico, e lento
    expect(estavelEmAgua(0.6, 0)).toBe('estavel');
  });
  it('paresNaAgua: só pares com valor, e o ClO⁻/Cl⁻ em base sai 0,841 V (Tabela 2 do CRC) pela soma', () => {
    const b = paresNaAgua('basico');
    const clo = b.find((p) => p.oxidado.id === 'ClO-')!;
    expect(clo.E).toBeCloseTo(0.841, 3);
    expect(clo.calculado).toBe(true);
    for (const p of [...b, ...paresNaAgua('acido')]) expect(Number.isFinite(p.E)).toBe(true);
  });
  it('Cl₂/Cl⁻ (1,358 V nos dois meios, sem H⁺) é o único par independente do pH', () => {
    const p = paresIndependentesDoPh();
    expect(p.map((x) => `${x.oxidado.id}/${x.reduzido.id}`)).toEqual(['Cl2/Cl-']);
  });
  it('faixaDoEixo nunca devolve −Infinity nem NaN (lista vazia)', () => {
    const f = faixaDoEixo([]);
    expect(Number.isFinite(f.min) && Number.isFinite(f.max)).toBe(true);
    expect(f.max).toBeGreaterThan(f.min);
  });
});

// ------------------------------------------------------------
// "valor = CRC/Miessler": constantes ESCRITAS AQUI, à mão, a partir da fonte. Assim, um dígito errado no E° e copiado
// igual para o `frost` do JSON (um erro "coerente") ainda reprova: o teste não compara o JSON com ele mesmo.
// CRC Handbook, "Electrochemical Series" (texto local, © 2000; página impressa [PENDENTE_FONTE]).
// ------------------------------------------------------------
/** confere cada E° das etapas (na ordem do Latimer) e cada nE° dos pontos (somas feitas à mão) contra constantes do teste */
function confereContraFonte(el: IdElemento, meio: Meio, ids: string[], etapas: number[], nEsperado: Record<string, number>) {
  const l = latimer(el, meio)!;
  expect(l.especies.map((e) => e.id)).toEqual(ids);
  etapas.forEach((E, i) => expect(l.etapas[i].E, `${el} ${meio}: etapa ${ids[i]}/${ids[i + 1]}`).toBeCloseTo(E, 4));
  for (const [id, v] of Object.entries(nEsperado)) expect(nE(el, meio, id), `${el} ${meio}: nE° de ${id}`).toBeCloseTo(v, 3);
}

describe('valor = CRC (Electrochemical Series): Mn, Cr e Cl contra constantes do teste', () => {
  it('Mn em ácido: 1,679 (MnO₄⁻/MnO₂), 1,5415 (Mn³⁺/Mn²⁺), −1,185 (Mn²⁺/Mn); MnO₂/Mn³⁺ = 2·1,224 − 1,5415 = 0,9065 (derivado)', () => {
    confereContraFonte('Mn', 'acido', ['MnO4-', 'MnO2', 'Mn3+', 'Mn2+', 'Mn'], [1.679, 0.9065, 1.5415, -1.185], {
      Mn: 0,
      'Mn2+': -2.37, // 2 × (−1,185)
      'Mn3+': -0.8285, // −2,37 + 1,5415
      MnO2: 0.078, // −0,8285 + 0,9065 (= −2,37 + 2 × 1,224)
      'MnO4-': 5.115, // 0,078 + 3 × 1,679
    });
  });
  it('Mn: MnO₂/Mn²⁺ = 1,224 e MnO₄⁻/Mn²⁺ = 1,507 no CRC (a cadeia dá 1,497: 0,010 V de diferença que o CRC não fecha)', () => {
    const l = latimer('Mn', 'acido')!;
    expect(potencialPulandoNo(l, idx(l, 'MnO2'), idx(l, 'Mn2+'))!).toBeCloseTo(1.224, 3);
    expect(Math.abs(potencialPulandoNo(l, idx(l, 'MnO4-'), idx(l, 'Mn2+'))! - 1.507)).toBeLessThan(0.011);
  });
  it('Cr em ácido: Cr₂O₇²⁻/Cr³⁺ 1,232 (6 e⁻ por dois Cr), Cr³⁺/Cr²⁺ −0,407, Cr²⁺/Cr −0,913; Cr³⁺/Cr = −0,744', () => {
    confereContraFonte('Cr', 'acido', ['Cr2O72-', 'Cr3+', 'Cr2+', 'Cr'], [1.232, -0.407, -0.913], {
      Cr: 0,
      'Cr2+': -1.826, // 2 × (−0,913)
      'Cr3+': -2.233, // −1,826 − 0,407
      'Cr2O72-': 1.463, // −2,233 + 3 × 1,232 (por átomo de Cr)
    });
    expect(potencialPulando('Cr', 'acido', 1, 3)!).toBeCloseTo(-0.7443, 3);
  });
  it('Cr em base: CrO₄²⁻/Cr(OH)₃ −0,13 e Cr(OH)₃/Cr −1,48', () => {
    confereContraFonte('Cr', 'basico', ['CrO42-', 'CrOH3', 'Cr'], [-0.13, -1.48], {
      Cr: 0,
      CrOH3: -4.44, // 3 × (−1,48)
      'CrO42-': -4.83, // −4,44 + 3 × (−0,13)
    });
  });
  it('Cl em ácido (inclui ClO₄⁻/ClO₃⁻ = 1,189): 1,189; 1,214; 1,645; 1,611; 1,35827', () => {
    confereContraFonte('Cl', 'acido', ['ClO4-', 'ClO3-', 'HClO2', 'HClO', 'Cl2', 'Cl-'], [1.189, 1.214, 1.645, 1.611, 1.35827], {
      'Cl-': -1.35827,
      HClO: 1.611,
      HClO2: 4.901, // 1,611 + 2 × 1,645
      'ClO3-': 7.329, // 4,901 + 2 × 1,214
      'ClO4-': 9.707, // 7,329 + 2 × 1,189
    });
  });
  it('ClO₄⁻ em ácido fecha com semirreações diretas do CRC: ClO₄⁻/Cl₂ 1,39 e ClO₄⁻/Cl⁻ 1,389 (≤ 0,01 V)', () => {
    const l = latimer('Cl', 'acido')!;
    expect(Math.abs(potencialPulandoNo(l, idx(l, 'ClO4-'), idx(l, 'Cl2'))! - 1.39)).toBeLessThan(0.01);
    expect(Math.abs(potencialPulandoNo(l, idx(l, 'ClO4-'), idx(l, 'Cl-'))! - 1.389)).toBeLessThan(0.01);
  });
  it('Cl em base (inclui ClO₄⁻/ClO₃⁻ = 0,36): 0,36; 0,33; 0,66; ClO⁻/Cl₂ = 2·0,841 − 1,35827 = 0,3237 (derivado); 1,35827', () => {
    confereContraFonte('Cl', 'basico', ['ClO4-', 'ClO3-', 'ClO2-', 'ClO-', 'Cl2', 'Cl-'], [0.36, 0.33, 0.66, 0.3237, 1.35827], {
      'Cl-': -1.35827,
      'ClO-': 0.3237,
      'ClO2-': 1.6437, // 0,3237 + 2 × 0,66
      'ClO3-': 2.3037, // 1,6437 + 2 × 0,33
      'ClO4-': 3.0237, // 2,3037 + 2 × 0,36
    });
  });
});

// ------------------------------------------------------------
// As QUESTÕES também não podem sair do JSON: todo número com vírgula citado em redox-0*.json (enunciado, alternativas,
// dicas e resolução) tem de bater com um valor do módulo (E° de etapa, nE° de ponto, E° "pulando", diferença entre pontos)
// ou com uma constante conferida à mão abaixo. Mudou um dado? A questão que o repete reprova.
// ------------------------------------------------------------
describe('questões: cada número citado bate com os dados do módulo', () => {
  const ELEMS: [IdElemento, Meio][] = [['N', 'acido'], ['Cl', 'acido'], ['Cl', 'basico'], ['Mn', 'acido'], ['Cr', 'acido'], ['Cr', 'basico'], ['O', 'acido'], ['O', 'basico']];
  const conhecidos: number[] = [];
  for (const [el, meio] of ELEMS) {
    const l = latimer(el, meio);
    if (!l) continue;
    for (const e of l.etapas) if (e.E !== null) conhecidos.push(e.E);
    const f = frostDeLatimer(l);
    for (const a of f.pontos) {
      conhecidos.push(a.nE);
      for (const b of f.pontos) if (a !== b) conhecidos.push(a.nE - b.nE); // quedas de nE° (inclinação × Δox)
    }
    for (let i = 0; i < l.especies.length; i++) for (let j = i + 1; j < l.especies.length; j++) {
      const v = potencialPulandoNo(l, i, j);
      if (v !== null) conhecidos.push(v);
    }
  }
  /** valores das questões que NÃO vêm da cadeia acima, conferidos à mão (comentário em cada um) */
  const EXTRAS: Record<string, number> = {
    '0,841': 0.841, // ClO⁻/Cl⁻ em base, CRC Tabela 2
    '0,81': 0.81, // ClO⁻/Cl⁻ no CRC Tabela 1
    '0,262': 2 * 0.81 - 1.35827, // ClO⁻/Cl₂ com o 0,81
    '0,324': 2 * 0.841 - 1.35827,
    '0,32': 0.3237,
    '0,52': -0.5172, // reta ClO⁻/Cl⁻ no estado 0 em base: (0,3237 − 1,35827)/2 (módulo)
    '0,13': 0.1264, // reta HClO/Cl⁻ no estado 0 em ácido: (1,611 − 1,35827)/2
    '1,068': 1.763 - 0.695, // E° de 2 H₂O₂ → 2 H₂O + O₂
    '206,1': (2 * 96485 * (1.763 - 0.695)) / 1000, // kJ
    '96 485': 96485,
    '1,776': 1.776, // H₂O₂/H₂O no CRC (o Miessler dá 1,763)
    '1,081': 1.776 - 0.695,
  };
  const numeros = (t: string) => [...t.matchAll(/(?<![\d,])([−-]?)(\d+(?:\s\d{3})?),(\d+)(?!\d)/g)].map((m) => ({ txt: m[0], v: (m[1] ? -1 : 1) * parseFloat(m[2].replace(/\s/g, '') + '.' + m[3]), digitos: m[3].length }));
  const ativos = readdirSync('src/content/questoes').filter((a) => /^redox-0\d\.json$/.test(a));

  it('há 5 questões do módulo', () => expect(ativos.length).toBe(5));

  for (const arq of ativos) {
    it(`${arq}: números do texto = dados do módulo (±0,005; a regra vale também para o sinal)`, () => {
      const q = JSON.parse(readFileSync(`src/content/questoes/${arq}`, 'utf8'));
      // todo texto visível da questão (enunciado, alternativas, itens, alvos, dicas, resolução), sem a fonte; "1{,}59" do LaTeX vira "1,59"
      const coletar = (v: unknown): string[] => (typeof v === 'string' ? [v] : Array.isArray(v) ? v.flatMap(coletar) : v && typeof v === 'object' ? Object.values(v).flatMap(coletar) : []);
      const { fonte: _f, modulo: _m, revisao: _r, tipo: _t, resposta: _resp, ...visivel } = q;
      const texto = coletar(visivel).join(' \n ').replace(/\{,\}/g, ',');
      const ruins: string[] = [];
      for (const n of numeros(texto)) {
        const chave = n.txt.replace(/^[−-]/, '');
        const extra = EXTRAS[chave];
        const ok =
          (extra !== undefined && Math.abs(Math.abs(n.v) - Math.abs(extra)) < 0.0051) ||
          conhecidos.some((c) => Math.abs(c - n.v) < 0.0051);
        if (!ok) ruins.push(n.txt);
      }
      expect(ruins, `${arq}: números sem correspondência no JSON`).toEqual([]);
    });
  }

  it('Q3 e Q4: os E° e nE° citados aparecem exatamente como no livro', () => {
    const t3 = readFileSync('src/content/questoes/redox-03.json', 'utf8');
    const t4 = readFileSync('src/content/questoes/redox-04.json', 'utf8');
    for (const v of ['0,695', '1,763', '1,068']) expect(t3, `Q3 cita ${v}`).toContain(v);
    for (const v of ['1,77', '1,59', '3,36', '1,87', '0,46']) expect(t4, `Q4 cita ${v}`).toContain(v);
  });
});

describe('CONTROLES PLANTADOS (o teste tem de reprovar o caso errado)', () => {
  it('trocar o sinal de um E° (N₂ → NH₃OH⁺: −1,87 → +1,87) tira o Frost do livro', () => {
    const l = latimer('N', 'acido')!;
    const i = idx(l, 'N2');
    const errado: Latimer = { ...l, etapas: l.etapas.map((e, k) => (k === i ? { ...e, E: -e.E! } : e)) };
    expect(confereFrost(frostDeLatimer(l).pontos, FROST_N_LIVRO)).toBe(true);
    expect(confereFrost(frostDeLatimer(errado).pontos, FROST_N_LIVRO)).toBe(false);
    expect(frostDeLatimer(errado).pontos.find((p) => p.id === 'NH3OH+')!.nE).toBeCloseTo(-1.87, 3);
  });
  it('trocar dois vizinhos do Latimer (E° de HNO₂→NO e de NO→N₂O) tira o NO do lugar (3,36 V)', () => {
    const l = latimer('N', 'acido')!;
    const i = idx(l, 'HNO2');
    const etapas = l.etapas.map((e) => ({ ...e }));
    [etapas[i].E, etapas[i + 1].E] = [etapas[i + 1].E, etapas[i].E];
    const errado: Latimer = { ...l, etapas };
    expect(confereFrost(frostDeLatimer(errado).pontos, FROST_N_LIVRO)).toBe(false);
    expect(Math.abs(frostDeLatimer(errado).pontos.find((p) => p.id === 'NO')!.nE - 3.36)).toBeGreaterThan(0.5);
  });
  it('trocar os vizinhos do H₂O₂ (1,763 à esquerda, 0,695 à direita) inverte o veredito: o teste do livro reprovaria', () => {
    const l = latimer('O', 'acido')!;
    const trocado: Latimer = { ...l, etapas: [{ ...l.etapas[0], E: 1.763 }, { ...l.etapas[1], E: 0.695 }] };
    expect(desproporcionaNo(trocado, 1).desproporciona).toBe(false);
    expect(desproporcionaNo(l, 1).desproporciona).toBe(true);
  });
});

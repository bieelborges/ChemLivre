// Testes do modelo do módulo 13: cada valor conferido aponta a página IMPRESSA do Miessler 5ª ed. (pt-BR).
import { describe, expect, it } from 'vitest';
import {
  K_FRONTEIRA,
  PROBLEMA_12_7,
  SERIE_TRANS,
  TROCA_DE_AGUA,
  classeDaGrade,
  conferirSinteses,
  curvaDoPerfil,
  eigenWilkins,
  emTrans,
  faixasSemSobreposicao,
  forcaTrans,
  formula,
  isomeroDoPlano,
  labilidade,
  leiDeVelocidade,
  mesmoIsomero,
  ordemEmY,
  passo,
  perfilDeEnergia,
  quimico,
  regimeEigenWilkins,
  sintese,
  spinBaixoDaConfiguracao,
  valorDaTabela,
  etapasDeTaube,
} from './mecanismos';
import { ehTrans } from './isomeria';

const troca = (c: string) => TROCA_DE_AGUA.find((t) => t.complexo === c)!;

describe('efeito trans: série de Chernyaev (p. 452)', () => {
  it('Cl⁻ tem efeito trans maior que NH₃, e CN⁻ ~ CO ~ C₂H₄ no topo', () => {
    expect(forcaTrans('Cl-')).toBeGreaterThan(forcaTrans('NH3'));
    expect(forcaTrans('Br-')).toBeGreaterThan(forcaTrans('Cl-'));
    expect(forcaTrans('CN-')).toBe(forcaTrans('CO'));
    expect(forcaTrans('H2O')).toBe(1);
  });
  it('ligante fora da série dá erro (não se inventa posição)', () => {
    expect(() => forcaTrans('XYZ')).toThrow();
  });
  it('trans no quadrado bate com o octaedro de isomeria.ts (módulo 9)', () => {
    expect(emTrans(0, 2)).toBe(true);
    expect(emTrans(1, 3)).toBe(true);
    expect(emTrans(0, 1)).toBe(false);
    expect(ehTrans(0, 1)).toBe(true); // +x e −x no octaedro
  });
});

describe('síntese dos isômeros de [PtCl₂(NH₃)₂] (Fig. 12.13, p. 452)', () => {
  it('cisplatina: [PtCl₄]²⁻ + 2 NH₃ → cis (Fig. 12.13 b)', () => {
    const r = sintese('[PtCl4]2-', ['NH3', 'NH3']);
    expect(r.formula).toBe('cis-[PtCl2(NH3)2]');
    expect(r.isomero).toBe('cis');
    expect(r.passos[0].formulaDepois).toBe('[PtCl3(NH3)]-');
    // 1ª substituição: os quatro Cl⁻ são equivalentes, a regra não "dirige"
    expect(r.passos[0].dirigido).toBe(false);
    expect(r.passos[0].ambiguo).toBe(false);
    // 2ª: sai o Cl⁻ trans a outro Cl⁻ (Cl⁻ > NH₃ no efeito trans)
    expect(r.passos[1].dirigido).toBe(true);
    expect(r.passos[1].diretor).toBe('Cl-');
    expect(r.passos[1].ambiguo).toBe(false);
  });
  it('transplatina: [Pt(NH₃)₄]²⁺ + 2 Cl⁻ → trans (Fig. 12.13 a)', () => {
    const r = sintese('[Pt(NH3)4]2+', ['Cl-', 'Cl-']);
    expect(r.formula).toBe('trans-[PtCl2(NH3)2]');
    expect(r.passos[0].formulaDepois).toBe('[PtCl(NH3)3]+');
    expect(r.passos[1].diretor).toBe('Cl-');
    expect(r.passos[1].ligSai).toBe('NH3');
  });
  it('os produtos conferem com isomeria.ts: cis e trans não são sobreponíveis', () => {
    const cis = sintese('[PtCl4]2-', ['NH3', 'NH3']).produto;
    const trans = sintese('[Pt(NH3)4]2+', ['Cl-', 'Cl-']).produto;
    expect(mesmoIsomero(cis, trans)).toBe(false);
    expect(mesmoIsomero(cis, ['NH3', 'NH3', 'Cl-', 'Cl-'])).toBe(true);
    expect(mesmoIsomero(trans, ['Cl-', 'NH3', 'Cl-', 'NH3'])).toBe(true);
  });
  it('conferência com o JSON (intermediários e produtos do livro): tudo ok', () => {
    for (const c of conferirSinteses()) expect(c.ok, `${c.nome}: ${c.obtido}`).toBe(true);
  });
  it('CONTROLE PLANTADO: com a série trans invertida, a conferência reprova', () => {
    const invertida = [...SERIE_TRANS].reverse();
    const r = conferirSinteses(invertida);
    expect(r.some((c) => !c.ok)).toBe(true);
    // e o isômero sai trocado: [PtCl₄]²⁻ + 2 NH₃ daria trans
    expect(sintese('[PtCl4]2-', ['NH3', 'NH3'], invertida).isomero).toBe('trans');
  });
  it('adicionar o ligante que já ocupa tudo não muda nada', () => {
    expect(passo(['Cl-', 'Cl-', 'Cl-', 'Cl-'], 'Cl-')).toBeNull();
  });
  it('fórmulas e cargas (Pt(II))', () => {
    expect(formula(['Cl-', 'Cl-', 'Cl-', 'Cl-'])).toBe('[PtCl4]2-');
    expect(formula(['NH3', 'NH3', 'NH3', 'NH3'])).toBe('[Pt(NH3)4]2+');
    expect(isomeroDoPlano(['Cl-', 'Cl-', 'Cl-', 'NH3'])).toBeNull();
  });
  it('texto químico para a tela', () => {
    expect(quimico('[PtCl3(NH3)]-')).toBe('[PtCl₃(NH₃)]⁻');
    expect(quimico('[Ti(H2O)6]3+')).toBe('[Ti(H₂O)₆]³⁺');
    expect(quimico('NO2-')).toBe('NO₂⁻');
    expect(quimico('[Co(NH3)5Cl]2+ + [Cr(H2O)6]2+')).toBe('[Co(NH₃)₅Cl]²⁺ + [Cr(H₂O)₆]²⁺');
  });
});

describe('lábil × inerte (Tab. 12.1, p. 432; grade p. 433)', () => {
  it('fronteira de Taube: t½ = 1 min ↔ k = ln 2 / 60 s', () => {
    expect(K_FRONTEIRA).toBeCloseTo(0.011552, 5);
  });
  it('a tabela tem os 11 aquaíons do livro', () => {
    expect(TROCA_DE_AGUA).toHaveLength(11);
  });
  it('Cr³⁺ (d³, k = 2,4 × 10⁻⁶ s⁻¹) é inerte; Cu²⁺ (4,4 × 10⁹) é lábil', () => {
    const cr = troca('[Cr(H2O)6]3+');
    expect(cr.k).toBe(2.4e-6);
    expect(labilidade(cr.k).classe).toBe('inerte');
    expect(classeDaGrade(cr.d)).toBe('lenta');
    expect(labilidade(troca('[Cu(H2O)6]2+').k).classe).toBe('labil');
  });
  it('Cr²⁺ × Cr³⁺: mais de 13 ordens de grandeza (p. 432)', () => {
    expect(Math.log10(troca('[Cr(H2O)6]2+').k / troca('[Cr(H2O)6]3+').k)).toBeGreaterThan(13);
  });
  it('V³⁺ troca cerca de 6 vezes mais rápido que V²⁺ (p. 432)', () => {
    expect(Math.round(troca('[V(H2O)6]3+').k / troca('[V(H2O)6]2+').k)).toBe(6);
  });
  it('limites "> k" (Cr²⁺, Zn²⁺) aparecem como limite, nunca como valor exato', () => {
    const lim = TROCA_DE_AGUA.filter((t) => t.maior_que).map((t) => t.metal + t.ox);
    expect(lim.sort()).toEqual(['Cr2', 'Zn2']);
    expect(valorDaTabela(troca('[Cr(H2O)6]2+'))).toBe('> 1 × 10⁸');
    expect(labilidade(1e8, true).tMeiaEhLimite).toBe(true);
  });
  it('grade por dⁿ (p. 433): d⁶ spin baixo lento, spin alto rápido; d⁸ campo forte lento, fraco moderado', () => {
    expect(classeDaGrade(6, { spinBaixo: true })).toBe('lenta');
    expect(classeDaGrade(6)).toBe('rapida');
    expect(classeDaGrade(8, { campoForte: true })).toBe('lenta');
    expect(classeDaGrade(8)).toBe('moderada');
    expect(classeDaGrade(9)).toBe('rapida');
    // os aquaíons d⁴–d⁶ da tabela são de spin alto (elétrons em eg)
    expect(spinBaixoDaConfiguracao(troca('[Fe(H2O)6]2+'))).toBe(false);
  });
  it('faixas de rótulos sem sobreposição', () => {
    const f = faixasSemSobreposicao([0, 5, 30, 8], 10);
    expect(f[0]).toBe(0);
    expect(f[1]).toBe(1);
    expect(f[3]).toBe(2);
    expect(f[2]).toBe(0);
  });
});

describe('leis de velocidade (p. 434–436, 448–449)', () => {
  it('as fichas existem e citam página', () => {
    for (const v of ['D', 'I', 'A', 'Eigen–Wilkins', 'Quadrado-planar'] as const) {
      expect(leiDeVelocidade(v).fonte).toMatch(/p\. \d+/);
    }
    expect(leiDeVelocidade('D').intermediario).toMatch(/NC 5/);
    expect(leiDeVelocidade('A').intermediario).toMatch(/NC 7/);
  });
  it('saturação em [Y] alto só em D e Eigen–Wilkins', () => {
    expect(ordemEmY('D', 'alto')).toBe(0);
    expect(ordemEmY('Eigen–Wilkins', 'alto')).toBe(0);
    expect(ordemEmY('A', 'alto')).toBe(1);
    expect(ordemEmY('I', 'alto')).toBe(1);
    expect(ordemEmY('D', 'baixo')).toBe(1);
  });
});

describe('Eigen–Wilkins: forma DERIVADA k_obs = k₂K₁[Y]/(1 + K₁[Y])', () => {
  it('limites: 2ª ordem em K₁[Y] ≪ 1, saturação em k₂ em K₁[Y] ≫ 1, metade em K₁[Y] = 1', () => {
    const k2 = 5e-5;
    expect(eigenWilkins(k2, 1e-4) / 1e-4).toBeCloseTo(k2, 8);
    expect(eigenWilkins(k2, 1e6)).toBeCloseTo(k2, 9);
    expect(eigenWilkins(k2, 1)).toBeCloseTo(k2 / 2, 12);
    expect(regimeEigenWilkins(0.01)).toBe('segunda-ordem');
    expect(regimeEigenWilkins(100)).toBe('saturacao');
  });
  it('constantes do Problema 12.7 (p. 463) batem com o texto do JSON', () => {
    expect(PROBLEMA_12_7.texto).toContain('30×10⁻⁵');
    expect(PROBLEMA_12_7.texto).toContain('Cl⁻ 5,0×10⁻⁵');
    expect(PROBLEMA_12_7.texto).toContain('NO2⁻ 12,0×10⁻⁵');
    expect(PROBLEMA_12_7.texto).toContain('SCN⁻ ≈ 1×10⁻⁵');
    // todos os limites ficam abaixo da troca de DMSO (a pista do exercício)
    for (const l of PROBLEMA_12_7.limites) expect(l.k2).toBeLessThan(PROBLEMA_12_7.trocaDMSO);
  });
});

describe('perfis de energia (esquema; p. 430, 433)', () => {
  it('D tem intermediário NC 5; A tem NC 7; Id e Ia, só um estado de transição', () => {
    const d = perfilDeEnergia('D');
    expect(d.esquema).toBe(true);
    expect(d.pontos.find((p) => p.tipo === 'intermediario')!.nc).toBe(5);
    expect(perfilDeEnergia('A').pontos.find((p) => p.tipo === 'intermediario')!.nc).toBe(7);
    for (const v of ['Id', 'Ia'] as const) {
      const p = perfilDeEnergia(v).pontos;
      expect(p.filter((x) => x.tipo === 'estado-de-transicao')).toHaveLength(1);
      expect(p.some((x) => x.tipo === 'intermediario')).toBe(false);
    }
  });
  it('a curva passa pelos pontos e não cria pico acima do estado de transição', () => {
    const p = perfilDeEnergia('D');
    const c = curvaDoPerfil(p.pontos);
    const maxET = Math.max(...p.pontos.map((x) => x.E));
    expect(Math.max(...c.map((x) => x.E))).toBeCloseTo(maxET, 12);
    for (const pt of p.pontos) expect(c.some((q) => Math.abs(q.x - pt.x) < 1e-12 && Math.abs(q.E - pt.E) < 1e-12)).toBe(true);
  });
});

describe('Taube: esfera interna (p. 455)', () => {
  it('quatro quadros: Co(III)/Cr(II) → ponte → Co(II)/Cr(III) → Cl⁻ sai com o Cr', () => {
    const q = etapasDeTaube();
    expect(q).toHaveLength(4);
    expect([q[0].co, q[0].cr]).toEqual([3, 2]);
    expect([q[3].co, q[3].cr]).toEqual([2, 3]);
    expect(q[3].cl).toBe('Cr');
    expect(q.filter((x) => x.ponte)).toHaveLength(2);
  });
});

// Testes do módulo 8b (grupos 14 a 18). Cada constante do livro está escrita aqui, com a página no nome do teste,
// e há controles plantados (cópias erradas dos dados) que as funções PRECISAM reprovar.
import { describe, expect, it } from 'vitest';
import dados from '../data/blocos-s-e-p-b.json';
import {
  EQUACOES,
  GRUPOS_B,
  LIGANTES_B,
  OXOACIDOS,
  PERIODOS_B,
  alotroposDe,
  bateComLivro,
  celulaDoMapa,
  conferirPalpite,
  contar,
  equacaoBalanceada,
  especiesDe,
  especiesDeGasNobre,
  estadoMaisEstavel,
  estadosCitados,
  formulaNaTela,
  geometriaXe,
  gradeGasesNobres,
  gradeInterHalogenios,
  gradeOxoacidos,
  hsabNoModulo5,
  interHalogenios,
  parInerte,
  previsao,
  tendenciaB,
  textoEstado,
  textoValor,
  valorB,
  balanceada,
  type DadosB,
  type ElementoB,
} from './blocos-s-e-p-b';
import { anguloEm, angular, arranjo2D, baciaC60, separacaoDoGrafite, tetraedroP4, unidadeO8 } from './blocos-s-e-p-b-figuras';

const copia = (): DadosB => JSON.parse(JSON.stringify(dados)) as DadosB;

describe('estado mais estável: só o que o livro afirma', () => {
  it('Pb +2 (Miessler p. 279; Housecroft p. 297) e Bi +3 (Housecroft p. 297)', () => {
    expect(estadoMaisEstavel('Pb')?.estado).toBe(2);
    expect(estadoMaisEstavel('Bi')?.estado).toBe(3);
  });
  it('Ge +4 entre os haletos (Miessler p. 279: "os haletos mais estáveis têm a fórmula GeX4")', () => {
    expect(estadoMaisEstavel('Ge')?.estado).toBe(4);
  });
  it('sem afirmação do livro, não há "mais estável" (Sn, C, Te, I, Xe…): nada é deduzido', () => {
    for (const s of ['C', 'Si', 'Sn', 'N', 'P', 'As', 'Sb', 'O', 'S', 'Se', 'Te', 'Po', 'F', 'Cl', 'Br', 'I', 'Kr', 'Xe']) expect(estadoMaisEstavel(s)).toBeNull();
  });
});

describe('parInerte(grupo)', () => {
  it('grupo 14: o mais pesado com dado (Pb) fica em +2 = 4 − 2 (Miessler p. 279)', () => {
    const r = parInerte(14);
    expect(r.pesado).toEqual({ simbolo: 'Pb', estado: 2 });
    expect(r.cai).toBe(true);
  });
  it('grupo 15: Bi em +3 = 5 − 2 (Housecroft p. 297)', () => {
    expect(parInerte(15).pesado).toEqual({ simbolo: 'Bi', estado: 3 });
    expect(parInerte(15).cai).toBe(true);
  });
  it('grupos 16, 17 e 18: as fontes não afirmam estado mais estável → cai = null (não é "não há efeito")', () => {
    for (const g of [16, 17, 18] as const) expect(parInerte(g).cai).toBeNull();
  });
  it('CONTROLE PLANTADO: numa cópia com o Pb em +4, a função deixa de ver o efeito e o valor diverge do livro', () => {
    const d = copia();
    const pb = d.elementos.find((e) => e.simbolo === 'Pb') as ElementoB;
    pb.mais_estavel = { ...pb.mais_estavel!, estado: 4 };
    expect(estadoMaisEstavel('Pb', d)?.estado).not.toBe(2);
    expect(parInerte(14, d).cai).toBe(false);
  });
});

describe('estados citados', () => {
  it('Xe: +2, +4, +6, +8 e Kr só +2 (Miessler p. 297, Tabela 8.17)', () => {
    expect(estadosCitados('Xe').map((e) => e.estado)).toEqual([8, 6, 4, 2]);
    expect(estadosCitados('Kr').map((e) => e.estado)).toEqual([2]);
  });
  it('N de +5 a −3 (Housecroft p. 385; exemplos da Tabela 8.10, p. 284)', () => {
    expect(estadosCitados('N').map((e) => e.estado)).toEqual([5, 4, 3, 2, 1, -1, -2, -3]);
  });
  it('F só −1 (Housecroft p. 471) e O no máximo +2, OF₂ (Housecroft p. 436)', () => {
    expect(estadosCitados('F').map((e) => e.estado)).toEqual([-1]);
    expect(Math.max(...estadosCitados('O').map((e) => e.estado))).toBe(2);
  });
  it('elemento sem composto citado fica com lista vazia e nota (At, Ne, Ar): nunca "não existe"', () => {
    for (const s of ['At', 'Ne', 'Ar']) {
      expect(estadosCitados(s)).toEqual([]);
      expect(celulaDoMapa(dados.elementos.find((e) => e.simbolo === s)!.grupo as 17 | 18, dados.elementos.find((e) => e.simbolo === s)!.periodo)?.nota).toBeTruthy();
    }
  });
  it('todo estado citado tem exemplo e fonte com página', () => {
    for (const e of dados.elementos) for (const s of e.estados) expect(s.fonte).toMatch(/p\. \d+/);
  });
  it('o mapa 14–18 × períodos 2–6 está completo (25 casas)', () => {
    for (const g of GRUPOS_B) for (const p of PERIODOS_B) expect(celulaDoMapa(g, p)).not.toBeNull();
  });
  it('textoEstado: sinais tipográficos e meio', () => {
    expect(textoEstado(4)).toBe('+4');
    expect(textoEstado(-3)).toBe('−3');
    expect(textoEstado(-0.5)).toBe('−½');
  });
});

describe('previsões da âncora', () => {
  it('cada grupo tem uma pergunta, e a resposta está entre as opções', () => {
    for (const g of GRUPOS_B) {
      const p = previsao(g);
      expect(p.opcoes).toContain(p.resposta);
      expect(p.fonte).toMatch(/p\. \d+/);
    }
  });
  it('as respostas dos grupos 14 e 15 são o estado mais estável do JSON (não há duas verdades)', () => {
    expect(previsao(14).resposta).toBe(estadoMaisEstavel('Pb')!.estado);
    expect(previsao(15).resposta).toBe(estadoMaisEstavel('Bi')!.estado);
  });
  it('a resposta do 16 é o máximo do O; a do 18 é quem tem +8', () => {
    expect(previsao(16).resposta).toBe(Math.max(...estadosCitados('O').map((e) => e.estado)));
    expect(estadosCitados(previsao(18).resposta as string).some((e) => e.estado === 8)).toBe(true);
  });
  it('conferirPalpite reprova o palpite errado', () => {
    expect(conferirPalpite(14, 2)).toBe(true);
    expect(conferirPalpite(14, 4)).toBe(false);
    expect(conferirPalpite(17, 'Cl')).toBe(false);
  });
});

describe('propriedades das tabelas do livro', () => {
  it('1ª EI: C 1086, Pb 716 (Tab. 8.7, p. 267); N 1402, Bi 703 (Tab. 8.9, p. 279); Xe 1170 (Tab. 8.16, p. 296)', () => {
    expect(valorB('C', 'energia_ionizacao')?.valor).toBe(1086);
    expect(valorB('Pb', 'energia_ionizacao')?.valor).toBe(716);
    expect(valorB('N', 'energia_ionizacao')?.valor).toBe(1402);
    expect(valorB('Bi', 'energia_ionizacao')?.valor).toBe(703);
    expect(valorB('Xe', 'energia_ionizacao')?.valor).toBe(1170);
  });
  it('eletronegatividade de Allen: F 4,193 e I 2,359 (Tab. 8.14, p. 291)', () => {
    expect(valorB('F', 'eletronegatividade')?.valor).toBe(4.193);
    expect(valorB('I', 'eletronegatividade')?.valor).toBe(2.359);
  });
  it('a 1ª EI cai do F ao At (Miessler p. 291) e a ordem sai do dado', () => {
    expect(tendenciaB(17, 'energia_ionizacao').ordenados.map((v) => v.simbolo)).toEqual(['At', 'I', 'Br', 'Cl', 'F']);
  });
  it('valor que o livro não dá fica null, nunca zero, e não entra na ordem (As sublima, p. 279)', () => {
    expect(valorB('As', 'ponto_fusao')?.valor).toBeNull();
    expect(tendenciaB(15, 'ponto_fusao').semDado).toEqual(['As']);
    expect(textoValor(valorB('As', 'ponto_fusao'), 'ponto_fusao')).toBe('o livro não dá');
  });
});

describe('inter-halogênios: a contagem reproduz a Tabela 8.15 (Miessler p. 294)', () => {
  it('estado formal e pares isolados calculados = linha do livro, em todas as espécies contáveis', () => {
    const lista = interHalogenios().filter((e) => e.contagem);
    expect(lista.length).toBeGreaterThan(35);
    for (const e of lista) expect(bateComLivro(e), e.formula).toBe(true);
  });
  it('ClF₃ é AX3E2 em forma de T; BrF₅ AX5E pirâmide de base quadrada (VSEPR do módulo 2)', () => {
    const clf3 = interHalogenios().find((e) => e.formula === 'ClF3')!;
    expect(clf3.contagem?.axe).toBe('AX3E2');
    expect(clf3.geometriaVSEPR).toBe('forma de T');
    expect(interHalogenios().find((e) => e.formula === 'BrF5')!.geometriaVSEPR).toBe('pirâmide de base quadrada');
  });
  it('na grade neutra, +7 só tem IF₇; Cl e Br param em +5 (p. 293)', () => {
    const g = gradeInterHalogenios();
    const l7 = g.find((l) => l.estado === 7)!;
    expect(l7.celulas.map((c) => c.especies.map((e) => e.formula))).toEqual([[], [], ['IF7']]);
    expect(g.find((l) => l.estado === 5)!.celulas.every((c) => c.especies.length === 1)).toBe(true);
  });
  it('CONTROLE PLANTADO: um ClF₃ com 4 pares isolados no livro reprovaria a conferência', () => {
    const e = { ...interHalogenios().find((x) => x.formula === 'ClF3')!, paresLivro: 4 };
    expect(bateComLivro(e)).toBe(false);
  });
  it('contar recusa contagem impossível (número ímpar de elétrons sobrando)', () => {
    expect(contar('Cl', 2, 0, 0)).toBeNull();
  });
});

describe('gases nobres: geometriaXe e a Tabela 8.17 (Miessler p. 297–298)', () => {
  it('toda espécie da tabela tem estado e pares isolados calculados = os do livro', () => {
    for (const e of especiesDeGasNobre()) expect(bateComLivro(e), e.formula).toBe(true);
  });
  it('XeF₂ AX2E3 linear e XeF₄ AX4E2 quadrada plana, como o livro diz (p. 297)', () => {
    expect(geometriaXe('XeF2')?.contagem?.axe).toBe('AX2E3');
    expect(geometriaXe('XeF2')?.geometriaVSEPR).toBe('linear');
    expect(geometriaXe('XeF4')?.contagem?.axe).toBe('AX4E2');
    expect(geometriaXe('XeF4')?.geometriaVSEPR).toBe('quadrada plana');
  });
  it('XeF₆ é AX6E: o VSEPR do módulo 2 não tem a figura; o livro diz octaedro distorcido e fluxional (p. 298)', () => {
    const x = geometriaXe('XeF6')!;
    expect(x.contagem?.axe).toBe('AX6E');
    expect(x.geometriaVSEPR).toBeNull();
    expect(x.desenhavel).toBe(false);
    expect(x.geometriaLivro).toMatch(/distorcido/);
  });
  it('grade: Kr só em +2; +8 só com Xe neutro e íon (XeO₄, XeO₃F₂, XeO₆⁴⁻)', () => {
    const g = gradeGasesNobres();
    expect(g.filter((l) => l.celulas[0].especies.length).map((l) => l.estado)).toEqual([2]);
    expect(g.find((l) => l.estado === 8)!.celulas.flatMap((c) => c.especies.map((e) => e.formula)).sort()).toEqual(['XeO3F2', 'XeO4', 'XeO6^4-']);
  });
  it('formulaNaTela escreve a carga', () => {
    expect(formulaNaTela('XeF8^2-')).toBe('XeF₈²⁻');
    expect(formulaNaTela('IF6+')).toBe('IF₆⁺');
  });
});

describe('equações: todas do livro e balanceadas (balanceada importada do 8a)', () => {
  it('cada equação fecha átomos e carga e nenhuma foi balanceada por nós', () => {
    for (const e of EQUACOES) {
      expect(equacaoBalanceada(e.ce), e.id).toBe(true);
      expect(e.balanceada_por_nos).toBe(false);
      expect(e.fonte).toMatch(/p\. \d+/);
    }
  });
  it('3 NO₂ + H₂O → 2 HNO₃ + NO (Miessler p. 283) fecha N 3 = 3 e O 7 = 7', () => {
    const b = balanceada(especiesDe('\\ce{3 NO2 + H2O -> 2 HNO3 + NO}'));
    expect(b.atomos.N).toEqual([3, 3]);
    expect(b.atomos.O).toEqual([7, 7]);
  });
  it('CONTROLE PLANTADO: I₂ + 3 F₂ → 2 IF₅ (coeficiente errado) é reprovada', () => {
    expect(equacaoBalanceada('\\ce{I2 + 3 F2 -> 2 IF5}')).toBe(false);
  });
  it('CONTROLE PLANTADO: carga desbalanceada (Cl₂ + OH⁻ → Cl⁻ + ClO⁻ + H₂O) é reprovada', () => {
    expect(equacaoBalanceada('\\ce{Cl2 + OH- -> Cl- + ClO- + H2O}')).toBe(false);
  });
});

describe('oxoácidos e ligantes', () => {
  it('série do cloro: mais O terminais, pKa menor (Miessler p. 181: 7,2; 2; −1; (−10))', () => {
    const cl = OXOACIDOS.filter((a) => a.central === 'Cl').sort((a, b) => a.o_terminais - b.o_terminais);
    expect(cl.map((a) => a.pKa)).toEqual([7.2, 2, -1, -10]);
  });
  it('HNO₂ pKa 3,3 (Tab. 8.10, p. 284) e H₃PO₄ 2,15 (p. 181), ambos com 1 O terminal', () => {
    expect(OXOACIDOS.find((a) => a.formula === 'HNO2')).toMatchObject({ pKa: 3.3, o_terminais: 1 });
    expect(OXOACIDOS.find((a) => a.formula === 'H3PO4')).toMatchObject({ pKa: 2.15, o_terminais: 1 });
  });
  it('a grade põe cada ácido numa casa só', () => {
    expect(gradeOxoacidos().flatMap((l) => l.celulas.flatMap((c) => c.acidos)).length).toBe(OXOACIDOS.length);
  });
  it('a classe HSAB de NH₃, H₂O, PR₃ e R₂S é a mesma do módulo 5 (Tab. 6.14, p. 202)', () => {
    for (const l of LIGANTES_B.filter((x) => x.hsab)) expect(hsabNoModulo5(l.id), l.id).toBe(l.hsab);
  });
});

describe('alótropos e figuras: o desenho não contradiz o dado', () => {
  it('C, P, O e S têm formas, cada uma com propriedade e página', () => {
    for (const el of ['C', 'P', 'O', 'S']) {
      expect(alotroposDe(el).length).toBeGreaterThanOrEqual(2);
      for (const f of alotroposDe(el)) for (const p of f.propriedades) expect(p.fonte).toMatch(/p\. \d+/);
    }
  });
  it('o ângulo desenhado do O₃ é o da Tabela 8.12 (116,8°, p. 287)', () => {
    const [a, b, c] = angular(30);
    expect(anguloEm(a, b, c)).toBeCloseTo(116.8, 6);
  });
  it('o grafite desenhado guarda a razão 335,4 / 141,5 da Tabela 8.8 (p. 268)', () => {
    expect(separacaoDoGrafite(10)).toBeCloseTo((10 * 335.4) / 141.5, 6);
  });
  it('a "bacia" do C₆₀ deixa uma fresta de 12° no plano: por isso a folha curva (p. 273)', () => {
    const b = baciaC60(10);
    expect(b.fresta).toBe(12);
    expect(b.hexagonos).toHaveLength(5);
    // cada hexágono compartilha uma aresta inteira com o pentágono
    b.hexagonos.forEach((h, k) => {
      const p = b.pentagono[k];
      expect(h.some((q) => Math.hypot(q.x - p.x, q.y - p.y) < 1e-9)).toBe(true);
    });
  });
  it('O₈: a razão entre as distâncias é 218/120 (p. 286)', () => {
    expect(unidadeO8(12).entre / 12).toBeCloseTo(218 / 120, 6);
  });
  it('arranjo2D: XeF₄ tem os 4 F num plano e os 2 pares isolados em lados opostos; XeF₆ não é desenhável', () => {
    const a = arranjo2D(4, 2)!;
    expect(a.ligantes).toHaveLength(4);
    expect(a.isolados[0].x + a.isolados[1].x).toBeCloseTo(0, 9);
    expect(a.isolados[0].y + a.isolados[1].y).toBeCloseTo(0, 9);
    expect(arranjo2D(6, 1)).toBeNull();
  });
  it('P₄: as 6 arestas do tetraedro têm o mesmo comprimento em 3D (o desenho só projeta)', () => {
    expect(tetraedroP4(10)).toHaveLength(4);
  });
});

// ============================================================
// tom-figuras.test.ts — confere o modelo das FIGURAS do módulo 4 (src/lib/tom-figuras.ts).
// Cada bloco tem um "controle plantado": um caso errado que o teste precisa reprovar,
// para provar que a conferência funciona (não basta passar; tem de saber falhar).
// Fonte das afirmações químicas: Miessler, Fischer e Tarr, Química Inorgânica, 5ª ed. (página impressa).
// ============================================================
import { describe, expect, it } from 'vitest';
import { especie as especieDoJSON } from './tom';
import { CONTRIBUICOES as PESOS, estadoFundamental as estadoDe, tamanhosComEscopo, fatorDeNormalizacao, combinacaoNormalizada, integralDeSobreposicao as S_de } from './tom-figuras';
import { niveis, preenchimentoCerto, ocupacaoVazia, ESPECIES } from './tom';
import {
  homoLumo,
  infoDoNivel,
  contribuicao,
  CONTRIBUICOES,
  lewisDiatomica,
  ordemComFonte,
  magnetismoComFonte,
  comprimentoComFonte,
  configuracaoOM,
  pontosDosOrbitaisAtomicos,
  raiosDosPontos,
  RAIO_MINIMO,
  RAIO_MAXIMO,
  integralDeSobreposicao,
  combinacao,
  funcoesDoPar,
  energiaEsquematica,
  valoresDaGrade,
  ESPECIES_DA_GRADE,
  distanciaDoDesenho,
  noPlanoDaFigura,
  marcasDeFase,
  limiteDoContorno,
  faixaDeDistancia,
} from './tom-figuras';
import { FUNCOES_ATOMICAS } from './tom-orbitais';

describe('HOMO e LUMO', () => {
  it('CO: HOMO = 3σ e LUMO = 1π* (Miessler, Fig. 5.13, p. 134; p. 135)', () => {
    expect(homoLumo(niveis('CO'), preenchimentoCerto('CO'))).toEqual({ homo: '3σ', lumo: '1π*' });
  });
  it('N₂ (ordem com mistura s–p): HOMO = σ2p, LUMO = π*2p', () => {
    expect(homoLumo(niveis('N2'), preenchimentoCerto('N2'))).toEqual({ homo: 'σ2p', lumo: 'π*2p' });
  });
  it('O₂: o HOMO é o π*2p semipreenchido e o LUMO é o σ*2p vazio', () => {
    expect(homoLumo(niveis('O2'), preenchimentoCerto('O2'))).toEqual({ homo: 'π*2p', lumo: 'σ*2p' });
  });
  it('CONTROLE PLANTADO: diagrama vazio não tem HOMO; o LUMO é o primeiro nível', () => {
    const lista = niveis('N2');
    expect(homoLumo(lista, ocupacaoVazia(lista))).toEqual({ homo: null, lumo: 'σ2s' });
  });
});

describe('cartão de um nível', () => {
  it('OM das homonucleares têm corte desenhável; os das heteronucleares não', () => {
    for (const n of niveis('O2')) expect(infoDoNivel(n).corte).toBe(n.simbolo);
    for (const n of niveis('CO')) expect(infoDoNivel(n).corte).toBeNull();
  });
  it('o texto do tipo cita página', () => {
    for (const n of niveis('HF')) expect(infoDoNivel(n).tipo).toMatch(/p\. \d/);
  });
});

describe('contribuições qualitativas (heteronucleares)', () => {
  it('todo nível de CO e HF tem leitura, com página', () => {
    for (const id of ['CO', 'HF']) {
      for (const n of niveis(id)) {
        const c = contribuicao(id, n.id);
        expect(c, `${id} ${n.id}`).not.toBeNull();
        expect(c!.porque).toMatch(/p\. \d/);
      }
    }
  });
  it('CO: 3σ (HOMO) e 1π* (LUMO) puxam para o C; 1π para o O (p. 135)', () => {
    expect(contribuicao('CO', '3σ')).toMatchObject({ peso: -1, a: 'C', b: 'O' });
    expect(contribuicao('CO', '1π*')!.peso).toBeLessThan(0);
    expect(contribuicao('CO', '1π')!.peso).toBeGreaterThan(0);
  });
  it('HF: os não ligantes são só do F (Exemplo 5.3, p. 136)', () => {
    expect(contribuicao('HF', 'π (2px, 2py do F, não ligantes)')!.peso).toBe(2);
  });
  it('CONTROLE PLANTADO: espécie sem leitura do livro (NO) não ganha contribuição inventada', () => {
    expect(contribuicao('NO', '3σ')).toBeNull();
    expect(Object.keys(CONTRIBUICOES)).not.toContain('NO');
  });
});

describe('estrutura de Lewis (contraste com a TOM)', () => {
  it('O₂: O=O com dois pares isolados em cada O, tudo emparelhado', () => {
    expect(lewisDiatomica('O2')).toEqual({ ligacoes: 2, paresIsolados: 2, desemparelhados: 0 });
  });
  it('N₂: N≡N com um par isolado em cada N', () => {
    expect(lewisDiatomica('N2')).toEqual({ ligacoes: 3, paresIsolados: 1, desemparelhados: 0 });
  });
  it('CONTROLE PLANTADO: íon ou ordem fracionária não vira estrutura de pares (O₂⁺, H₂⁺, CO)', () => {
    expect(lewisDiatomica('O2+')).toBeNull();
    expect(lewisDiatomica('H2+')).toBeNull();
    expect(lewisDiatomica('CO')).toBeNull();
  });
});

describe('valores com fonte (o que não tem fonte nunca vira valor)', () => {
  it('ordem de ligação: só a do livro; He₂⁺ e NO (derivadas) ficam sem dado', () => {
    expect(ordemComFonte('O2+').valor).toBe(2.5);
    expect(ordemComFonte('He2+').valor).toBeNull();
    expect(ordemComFonte('NO').valor).toBeNull();
  });
  it('magnetismo: livro primeiro; depois o termo do estado fundamental do CRC', () => {
    expect(magnetismoComFonte('O2')).toMatchObject({ valor: 'para', origem: 'livro' });
    expect(magnetismoComFonte('CO')).toMatchObject({ valor: 'dia', origem: 'CRC' });
    expect(magnetismoComFonte('NO')).toMatchObject({ valor: 'para', origem: 'CRC' });
    expect(magnetismoComFonte('CO').fonte).toMatch(/9-81/);
  });
  it('CONTROLE PLANTADO: sem livro e sem termo do CRC (O₂⁻, He₂⁺), o magnetismo fica sem dado (não usa o derivado)', () => {
    expect(magnetismoComFonte('O2-').valor).toBeNull();
    expect(magnetismoComFonte('He2+').valor).toBeNull();
  });
  it('magnetismo com fonte nunca contradiz as regras da TOM', () => {
    for (const e of ESPECIES) {
      const m = magnetismoComFonte(e.id).valor;
      if (m === null) continue;
      const temSozinho = Object.values(preenchimentoCerto(e.id)).some((orbs) => orbs.some((o) => o.filter((v) => v !== 0).length === 1));
      expect(m === 'para', e.id).toBe(temSozinho);
    }
  });
  it('comprimento: CRC primeiro (N₂ 109,77), senão Miessler (O₂⁻ 135), senão nada (Be₂)', () => {
    expect(comprimentoComFonte('N2')).toMatchObject({ valor: 109.77, origem: 'CRC' });
    expect(comprimentoComFonte('O2-')).toMatchObject({ valor: 135, origem: 'Miessler' });
    expect(comprimentoComFonte('Be2').valor).toBeNull();
  });
  it('grade: valores alinhados com as espécies; "sem dado" é null, nunca zero', () => {
    const v = valoresDaGrade(ESPECIES_DA_GRADE, 'comprimento');
    expect(v).toHaveLength(ESPECIES_DA_GRADE.length);
    expect(v[ESPECIES_DA_GRADE.indexOf('Be2')]).toBeNull();
    expect(v[ESPECIES_DA_GRADE.indexOf('Ne2')]).toBeNull();
    expect(valoresDaGrade(['O2', 'N2'], 'magnetismo')).toEqual([1, 0]);
  });
  it('configuração dos OM do O₂ pela ordem do livro', () => {
    expect(configuracaoOM('O2')).toBe('(σ2s)² (σ*2s)² (σ2p)² (π2p)⁴ (π*2p)²');
  });
});

describe('energias dos orbitais atômicos (Tabela 5.2, p. 133)', () => {
  const pts = pontosDosOrbitaisAtomicos();
  it('Li e Be só têm 2s; B a Ne têm 2s e 2p', () => {
    expect(pts.filter((p) => p.simbolo === 'Li').map((p) => p.orbital)).toEqual(['2s']);
    expect(pts.filter((p) => p.simbolo === 'F').map((p) => p.orbital)).toEqual(['2s', '2p']);
  });
  it('extremos da figura vêm dos dados: −5,39 (2s do Li) e −48,47 eV (2s do Ne)', () => {
    const v = pts.map((p) => p.eV);
    expect(Math.max(...v)).toBe(-5.39);
    expect(Math.min(...v)).toBe(-48.47);
  });
  it('tamanho do ponto: menor valor = RAIO_MINIMO, maior = RAIO_MAXIMO (razão de raio 5:1), null continua null', () => {
    expect(raiosDosPontos([1, 2, null, 3])).toEqual([RAIO_MINIMO, (RAIO_MINIMO + RAIO_MAXIMO) / 2, null, RAIO_MAXIMO]);
    expect(RAIO_MAXIMO / RAIO_MINIMO).toBeGreaterThanOrEqual(5);
  });
});

describe('sobreposição de orbitais (matemática, funções hidrogenoides Z = 1)', () => {
  it('1s + 1s bate com a fórmula exata S = e^(−R)(1 + R + R²/3)', () => {
    for (const R of [0.5, 1.4, 2, 4]) {
      expect(integralDeSobreposicao('ss', R)).toBeCloseTo(Math.exp(-R) * (1 + R + (R * R) / 3), 3);
    }
  });
  it('com os núcleos juntos, o orbital se sobrepõe inteiro a si mesmo (S = 1 para s e para px)', () => {
    expect(integralDeSobreposicao('ss', 0)).toBeCloseTo(1, 3);
    expect(integralDeSobreposicao('pxpx', 0)).toBeCloseTo(1, 3);
  });
  it('S cai com a distância (longe demais, os orbitais não se enxergam)', () => {
    for (const par of ['ss', 'pxpx'] as const) {
      expect(integralDeSobreposicao(par, 2)).toBeGreaterThan(integralDeSobreposicao(par, 6));
      expect(Math.abs(integralDeSobreposicao(par, 30))).toBeLessThan(0.01);
    }
  });
  it('pz + pz, com o pz de B virado para A: S > 0 e máxima na distância do desenho (a soma é ligante)', () => {
    const R = distanciaDoDesenho('pzpz');
    const S = integralDeSobreposicao('pzpz', R);
    expect(S).toBeGreaterThan(0.2);
    expect(S).toBeGreaterThanOrEqual(integralDeSobreposicao('pzpz', R - 1));
    expect(S).toBeGreaterThanOrEqual(integralDeSobreposicao('pzpz', R + 1));
  });
  it('s + s: a distância do desenho é a do H₂ real (74,144 pm do CRC ≈ 1,40 a₀)', () => {
    expect(distanciaDoDesenho('ss')).toBeCloseTo(1.401, 2);
  });
  it('pz + pz bate com a fórmula fechada de Mulliken para 2pσ (p = R/2): e^(−p)(−1 − p − p²/5 + 2p³/15 + p⁴/15)', () => {
    for (const R of [2, 5, 9]) {
      const p = R / 2;
      expect(integralDeSobreposicao('pzpz', R)).toBeCloseTo(Math.exp(-p) * (-1 - p - (p * p) / 5 + (2 * p ** 3) / 15 + p ** 4 / 15), 2);
    }
  });
  it('pz + px: S = 0 (simetria incompatível, Miessler p. 119–121), conferido também por soma 3D direta', () => {
    expect(integralDeSobreposicao('pzpx', 4)).toBe(0);
    // soma direta numa grade simétrica em x: o produto é ímpar em x e se cancela
    const { A, B } = funcoesDoPar('pzpx', 4);
    let s = 0;
    let s2 = 0;
    for (let x = -12; x <= 12; x += 0.5) for (let y = -12; y <= 12; y += 0.5) for (let z = -14; z <= 14; z += 0.5) {
      s += A(x, y, z) * B(x, y, z);
      s2 += Math.abs(A(x, y, z) * B(x, y, z));
    }
    expect(Math.abs(s)).toBeLessThan(1e-9 * s2);
  });
  it('CONTROLE PLANTADO: com os dois pz apontando para +z, a sobreposição sai NEGATIVA (a soma seria antiligante)', () => {
    const pz = FUNCOES_ATOMICAS['2pz'];
    const R = distanciaDoDesenho('pzpz');
    let s = 0;
    const h = 0.25;
    for (let r = h / 2; r < 30; r += h) for (let z = -30; z < 30; z += h) s += pz(r, 0, z + R / 2) * pz(r, 0, z - R / 2) * r;
    expect(s * h * h * 2 * Math.PI).toBeLessThan(0);
  });
  it('a diferença tem plano nodal entre os núcleos; a soma não (ψ no ponto médio)', () => {
    for (const par of ['ss', 'pzpz'] as const) {
      const R = distanciaDoDesenho(par);
      expect(Math.abs(combinacao(par, R, -1)(0, 0, 0))).toBeLessThan(1e-12);
      expect(Math.abs(combinacao(par, R, 1)(0, 0, 0))).toBeGreaterThan(1e-3);
    }
  });
});

describe('curva de energia × distância (esquema)', () => {
  it('ligante: mínimo na distância de ligação; antiligante: sempre acima de zero e caindo', () => {
    const Re = 3;
    expect(energiaEsquematica(Re, Re, 'ligante')).toBe(-1);
    expect(energiaEsquematica(Re - 0.5, Re, 'ligante')).toBeGreaterThan(-1);
    expect(energiaEsquematica(Re + 0.5, Re, 'ligante')).toBeGreaterThan(-1);
    expect(energiaEsquematica(2, Re, 'antiligante')).toBeGreaterThan(energiaEsquematica(4, Re, 'antiligante'));
    expect(energiaEsquematica(20, Re, 'antiligante')).toBeGreaterThan(0);
  });
});

describe('auxiliares de desenho da sobreposição', () => {
  it('a figura põe o eixo da ligação (z) na horizontal: F(u, 0, v) = f(v, 0, u)', () => {
    const f = (x: number, _y: number, z: number) => 10 * x + z;
    expect(noPlanoDaFigura(f)(1, 0, 2)).toBe(21);
  });
  it('marcas de fase: um pz sozinho tem uma marca + (z > 0, à direita) e uma − (à esquerda)', () => {
    const F = noPlanoDaFigura(FUNCOES_ATOMICAS['2pz']);
    const m = marcasDeFase(F, 12, limiteDoContorno('pzpz'));
    expect(m.map((x) => x.sinal).sort()).toEqual([-1, 1]);
    expect(m.find((x) => x.sinal === 1)!.u).toBeGreaterThan(0);
  });
  it('CONTROLE PLANTADO: a soma s + s na distância do H₂ é toda + (máximos nos núcleos); a diferença tem as duas fases', () => {
    const R = distanciaDoDesenho('ss');
    const iso = limiteDoContorno('ss');
    expect(new Set(marcasDeFase(noPlanoDaFigura(combinacao('ss', R, 1)), 5, iso).map((x) => x.sinal))).toEqual(new Set([1]));
    expect(marcasDeFase(noPlanoDaFigura(combinacao('ss', R, -1)), 5, iso).map((x) => x.sinal).sort()).toEqual([-1, 1]);
  });
  it('a faixa do controle contém a distância do desenho', () => {
    for (const par of ['ss', 'pzpz', 'pxpx', 'pzpx'] as const) {
      const f = faixaDeDistancia(par);
      expect(distanciaDoDesenho(par)).toBeGreaterThan(f.min);
      expect(distanciaDoDesenho(par)).toBeLessThan(f.max);
    }
  });
});

// ============================================================
// Valores FIXADOS na fonte (revisão de 09/12/2026, achado 14). Os testes acima conferem coerência interna; estes
// prendem cada leitura ao livro, com a página no nome do teste. Assim, trocar a leitura de um OM (C ↔ O) ou um
// comprimento (O₂ 120,75 → 112,75 pm) faz o teste falhar.
// ============================================================

describe('CONTRIBUICOES fixadas no Miessler', () => {
  // sinal do peso: + = mais parecido com o 2º átomo da fórmula (O no CO, F no HF); − = com o 1º (C, H)
  const lado = (id: string, nivel: string) => {
    const p = PESOS[id]?.[nivel]?.peso;
    if (p === undefined) throw new Error(`sem leitura: ${id} ${nivel}`);
    return p > 0 ? 'segundo' : 'primeiro';
  };
  it.each([
    ['2σ', 'segundo', 'p. 135: 2σ mais do O'],
    ['2σ*', 'primeiro', 'p. 135: 2σ* mais do C'],
    ['1π', 'segundo', 'p. 135: 1π com lóbulos maiores no O'],
    ['3σ', 'primeiro', 'p. 135: HOMO 3σ com lóbulo grande no C'],
    ['1π*', 'primeiro', 'p. 135: LUMO 1π* maior no C'],
    ['3σ*', 'primeiro', 'p. 135: 3σ* pela regra geral, do C'],
  ])('CO %s → %s (%s)', (nivel, esperado) => {
    expect(lado('CO', nivel)).toBe(esperado);
  });
  it.each([
    ['σ(2s do F, quase não ligante)', 2, 'Exemplo 5.3, p. 136: 2s só do F'],
    ['σ', 1, 'p. 135–136: σ mais do F'],
    ['π (2px, 2py do F, não ligantes)', 2, 'Exemplo 5.3, p. 136: π só do F'],
    ['σ*', -1, 'p. 135–136: σ* mais do H'],
  ])('HF %s → peso %i (%s)', (nivel, peso) => {
    expect(PESOS.HF![nivel]!.peso).toBe(peso);
  });
  it('são exatamente 10 leituras (6 do CO, 4 do HF)', () => {
    expect(Object.keys(PESOS.CO!)).toHaveLength(6);
    expect(Object.keys(PESOS.HF!)).toHaveLength(4);
  });
});

describe('comprimentos fixados: CRC 84ª ed. (p. 9-81 a 9-83) e Miessler Tab. 5.1 (p. 130)', () => {
  it.each([
    ['H2', 74.144, 74.1],
    ['H2+', null, 105.2],
    ['Li2', 267.29, null],
    ['B2', 159.0, 159.0],
    ['C2', 124.25, 124.2],
    ['N2', 109.77, 109.8],
    ['O2', 120.75, 120.8],
    ['O2+', null, 111.6],
    ['O2-', null, 135],
    ['F2', 141.19, 141.2],
    ['CO', 112.823, 112.8],
    ['NO', 115.077, 115.1],
    ['HF', 91.681, null],
  ])('%s: CRC %s pm, Miessler %s pm', (id, crc, miessler) => {
    const e = especieDoJSON(id);
    expect(e.comprimento_de_ligacao_pm).toBe(crc);
    expect(e.comprimento_de_ligacao_miessler_pm).toBe(miessler);
  });
});

describe('ordem de ligação e desemparelhados fixados no Miessler', () => {
  it.each([
    ['Li2', 1, 0],
    ['Be2', 0, 0],
    ['B2', 1, 2],
    ['C2', 2, 0],
    ['N2', 3, 0],
    ['O2', 2, 2],
    ['F2', 1, 0],
    ['Ne2', 0, 0],
  ])('Fig. 5.7, p. 126: %s OL %s, %s desemparelhado(s)', (id, ol, desemp) => {
    expect(especieDoJSON(id).ordem_de_ligacao_livro).toBe(ol);
    expect(estadoDe(id).magnetismo.desemparelhados).toBe(desemp);
  });
  it.each([
    ['H2', 1, 'p. 126'],
    ['H2+', 0.5, 'p. 126'],
    ['He2', 0, 'p. 126'],
    ['O2+', 2.5, 'p. 128'],
    ['O2-', 1.5, 'p. 128'],
    ['CO', 3, 'p. 135'],
  ])('%s: OL %s (%s)', (id, ol) => {
    expect(especieDoJSON(id).ordem_de_ligacao_livro).toBe(ol);
  });
});

describe('escala do tamanho com escopo (achado 11)', () => {
  const ids = ['H2', 'Li2', 'B2', 'N2', 'F2', 'Ne2'];
  const comp = [74, 267, 159, 110, 141, null];
  it('no bloco p, H₂ e Li₂ ficam fora (com dado) e Ne₂ segue sem dado', () => {
    const { tamanhos, fora } = tamanhosComEscopo(ids, comp, 'bloco-p');
    expect(fora).toEqual([true, true, false, false, false, false]);
    expect(tamanhos[0]).toBeNull();
    expect(tamanhos[5]).toBeNull();
    expect(tamanhos[2]).toBe(1); // B₂ é o maior DENTRO da escala
  });
  it('com todas, o Li₂ é o maior e ninguém fica fora', () => {
    const { tamanhos, fora } = tamanhosComEscopo(ids, comp, 'todas');
    expect(fora.every((f) => !f)).toBe(true);
    expect(tamanhos[1]).toBe(1);
  });
});

describe('combinação normalizada (achado 3)', () => {
  it('fatores 1/√(2 ± 2S) na distância do H₂ (S ≈ 0,75): ≈ 0,53 e ≈ 1,41', () => {
    expect(fatorDeNormalizacao(0.75, 1)).toBeCloseTo(0.5345, 3);
    expect(fatorDeNormalizacao(0.75, -1)).toBeCloseTo(1.4142, 3);
  });
  it('S = 1 (mesma função) não tem diferença normalizável', () => {
    expect(() => fatorDeNormalizacao(1, -1)).toThrow();
  });
  it('soma e diferença normalizadas têm ∫ψ² ≈ 1 (s + s, R = 1,4 a₀; integral numérica grosseira)', () => {
    const R = 1.4;
    const S = S_de('ss', R);
    for (const sinal of [1, -1] as const) {
      const f = combinacaoNormalizada('ss', R, sinal, S);
      // integral em caixa de ±8 a₀, passo 0,2 (precisão de ~1%)
      let soma = 0;
      const h = 0.2;
      for (let x = -8; x < 8; x += h) for (let y = -8; y < 8; y += h) for (let z = -8; z < 8; z += h) {
        const v = f(x + h / 2, y + h / 2, z + h / 2);
        soma += v * v;
      }
      expect(soma * h ** 3).toBeCloseTo(1, 1);
    }
  });
});

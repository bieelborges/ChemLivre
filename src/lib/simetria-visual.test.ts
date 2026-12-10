// ============================================================
// simetria-visual.test.ts — confere o modelo das FIGURAS do módulo 3 contra o livro e contra a geometria.
// Livro: Miessler, Fischer e Tarr, Química Inorgânica, 5ª ed. (Pearson, 2014), cap. 4 e Apêndice C (p. 625–634).
// O teste mais forte: para cada grupo, a tabela de caracteres do JSON (copiada do Apêndice C) e as operações
// achadas na GEOMETRIA da molécula (busca numérica) têm de concordar: o que cada operação faz com x, y, z é o
// caractere da linha que lista x, y ou z. Controle plantado: trocar B1 e B2 da água tem de reprovar.
// ============================================================
import { describe, expect, it } from 'vitest';
import { MOLECULAS, TABELAS, classificar, molecula, tabelaDe, type Molecula, type TabelaDeCaracteres } from './simetria';
import {
  LADO_MAXIMO,
  LADO_MINIMO,
  caractereDaFuncao,
  caractereDaQuadratica,
  caractereDoConjunto,
  gruposQuadraticos,
  problemasDeRotulo,
  funcoesQuadraticas,
  cartoesDaGaleria,
  classesDeConjugacao,
  colunasVivas,
  ehQuiral,
  familiaDoGrupo,
  funcoesLineares,
  ladoDoCartao,
  lerRotuloDeClasse,
  operacoesGeradas,
  operacoesNomeadas,
  partesDoSimbolo,
  potenciaDaOperacao,
  produtoDeLinhas,
  tabelaDeProduto,
  type ColunaViva,
} from './simetria-visual';
import { operacoesDoGrupo } from './simetria';

const mol = (id: string) => {
  const m = molecula(id);
  if (!m) throw new Error(`molécula ${id} não está no JSON`);
  return m;
};
const texto = (s: string) =>
  partesDoSimbolo(s)
    .map((p) => (p.sub ? `_{${p.t}}` : p.sup ? `^{${p.t}}` : p.t))
    .join('');

describe('partesDoSimbolo: subscritos como o livro escreve', () => {
  it('operações, grupos e representações', () => {
    expect(texto('2C3')).toBe('2C_{3}');
    expect(texto("σv'(yz)")).toBe('σ_{v}′(yz)');
    expect(texto("2C2''")).toBe('2C_{2}″');
    expect(texto('A1g')).toBe('A_{1g}');
    expect(texto('D∞h')).toBe('D_{∞h}');
    expect(texto('Td')).toBe('T_{d}');
    expect(texto('12S10³')).toBe('12S_{10}³');
    expect(texto('A1 (Σ+)')).toBe('A_{1} (Σ^{+})');
    expect(texto('3C2(=C4²)')).toBe('3C_{2}(=C_{4}²)');
    expect(texto('Hg')).toBe('H_{g}');
    expect(texto('σv(H1)')).toBe('σ_{v}(H1)'); // H1 é o nome do átomo: sem subscrito
  });
});

describe('potenciaDaOperacao (Miessler, p. 76–78)', () => {
  it('Cn^k: três C3 voltam ao início; C6² = C3 e C6³ = C2', () => {
    expect(potenciaDaOperacao('Cn', 3, 1)).toEqual({ rotulo: 'C3' });
    expect(potenciaDaOperacao('Cn', 3, 2)).toEqual({ rotulo: 'C3²' });
    expect(potenciaDaOperacao('Cn', 3, 3).igual).toBe('E');
    expect(potenciaDaOperacao('Cn', 6, 2).igual).toBe('C3');
    expect(potenciaDaOperacao('Cn', 6, 3).igual).toBe('C2');
  });
  it('Sn^k: duas S4 dão C2 (p. 78); S4⁴ = E; S3³ = σh; S3⁶ = E', () => {
    expect(potenciaDaOperacao('Sn', 4, 1)).toEqual({ rotulo: 'S4' });
    expect(potenciaDaOperacao('Sn', 4, 2).igual).toBe('C2');
    expect(potenciaDaOperacao('Sn', 4, 3)).toEqual({ rotulo: 'S4³' });
    expect(potenciaDaOperacao('Sn', 4, 4).igual).toBe('E');
    expect(potenciaDaOperacao('Sn', 3, 3).igual).toBe('σh');
    expect(potenciaDaOperacao('Sn', 3, 6).igual).toBe('E');
    expect(potenciaDaOperacao('Sn', 6, 3)).toEqual({ rotulo: 'S6³' });
  });
  it('operacoesGeradas: C3 → C3, C3², E; S4 → S4, C2, S4³, E; ∞ → nenhuma lista', () => {
    expect(operacoesGeradas('Cn', 3).map((o) => o.igual ?? o.rotulo)).toEqual(['C3', 'C3²', 'E']);
    expect(operacoesGeradas('Sn', 4).map((o) => o.igual ?? o.rotulo)).toEqual(['S4', 'C2', 'S4³', 'E']);
    expect(operacoesGeradas('sigma').map((o) => o.igual ?? o.rotulo)).toEqual(['σ', 'E']);
    expect(operacoesGeradas('Cn', Infinity)).toEqual([]);
  });
  it('σ e i aplicadas duas vezes = E', () => {
    expect(potenciaDaOperacao('sigma', undefined, 2).igual).toBe('E');
    expect(potenciaDaOperacao('i', undefined, 2).igual).toBe('E');
  });
});

describe('galeria dos grupos', () => {
  it('família de cada grupo (Tab. 4.2–4.4, p. 82–88)', () => {
    expect(familiaDoGrupo('Ci')).toBe('baixa');
    expect(familiaDoGrupo('C3v')).toBe('cn');
    expect(familiaDoGrupo('D3d')).toBe('dn');
    expect(familiaDoGrupo('Oh')).toBe('poliedros');
    expect(familiaDoGrupo('D∞h')).toBe('lineares');
  });
  it('tamanho em escala logarítmica, com variação grande: h = 1 → mínimo; h = 120 → máximo; ∞ → máximo', () => {
    expect(ladoDoCartao(1)).toBe(LADO_MINIMO);
    expect(ladoDoCartao(120)).toBe(LADO_MAXIMO);
    expect(ladoDoCartao(Infinity)).toBe(LADO_MAXIMO);
    expect(LADO_MAXIMO / LADO_MINIMO).toBeGreaterThan(3); // a diferença tem de saltar aos olhos
    // log: dobrar a ordem soma sempre o mesmo tanto ao lado
    expect(ladoDoCartao(4) - ladoDoCartao(2)).toBeCloseTo(ladoDoCartao(8) - ladoDoCartao(4), -0.5);
  });
  it('ordens do livro: Td 24, Oh 48, Ih 120 (p. 83); cartões em ordem crescente dentro da família', () => {
    const c = cartoesDaGaleria();
    expect(c).toHaveLength(MOLECULAS.length);
    expect(c.find((x) => x.grupo === 'Oh')!.ordem).toBe(48);
    expect(c.find((x) => x.grupo === 'Ih')!.ordem).toBe(120);
    expect(c.find((x) => x.grupo === 'Td')!.ordem).toBe(24);
    for (let k = 1; k < c.length; k++) if (c[k].familia === c[k - 1].familia) expect(c[k].ordem).toBeGreaterThanOrEqual(c[k - 1].ordem);
  });
  it('quiral só com rotações próprias (p. 100–101): C1 e C2 sim; Cs, C2v, Td, lineares não', () => {
    expect(ehQuiral(mol('CHFClBr'))).toBe(true);
    expect(ehQuiral(mol('H2O2'))).toBe(true);
    expect(ehQuiral(mol('H2C=CClBr'))).toBe(false);
    expect(ehQuiral(mol('H2O'))).toBe(false);
    expect(ehQuiral(mol('CH4'))).toBe(false);
    expect(ehQuiral(mol('CO2'))).toBe(false);
  });
});

describe('tabela de caracteres viva: a tabela do livro concorda com a geometria', () => {
  it('lê os rótulos das colunas', () => {
    expect(lerRotuloDeClasse('2C3')).toMatchObject({ coeficiente: 2, letra: 'C', n: 3 });
    expect(lerRotuloDeClasse("σv'(yz)")).toMatchObject({ letra: 'σ', tipo: 'v', linhas: 1, coordenadas: 'yz' });
    expect(lerRotuloDeClasse('12C5²')).toMatchObject({ coeficiente: 12, n: 5, k: 2 });
    expect(lerRotuloDeClasse('3C2(=C4²)')).toMatchObject({ coeficiente: 3, n: 2, coordenadas: undefined });
  });
  it('funções lineares da coluna da direita', () => {
    expect(funcoesLineares('x, Ry; xz').map((f) => f.nome)).toEqual(['x', 'Ry']);
    expect(funcoesLineares('(x, y), (Rx, Ry); (x²−y², xy), (xz, yz)').map((f) => f.nome)).toEqual(['(x, y)', '(Rx, Ry)']);
    expect(funcoesLineares('z; x²+y², z²').map((f) => f.nome)).toEqual(['z']);
  });

  const finitos = TABELAS.filter((t) => t.ordem !== null && MOLECULAS.some((m) => m.grupo === t.grupo));
  for (const t of finitos) {
    it(`${t.grupo}: cada coluna casa com UMA classe da molécula, do tamanho do livro (Apêndice C)`, () => {
      const col = colunasVivas(t.grupo)!;
      expect(col).not.toBeNull();
      expect(col.map((c) => c.operacoes.length)).toEqual(t.tamanho_das_classes);
      expect(col.reduce((s, c) => s + c.tamanho, 0)).toBe(t.ordem);
    });
    it(`${t.grupo}: o que cada operação faz com x, y, z, Rx… é o caractere da tabela`, () => {
      // inclui o D2d: o aleno do JSON foi girado 45° em z (09/12/2026) para seguir a convenção do livro
      // (C2′ sobre x e y, σd nas diagonais; B1 = x²−y², B2 = xy). Antes, B1 e B2 saíam trocados.
      expect(conferirFuncoes(t, colunasVivas(t.grupo)!)).toEqual([]);
    });
  }

  it('CONTROLE PLANTADO: o aleno girado de volta 45° (orientação antiga) troca B1 e B2 e reprova', () => {
    const aleno = mol('H2C=C=CH2');
    const c = Math.SQRT1_2;
    const antigo = { ...aleno, atomos: aleno.atomos.map((a) => ({ ...a, x: c * a.x + c * a.y, y: -c * a.x + c * a.y })) };
    const erros = conferirFuncoes(tabelaDe('D2d')!, colunasVivas('D2d', [antigo])!);
    expect(erros.length).toBeGreaterThan(0);
    expect(erros.every((e) => /x²−y²|xy/.test(e))).toBe(true);
  });

  it('D5h (ferroceno, CRC p. 9-32): a classe 2S5³ do livro (p. 630) é achada com esse nome', () => {
    const col = colunasVivas('D5h')!;
    expect(col.map((c) => c.rotulo)).toContain('2S5³');
    expect(col.find((c) => c.rotulo === '2S5³')!.operacoes.every((o) => o.rotulo === 'S5³')).toBe(true);
  });

  it('CONTROLE PLANTADO: trocar B1 e B2 da água (plano yz em vez de xz) reprova', () => {
    const c2v = structuredClone(tabelaDe('C2v')!);
    const b1 = c2v.irreps.findIndex((r) => r.nome === 'B1');
    const b2 = c2v.irreps.findIndex((r) => r.nome === 'B2');
    [c2v.irreps[b1].funcoes, c2v.irreps[b2].funcoes] = [c2v.irreps[b2].funcoes, c2v.irreps[b1].funcoes];
    expect(conferirFuncoes(c2v, colunasVivas('C2v')!).length).toBeGreaterThan(0);
  });

  it('classes de conjugação: C3v tem 3 classes (1, 2, 3); Oh tem 10', () => {
    expect(classesDeConjugacao(operacoesDoGrupo(mol('NH3'))!).map((c) => c.length).sort()).toEqual([1, 2, 3]);
    expect(classesDeConjugacao(operacoesDoGrupo(mol('SF6'))!)).toHaveLength(10);
  });
});

/** Lista de discordâncias entre a tabela e as matrizes (vazia = tudo certo). */
function conferirFuncoes(t: TabelaDeCaracteres, colunas: ColunaViva[]): string[] {
  const erros: string[] = [];
  for (const ir of t.irreps)
    for (const f of funcoesLineares(ir.funcoes))
      colunas.forEach((col, c) => {
        for (const o of col.operacoes) {
          const chi = caractereDaFuncao(o.matriz, f);
          if (Math.abs(chi - (ir.caracteres[c] as number)) > 1e-3) erros.push(`${t.grupo} ${ir.nome} ${f.nome} ${col.rotulo}: ${chi} ≠ ${ir.caracteres[c]}`);
        }
      });
  // linhas de dimensão 1: as funções quadráticas (x²−y², xy…) também têm de dar o caractere (distingue σv × σd no C4v)
  for (const ir of t.irreps.filter((r) => r.caracteres[0] === 1))
    for (const q of funcoesQuadraticas(ir.funcoes))
      colunas.forEach((col, c) => {
        for (const o of col.operacoes) {
          const chi = caractereDaQuadratica(o.matriz, q);
          if (Math.abs(chi - (ir.caracteres[c] as number)) > 1e-3) erros.push(`${t.grupo} ${ir.nome} ${q} ${col.rotulo}: ${chi} ≠ ${ir.caracteres[c]}`);
        }
      });
  // linhas de dimensão 2 ou 3: cada conjunto entre parênteses, como (xy, xz, yz), tem de se transformar dentro de si
  // e o traço da matriz de transformação é o caractere (achado #12 da revisão: antes só as de dimensão 1 eram conferidas)
  for (const ir of t.irreps.filter((r) => (r.caracteres[0] as number) > 1))
    for (const g of gruposQuadraticos(ir.funcoes))
      colunas.forEach((col, c) => {
        for (const o of col.operacoes) {
          const chi = caractereDoConjunto(o.matriz, g);
          if (!(Math.abs(chi - (ir.caracteres[c] as number)) < 1e-3)) erros.push(`${t.grupo} ${ir.nome} (${g.join(', ')}) ${col.rotulo}: ${chi} ≠ ${ir.caracteres[c]}`);
        }
      });
  return erros;
}

describe('nomes das linhas (Mulliken, p. 99–100) e funções de 2º grau em conjuntos (achado #12)', () => {
  for (const t of TABELAS.filter((x) => x.ordem !== null))
    it(`${t.grupo}: cada nome segue as regras (A/B, E/T, 1/2, g/u, ′/″)`, () => {
      expect(problemasDeRotulo(t)).toEqual([]);
    });

  it('controle plantado: trocar só os NOMES A1″ e A2″ do D5h reprova', () => {
    const d5h = structuredClone(tabelaDe('D5h')!);
    const a = d5h.irreps.find((r) => r.nome === "A1''")!;
    const b = d5h.irreps.find((r) => r.nome === "A2''")!;
    [a.nome, b.nome] = [b.nome, a.nome];
    expect(problemasDeRotulo(d5h).length).toBeGreaterThan(0);
  });

  it('controle plantado: trocar ′ por ″ (A1′ ↔ A1″) também reprova', () => {
    const d5h = structuredClone(tabelaDe('D5h')!);
    const a = d5h.irreps.find((r) => r.nome === "A1'")!;
    const b = d5h.irreps.find((r) => r.nome === "A1''")!;
    [a.nome, b.nome] = [b.nome, a.nome];
    expect(problemasDeRotulo(d5h).length).toBeGreaterThan(0);
  });

  it('no Oh, os conjuntos (2z²−x²−y², x²−y²) e (xy, xz, yz) são lidos', () => {
    const oh = tabelaDe('Oh')!;
    expect(gruposQuadraticos(oh.irreps.find((r) => r.nome === 'Eg')!.funcoes)).toHaveLength(1);
    expect(gruposQuadraticos(oh.irreps.find((r) => r.nome === 'T2g')!.funcoes)).toEqual([['xy', 'xz', 'yz']]);
  });

  it('controle plantado: trocar as funções de 2º grau de Eg e T2g no Oh reprova', () => {
    const oh = structuredClone(tabelaDe('Oh')!);
    const eg = oh.irreps.find((r) => r.nome === 'Eg')!;
    const t2g = oh.irreps.find((r) => r.nome === 'T2g')!;
    [eg.funcoes, t2g.funcoes] = [t2g.funcoes, eg.funcoes];
    expect(conferirFuncoes(oh, colunasVivas('Oh')!).length).toBeGreaterThan(0);
  });

  it('o caractere de um conjunto é o traço: E dá a dimensão; função fora do conjunto dá NaN', () => {
    const E = [
      [1, 0, 0],
      [0, 1, 0],
      [0, 0, 1],
    ] as Parameters<typeof caractereDoConjunto>[0];
    expect(caractereDoConjunto(E, ['xy', 'xz', 'yz'])).toBeCloseTo(3);
    // C4(z): leva xz em yz; (xz) sozinho não é conjunto fechado
    const C4 = [
      [0, -1, 0],
      [1, 0, 0],
      [0, 0, 1],
    ] as Parameters<typeof caractereDoConjunto>[0];
    expect(caractereDoConjunto(C4, ['xz', 'yz'])).toBeCloseTo(0);
    expect(caractereDoConjunto(C4, ['xz'])).toBeNaN();
  });
});

// ------------------------------------------------------------
// Moléculas SINTÉTICAS, SÓ PARA TESTE (achado #13): o simetria.json não tem molécula real com geometria de fonte
// nos grupos D3 nem S4, então os ramos "Dn" e "S2n" do fluxograma são exercitados com pontos abstratos ("X"), montados
// como a órbita de um ponto genérico sob as operações do grupo. NÃO são moléculas e não aparecem no site.
// ------------------------------------------------------------
const giroZ = (p: number[], ang: number) => [p[0] * Math.cos(ang) - p[1] * Math.sin(ang), p[0] * Math.sin(ang) + p[1] * Math.cos(ang), p[2]];
function sintetica(id: string, pontos: number[][]): Molecula {
  return { id: `${id}-so-para-teste`, nome: `${id} sintética (só para teste)`, atomos: pontos.map(([x, y, z]) => ({ el: 'X', x, y, z })) };
}
describe('ramos Dn e S2n do fluxograma com moléculas sintéticas (só para teste)', () => {
  it('D3: órbita de um ponto genérico sob C3 e C2(x) é D3 (quiral, sem planos)', () => {
    const p0 = [1.0, 0.3, 0.7];
    const pontos: number[][] = [];
    for (let k = 0; k < 3; k++) {
      const p = giroZ(p0, (2 * Math.PI * k) / 3);
      pontos.push(p, [p[0], -p[1], -p[2]]); // C2 em torno de x
    }
    expect(classificar(sintetica('D3', pontos)).grupo).toBe('D3');
  });

  it('S4: órbita de um ponto genérico sob S4(z) é S4 (só C2 e S4 no eixo, sem planos)', () => {
    // duas órbitas (4 pontos sozinhos formam um tetraedro achatado, que já é D2d)
    const pontos: number[][] = [];
    for (const p0 of [[1.0, 0.3, 0.7], [0.4, 1.2, 0.2]])
      for (let k = 0; k < 4; k++) {
        const p = giroZ(p0, (Math.PI / 2) * k);
        pontos.push([p[0], p[1], k % 2 === 0 ? p[2] : -p[2]]); // S4 = C4 seguido de σh
      }
    expect(classificar(sintetica('S4', pontos)).grupo).toBe('S4');
  });

  it('controle: órbitas só de C3 (sem as cópias do C2) dão C3', () => {
    // duas órbitas de C3 em alturas diferentes (3 pontos sozinhos seriam um triângulo plano, D3h)
    const pontos = [[1.0, 0.3, 0.7], [0.4, 1.2, -0.5]].flatMap((p0) => [0, 1, 2].map((k) => giroZ(p0, (2 * Math.PI * k) / 3)));
    expect(classificar(sintetica('C3', pontos)).grupo).toBe('C3');
  });
});

describe('ortogonalidade (p. 94–99)', () => {
  for (const t of TABELAS.filter((x) => x.ordem !== null)) {
    it(`${t.grupo}: linhas diferentes somam 0; a mesma linha soma h = ${t.ordem}`, () => {
      t.irreps.forEach((_, i) =>
        t.irreps.forEach((__, j) => {
          const p = produtoDeLinhas(t, i, j)!;
          expect(p.soma).toBeCloseTo(i === j ? t.ordem! : 0, 2);
        }),
      );
    });
  }
  it('grupos infinitos: sem conta (devolve null)', () => {
    expect(produtoDeLinhas(tabelaDe('D∞h')!, 0, 1)).toBeNull();
  });
});

describe('tabela de produto', () => {
  it('C3v (amônia): 6 operações, quadrado latino, E na diagonal das que são a própria inversa', () => {
    const ops = operacoesNomeadas(mol('NH3'))!;
    expect(ops).toHaveLength(6);
    const P = tabelaDeProduto(ops);
    const nomes = ops.map((o) => o.nome);
    // fechamento e quadrado latino: cada linha e cada coluna tem cada operação uma vez
    for (const linha of P) expect(new Set(linha).size).toBe(6);
    for (let b = 0; b < 6; b++) expect(new Set(P.map((l) => l[b])).size).toBe(6);
    expect(P.flat()).not.toContain(-1);
    const i = (n: string) => nomes.indexOf(n);
    expect(nomes).toEqual(expect.arrayContaining(['E', 'C3', 'C3²']));
    expect(nomes[P[i('C3')][i('C3')]]).toBe('C3²'); // C3 · C3 = C3²
    expect(nomes[P[i('C3')][i('C3²')]]).toBe('E');
    for (const n of nomes.filter((x) => x.startsWith('σ'))) expect(nomes[P[i(n)][i(n)]]).toBe('E');
    // nomes únicos e legíveis: os três planos levam o nome do H que fica neles
    expect(nomes.filter((x) => x.startsWith('σv(H')).sort()).toEqual(['σv(H1)', 'σv(H2)', 'σv(H3)']);
  });
  it('C2v (água): σv(xz) · σv(yz) = C2 (grupo abeliano)', () => {
    const ops = operacoesNomeadas(mol('H2O'))!;
    const nomes = ops.map((o) => o.nome);
    const P = tabelaDeProduto(ops);
    const i = (n: string) => nomes.indexOf(n);
    expect(nomes).toEqual(['E', 'C2', 'σv(xz)', 'σv(yz)']);
    expect(nomes[P[i('σv(xz)')][i('σv(yz)')]]).toBe('C2');
    expect(nomes[P[i('σv(yz)')][i('σv(xz)')]]).toBe('C2');
  });
});

// ============================================================
// simetria.test.ts — confere o modelo do módulo 3 contra o LIVRO.
// Livro: Miessler, Fischer e Tarr, Química Inorgânica, 5ª ed. (Pearson, 2014),
// cap. 4 (p. 75–102) e Apêndice C (p. 625–634). Página impressa = PDF − 15.
// A ideia: a busca numérica (sem saber a resposta) tem de chegar ao grupo que o
// livro dá, com as MESMAS operações que o cabeçalho da tabela de caracteres lista.
// E um controle plantado: estragar a molécula de propósito tem de mudar o grupo.
// ============================================================
import { describe, expect, it } from 'vitest';
import {
  FLUXOGRAMA,
  MOLECULAS,
  TOLERANCIA,
  aplicarOperacao,
  classificar,
  elementosDeSimetria,
  ehOperacaoDeSimetria,
  inventario,
  ligacoesPorDistancia,
  nomeDoElemento,
  molecula,
  operacoesDoGrupo,
  ordemDoGrupo,
  posicoesIntermediarias,
  rotulosDosAtomos,
  tabelaDe,
  type Molecula,
  type Vec,
} from './simetria';

const mol = (id: string) => {
  const m = molecula(id);
  if (!m) throw new Error(`molécula ${id} não está no JSON`);
  return m;
};
const perto = (a: Vec, b: Vec, tol = TOLERANCIA) => a.every((v, i) => Math.abs(v - b[i]) <= tol);

describe('classificar: o grupo calculado é o do livro, para cada molécula do JSON', () => {
  for (const m of MOLECULAS) {
    // a página de cada uma está em m.grupo_no_livro (ex.: NH3 → Fig. 4.11, p. 85)
    it(`${m.id} é ${m.grupo} (${m.grupo_no_livro.replace(/^.*\(Pearson, 2014\), /, '')})`, () => {
      expect(classificar(m).grupo).toBe(m.grupo);
    });
  }
});

/** Lê o cabeçalho da tabela ("8C3", "3C2(=C4²)", "σv'(yz)") e conta as operações por rótulo. */
function contarCabecalho(operacoes: string[]): Record<string, number> {
  const conta: Record<string, number> = {};
  for (const col of operacoes) {
    const [, mult, resto] = col.match(/^(\d*)(.*)$/)!;
    const rotulo = resto
      .replace(/\(.*\)/, '') // tira (z), (xz), (=C4²)
      .replace(/['′″]/g, '') // C2' e C2'' são C2
      .replace(/^σ.*/, 'σ'); // σh, σv, σd são todos reflexões
    conta[rotulo] = (conta[rotulo] ?? 0) + (mult ? Number(mult) : 1);
  }
  return conta;
}

describe('operacoesDoGrupo: as operações achadas são as do cabeçalho da tabela de caracteres (Apêndice C)', () => {
  for (const m of MOLECULAS) {
    const t = tabelaDe(m.grupo);
    if (!t || t.ordem === null) continue; // lineares: ordem infinita (testadas abaixo)
    it(`${m.id} (${m.grupo}): ${t.operacoes.join(', ')} — ${t.fonte.match(/p\. \d+/)?.[0]}`, () => {
      const ops = operacoesDoGrupo(m)!;
      const achado: Record<string, number> = {};
      for (const o of ops) achado[o.rotulo] = (achado[o.rotulo] ?? 0) + 1;
      expect(achado).toEqual(contarCabecalho(t.operacoes));
      // ordem do grupo = total de operações = soma do tamanho das classes
      expect(ops.length).toBe(t.ordem);
      expect(t.tamanho_das_classes!.reduce((a, b) => a + b, 0)).toBe(t.ordem);
    });
  }
});

describe('água (C2v): E, C2, σv(xz), σv′(yz) — Miessler, Ex. 4.1, p. 80; tabela C2v, p. 626; plano molecular xz, p. 92', () => {
  const h2o = mol('H2O');
  it('C2 em z troca os dois H e deixa o O', () => {
    expect(aplicarOperacao(h2o, { tipo: 'Cn', n: 2, eixo: [0, 0, 1] }).permutacao).toEqual([0, 2, 1]);
  });
  it('σv(xz), o plano da molécula, não troca nada', () => {
    expect(aplicarOperacao(h2o, { tipo: 'sigma', normal: [0, 1, 0] }).permutacao).toEqual([0, 1, 2]);
  });
  it('σv′(yz) troca os dois H (a MESMA troca do C2, mas por outro caminho: eixo não é plano)', () => {
    expect(aplicarOperacao(h2o, { tipo: 'sigma', normal: [1, 0, 0] }).permutacao).toEqual([0, 2, 1]);
  });
  it('não tem i nem σh', () => {
    expect(ehOperacaoDeSimetria(h2o, { tipo: 'i' })).toBe(false);
    expect(ehOperacaoDeSimetria(h2o, { tipo: 'sigma', normal: [0, 0, 1] })).toBe(false);
  });
  it('elementos: E, um C2, dois σ', () => {
    const tipos = elementosDeSimetria(h2o).map((o) => (o.tipo === 'Cn' ? `C${o.n}` : o.tipo));
    expect(tipos.sort()).toEqual(['C2', 'E', 'sigma', 'sigma']);
  });
});

describe('amônia (C3v): E, 2C3, 3σv — Miessler, Fig. 4.11, p. 85; tabela C3v, p. 626', () => {
  const nh3 = mol('NH3');
  it('C3 em z gira os três H em ciclo; três C3 seguidos voltam ao início (C3³ = E)', () => {
    const c3 = { tipo: 'Cn' as const, n: 3, eixo: [0, 0, 1] as Vec };
    const p = aplicarOperacao(nh3, c3).permutacao;
    expect(p[0]).toBe(0);
    expect(new Set(p.slice(1))).toEqual(new Set([1, 2, 3]));
    expect(p.slice(1).every((j, k) => j !== k + 1)).toBe(true); // todo H muda de lugar
    let m: Molecula = nh3;
    for (let k = 0; k < 3; k++) {
      const c = aplicarOperacao(m, c3).coordenadas;
      m = { ...m, atomos: m.atomos.map((a, i) => ({ el: a.el, x: c[i][0], y: c[i][1], z: c[i][2] })) };
    }
    m.atomos.forEach((a, i) => expect(perto([a.x, a.y, a.z], [nh3.atomos[i].x, nh3.atomos[i].y, nh3.atomos[i].z])).toBe(true));
  });
  it('três planos verticais, nenhum horizontal, sem i', () => {
    const inv = inventario(nh3);
    expect(inv.planos.length).toBe(3);
    // as normais ficam no plano xy (z ≈ 0, com folga para as 4 casas decimais do JSON)
    expect(inv.planos.every((n) => Math.abs(n[2]) < 1e-3)).toBe(true);
    expect(inv.inversao).toBe(false);
  });
  it('σh não é operação de simetria: os H caem em lugares vazios (permutação com −1)', () => {
    expect(aplicarOperacao(nh3, { tipo: 'sigma', normal: [0, 0, 1] }).permutacao.slice(1)).toEqual([-1, -1, -1]);
  });
});

describe('moléculas lineares (Miessler, p. 83; tabelas C∞v e D∞h, p. 632)', () => {
  it('HCl é C∞v e CO2 é D∞h; a ordem é infinita (null na tabela)', () => {
    expect(classificar(mol('HCl')).grupo).toBe('C∞v');
    expect(classificar(mol('CO2')).grupo).toBe('D∞h');
    expect(ordemDoGrupo(mol('CO2'))).toBe(Infinity);
    expect(tabelaDe('D∞h')!.ordem).toBeNull();
  });
  it('a inversão troca os dois O do CO2 e deixa o C', () => {
    expect(aplicarOperacao(mol('CO2'), { tipo: 'i' }).permutacao).toEqual([0, 2, 1]);
  });
  it('um giro de qualquer ângulo em torno do eixo é simetria (C∞)', () => {
    expect(ehOperacaoDeSimetria(mol('HCl'), { tipo: 'Cn', n: 7, eixo: [0, 0, 1] })).toBe(true);
  });
});

describe('aleno (D2d): o eixo principal tem de ser o que também é S4 (regra nossa; Miessler, Tab. 4.4, p. 88)', () => {
  const aleno = mol('H2C=C=CH2');
  it('com a regra, o principal é o eixo C=C=C (z) e o grupo é D2d', () => {
    const c = classificar(aleno);
    expect(c.grupo).toBe('D2d');
    expect(Math.abs(c.eixoPrincipal!.eixo[2])).toBeCloseTo(1, 6);
  });
  it('escolhendo um C2 perpendicular como principal, o fluxograma erra e dá D2 (é por isso que a regra existe)', () => {
    // desde 09/12/2026 o aleno segue a convenção D2d do livro (girado 45° em z): os C2 perpendiculares ficam sobre x e y
    expect(classificar(aleno, { eixoPrincipal: [1, 0, 0] }).grupo).toBe('D2');
  });
});

describe('controle plantado: um átomo deslocado derruba a simetria', () => {
  const deslocar = (m: Molecula, i: number, d: Vec): Molecula => ({
    ...m,
    id: `${m.id}-estragada`,
    atomos: m.atomos.map((a, k) => (k === i ? { ...a, x: a.x + d[0], y: a.y + d[1], z: a.z + d[2] } : a)),
  });
  it('NH3 com um H puxado 0,05 Å em x (dentro do seu plano σv) cai de C3v para Cs', () => {
    const r = classificar(deslocar(mol('NH3'), 1, [0.05, 0, 0]));
    expect(r.grupo).not.toBe('C3v');
    expect(r.grupo).toBe('Cs');
  });
  it('CH4 com um H esticado ao longo da ligação cai de Td para C3v', () => {
    const ch4 = mol('CH4');
    const h = ch4.atomos[1];
    const u = Math.hypot(h.x, h.y, h.z);
    expect(classificar(deslocar(ch4, 1, [(0.05 * h.x) / u, (0.05 * h.y) / u, (0.05 * h.z) / u])).grupo).toBe('C3v');
  });
  it('H2O com um H deslocado cai de C2v para Cs (três átomos sempre estão num plano: sobra só ele)', () => {
    expect(classificar(deslocar(mol('H2O'), 1, [0, 0.05, 0.02])).grupo).toBe('Cs');
  });
  it('um erro abaixo da tolerância (0,001 Å, arredondamento) não muda o grupo', () => {
    expect(classificar(deslocar(mol('NH3'), 1, [0.001, 0, 0])).grupo).toBe('C3v');
  });
});

describe('animação: posicoesIntermediarias começa na molécula e termina em aplicarOperacao', () => {
  const casos: [string, Parameters<typeof aplicarOperacao>[1]][] = [
    ['NH3', { tipo: 'Cn', n: 3, eixo: [0, 0, 1] }],
    ['H2O', { tipo: 'sigma', normal: [1, 0, 0] }],
    ['SF6', { tipo: 'i' }],
    ['CH4', { tipo: 'Sn', n: 4, eixo: [0, 0, 1] }],
  ];
  for (const [id, op] of casos) {
    it(`${id}, ${op.tipo}`, () => {
      const m = mol(id);
      const fim = aplicarOperacao(m, op).coordenadas;
      posicoesIntermediarias(m, op, 0).forEach((p, i) => expect(perto(p, [m.atomos[i].x, m.atomos[i].y, m.atomos[i].z], 1e-9)).toBe(true));
      posicoesIntermediarias(m, op, 1).forEach((p, i) => expect(perto(p, fim[i], 1e-9)).toBe(true));
    });
  }
  it('o S4 do metano é simetria, mas o C4 sozinho não é (Miessler, p. 78)', () => {
    const ch4 = mol('CH4');
    const s4 = operacoesDoGrupo(ch4)!.find((o) => o.rotulo === 'S4')!.op;
    expect(ehOperacaoDeSimetria(ch4, s4)).toBe(true);
    expect(ehOperacaoDeSimetria(ch4, { ...s4, tipo: 'Cn' })).toBe(false);
  });
});

describe('fluxograma do JSON (Fig. 4.7, p. 81): estrutura', () => {
  const ids = new Set(FLUXOGRAMA.nos.map((n) => n.id));
  const familias = new Set(['Dnh', 'Dnd', 'Dn', 'Cnh', 'Cnv', 'S2n', 'Cn', 'C1', 'Cs', 'Ci', 'Td', 'Oh', 'Ih', 'C∞v', 'D∞h']);
  it('todo "sim"/"não" aponta para um nó ou para um grupo conhecido', () => {
    for (const n of FLUXOGRAMA.nos) for (const v of [n.sim, n.nao]) if (v !== null) expect(ids.has(v) || familias.has(v)).toBe(true);
  });
  it('o nó "principal" só identifica (não tem ramo "não")', () => {
    expect(FLUXOGRAMA.nos.find((n) => n.id === 'principal')!.nao).toBeNull();
  });
  it('cada molécula tem a tabela de caracteres do seu grupo', () => {
    for (const m of MOLECULAS) expect(tabelaDe(m.grupo), m.grupo).toBeDefined();
  });
});

describe('nomeDoElemento: σh, σv, σd e C2′/C2″ como no livro (Miessler, p. 77; Tab. 4.5, nota 1, p. 89)', () => {
  const nomes = (id: string) =>
    elementosDeSimetria(mol(id))
      .filter((o) => o.tipo === 'sigma' || (o.tipo === 'Cn' && o.n === 2))
      .map((o) => nomeDoElemento(mol(id), o))
      .sort();
  it('H2O: dois σv', () => expect(nomes('H2O').filter((x) => x.startsWith('σ'))).toEqual(['σv', 'σv']));
  it('BF3: σh e três σv; três C2′ (passam pelos F)', () => expect(nomes('BF3')).toEqual(['C2′', 'C2′', 'C2′', 'σh', 'σv', 'σv', 'σv']));
  it('XeF4 (D4h: 2C2′, 2C2″, σh, 2σv, 2σd; o C2 = C4² fica no eixo do C4; p. 630)', () =>
    expect(nomes('XeF4')).toEqual(['C2′', 'C2′', 'C2″', 'C2″', 'σd', 'σd', 'σh', 'σv', 'σv']));
  it('etano alternado (D3d): três σd', () => expect(nomes('C2H6').filter((x) => x.startsWith('σ'))).toEqual(['σd', 'σd', 'σd']));
  it('aleno (D2d): dois σd', () => expect(nomes('H2C=C=CH2').filter((x) => x.startsWith('σ'))).toEqual(['σd', 'σd']));
  it('SF6 (Oh): 3σh e 6σd', () => {
    const s = nomes('SF6').filter((x) => x.startsWith('σ'));
    expect(s.filter((x) => x === 'σh').length).toBe(3);
    expect(s.filter((x) => x === 'σd').length).toBe(6);
  });
});

describe('ligacoesPorDistancia (só para o desenho)', () => {
  const raio = (el: string) => ({ H: 0.31, B: 0.84, C: 0.76, O: 0.66 })[el] ?? 1;
  it('benzeno: 6 C–C e 6 C–H', () => expect(ligacoesPorDistancia(mol('C6H6'), raio).length).toBe(12));
  it('[B12H12]²⁻ em escala ilustrativa: 30 arestas B–B e 12 B–H', () => expect(ligacoesPorDistancia(mol('B12H12'), raio).length).toBe(42));
});

describe('rotulosDosAtomos (nomes que a tela mostra)', () => {
  it('água: O, H1, H2 — e o C2 troca H1 e H2, como diz o texto do módulo', () => {
    const h2o = mol('H2O');
    const r = rotulosDosAtomos(h2o);
    expect(r).toEqual(['O', 'H1', 'H2']);
    const p = aplicarOperacao(h2o, { tipo: 'Cn', n: 2, eixo: [0, 0, 1] }).permutacao;
    expect(p.map((j) => r[j])).toEqual(['O', 'H2', 'H1']);
  });
});

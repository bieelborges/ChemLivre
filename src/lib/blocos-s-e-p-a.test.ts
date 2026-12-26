// ============================================================
// blocos-s-e-p-a.test.ts — confere o modelo do módulo 8a contra o LIVRO.
// Livro: Miessler, Fischer e Tarr, Química Inorgânica, 5ª ed. (Pearson, 2014), cap. 8; página impressa = PDF − 15.
// As constantes LIVRO_* abaixo foram escritas À MÃO a partir do livro (não lidas do JSON): se alguém mexer no
// JSON (trocar um produto, um sinal, um dígito), o teste reprova.
// Controles plantados (testes que PRECISAM reprovar o caso errado, senão não protegem nada):
//   · trocar o produto do Na no ar (Na₂O₂ → Na₂O) tem de tirar o óxido do Na da tabela do livro;
//   · uma equação desbalanceada (2 Na + H₂O → 2 NaOH + H₂) e uma de carga errada (Mg + H⁺ → Mg²⁺ + H₂) reprovam;
//   · trocar o sinal ou um dígito de uma energia de ionização reprova contra a constante do livro;
//   · o controle do Na₂O₂ altera uma CÓPIA EM MEMÓRIA DO JSON e recarrega o modelo com ela (vi.doMock): assim
//     prova que um erro no arquivo de dados é pego, e não só que a comparação funciona;
//   · a faixa da ponte do diborano com a geometria antiga (H de fora, parecendo ligação B–B) reprova.
// ============================================================
import { describe, expect, it, vi } from 'vitest';
import dados from '../data/blocos-s-e-p-a.json';
import {
  COLUNAS_DA_MATRIZ,
  LINHAS_DA_MATRIZ,
  atomosDaFormula,
  balanceada,
  celulaDaMatriz,
  contagemDoDiborano,
  ESQUEMA_DIBORANO,
  equacaoEmTexto,
  excecoesDaEiNoPeriodo,
  faixaDaPonte,
  formulaComCarga,
  fracaoDeTamanho,
  lerEquacaoMhchem,
  opcoesDePrevisao,
  oxidoDoAlcalino,
  paresDiagonais,
  pontoQuadratica,
  produtoEmTexto,
  reacao,
  anomaliaDo2oPeriodo,
  FORA_DA_MATRIZ,
  tendenciaDoGrupo,
  todasAsReacoes,
  valorDe,
  type Equacao,
  grupoDe,
} from './blocos-s-e-p-a';

// ---------- constantes do livro (escritas à mão) ----------
/** Combustão no ar dos alcalinos, produto principal (Miessler, p. 256). */
const LIVRO_COMBUSTAO: Record<string, string> = { Li: 'Li2O', Na: 'Na2O2', K: 'KO2', Rb: 'RbO2', Cs: 'CsO2' };
/** 1ª energia de ionização, kJ/mol (Miessler, Tabelas 8.3 p. 255, 8.4 p. 259, 8.5 p. 261). */
const LIVRO_EI: Record<string, number> = { Li: 520, Na: 496, K: 419, Rb: 403, Cs: 376, Be: 899, Mg: 738, Ca: 590, Sr: 549, Ba: 503, B: 801, Al: 578, Ga: 579, In: 558, Tl: 589 };
/** Eletronegatividade de Allen dos grupos 1, 2 e 13 (Miessler, Tabelas 8.3 p. 255, 8.4 p. 259, 8.5 p. 261). */
const LIVRO_ALLEN: Record<string, number> = {
  Li: 0.912, Na: 0.869, K: 0.734, Rb: 0.706, Cs: 0.659,
  Be: 1.576, Mg: 1.293, Ca: 1.034, Sr: 0.963, Ba: 0.881,
  B: 2.051, Al: 1.613, Ga: 1.756, In: 1.656, Tl: 1.789,
};
/** Allen de elementos de fora dos grupos 1, 2 e 13 que o módulo copia: Si (Tab. 8.7, p. 267) e N (texto, p. 265). */
const LIVRO_ALLEN_OUTROS: Record<string, number> = { Si: 1.916, N: 3.066 };
/** Ponto de fusão, °C (Miessler, Tabelas 8.3 p. 255, 8.4 p. 259, 8.5 p. 261). */
const LIVRO_PF: Record<string, number> = {
  Li: 180.5, Na: 97.8, K: 63.2, Rb: 39.0, Cs: 28.5,
  Be: 1287, Mg: 649, Ca: 839, Sr: 768, Ba: 727,
  B: 2180, Al: 660, Ga: 29.8, In: 157, Tl: 304,
};
/** Distância O–O, pm (Miessler, Tabela 8.12, p. 287). */
const LIVRO_OO: Record<string, number> = { dioxigênio: 120.8, superóxido: 135, peróxido: 149 };
/** Raio de cristal NC 6, pm (Miessler, Tabela 2.9, p. 39). */
const LIVRO_RAIO: Record<string, number> = { Li: 90, Na: 116, K: 152, Rb: 166, Cs: 181, Be: 59, Mg: 86, Ca: 114, Sr: 132, Ba: 149, Al: 68 };

/** Compara uma tabela de valores com o livro; devolve os elementos que divergem (vazio = confere). */
function divergencias(livro: Record<string, number>, obtido: (s: string) => number | null): string[] {
  return Object.entries(livro)
    .filter(([s, v]) => obtido(s) !== v)
    .map(([s]) => s);
}

describe('oxidoDoAlcalino: combustão no ar (Miessler, p. 256)', () => {
  it('Li → óxido Li₂O, peróxido só como produto menor (p. 256)', () => {
    const o = oxidoDoAlcalino('Li')!;
    expect(o.principal).toBe('Li2O');
    expect(o.tipo).toBe('óxido');
    expect(o.menor).toBe('Li2O2');
  });
  it('Na → peróxido Na₂O₂, óxido como menor (p. 256)', () => {
    const o = oxidoDoAlcalino('Na')!;
    expect(o.principal).toBe('Na2O2');
    expect(o.tipo).toBe('peróxido');
    expect(o.menor).toBe('Na2O');
  });
  it('K, Rb e Cs → superóxido MO₂ (p. 256)', () => {
    for (const M of ['K', 'Rb', 'Cs']) {
      expect(oxidoDoAlcalino(M)!.tipo).toBe('superóxido');
      expect(oxidoDoAlcalino(M)!.principal).toBe(`${M}O2`);
    }
  });
  it('os cinco batem com a tabela do livro escrita à mão', () => {
    for (const [M, p] of Object.entries(LIVRO_COMBUSTAO)) expect(oxidoDoAlcalino(M)!.principal, M).toBe(p);
  });
  it('não responde para quem não é alcalino (Mg, B)', () => {
    expect(oxidoDoAlcalino('Mg')).toBeNull();
    expect(oxidoDoAlcalino('B')).toBeNull();
  });
  it('CONTROLE PLANTADO: Na₂O₂ → Na₂O numa CÓPIA do JSON faz o modelo divergir do livro (só no Na)', async () => {
    // cópia em memória do arquivo de dados, com o erro plantado no produto do Na no ar
    const copia = structuredClone(dados);
    const naO2 = copia.reacoes.find((r) => r.elemento === 'Na' && r.reagente === 'O2')!;
    naO2.produto = 'Na2O';
    vi.resetModules();
    vi.doMock('../data/blocos-s-e-p-a.json', () => ({ default: copia }));
    try {
      const modeloComErro = await import('./blocos-s-e-p-a');
      const erros = Object.entries(LIVRO_COMBUSTAO).filter(([M, p]) => modeloComErro.oxidoDoAlcalino(M)?.principal !== p);
      expect(erros.map(([M]) => M)).toEqual(['Na']);
    } finally {
      vi.doUnmock('../data/blocos-s-e-p-a.json');
      vi.resetModules();
    }
    // e o JSON de verdade (não a cópia) segue batendo com o livro
    expect(Object.entries(LIVRO_COMBUSTAO).filter(([M, p]) => oxidoDoAlcalino(M)!.principal !== p)).toEqual([]);
  });
  it('só levam "balanceada por nós" os óxidos dos alcalinos (Miessler, p. 256) e os hidretos MH₂ (Housecroft, p. 279)', () => {
    for (const r of todasAsReacoes()) {
      const deveSer = r.estado !== 'sem_dado_no_livro' && ((r.reagente === 'O2' && grupoDe(r.elemento) === 1) || (r.reagente === 'H2' && grupoDe(r.elemento) === 2));
      expect(r.balanceadaPorNos, `${r.elemento}+${r.reagente}`).toBe(deveSer);
    }
    expect(todasAsReacoes().filter((r) => r.balanceadaPorNos && r.reagente === 'O2').map((r) => r.elemento)).toEqual(['Li', 'Na', 'K', 'Rb', 'Cs']);
  });
});

describe('balanceada: átomos e carga', () => {
  it('TODAS as equações do JSON (principais e de produto menor) fecham em átomos e carga', () => {
    const falhas: string[] = [];
    let n = 0;
    for (const r of todasAsReacoes()) {
      for (const eq of [r.especies, r.especiesMenor]) {
        if (!eq) continue;
        n++;
        if (!balanceada(eq).ok) falhas.push(`${r.elemento} + ${r.reagente}`);
      }
    }
    expect(falhas).toEqual([]);
    expect(n).toBe(23 + 31 + 2); // 23 do Miessler (docs/fontes/blocos-s-e-p-a.md) + 31 do Housecroft (p. 262 e 279) + 2 produtos menores (Li, Na)
  });
  it('os átomos guardados no JSON batem com a própria fórmula (dupla conferência)', () => {
    for (const r of todasAsReacoes()) {
      for (const eq of [r.especies, r.especiesMenor]) {
        if (!eq) continue;
        for (const e of [...eq.reagentes, ...eq.produtos]) expect(e.atomos, `${r.elemento}+${r.reagente}: ${e.formula}`).toEqual(atomosDaFormula(e.formula));
      }
    }
  });
  it('o texto mhchem de cada equação diz o mesmo que as espécies (coeficiente, fórmula, carga)', () => {
    for (const r of todasAsReacoes()) {
      if (!r.equacao || !r.especies) continue;
      const lido = lerEquacaoMhchem(r.equacao);
      const simples = (l: Equacao['reagentes']) => l.map((e) => ({ coef: e.coef, formula: e.formula, carga: e.carga }));
      expect(lido.reagentes, r.equacao).toEqual(simples(r.especies.reagentes));
      expect(lido.produtos, r.equacao).toEqual(simples(r.especies.produtos));
    }
  });
  it('as três equações escritas no livro: Na + H₂O (p. 255), Ca + H₂O e Mg + H⁺ (p. 260)', () => {
    expect(equacaoEmTexto(reacao('Na', 'H2O')!.especies!)).toBe('2 Na + 2 H₂O → 2 NaOH + H₂');
    expect(equacaoEmTexto(reacao('Ca', 'H2O')!.especies!)).toBe('Ca + 2 H₂O → Ca(OH)₂ + H₂');
    expect(equacaoEmTexto(reacao('Mg', 'acidos')!.especies!)).toBe('Mg + 2 H⁺ → Mg²⁺ + H₂');
  });
  const Na = { coef: 2, formula: 'Na', carga: 0, atomos: { Na: 1 } };
  it('CONTROLE PLANTADO: 2 Na + H₂O → 2 NaOH + H₂ (falta uma água) reprova em O e H', () => {
    const b = balanceada({
      reagentes: [Na, { coef: 1, formula: 'H2O', carga: 0, atomos: { H: 2, O: 1 } }],
      produtos: [
        { coef: 2, formula: 'NaOH', carga: 0, atomos: { Na: 1, O: 1, H: 1 } },
        { coef: 1, formula: 'H2', carga: 0, atomos: { H: 2 } },
      ],
    });
    expect(b.ok).toBe(false);
    expect(b.desbalanceados.sort()).toEqual(['H', 'O']);
  });
  it('CONTROLE PLANTADO: Mg + H⁺ → Mg²⁺ + H₂ reprova (H e carga não fecham)', () => {
    const b = balanceada({
      reagentes: [
        { coef: 1, formula: 'Mg', carga: 0, atomos: { Mg: 1 } },
        { coef: 1, formula: 'H', carga: 1, atomos: { H: 1 } },
      ],
      produtos: [
        { coef: 1, formula: 'Mg', carga: 2, atomos: { Mg: 1 } },
        { coef: 1, formula: 'H2', carga: 0, atomos: { H: 2 } },
      ],
    });
    expect(b.ok).toBe(false);
    expect(b.carga).toEqual([1, 2]);
  });
  it('CONTROLE PLANTADO: só a carga errada (átomos certos) também reprova', () => {
    const certa = reacao('Mg', 'acidos')!.especies!;
    const plantada: Equacao = { ...certa, produtos: certa.produtos.map((p) => (p.formula === 'Mg' ? { ...p, carga: 1 } : p)) };
    expect(balanceada(certa).ok).toBe(true);
    expect(balanceada(plantada).ok).toBe(false);
  });
  it('atomosDaFormula lê parênteses: Ca(OH)₂ → Ca 1, O 2, H 2', () => {
    expect(atomosDaFormula('Ca(OH)2')).toEqual({ Ca: 1, O: 2, H: 2 });
  });
});

describe('reacao: estados da matriz', () => {
  it('Na + H₂O é equação do livro (com_dado); K + H₂O é generalizada do exemplo (p. 255)', () => {
    expect(reacao('Na', 'H2O')!.estado).toBe('com_dado');
    expect(reacao('K', 'H2O')!.estado).toBe('generalizado_do_exemplo');
  });
  it('sem dado nunca traz produto nem equação, e sempre traz o motivo', () => {
    for (const r of todasAsReacoes().filter((x) => x.estado === 'sem_dado_no_livro')) {
      expect(r.produto).toBeNull();
      expect(r.equacao).toBeNull();
      expect(r.motivo).toMatch(/não afirmar|não descreve/);
    }
  });
  it('a matriz tem 54 células com dado no JSON (23 do Miessler, 31 do Housecroft), mas Be + H⁺ fica fora (o livro diz que o Be é diferente, p. 260)', () => {
    const comDado = todasAsReacoes().filter((r) => r.estado !== 'sem_dado_no_livro');
    expect(comDado.length).toBe(54);
    expect(comDado.filter((r) => r.fonte.startsWith('Housecroft')).length).toBe(31);
    expect(reacao('Be', 'acidos')!.estado).toBe('generalizado_do_exemplo');
    const be = celulaDaMatriz('Be', 'acidos')!;
    expect(be.estado).toBe('sem_dado_no_livro');
    expect(be.motivo).toMatch(/p\. 260/);
  });
  it('a decisão "Be + H⁺ fora da matriz" está registrada no PRÓPRIO JSON, com motivo e página', () => {
    const noJson = dados.reacoes.find((r) => r.elemento === 'Be' && r.reagente === 'acidos') as { fora_da_matriz?: string };
    expect(noJson.fora_da_matriz).toMatch(/p\. 260/);
    expect(Object.keys(FORA_DA_MATRIZ)).toEqual(['Be|acidos']);
  });
  it('todas as células com dado ficam nas colunas da matriz e nas linhas dos grupos 1 e 2', () => {
    for (const r of todasAsReacoes().filter((x) => x.estado !== 'sem_dado_no_livro')) {
      expect(COLUNAS_DA_MATRIZ).toContain(r.reagente);
      expect(LINHAS_DA_MATRIZ as readonly string[]).toContain(r.elemento);
    }
  });
  it('nenhum elemento do grupo 13 tem reação no livro (p. 261–265 trata compostos, não reações do elemento)', () => {
    for (const s of ['B', 'Al', 'Ga', 'In', 'Tl']) for (const c of ['O2', 'H2O', 'acidos'] as const) expect(reacao(s, c)!.estado).toBe('sem_dado_no_livro');
  });
});

describe('opcoesDePrevisao: prever antes de ver', () => {
  it('toda célula com dado da matriz tem exatamente UMA opção certa, que é o produto do JSON', () => {
    for (const el of LINHAS_DA_MATRIZ)
      for (const rg of COLUNAS_DA_MATRIZ) {
        const c = celulaDaMatriz(el, rg)!;
        const op = opcoesDePrevisao(el, rg);
        if (c.estado === 'sem_dado_no_livro') {
          expect(op, `${el}+${rg}`).toEqual([]);
          continue;
        }
        expect(op.length, `${el}+${rg}`).toBeGreaterThanOrEqual(2);
        expect(op.filter((o) => o.correta).length, `${el}+${rg}`).toBe(1);
      }
  });
  it('Na + O₂: escolher Na₂O avisa que é só o produto menor (p. 256)', () => {
    const errada = opcoesDePrevisao('Na', 'O2').find((o) => o.id === 'oxido')!;
    expect(errada.correta).toBe(false);
    expect(errada.porque).toMatch(/produto menor/);
    expect(errada.porque).toMatch(/Na₂O₂/);
  });
  it('H₂, N₂ e halogênios: a certa é a fórmula neutra, e a errada manda contar as cargas', () => {
    const certa = (el: string, rg: 'H2' | 'N2' | 'halogenios' | 'O2') => opcoesDePrevisao(el, rg).find((o) => o.correta)!.porque;
    expect(certa('Na', 'H2')).toMatch(/NaH\./);
    expect(certa('Ca', 'H2')).toMatch(/CaH₂/);
    expect(certa('Li', 'N2')).toMatch(/Li₃N/);
    expect(certa('Mg', 'N2')).toMatch(/Mg₃N₂/);
    expect(certa('K', 'halogenios')).toMatch(/KX\./);
    expect(certa('Ba', 'halogenios')).toMatch(/BaX₂/);
    expect(certa('Mg', 'O2')).toMatch(/MgO\./);
    expect(opcoesDePrevisao('Ca', 'halogenios').find((o) => !o.correta)!.porque).toMatch(/Conte as cargas/);
    for (const [el, rg] of [['Na', 'N2'], ['Be', 'H2'], ['Be', 'H2O']] as const) expect(reacao(el, rg)!.estado).toBe('sem_dado_no_livro');
  });
  it('K + O₂: a certa é o superóxido', () => {
    expect(opcoesDePrevisao('K', 'O2').find((o) => o.correta)!.id).toBe('superoxido');
  });
});

describe('tendenciaDoGrupo: ordena só o que existe, sem extrapolar', () => {
  it('1ª EI de todos os 15 elementos bate com as Tabelas 8.3 (p. 255), 8.4 (p. 259) e 8.5 (p. 261)', () => {
    expect(divergencias(LIVRO_EI, (s) => valorDe(s, 'energia_ionizacao')!.valor)).toEqual([]);
  });
  it('eletronegatividade de Allen dos 15 elementos bate com as Tabelas 8.3, 8.4 e 8.5 (p. 255, 259, 261)', () => {
    expect(divergencias(LIVRO_ALLEN, (s) => valorDe(s, 'eletronegatividade')!.valor)).toEqual([]);
  });
  it('ponto de fusão dos 15 elementos bate com as Tabelas 8.3, 8.4 e 8.5 (p. 255, 259, 261)', () => {
    expect(divergencias(LIVRO_PF, (s) => valorDe(s, 'ponto_fusao')!.valor)).toEqual([]);
  });
  it('distâncias O–O de O₂, superóxido e peróxido batem com a Tabela 8.12 (p. 287)', () => {
    const ions = dados.ions_de_oxigenio.itens as { nome: string; distancia_OO_pm: number }[];
    expect(divergencias(LIVRO_OO, (nome) => ions.find((i) => i.nome === nome)?.distancia_OO_pm ?? null)).toEqual([]);
  });
  it('CONTROLE PLANTADO: um dígito trocado no Allen do Mg, no p.f. do Ca ou no O–O do peróxido reprova', () => {
    expect(divergencias({ ...LIVRO_ALLEN, Mg: 1.239 }, (s) => valorDe(s, 'eletronegatividade')!.valor)).toEqual(['Mg']);
    expect(divergencias({ ...LIVRO_PF, Ca: 893 }, (s) => valorDe(s, 'ponto_fusao')!.valor)).toEqual(['Ca']);
    const ions = dados.ions_de_oxigenio.itens as { nome: string; distancia_OO_pm: number }[];
    expect(divergencias({ ...LIVRO_OO, peróxido: 194 }, (nome) => ions.find((i) => i.nome === nome)?.distancia_OO_pm ?? null)).toEqual(['peróxido']);
  });
  it('as CÓPIAS de valores em relacoes_diagonais e na borazina batem com a fonte principal do JSON (elementos) ou com o livro', () => {
    const campo: Record<string, PropriedadeCopia> = { 'raio de cristal (NC 6)': 'raio', 'eletronegatividade (Allen)': 'eletronegatividade' };
    const falhas: string[] = [];
    for (const p of paresDiagonais())
      for (const n of p.numeros) {
        const prop = campo[n.grandeza];
        if (!prop) {
          falhas.push(`grandeza desconhecida: ${n.grandeza}`);
          continue;
        }
        for (const v of n.valores) {
          const principal = valorDe(v.simbolo, prop)?.valor ?? (prop === 'eletronegatividade' ? LIVRO_ALLEN_OUTROS[v.simbolo] : undefined);
          if (principal === undefined || v.valor !== principal) falhas.push(`${p.par.join('–')} ${n.grandeza} ${v.simbolo}: ${v.valor} ≠ ${principal}`);
        }
      }
    const bz = dados.boranos.borazina.eletronegatividade;
    if (bz.B.valor !== valorDe('B', 'eletronegatividade')!.valor) falhas.push(`borazina B: ${bz.B.valor}`);
    if (bz.N.valor !== LIVRO_ALLEN_OUTROS.N) falhas.push(`borazina N: ${bz.N.valor}`);
    expect(falhas).toEqual([]);
  });
  it('raios de cristal NC 6 batem com a Tabela 2.9 (p. 39)', () => {
    expect(divergencias(LIVRO_RAIO, (s) => valorDe(s, 'raio')!.valor)).toEqual([]);
  });
  it('CONTROLE PLANTADO: trocar o sinal ou um dígito da EI do Na reprova contra o livro', () => {
    expect(divergencias({ ...LIVRO_EI, Na: -496 }, (s) => valorDe(s, 'energia_ionizacao')!.valor)).toEqual(['Na']);
    expect(divergencias({ ...LIVRO_EI, Na: 469 }, (s) => valorDe(s, 'energia_ionizacao')!.valor)).toEqual(['Na']);
  });
  it('grupo 1: a EI DECRESCE descendo o grupo (520 > 496 > 419 > 403 > 376, p. 255)', () => {
    const t = tendenciaDoGrupo(1, 'energia_ionizacao');
    expect(t.sentido).toBe('decresce');
    expect(t.ordenados.map((v) => v.simbolo)).toEqual(['Cs', 'Rb', 'K', 'Na', 'Li']);
  });
  it('grupo 2: o raio do íon CRESCE descendo (59 < 86 < 114 < 132 < 149 pm, p. 39)', () => {
    expect(tendenciaDoGrupo(2, 'raio').sentido).toBe('cresce');
  });
  it('grupo 13: a EI NÃO é monotônica (801, 578, 579, 558, 589; p. 261)', () => {
    expect(tendenciaDoGrupo(13, 'energia_ionizacao').sentido).toBe('nao_monotona');
  });
  it('grupo 13: raios cristalinos NC 6 completos (Shannon 1976: B³⁺ 41, Al³⁺ 68, Ga³⁺ 76, In³⁺ 94, Tl³⁺ 102,5 pm) crescem descendo', () => {
    const t = tendenciaDoGrupo(13, 'raio');
    expect(t.semDado).toEqual([]);
    expect(t.ordenados.map((v) => v.simbolo)).toEqual(['B', 'Al', 'Ga', 'In', 'Tl']);
    expect(t.ordenados.map((v) => v.valor)).toEqual([41, 68, 76, 94, 102.5]);
    expect(t.sentido).toBe('cresce');
  });
  it('fracaoDeTamanho vai de 0,2 a 1 e deixa null como null', () => {
    expect(fracaoDeTamanho([10, null, 20, 15])).toEqual([0.2, null, 1, 0.6000000000000001]);
  });
});

type PropriedadeCopia = 'raio' | 'eletronegatividade';

describe('exceções da EI no período ≠ anomalia do 2º período (Miessler, p. 248 × p. 249)', () => {
  it('B < Be, Al < Mg e Ga < Ca: os três do grupo 13 ficam abaixo do grupo 2 anterior (p. 248), com os valores do JSON', () => {
    const x = excecoesDaEiNoPeriodo();
    expect(x.pares.map((p) => `${p.grupo13}<${p.grupo2}`)).toEqual(['B<Be', 'Al<Mg', 'Ga<Ca']);
    for (const p of x.pares) expect(valorDe(p.grupo13, 'energia_ionizacao')!.valor!).toBeLessThan(valorDe(p.grupo2, 'energia_ionizacao')!.valor!);
    expect(x.fonte).toMatch(/p\. 248/);
    // o In NÃO está na lista: 558 > Sr 549
    expect(valorDe('In', 'energia_ionizacao')!.valor!).toBeGreaterThan(valorDe('Sr', 'energia_ionizacao')!.valor!);
  });
  it('B < Be não aparece entre as anomalias do 2º período', () => {
    expect(anomaliaDo2oPeriodo('B').some((a) => /ionização/.test(a.enunciado))).toBe(false);
    expect((dados.anomalias_2o_periodo as { id: string }[]).map((a) => a.id)).not.toContain('B_menor_que_Be');
  });
  it('a ficha do Li fala com o leitor, não com os autores (sem "não atribuir")', () => {
    for (const a of anomaliaDo2oPeriodo('Li')) expect(`${a.enunciado} ${a.nota ?? ''}`).not.toMatch(/não atribuir|não afirmar/i);
  });
});

describe('diborano: ligação de três centros e dois elétrons (Miessler, p. 261)', () => {
  it('12 elétrons de valência: 8 em quatro B–H terminais, 4 em duas pontes, 2 por ponte', () => {
    const c = contagemDoDiborano();
    expect([c.total, c.eletronsTerminais, c.eletronsNasPontes, c.eletronsPorPonte]).toEqual([12, 8, 4, 2]);
  });
  it('a conta do modelo bate com o que o bibliógrafo anotou no JSON', () => {
    const b = dados.boranos.B2H6;
    const c = contagemDoDiborano();
    expect([c.total, c.eletronsTerminais, c.eletronsNasPontes, c.eletronsPorPonte]).toEqual([b.eletrons_de_valencia, b.eletrons_nas_ligacoes_terminais, b.eletrons_nas_pontes, b.eletrons_por_ponte]);
  });
  it('CONTROLE PLANTADO: se as pontes fossem ligações comuns (2c-2e, 2 ligações por ponte) faltariam 4 elétrons', () => {
    const c = contagemDoDiborano();
    const ligacoesComuns = c.terminais + 2 * c.pontes; // 8 ligações de 2 elétrons
    expect(2 * ligacoesComuns).toBe(16);
    expect(2 * ligacoesComuns).not.toBe(c.total);
  });
});

describe('esquema do diborano: a faixa da ponte ENVOLVE o H (B–H–B), sem sugerir ligação B–B', () => {
  const { B, HP, raioH } = ESQUEMA_DIBORANO;
  /** Confere, para a ponte k, se a faixa entre as curvas externa e interna cobre o círculo inteiro do H
   *  e fica longe do eixo B–B. Mede as curvas de verdade (pontoQuadratica), não só os números guardados. */
  function envolveOH(k: 0 | 1, ctrlExt: { x: number; y: number }, ctrlInt: { x: number; y: number }): string[] {
    const h = HP[k];
    const ext = pontoQuadratica(B[0], ctrlExt, B[1], 0.5);
    const int = pontoQuadratica(B[0], ctrlInt, B[1], 0.5);
    const problemas: string[] = [];
    if (Math.abs(ext.x - h.x) > 1e-9 || Math.abs(int.x - h.x) > 1e-9) problemas.push('o meio das curvas não está na vertical do H');
    const [cima, baixo] = [Math.min(ext.y, int.y), Math.max(ext.y, int.y)];
    if (!(cima <= h.y - raioH && baixo >= h.y + raioH)) problemas.push(`H fora da faixa: faixa ${cima}–${baixo}, H ${h.y - raioH}–${h.y + raioH}`);
    if (cima <= B[0].y && B[0].y <= baixo) problemas.push('a faixa cobre o eixo B–B (pareceria ligação B–B)');
    return problemas;
  }
  it('nas duas pontes, o círculo do H fica inteiro dentro da faixa e a faixa não cobre o eixo B–B', () => {
    for (const k of [0, 1] as const) {
      const f = faixaDaPonte(k);
      expect(envolveOH(k, f.controleExterno, f.controleInterno), `ponte ${k}`).toEqual([]);
      // os números guardados batem com a curva medida
      expect(pontoQuadratica(B[0], f.controleExterno, B[1], 0.5).y).toBeCloseTo(f.yExterno, 9);
      expect(pontoQuadratica(B[0], f.controleInterno, B[1], 0.5).y).toBeCloseTo(f.yInterno, 9);
      expect(f.d).toContain(`Q ${f.controleExterno.x} ${f.controleExterno.y}`);
    }
  });
  it('CONTROLE PLANTADO: a geometria antiga (controles h.y ± 34 e h.y ∓ 22) deixava o H de fora e reprova', () => {
    for (const k of [0, 1] as const) {
      const h = HP[k];
      const s = k === 0 ? -1 : 1;
      expect(envolveOH(k, { x: h.x, y: h.y + s * 34 }, { x: h.x, y: h.y - s * 22 }).length, `ponte ${k}`).toBeGreaterThan(0);
    }
  });
});

describe('relações diagonais e escrita', () => {
  it('três pares do livro (p. 249): Li–Mg, Be–Al, B–Si', () => {
    expect(paresDiagonais().map((p) => p.par.join('–'))).toEqual(['Li–Mg', 'Be–Al', 'B–Si']);
  });
  it('Li⁺ 90 pm e Mg²⁺ 86 pm (Tabela 2.9, p. 39)', () => {
    const raio = paresDiagonais()[0].numeros.find((n) => n.grandeza.startsWith('raio'))!;
    expect(raio.valores.map((v) => v.valor)).toEqual([90, 86]);
  });
  it('fórmulas com carga e produtos para a tela', () => {
    expect(formulaComCarga('Be', 2)).toBe('Be²⁺');
    expect(formulaComCarga('O2', -1)).toBe('O₂⁻');
    expect(produtoEmTexto('Be2+ + H2')).toBe('Be²⁺ + H₂');
    expect(produtoEmTexto('Ca(OH)2 + H2')).toBe('Ca(OH)₂ + H₂');
  });
});

// Testes do modelo puro do módulo 1 (src/lib/estrutura-atomica.ts).
// Regra do projeto: o teste reproduz o LIVRO (valor impresso, com página) e tem CONTROLES PLANTADOS
// (casos errados de propósito, que o teste precisa reprovar). Rodar com: npm run testar
import { describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import slater from '../data/slater.json';
import {
  ELEMENTOS,
  MISTURA_DIVERGENTE,
  MISTURA_SEQUENCIAL,
  alvoMaisExterno,
  blindagemComGrupos,
  blindagemSlater,
  celulasDeEscala,
  tamanhoDaCasa,
  TAMANHO_MINIMO_DA_CASA,
  conferirAgrupamento,
  escalaDeCor,
  formatar,
  grupoDe,
  gruposDeSlater,
  legendaDaEscala,
  porSimbolo,
  subniveis,
  tamanhoRelativo,
  totalDeEletrons,
  valorDe,
  vizinhoNaTabela,
  zefClementi,
  zefDoElemento,
  type Letra,
} from './estrutura-atomica';

const alvo = (nome: string) => ({ n: Number(nome[0]), l: nome[1] as Letra });
const configDe = (simbolo: string) => porSimbolo(simbolo)!.configuracao;

describe('subniveis(): lê a configuração eletrônica', () => {
  it('aceita a ordem de preenchimento do Miessler e a ordem por n, com o mesmo resultado', () => {
    // Ga: o arquivo de dados escreve "[Ar] 4s2 3d10 4p1" (ordem de preenchimento, Miessler Tab. 2.7, p. 31)
    const preenchimento = subniveis('[Ar] 4s2 3d10 4p1');
    const porN = subniveis('[Ar] 3d10 4s2 4p1');
    expect(preenchimento).toEqual(porN);
    expect(preenchimento.map((s) => `${s.n}${s.l}${s.eletrons}`)).toEqual(['1s2', '2s2', '2p6', '3s2', '3p6', '3d10', '4s2', '4p1']);
  });
  it('aceita expoentes sobrescritos', () => {
    expect(subniveis('[Ne] 3s² 3p⁵')).toEqual(subniveis('[Ne] 3s2 3p5'));
  });
  it('a configuração de cada um dos 86 elementos soma Z elétrons', () => {
    for (const e of ELEMENTOS) expect(totalDeEletrons(subniveis(e.configuracao)), e.simbolo).toBe(e.Z);
  });
  it('reprova configurações impossíveis (controles plantados)', () => {
    expect(() => subniveis('[Ar] 4s2 3d11')).toThrow(/comporta/); // Pauli: d tem no máximo 10
    expect(() => subniveis('1s2 2d1')).toThrow(/não existe/); // não há 2d
    expect(() => subniveis('[Na] 3s1')).toThrow(/gás nobre/);
    expect(() => subniveis('[Ne] 2p6 3s1')).toThrow(/duas vezes/); // 2p já está no cerne
    expect(() => subniveis('3x2')).toThrow();
  });
});

describe('gruposDeSlater(): agrupamento (Miessler, p. 30)', () => {
  it('Ni: (1s)(2s,2p)(3s,3p)(3d)(4s,4p)', () => {
    expect(gruposDeSlater(subniveis(configDe('Ni'))).map((g) => g.chave)).toEqual(['1s', '2s,2p', '3s,3p', '3d', '4s,4p']);
  });
  it('o 6º período usa o grupo (6s,6p), que é a nossa EXTENSÃO da lista do livro', () => {
    expect(gruposDeSlater(subniveis(configDe('Pb'))).map((g) => g.chave).slice(-4)).toEqual(['4f', '5s,5p', '5d', '6s,6p']);
  });
});

describe('blindagemSlater(): valores IMPRESSOS no livro (Miessler 5ª ed., Exemplo 2.3, p. 32–33)', () => {
  for (const ex of slater.exemplos_do_livro.itens) {
    it(`${ex.elemento} ${ex.alvo}: S = ${ex.S}, Z* = ${ex.Zef} (p. ${ex.pagina})`, () => {
      const b = blindagemSlater(subniveis(configDe(ex.elemento)), alvo(ex.alvo));
      expect(b.sigma).toBeCloseTo(ex.S, 2);
      expect(b.zef).toBeCloseTo(ex.Zef, 2);
    });
  }
  it('O 2p, parcela a parcela: 5 × 0,35 + 2 × 0,85 (p. 32)', () => {
    const b = blindagemSlater(subniveis(configDe('O')), alvo('2p'));
    expect(b.contribuicoes.map((c) => [c.grupo, c.eletrons, c.fator])).toEqual([
      ['1s', 2, 0.85],
      ['2s,2p', 5, 0.35],
    ]);
  });
  it('Ni 4s: os 16 elétrons de n = 3 (inclusive 3d) contam 0,85 (p. 33)', () => {
    const c = blindagemSlater(subniveis(configDe('Ni')), alvo('4s')).contribuicoes;
    const n3 = c.filter((x) => x.relacao === 'n-1');
    expect(n3.reduce((t, x) => t + x.eletrons, 0)).toBe(16);
  });
});

describe('controles DERIVADOS (contas nossas pelas regras, não impressas no livro)', () => {
  for (const ex of slater.exemplos_derivados.itens) {
    it(`${ex.elemento} ${ex.alvo}: Z* = ${ex.Zef} (${ex.conta})`, () => {
      const b = blindagemSlater(subniveis(configDe(ex.elemento)), alvo(ex.alvo));
      expect(b.sigma).toBeCloseTo(ex.S, 2);
      expect(b.zef).toBeCloseTo(ex.Zef, 2);
    });
  }
  it('1s do He: o outro elétron blinda 0,30 (regra 3a, p. 30) → Z* = 1,70', () => {
    expect(blindagemSlater(subniveis('1s2'), alvo('1s')).zef).toBeCloseTo(1.7, 2);
  });
  it('íon: no Ni²⁺ ([Ar] 3d8) o 3d sente o mesmo Z* do Ni, porque o 4s fica à direita e não blindava', () => {
    expect(blindagemSlater(subniveis('[Ar] 3d8'), alvo('3d'), 28).zef).toBeCloseTo(7.55, 2);
  });
  it('Cs 6s (usa a extensão (6s,6p)): 8 × 0,85 + 46 × 1,00 → Z* = 2,20', () => {
    expect(blindagemSlater(subniveis(configDe('Cs')), alvo('6s')).zef).toBeCloseTo(2.2, 2);
  });
  it('Z_ef do elétron mais externo existe e fica entre 0 e Z para os 86 elementos', () => {
    for (const e of ELEMENTOS) {
      const { zef } = zefDoElemento(e);
      expect(zef, e.simbolo).toBeGreaterThan(0);
      expect(zef, e.simbolo).toBeLessThanOrEqual(e.Z);
    }
  });
  it('elétron mais externo: Ga → 4p, Ni → 4s, Pd → 4d', () => {
    expect(alvoMaisExterno(subniveis(configDe('Ga')))).toEqual(alvo('4p'));
    expect(alvoMaisExterno(subniveis(configDe('Ni')))).toEqual(alvo('4s'));
    expect(alvoMaisExterno(subniveis(configDe('Pd')))).toEqual(alvo('4d'));
  });
});

describe('CONTROLES PLANTADOS: agrupamento errado tem de reprovar', () => {
  const ni = subniveis(configDe('Ni'));
  const s = (nome: string) => ni.find((x) => `${x.n}${x.l}` === nome)!;
  it('juntar 3d com 3s,3p muda o S do Ni 3d (deixa de dar o 20,45 do livro)', () => {
    const errados = [grupoDe([s('1s')]), grupoDe([s('2s'), s('2p')]), grupoDe([s('3s'), s('3p'), s('3d')]), grupoDe([s('4s')])];
    const b = blindagemComGrupos(errados, alvo('3d'), 28);
    expect(b.sigma).not.toBeCloseTo(20.45, 2);
    expect(conferirAgrupamento(ni, [['1s'], ['2s', '2p'], ['3s', '3p', '3d'], ['4s']]).certo).toBe(false);
  });
  it('separar 2s de 2p é apontado com o porquê', () => {
    const r = conferirAgrupamento(subniveis(configDe('Cl')), [['1s'], ['2s'], ['2p'], ['3s', '3p']]);
    expect(r.certo).toBe(false);
    expect(r.problemas.join(' ')).toMatch(/2s e 2p ficam no MESMO grupo/);
  });
  it('juntar camadas diferentes é apontado', () => {
    const r = conferirAgrupamento(subniveis(configDe('Na')), [['1s', '2s', '2p'], ['3s']]);
    expect(r.problemas.join(' ')).toMatch(/um só número quântico principal/);
  });
  it('o agrupamento certo passa', () => {
    expect(conferirAgrupamento(subniveis(configDe('Cl')), [['1s'], ['2s', '2p'], ['3s', '3p']])).toEqual({ certo: true, problemas: [] });
  });
});

describe('zefClementi(): Clementi e Raimondi (1963), Z = 1 a 36', () => {
  it('lê o valor do arquivo (Cl 3p = 6,116; Na 3s = 2,507)', () => {
    expect(zefClementi(17, alvo('3p'))).toBe(6.116);
    expect(zefClementi(11, alvo('3s'))).toBe(2.507);
  });
  it('devolve null fora da tabela (Z > 36) e para subnível vazio', () => {
    expect(zefClementi(37, alvo('5s'))).toBeNull();
    expect(zefClementi(17, alvo('4s'))).toBeNull();
  });
  it('Slater dá o mesmo Z* para 2s e 2p; Clementi distingue (penetração do 2s)', () => {
    const subs = subniveis(configDe('O'));
    expect(blindagemSlater(subs, alvo('2s')).zef).toBe(blindagemSlater(subs, alvo('2p')).zef);
    expect(zefClementi(8, alvo('2s'))!).toBeGreaterThan(zefClementi(8, alvo('2p'))!);
  });
});

describe('valorDe(): "sem dado" nunca vira zero', () => {
  it('raio de van der Waals existe para 51 dos 86 elementos; os outros ficam pendentes, com valor null', () => {
    const leituras = ELEMENTOS.map((e) => valorDe(e, 'raio', 'vdw'));
    expect(leituras.filter((l) => l.estado === 'ok')).toHaveLength(51);
    expect(leituras.filter((l) => l.estado !== 'ok').every((l) => l.valor === null)).toBe(true);
    expect(valorDe(porSimbolo('Sc')!, 'raio', 'vdw').estado).toBe('pendente');
  });
  it('He sem afinidade: "sem_dado" com o motivo da fonte (íon negativo não estável)', () => {
    const l = valorDe(porSimbolo('He')!, 'afinidade');
    expect(l).toMatchObject({ valor: null, estado: 'sem_dado' });
    expect(l.nota).toMatch(/não estável/);
  });
  it('At sem EI₁ (o CRC deixa em branco): pendente', () => {
    expect(valorDe(porSimbolo('At')!, 'ei')).toMatchObject({ valor: null, estado: 'pendente' });
  });
  it('afinidade calculada (não medida) leva a nota', () => {
    const calc = ELEMENTOS.find((e) => e.afinidade_metodo === 'calc')!;
    expect(valorDe(calc, 'afinidade').nota).toMatch(/calculado/);
  });
  it('anomalias de EI do livro aparecem nos dados do CRC: Be > B e N > O (Miessler, p. 36–37)', () => {
    const ei = (s: string) => valorDe(porSimbolo(s)!, 'ei').valor!;
    expect(ei('Be')).toBeGreaterThan(ei('B'));
    expect(ei('N')).toBeGreaterThan(ei('O'));
  });
});

describe('escala de cor e tamanho', () => {
  it('null fica sem classe (fundo neutro); mínimo na classe 0 e máximo na última', () => {
    const c = celulasDeEscala([1, null, 2, 3], 'sequencial');
    expect(c[1].classe).toBeNull();
    expect(c[1].fundo).toBe('var(--fundo)');
    expect(c[0].classe).toBe(0);
    expect(c[3].classe).toBe(5);
    expect(escalaDeCor([1, 2], 'sequencial')).toHaveLength(2);
  });
  it('divergente: o centro fica na classe do meio (3) e os extremos em 0 e 6', () => {
    const c = celulasDeEscala([-1, 0, 1], 'divergente', { centro: 0 });
    expect(c.map((x) => x.classe)).toEqual([0, 3, 6]);
  });
  it('a legenda tem 6 faixas que cobrem do mínimo ao máximo', () => {
    const l = legendaDaEscala([10, 70]);
    expect(l).toHaveLength(6);
    expect(l[0].de).toBe(10);
    expect(l[5].ate).toBeCloseTo(70);
  });
  it('tamanho: o maior vale 1, null continua null', () => {
    expect(tamanhoRelativo([50, null, 100])).toEqual([0.5, null, 1]);
  });
});

// ---------- Contraste (WCAG 2.x) calculado com as cores REAIS do tokens.css ----------
const css = readFileSync(new URL('../../chem-livre-marca/tokens.css', import.meta.url), 'utf8');
function tokens(bloco: string): Record<string, string> {
  const t: Record<string, string> = {};
  for (const m of bloco.matchAll(/--([a-z-]+):\s*(#[0-9A-Fa-f]{6})/g)) t[m[1]] = m[2];
  return t;
}
const claro = tokens(css.slice(css.indexOf(':root {'), css.indexOf('}', css.indexOf(':root {'))));
const ini = css.indexOf(':root[data-tema="escuro"]');
const escuro = tokens(css.slice(ini, css.indexOf('}', ini)));
const rgb = (h: string) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16) / 255);
const linear = (c: number) => (c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4);
const lum = (c: number[]) => 0.2126 * linear(c[0]) + 0.7152 * linear(c[1]) + 0.0722 * linear(c[2]);
const contraste = (a: number[], b: number[]) => {
  const [x, y] = [lum(a), lum(b)].sort((p, q) => q - p);
  return (x + 0.05) / (y + 0.05);
};
// color-mix(in srgb, A p%, B) = mistura linear dos componentes sRGB
const misturar = (a: string, b: string, pct: number) => rgb(a).map((c, i) => c * (pct / 100) + rgb(b)[i] * (1 - pct / 100));
const CORES_DE_AREA = ['destaque-texto', 'acidos', 'solidos', 'redox', 'coordenacao', 'elementos'];

describe('contraste do texto sobre a escala (≥ 4,5:1 nos dois temas)', () => {
  it('leu as cores dos dois temas do tokens.css', () => {
    expect(claro.superficie).toBe('#FFFFFF');
    expect(escuro.superficie).toBe('#171B22');
  });
  for (const [nome, t, tema] of [['claro', claro, 'claro'], ['escuro', escuro, 'escuro']] as const) {
    it(`tema ${nome}: todas as classes, com qualquer cor de área`, () => {
      // a classe mais forte (última da sequencial; as duas pontas da divergente) usa o texto INVERTIDO (= superfície)
      const sequencial = MISTURA_SEQUENCIAL[tema].map((p, k, a) => [p, k === a.length - 1] as const);
      const divergente = MISTURA_DIVERGENTE[tema].map((p, k, a) => [p, k === 0 || k === a.length - 1] as const);
      for (const area of CORES_DE_AREA) {
        for (const [p, invertido] of [...sequencial, ...divergente]) {
          const texto = invertido ? rgb(t.superficie) : rgb(t.texto);
          expect(contraste(misturar(t[area], t.superficie, p), texto), `${area} ${p}%${invertido ? ' (texto invertido)' : ''}`).toBeGreaterThanOrEqual(4.5);
        }
      }
    });
  }
  it('controle plantado: 70% da cor de área no tema escuro NÃO passa com texto comum (por isso o salto de 48% para 100%)', () => {
    expect(contraste(misturar(escuro['destaque-texto'], escuro.superficie, 70), rgb(escuro.texto))).toBeLessThan(4.5);
    // e na faixa do meio (60%) nenhum dos dois textos passa: é a "zona morta" que a escada pula
    expect(contraste(misturar(escuro['destaque-texto'], escuro.superficie, 60), rgb(escuro.superficie))).toBeLessThan(4.5);
    expect(contraste(misturar(escuro['destaque-texto'], escuro.superficie, 60), rgb(escuro.texto))).toBeLessThan(4.5);
  });
  it('a escada é bem aberta: da classe mais fraca à mais forte há pelo menos 90 pontos de mistura', () => {
    for (const tema of ['claro', 'escuro'] as const) {
      const m = MISTURA_SEQUENCIAL[tema];
      expect(m[m.length - 1] - m[0]).toBeGreaterThanOrEqual(90);
    }
  });
  it('tamanhoDaCasa: menor valor = mínimo, maior = casa cheia, linear no meio, null segue null', () => {
    const t = tamanhoDaCasa([10, null, 20, 15]);
    expect(t[0]).toBeCloseTo(TAMANHO_MINIMO_DA_CASA);
    expect(t[1]).toBeNull();
    expect(t[2]).toBe(1);
    expect(t[3]).toBeCloseTo((TAMANHO_MINIMO_DA_CASA + 1) / 2);
    expect(tamanhoDaCasa([5, 5])).toEqual([1, 1]); // todos iguais: nada para comparar
  });
  it('as classes ficam em ordem crescente (mais dado = mais cor)', () => {
    for (const tema of ['claro', 'escuro'] as const) {
      const m = MISTURA_SEQUENCIAL[tema];
      expect([...m].sort((a, b) => a - b)).toEqual([...m]);
    }
  });
});

describe('navegação pelo teclado e formatação', () => {
  const Z = (s: string) => porSimbolo(s)!.Z;
  it('setas andam na mesma linha ou coluna', () => {
    expect(vizinhoNaTabela(Z('H'), 'direita')).toBe(Z('He'));
    expect(vizinhoNaTabela(Z('Na'), 'cima')).toBe(Z('Li'));
    expect(vizinhoNaTabela(Z('Hf'), 'baixo')).toBe(Z('Ce')); // desce para a fileira dos lantanídeos
    expect(vizinhoNaTabela(Z('B'), 'cima')).toBe(Z('B')); // nada acima do B: fica
  });
  it('vírgula decimal e sinal de menos tipográfico', () => {
    expect(formatar(-0.5, 2)).toBe('−0,50');
    expect(formatar(6.1, 2)).toBe('6,10');
  });
});

describe('extensão nossa dos grupos de Slater (revisão de 09/12, achado 19)', () => {
  it('Cs a Rn (Z 55–86) usam a continuação; até o Xe (Z 54) não', async () => {
    const { usaExtensaoSlater, porZ: pz } = await import('./estrutura-atomica');
    const usam = Array.from({ length: 86 }, (_, i) => i + 1).filter((Z) => usaExtensaoSlater(pz(Z)!));
    expect(usam[0]).toBe(55);
    expect(usam).toHaveLength(86 - 54);
  });
  it('a nota da Z_ef avisa da continuação só quando ela é usada', async () => {
    const { valorDe, porSimbolo: ps } = await import('./estrutura-atomica');
    expect(valorDe(ps('Cs')!, 'zef').nota).toContain('continuação NOSSA');
    expect(valorDe(ps('Xe')!, 'zef').nota).not.toContain('continuação');
  });
  it('textoComSubscrito: "Z_ef" vira Z + ef subscrito', async () => {
    const { textoComSubscrito } = await import('./estrutura-atomica');
    expect(textoComSubscrito('Z_ef')).toEqual([{ t: 'Z' }, { t: 'ef', sub: true }]);
    expect(textoComSubscrito('EI₁')).toEqual([{ t: 'EI₁' }]);
  });
});

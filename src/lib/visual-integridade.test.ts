// Testa a conferência do molde "visual primeiro" (visual-integridade.ts) e aplica as regras aos arquivos reais.
// Os CONTROLES PLANTADOS são módulos de mentira, em texto, com um defeito cada: se algum deles passar, o próprio teste
// está quebrado (é como conferir uma balança com um peso conhecido antes de pesar a amostra).
import { describe, expect, it } from 'vitest';
import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import dadosConceitos from '../data/conceitos.json';
import {
  cenas,
  contarPalavras,
  ehVisual,
  temFigura,
  verificarConceitos,
  verificarModulo,
  type Conceito,
} from './visual-integridade';

const IDS = new Set(['zef', 'nucleo']);
const topo = (formato = 'visual') => `---\nnumero: 99\ntitulo: "Demonstração"\nformato: ${formato}\n---\n`;
const palavras = (n: number) => Array.from({ length: n }, (_, i) => `palavra${i}`).join(' ');

/** Um módulo de demonstração CERTO: âncora, cena com ilha, cena com figura Astro, legendas curtas, termos válidos. */
const MODULO_OK =
  topo() +
  `import FormulaViva from '../x/FormulaViva.svelte';

{/* <Cena id="comentada"> não conta: está num comentário */}

<Cena id="ancora-tabela" titulo="Tabela periódica viva" ancora>
  <Legenda>Escolha uma propriedade e veja a tabela mudar.</Legenda>
</Cena>

<Cena id="formula-zef" titulo="A carga que o elétron sente">
  <FormulaViva client:visible dados={{ z: 8 }} />
  <Legenda>Cada elétron interno cancela parte da carga do <Termo id="nucleo">núcleo</Termo>: sobra a <Termo id="zef">Z_ef</Termo>.</Legenda>
  <EntendaMelhor titulo="Como a blindagem é calculada">
    ${palavras(300)}
  </EntendaMelhor>
</Cena>

<Cena id="molecula" titulo="Uma molécula" nivel={3}>
  <Molecula3D arquivo="SF4" />
  <Legenda>${palavras(50)}</Legenda>
</Cena>
`;

describe('funções básicas', () => {
  it('conta só as palavras visíveis (sem tags, expressões e pontuação solta)', () => {
    expect(contarPalavras('A <Termo id="zef">Z_ef</Termo> = Z − S, {/* nada */} medida.')).toBe(5);
    expect(contarPalavras(palavras(60))).toBe(60);
  });
  it('lê o formato do frontmatter', () => {
    expect(ehVisual(topo('visual'))).toBe(true);
    expect(ehVisual(topo('texto'))).toBe(false);
    expect(ehVisual('---\nnumero: 1\n---\n')).toBe(false); // sem o campo = 'texto' (o padrão)
  });
  it('acha as cenas (e ignora as comentadas)', () => {
    expect(cenas(MODULO_OK).map((c) => c.id)).toEqual(['ancora-tabela', 'formula-zef', 'molecula']);
    expect(cenas(MODULO_OK)[0].ancora).toBe(true);
  });
  it('reconhece figura: ilha com client:, figura da lista; texto e peças do molde não contam', () => {
    expect(temFigura('<X client:visible />')).toBe(true);
    expect(temFigura('<Molecula3D arquivo="SF4" />')).toBe(true);
    expect(temFigura('<Legenda>Só texto com <Termo id="zef">Z</Termo></Legenda>')).toBe(false);
    expect(temFigura('<EntendaMelhor titulo="t"><X client:visible /></EntendaMelhor>')).toBe(false); // a figura tem de estar NA cena, não escondida na janela
  });
});

describe('o módulo de demonstração certo passa', () => {
  it('sem problemas', () => expect(verificarModulo('demo', MODULO_OK, IDS)).toEqual([]));
});

describe('controles plantados: cada defeito PRECISA reprovar', () => {
  const um = (mdx: string) => verificarModulo('demo', topo() + mdx, IDS);

  it('cena sem figura', () => {
    const p = um(`<Cena id="vazia" titulo="Sem figura">\n  <Legenda>Texto sem desenho nenhum.</Legenda>\n</Cena>`);
    expect(p).toHaveLength(1);
    expect(p[0]).toMatch(/sem figura/);
  });
  it('legenda de 60 palavras', () => {
    const p = um(`<Cena id="longa" titulo="Longa">\n  <X client:visible />\n  <Legenda>${palavras(60)}</Legenda>\n</Cena>`);
    expect(p).toHaveLength(1);
    expect(p[0]).toMatch(/60 palavras/);
  });
  it('Termo inexistente', () => {
    const p = um(`<Cena id="t" titulo="T">\n  <X client:visible />\n  <Legenda>O <Termo id="nao-existe">fantasma</Termo>.</Legenda>\n</Cena>`);
    expect(p).toHaveLength(1);
    expect(p[0]).toMatch(/nao-existe/);
  });
  it('Termo sem id', () => {
    expect(um(`Texto com <Termo>sem id</Termo>.`)[0]).toMatch(/sem id/);
  });
  it('cena duplicada', () => {
    const cena = `<Cena id="dupla" titulo="D">\n  <X client:visible />\n</Cena>\n`;
    const p = um(cena + cena);
    expect(p).toHaveLength(1);
    expect(p[0]).toMatch(/repetida/);
  });
  it('cena sem id ou sem titulo', () => {
    expect(um(`<Cena titulo="Sem id">\n  <X client:visible />\n</Cena>`)[0]).toMatch(/sem id/);
    expect(um(`<Cena id="sem-titulo">\n  <X client:visible />\n</Cena>`)[0]).toMatch(/sem titulo/);
  });
  it('link quebrado em conceitos.json: cena que não existe no módulo visual', () => {
    const modulos = [{ slug: 'demo', mdx: MODULO_OK }];
    const p = verificarConceitos([{ id: 'zef', modulo_principal: 'demo', cena: 'cena-que-nao-existe' }], modulos);
    expect(p).toHaveLength(1);
    expect(p[0]).toMatch(/link quebrado/);
  });
  it('link quebrado em conceitos.json: módulo que não existe (principal ou "também em")', () => {
    const modulos = [{ slug: 'demo', mdx: MODULO_OK }];
    expect(verificarConceitos([{ id: 'zef', modulo_principal: 'modulo-fantasma' }], modulos)).toHaveLength(1);
    expect(verificarConceitos([{ id: 'zef', modulo_principal: 'demo', tambem_em: [{ modulo: 'outro-fantasma' }] }], modulos)).toHaveLength(1);
  });
  it('conceito com id repetido, id fora do padrão ou definição longa', () => {
    const modulos = [{ slug: 'demo', mdx: MODULO_OK }];
    expect(verificarConceitos([{ id: 'zef', modulo_principal: 'demo' }, { id: 'zef', modulo_principal: 'demo' }], modulos)).toHaveLength(1);
    expect(verificarConceitos([{ id: 'Zef', modulo_principal: 'demo' }], modulos)).toHaveLength(1);
    expect(verificarConceitos([{ id: 'zef', modulo_principal: 'demo', definicao: palavras(41) }], modulos)).toHaveLength(1);
  });
  it('as cenas de conceitos.json só são cobradas em módulo visual (texto primeiro não falha)', () => {
    const modulos = [{ slug: 'antigo', mdx: topo('texto') + 'Texto corrido.' }];
    expect(verificarConceitos([{ id: 'zef', modulo_principal: 'antigo', cena: 'qualquer' }], modulos)).toEqual([]);
    // e as regras de cena também não valem para ele
    expect(verificarModulo('antigo', topo('texto') + '<Cena id="x" titulo="Sem figura"></Cena>', IDS)).toEqual([]);
  });
});

// ---------- os arquivos reais ----------
const PASTAS = ['src/content/inorganica', 'src/content/analitica', 'src/content/instrumental', 'src/content/quimica-geral', 'src/content/organica', 'src/content/fisico-quimica', 'src/content/bioquimica'];
const modulosReais = PASTAS.flatMap((pasta) =>
  readdirSync(pasta)
    .filter((n: string) => /\.mdx?$/.test(n))
    .map((n: string) => ({ slug: n.replace(/\.mdx?$/, ''), mdx: readFileSync(join(pasta, n), 'utf8') })),
);
const conceitosReais = dadosConceitos.conceitos as Conceito[];

describe('arquivos reais', () => {
  it('src/data/conceitos.json: ids, definições curtas e módulos/cenas que existem', () => {
    expect(verificarConceitos(conceitosReais, modulosReais)).toEqual([]);
  });
  const ids = new Set(conceitosReais.map((c) => c.id));
  for (const m of modulosReais) {
    it(`${m.slug}: molde visual (se formato: visual) e termos válidos`, () => {
      expect(verificarModulo(m.slug, m.mdx, ids)).toEqual([]);
    });
  }
});

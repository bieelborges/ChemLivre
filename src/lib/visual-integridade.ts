// ============================================================
// visual-integridade.ts — confere o "molde visual primeiro" dos módulos (docs/contratos/visual-infra.md, seção 4).
//
// Funções PURAS: recebem o texto do arquivo .mdx (e o glossário) e devolvem a lista de problemas encontrados.
// Lista vazia = tudo certo. Quem chama é o teste visual-integridade.test.ts, que roda em `npm run testar`.
//
// Analogia: é o "checklist do revisor" automatizado. Em vez de alguém abrir cada módulo e contar palavras de cada
// legenda, o computador confere sempre, em todos os módulos, e aponta a cena e o motivo.
//
// As regras valem só para módulos com `formato: visual` no frontmatter (os módulos "texto primeiro" de hoje não falham):
//   1. toda <Cena> tem figura (um componente com `client:` ou um da lista FIGURAS_PERMITIDAS) ou é a âncora (`ancora`);
//   2. toda <Legenda> tem no máximo 50 palavras (texto visível, sem tags);
//   3. todo <Termo id> existe em conceitos.json;
//   4. todo módulo/cena citado em conceitos.json existe (a cena, se o módulo for `visual`);
//   5. toda <Cena> tem `id` e `titulo`, e os ids não se repetem no módulo.
// ============================================================

export const LIMITE_PALAVRAS_LEGENDA = 50;
export const LIMITE_PALAVRAS_DEFINICAO = 40;

/**
 * Componentes de figura desenhados no servidor (sem `client:`), que contam como "a figura da cena".
 * Uma figura nova feita em Astro entra aqui; as ilhas (Svelte com `client:visible`) já contam sozinhas.
 */
export const FIGURAS_PERMITIDAS = ['Molecula3D', 'DiagramaCampoCristalino', 'EspectrofotometroPorDentro'];

/** Peças do molde: não são figura. */
const PECAS_DO_MOLDE = ['Cena', 'Legenda', 'EntendaMelhor', 'Termo'];

const ID_VALIDO = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

export type Cena = { id?: string; titulo?: string; ancora: boolean; corpo: string; linha: number };
export type Conceito = { id: string; definicao?: string; modulo_principal: string; trilha?: string; cena?: string; tambem_em?: { modulo: string; cena?: string; trilha?: string }[] };
export type Modulo = { slug: string; mdx: string };

/** Tira o que o leitor não vê e que poderia enganar a conferência: comentários do MDX e blocos de código. */
export function limpar(mdx: string): string {
  // troca por espaços do mesmo tamanho, para os números de linha continuarem certos
  const branco = (s: string) => s.replace(/[^\n]/g, ' ');
  return mdx
    .replace(/\{\/\*[\s\S]*?\*\/\}/g, branco)
    .replace(/<!--[\s\S]*?-->/g, branco)
    .replace(/^```[\s\S]*?^```/gm, branco);
}

/** Lê o frontmatter simples (chave: valor) do topo do arquivo. */
export function frontmatter(mdx: string): Record<string, string> {
  const m = mdx.match(/^---\r?\n([\s\S]*?)\r?\n---/);
  const campos: Record<string, string> = {};
  for (const linha of m?.[1].split(/\r?\n/) ?? []) {
    const kv = linha.match(/^(\w+):\s*(.*)$/);
    if (kv) campos[kv[1]] = kv[2].replace(/^["']|["']$/g, '').trim();
  }
  return campos;
}

export const ehVisual = (mdx: string) => frontmatter(mdx).formato === 'visual';

// atributos de uma tag JSX: nome="valor", nome='valor', nome={expr} ou só nome (booleano)
const RE_TAG_ABERTA = (nome: string) => new RegExp(`<${nome}\\b((?:[^>"'{]|"[^"]*"|'[^']*'|\\{[^}]*\\})*)>`, 'g');
function atributos(texto: string): Record<string, string | true> {
  const attrs: Record<string, string | true> = {};
  const re = /([\w:.-]+)(?:\s*=\s*(?:"([^"]*)"|'([^']*)'|\{([^}]*)\}))?/g;
  for (const m of texto.matchAll(re)) {
    const v = m[2] ?? m[3] ?? m[4];
    attrs[m[1]] = v === undefined ? true : v.trim().replace(/^["'`]|["'`]$/g, '');
  }
  return attrs;
}

const linhaDe = (texto: string, indice: number) => texto.slice(0, indice).split('\n').length;

/** Todas as <Cena> do arquivo, com os atributos e o que está dentro. (Cenas não se aninham.) */
export function cenas(mdx: string): Cena[] {
  const texto = limpar(mdx);
  const lista: Cena[] = [];
  for (const m of texto.matchAll(RE_TAG_ABERTA('Cena'))) {
    const autoFechada = m[1].trimEnd().endsWith('/');
    const inicio = m.index! + m[0].length;
    const fim = autoFechada ? inicio : texto.indexOf('</Cena>', inicio);
    const a = atributos(autoFechada ? m[1].replace(/\/\s*$/, '') : m[1]);
    lista.push({
      id: typeof a.id === 'string' ? a.id : undefined,
      titulo: typeof a.titulo === 'string' ? a.titulo : undefined,
      ancora: a.ancora === true || a.ancora === 'true',
      corpo: fim < 0 ? texto.slice(inicio) : texto.slice(inicio, fim),
      linha: linhaDe(texto, m.index!),
    });
  }
  return lista;
}

/** Tira o conteúdo de um par de tags (ex.: o texto das <Legenda> e das <EntendaMelhor>). */
const semBlocos = (texto: string, nomes: string[]) =>
  nomes.reduce((t, n) => t.replace(new RegExp(`<${n}\\b[\\s\\S]*?</${n}>`, 'g'), ' '), texto);

/** A cena tem figura? Algum componente (Maiúscula) que não seja peça do molde, com `client:` ou da lista permitida. */
export function temFigura(corpo: string): boolean {
  const fora = semBlocos(corpo, ['Legenda', 'EntendaMelhor']);
  for (const m of fora.matchAll(/<([A-Z][\w.]*)\b((?:[^>"'{]|"[^"]*"|'[^']*'|\{[^}]*\})*)>/g)) {
    const nome = m[1];
    if (PECAS_DO_MOLDE.includes(nome)) continue;
    if (/\bclient:\w+/.test(m[2]) || FIGURAS_PERMITIDAS.includes(nome)) return true;
  }
  return false;
}

/** Conta as palavras que o leitor vê: sem tags, sem expressões {…}; pontuação solta (—, =, −) não conta. */
export function contarPalavras(texto: string): number {
  const visivel = texto
    .replace(/<[^>]*>/g, ' ')
    .replace(/\{[^}]*\}/g, ' ')
    .replace(/[*`#]/g, ' ');
  return visivel.split(/\s+/).filter((p) => /[\p{L}\p{N}]/u.test(p)).length;
}

/** Os textos de todas as <Legenda> de um trecho. */
export function legendas(texto: string): { texto: string; indice: number }[] {
  return [...texto.matchAll(/<Legenda\b[^>]*>([\s\S]*?)<\/Legenda>/g)].map((m) => ({ texto: m[1], indice: m.index! }));
}

/** Todos os <Termo>: o id (ou undefined, se faltou) e a linha. */
export function termos(mdx: string): { id?: string; linha: number }[] {
  const texto = limpar(mdx);
  return [...texto.matchAll(RE_TAG_ABERTA('Termo'))].map((m) => {
    const a = atributos(m[1]);
    return { id: typeof a.id === 'string' ? a.id : undefined, linha: linhaDe(texto, m.index!) };
  });
}

/**
 * Regras 1, 2, 3 e 5 para UM módulo. Devolve os problemas ("<slug>, linha N: motivo").
 * Módulos que não são `formato: visual` só têm os <Termo> conferidos (um termo quebrado já para o build de qualquer jeito).
 */
export function verificarModulo(slug: string, mdx: string, idsDeConceitos: Set<string>): string[] {
  const problemas: string[] = [];
  const aqui = (linha: number) => `${slug}, linha ${linha}`;

  for (const t of termos(mdx)) {
    if (!t.id) problemas.push(`${aqui(t.linha)}: <Termo> sem id`);
    else if (!idsDeConceitos.has(t.id)) problemas.push(`${aqui(t.linha)}: <Termo id="${t.id}"> não existe em src/data/conceitos.json`);
  }
  if (!ehVisual(mdx)) return problemas;

  const vistos = new Map<string, number>();
  for (const c of cenas(mdx)) {
    const nome = c.id ? `<Cena id="${c.id}">` : '<Cena>';
    if (!c.id) problemas.push(`${aqui(c.linha)}: <Cena> sem id`);
    else if (!ID_VALIDO.test(c.id)) problemas.push(`${aqui(c.linha)}: ${nome} — id deve ter só minúsculas, números e hifens`);
    if (!c.titulo) problemas.push(`${aqui(c.linha)}: ${nome} sem titulo`);
    if (c.id) {
      if (vistos.has(c.id)) problemas.push(`${aqui(c.linha)}: ${nome} repetida (a primeira está na linha ${vistos.get(c.id)})`);
      else vistos.set(c.id, c.linha);
    }
    if (!c.ancora && !temFigura(c.corpo)) problemas.push(`${aqui(c.linha)}: ${nome} sem figura (um componente com client: ou de FIGURAS_PERMITIDAS)`);
    for (const l of legendas(c.corpo)) {
      const n = contarPalavras(l.texto);
      if (n > LIMITE_PALAVRAS_LEGENDA) problemas.push(`${aqui(c.linha)}: ${nome} tem legenda de ${n} palavras (limite ${LIMITE_PALAVRAS_LEGENDA}; o resto vai para o <EntendaMelhor>)`);
    }
  }
  return problemas;
}

/** Regra 4 (e a forma dos verbetes): todo módulo e cena citados em conceitos.json existem. */
export function verificarConceitos(conceitos: Conceito[], modulos: Modulo[]): string[] {
  const problemas: string[] = [];
  const porSlug = new Map(modulos.map((m) => [m.slug, m]));
  const idsVistos = new Set<string>();

  const conferirLugar = (dono: string, modulo: string, cena?: string) => {
    const m = porSlug.get(modulo);
    if (!m) return problemas.push(`conceito "${dono}": o módulo "${modulo}" não existe em src/content/ (inorganica, analitica, instrumental, quimica-geral, organica, fisico-quimica ou bioquimica)`);
    if (cena && ehVisual(m.mdx) && !cenas(m.mdx).some((c) => c.id === cena))
      problemas.push(`conceito "${dono}": a cena "${cena}" não existe no módulo "${modulo}" (link quebrado)`);
  };

  for (const c of conceitos) {
    if (!ID_VALIDO.test(c.id)) problemas.push(`conceito "${c.id}": id deve ter só minúsculas, números e hifens`);
    if (idsVistos.has(c.id)) problemas.push(`conceito "${c.id}": id repetido`);
    idsVistos.add(c.id);
    if (c.definicao !== undefined && contarPalavras(c.definicao) > LIMITE_PALAVRAS_DEFINICAO)
      problemas.push(`conceito "${c.id}": definição de ${contarPalavras(c.definicao)} palavras (limite ${LIMITE_PALAVRAS_DEFINICAO})`);
    conferirLugar(c.id, c.modulo_principal, c.cena);
    for (const l of c.tambem_em ?? []) conferirLugar(c.id, l.modulo, l.cena);
  }
  return problemas;
}

// busca.ts — a busca do site, sem depender da página: recebe o índice pronto e devolve os resultados por tipo.
// Só é baixado quando a janela de busca abre (src/components/Busca.astro).

export const TIPOS = {
  conceito: 'Conceitos',
  cena: 'Cenas dos módulos',
  modulo: 'Módulos',
  bancada: 'Bancadas',
  equipamento: 'Equipamentos',
  obra: 'Biblioteca',
  processo: 'Processos seletivos',
  pagina: 'Páginas',
} as const;
export type Tipo = keyof typeof TIPOS;

/** Um lugar do site. `x` são palavras que ajudam a achar, mas não aparecem no resultado. */
export interface ItemBusca { t: Tipo; n: string; c: string; u: string; x?: string }
export interface GrupoBusca { tipo: Tipo; nome: string; itens: ItemBusca[] }

/** Sem acento, em minúsculas, com índices comuns (CO₂ → co2) e só letras e números. */
export function limpar(t: string): string {
  return t.normalize('NFKD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^\p{L}\p{N}]+/gu, ' ').trim();
}

/** Nomes diferentes da mesma coisa. Uma sigla pode estar em dois grupos (AAS é o remédio e também a técnica). */
const NOMES_IGUAIS: string[][] = [
  ['hplc', 'clae', 'cromatografia líquida'],
  ['gc', 'cg', 'cromatografia gasosa'],
  ['tlc', 'ccd', 'camada delgada'],
  ['aspirina', 'aas', 'ácido acetilsalicílico'],
  ['faas', 'aas', 'absorção atômica'],
  ['paracetamol', 'acetaminofeno'],
  ['kps', 'produto de solubilidade', 'solubilidade'],
  ['rmn', 'nmr', 'ressonância magnética nuclear'],
  ['ftir', 'infravermelho'],
  ['uv vis', 'espectrofotometria', 'espectrofotômetro'],
  ['ms', 'espectrometria de massas', 'espectrômetro de massas'],
  ['icp', 'plasma', 'emissão atômica'],
  ['vsepr', 'rpecv', 'geometria molecular'],
  ['tom', 'orbital molecular'],
  ['tlv', 'ligação de valência'],
  ['tcc', 'campo cristalino'],
  ['nox', 'número de oxidação', 'estado de oxidação'],
  ['redox', 'oxirredução', 'oxidação'],
  ['ddp', 'potencial de eletrodo', 'potencial padrão'],
  ['mol', 'quantidade de matéria'],
  ['estequiometria', 'reagente limitante'],
  ['molaridade', 'concentração'],
  ['titulação', 'volumetria'],
  ['complexometria', 'edta'],
  ['sn1', 'sn2', 'substituição nucleofílica'],
  ['quiral', 'quiralidade', 'estereoquímica'],
  ['fap', 'fator de empacotamento'],
  ['bioinorgânica', 'metaloproteína'],
  ['ph', 'phmetro', 'potenciometria'],
  ['mestrado', 'doutorado', 'pós-graduação'],
];
export const SINONIMOS = NOMES_IGUAIS.map((g) => g.map(limpar));

// Como cada sinônimo aparece escrito nas sugestões (as siglas em maiúsculas).
const SIGLAS = new Set('hplc clae gc cg tlc ccd aas faas rmn nmr ftir icp vsepr rpecv tom tlv tcc edta sn1 sn2 fap ddp'.split(' '));
const GRAFIA: Record<string, string> = { kps: 'Kps', ph: 'pH', phmetro: 'pHmetro', nox: 'Nox', 'uv vis': 'UV-Vis' };

const VAZIAS = new Set(['a', 'as', 'o', 'os', 'e', 'de', 'da', 'das', 'do', 'dos', 'em', 'no', 'na', 'um', 'uma', 'com', 'para', 'que']);

/** A pergunta digitada e as versões dela com cada sinônimo trocado. */
export function variantes(q: string): string[] {
  const base = limpar(q);
  const saida = new Set([base]);
  for (const grupo of SINONIMOS) {
    for (const s of grupo) {
      if (!` ${base} `.includes(` ${s} `)) continue;
      for (const outro of grupo) if (outro !== s) saida.add(` ${base} `.replace(` ${s} `, ` ${outro} `).trim());
    }
  }
  return [...saida];
}

/** Número de letras trocadas, a mais, a menos ou invertidas entre duas palavras; para de contar acima de `max`. */
export function distancia(a: string, b: string, max: number): number {
  if (Math.abs(a.length - b.length) > max) return max + 1;
  let antes: number[] = [];
  let linha = Array.from({ length: b.length + 1 }, (_, j) => j);
  for (let i = 1; i <= a.length; i++) {
    const nova = [i];
    for (let j = 1; j <= b.length; j++) {
      const troca = a[i - 1] === b[j - 1] ? 0 : 1;
      nova[j] = Math.min(linha[j] + 1, nova[j - 1] + 1, linha[j - 1] + troca);
      if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) nova[j] = Math.min(nova[j], antes[j - 2] + 1);
    }
    if (Math.min(...nova) > max) return max + 1;
    antes = linha;
    linha = nova;
  }
  return linha[b.length];
}

/** Quanto uma palavra digitada combina com as palavras de um texto (0 = nada). */
function nota(p: string, palavras: string[], comErro: boolean): number {
  let melhor = 0;
  const tolerancia = !comErro || p.length < 4 ? 0 : p.length < 8 ? 1 : 2;
  for (const w of palavras) {
    if (w === p) return 10;
    if (w.startsWith(p)) melhor = Math.max(melhor, 8);
    else if (p.length >= 4 && w.includes(p)) melhor = Math.max(melhor, 5);
    else if (melhor < 3 && tolerancia && w[0] === p[0]) {
      // compara também com o começo da palavra, para o erro valer antes de terminar de digitar
      if (distancia(p, w, tolerancia) <= tolerancia || (w.length > p.length && distancia(p, w.slice(0, p.length), tolerancia) <= 1)) melhor = 3;
    }
  }
  return melhor;
}

interface Preparado { item: ItemBusca; nome: string; n: string[]; c: string[]; x: string[] }
const PESO_TIPO: Record<Tipo, number> = { modulo: 1.5, conceito: 1.2, bancada: 1, equipamento: 1, pagina: 1, processo: 1, cena: 0.5, obra: 0 };

/** Prepara o índice uma vez e devolve a função de busca. */
export function criarBusca(itens: ItemBusca[]): (q: string) => GrupoBusca[] {
  const palavras = (t = '') => limpar(t).split(' ').filter(Boolean);
  const prontos: Preparado[] = itens.map((item) => ({ item, nome: limpar(item.n), n: palavras(item.n), c: palavras(item.c), x: palavras(item.x) }));

  return (q) => {
    const perguntas = variantes(q)
      .map((v) => ({ v, ps: v.split(' ').filter((p) => p && !VAZIAS.has(p)) }))
      .filter((v) => v.ps.length);
    if (!perguntas.length) return [];

    const pontuar = (p: Preparado, comErro: boolean): number => {
      let melhor = 0;
      perguntas.forEach(({ v, ps }, i) => {
        let soma = 0;
        for (const palavra of ps) {
          const s = Math.max(nota(palavra, p.n, comErro), nota(palavra, p.x, comErro) * 0.45, nota(palavra, p.c, comErro) * 0.35);
          if (!s) return; // toda palavra digitada precisa aparecer em algum lugar
          soma += s;
        }
        let total = soma / ps.length;
        if (p.nome === v) total += 6;
        else if (p.nome.startsWith(v)) total += 3;
        else if (ps.length > 1 && p.nome.includes(v)) total += 2;
        melhor = Math.max(melhor, i === 0 ? total : total * 0.7); // sinônimo vale um pouco menos que a palavra digitada
      });
      return melhor && melhor + PESO_TIPO[p.item.t];
    };

    // Primeiro sem tolerar erro; só procura palavras parecidas quando nada combina.
    let achados: { item: ItemBusca; s: number }[] = [];
    for (const comErro of [false, true]) {
      achados = prontos.map((p) => ({ item: p.item, s: pontuar(p, comErro) })).filter((a) => a.s > 0);
      if (achados.length) break;
    }
    achados.sort((a, b) => b.s - a.s || a.item.n.length - b.item.n.length || a.item.n.localeCompare(b.item.n, 'pt-BR'));

    const grupos = new Map<Tipo, ItemBusca[]>(); // na ordem do melhor resultado de cada tipo
    for (const { item } of achados) grupos.set(item.t, [...(grupos.get(item.t) ?? []), item]);
    return [...grupos].map(([tipo, lista]) => ({ tipo, nome: TIPOS[tipo], itens: lista }));
  };
}

/** Quantas vezes cada termo já foi procurado neste aparelho (chave = termo em `limpar`). */
export type Historico = Record<string, number>;

/**
 * Sugestões para completar o que está sendo digitado. Vêm primeiro os termos já procurados neste aparelho e,
 * depois, os que aparecem em mais lugares do site (o site não registra as buscas dos outros visitantes).
 */
export function criarSugestoes(itens: ItemBusca[]): (q: string, historico?: Historico, max?: number) => string[] {
  const termos = new Map<string, string>(); // limpo → como se escreve
  const juntar = (t: string) => {
    const limpo = limpar(t);
    if (limpo.length > 1 && limpo.length <= 40 && !termos.has(limpo)) termos.set(limpo, t);
  };
  for (const t of NOMES_IGUAIS.flat()) juntar(GRAFIA[t] ?? (SIGLAS.has(t) ? t.toUpperCase() : t[0].toUpperCase() + t.slice(1)));
  for (const i of itens) {
    if (i.t === 'conceito' || i.t === 'equipamento' || i.t === 'bancada') juntar(i.n.replace(/\s*\([^)]*\)\s*$/, ''));
  }
  const textos = itens.filter((i) => i.t !== 'obra').map((i) => ` ${limpar(`${i.n} ${i.x ?? ''}`)} `);
  const lista = [...termos].map(([limpo, escrito]) => ({ limpo, escrito, usos: textos.filter((t) => t.includes(` ${limpo} `)).length }));

  return (q, historico = {}, max = 5) => {
    const p = limpar(q);
    if (!p) return [];
    return lista
      .filter((t) => t.limpo !== p && ` ${t.limpo}`.includes(` ${p}`))
      .map((t) => ({ ...t, vezes: historico[t.limpo] ?? 0, comeca: t.limpo.startsWith(p) ? 1 : 0 }))
      .sort((a, b) => b.vezes - a.vezes || b.comeca - a.comeca || b.usos - a.usos || a.limpo.length - b.limpo.length)
      .slice(0, max)
      .map((t) => t.escrito);
  };
}

// trilha-por-ementa.ts — cruza tópicos de uma ementa/edital com os módulos que JÁ existem no site.
// Não cria conteúdo: tópico sem módulo fica marcado como "sem módulo". Roda no navegador (nada é enviado).

export interface ModuloIndexado {
  chave: string; // 'rota/id'
  rota: string;
  id: string;
  numero: number;
  titulo: string;
  resumo: string;
  disponivel: boolean;
  termos: string[]; // nomes de conceitos do módulo
  obras?: { nome: string; href: string }[]; // livros das referências do módulo, com a ficha na Biblioteca
}

const PARADAS = new Set(
  'para como com sem dos das nos nas uma uns umas por entre sobre sob ate apos seus suas esse essa este esta aos que pela pelo pelas pelos mais menos tipos tipo conceito conceitos introducao nocoes basicas basico geral gerais estudo aplicacoes propriedades'.split(' '),
);

export function normalizar(s: string): string {
  return s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
}

/** Raízes (5 letras; 7 nas palavras longas, p. ex. mecânica × mecanismos) das palavras com sentido (aproxima singular/plural e flexões). */
export function raizes(s: string): string[] {
  const out = new Set<string>();
  for (const p of normalizar(s).split(/[^a-z0-9]+/)) {
    if (p.length >= 4 && !PARADAS.has(p)) out.add(p.slice(0, p.length >= 8 ? 7 : 5));
  }
  return [...out];
}

/** Tira numeração, marcadores e linhas que não são conteúdo (bibliografia, datas, carga horária). */
export function extrairTopicos(texto: string): string[] {
  const vistos = new Set<string>();
  const topicos: string[] = [];
  for (const bruto of texto.split(/\r?\n|;|•|·/)) {
    if (/^\s*\d{1,2}\/\d{1,2}/.test(bruto)) continue; // data (ex.: 12/03)
    const linha = bruto.replace(/^[\s\d.)\-–—*]+/, '').replace(/\s+/g, ' ').trim();
    if (linha.length < 4 || linha.length > 140) continue;
    const n = normalizar(linha);
    if (/^(bibliografia|referencias|avaliacao|carga horaria|ementa|objetivos?|metodologia|professor|disciplina|codigo|creditos|semestre|pagina|data)\b/.test(n)) continue;
    if (!/[a-z]{4}/.test(n)) continue;
    if (!vistos.has(n)) {
      vistos.add(n);
      topicos.push(linha);
    }
  }
  return topicos;
}

const LIMITE = 3; // pontuação mínima (um acerto no título já basta)

export function pontuar(topico: string, m: ModuloIndexado): number {
  const alvo = raizes(topico);
  if (!alvo.length) return 0;
  const titulo = new Set(raizes(m.titulo));
  const termos = new Set(m.termos.flatMap(raizes));
  const resumo = new Set(raizes(m.resumo));
  let nota = 0;
  for (const r of alvo) {
    if (titulo.has(r)) nota += 3;
    else if (termos.has(r)) nota += 2;
    else if (resumo.has(r)) nota += 1;
  }
  return nota;
}

export interface Casamento {
  topico: string;
  modulos: ModuloIndexado[]; // vazio = sem módulo no site
}

export function casar(topicos: string[], indice: ModuloIndexado[], max = 2): Casamento[] {
  return topicos.map((topico) => {
    const ranque = indice
      .map((m) => ({ m, nota: pontuar(topico, m) }))
      .filter((x) => x.nota >= LIMITE)
      .sort((a, b) => b.nota - a.nota);
    const melhor = ranque[0]?.nota ?? 0;
    return { topico, modulos: ranque.filter((x) => x.nota >= melhor * 0.75).slice(0, max).map((x) => x.m) };
  });
}

/** Trilha final: módulos únicos, na ordem das trilhas do site e depois pelo número. */
export function montarTrilha(casamentos: Casamento[], ordemDeTrilhas: string[]): ModuloIndexado[] {
  const unicos = new Map<string, ModuloIndexado>();
  for (const c of casamentos) for (const m of c.modulos) unicos.set(m.chave, m);
  const pos = (r: string) => (ordemDeTrilhas.includes(r) ? ordemDeTrilhas.indexOf(r) : 99);
  return [...unicos.values()].sort((a, b) => pos(a.rota) - pos(b.rota) || a.numero - b.numero);
}

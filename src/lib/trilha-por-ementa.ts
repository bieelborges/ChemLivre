// trilha-por-ementa.ts — cruza tópicos de uma ementa/edital com os módulos que JÁ existem no site.
// Não cria conteúdo: tópico sem módulo fica marcado como "sem módulo". Roda no navegador (nada é enviado).

import { variantes } from './busca';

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

/** Melhor nota entre o tópico como está escrito e com sinônimos (HPLC → CLAE, Kps → produto de solubilidade). */
export function pontuar(topico: string, m: ModuloIndexado): number {
  return Math.max(...variantes(topico).map((t) => pontuarTexto(t, m)));
}

function pontuarTexto(topico: string, m: ModuloIndexado): number {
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

export interface Prova { data: string; nome: string } // data em ISO (aaaa-mm-dd)

const DIA_MS = 86400000;
const iso = (d: Date) => new Date(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate())).toISOString().slice(0, 10);
const somar = (dia: string, n: number) => new Date(Date.parse(dia) + n * DIA_MS).toISOString().slice(0, 10);
const entre = (a: string, b: string) => Math.round((Date.parse(b) - Date.parse(a)) / DIA_MS);

/** Datas de prova que ainda vão acontecer. Sem ano escrito, vale a próxima vez que o dia chega. */
export function extrairProvas(texto: string, hoje = new Date()): Prova[] {
  const agora = iso(hoje);
  const achadas = new Map<string, Prova>();
  for (const bruto of texto.split(/\r?\n|;/)) {
    if (!/\b(provas?|exames?|avaliacao|avaliacoes|testes?|recuperacao|p[1-4])\b/.test(normalizar(bruto))) continue;
    for (const m of bruto.matchAll(/(?<![\d/])(\d{1,2})\/(\d{1,2})(?:\/(\d{4}|\d{2}))?(?![\d/])/g)) {
      const [dia, mes] = [Number(m[1]), Number(m[2])];
      const montar = (ano: number) => {
        const d = new Date(Date.UTC(ano, mes - 1, dia));
        return d.getUTCMonth() === mes - 1 && d.getUTCDate() === dia ? d.toISOString().slice(0, 10) : null;
      };
      const ano = m[3] ? Number(m[3].length === 2 ? `20${m[3]}` : m[3]) : hoje.getFullYear();
      let data = montar(ano);
      if (data && !m[3] && data < agora) data = montar(ano + 1);
      if (!data || data < agora) continue;
      const nome = /\bp([1-4])\b|prova\s*(\d)/i.exec(bruto);
      const num = nome?.[1] ?? nome?.[2];
      achadas.set(data, { data, nome: num ? `Prova ${num}` : /exame/i.test(bruto) ? 'Exame' : /recupera/i.test(bruto) ? 'Recuperação' : 'Prova' });
    }
  }
  return [...achadas.values()].sort((a, b) => a.data.localeCompare(b.data));
}

export interface DiaDaAgenda { data: string; tipo: 'estudar' | 'revisar' | 'prova'; nome?: string; modulos: ModuloIndexado[] }

/**
 * Agenda até as provas: os módulos são divididos em partes iguais entre elas, na ordem da trilha,
 * e espalhados pelos dias livres; a véspera de cada prova fica para rever os módulos daquela parte.
 */
export function montarAgenda(trilha: ModuloIndexado[], provas: Prova[], hoje = new Date()): DiaDaAgenda[] {
  if (!trilha.length || !provas.length) return [];
  const agenda: DiaDaAgenda[] = [];
  let inicio = iso(hoje);
  provas.forEach((p, i) => {
    const parte = trilha.slice(Math.round((i * trilha.length) / provas.length), Math.round(((i + 1) * trilha.length) / provas.length));
    const dias = Math.max(1, entre(inicio, p.data) - 1); // até a antevéspera
    const porDia = new Map<string, ModuloIndexado[]>();
    parte.forEach((m, k) => {
      const dia = somar(inicio, Math.floor((k * dias) / parte.length));
      porDia.set(dia, [...(porDia.get(dia) ?? []), m]);
    });
    if (p.data > inicio) {
      for (const [data, modulos] of porDia) agenda.push({ data, tipo: 'estudar', modulos });
      if (parte.length && entre(inicio, p.data) >= 2) agenda.push({ data: somar(p.data, -1), tipo: 'revisar', modulos: parte });
    }
    agenda.push({ data: p.data, tipo: 'prova', nome: p.nome, modulos: p.data > inicio ? [] : parte });
    inicio = somar(p.data, 1);
  });
  return agenda;
}

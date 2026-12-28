// respostas.ts — respostas das questões e questões salvas, guardadas neste aparelho (localStorage).
// Vale a primeira verificação de cada vez que a questão é aberta; ver a resolução antes não conta.
import { armazemPadrao, registrarDia, type Armazem } from './progresso';

export interface Resposta {
  q: string; // id da questão
  c: boolean; // certa na primeira tentativa
  em: string; // ISO
  d?: number; // dicas vistas antes de responder
}
export interface Respostas {
  log: Resposta[];
  salvas: string[];
}

export const CHAVE_RESPOSTAS = 'chemlivre:respostas';
export const MAX_RESPOSTAS = 3000;

export function normalizar(x: unknown): Respostas {
  const o = (x ?? {}) as Partial<Respostas>;
  const log = Array.isArray(o.log)
    ? o.log.filter((r) => typeof r?.q === 'string' && typeof r.c === 'boolean' && typeof r.em === 'string' && !Number.isNaN(Date.parse(r.em)))
    : [];
  const salvas = Array.isArray(o.salvas) ? [...new Set(o.salvas.filter((s) => typeof s === 'string'))] : [];
  return { log, salvas };
}

export function lerRespostas(a: Armazem | null = armazemPadrao()): Respostas {
  try {
    return normalizar(JSON.parse(a?.getItem(CHAVE_RESPOSTAS) ?? 'null'));
  } catch {
    return normalizar(null);
  }
}

export function gravarRespostas(r: Respostas, a: Armazem | null = armazemPadrao()): boolean {
  try {
    a?.setItem(CHAVE_RESPOSTAS, JSON.stringify({ log: r.log.slice(-MAX_RESPOSTAS), salvas: r.salvas }));
    return a !== null;
  } catch {
    return false;
  }
}

/** Junta dois históricos sem repetir (a mesma questão no mesmo instante é a mesma resposta). */
export function mesclarRespostas(x: Respostas, y: Respostas): Respostas {
  const log = new Map([...x.log, ...y.log].map((r) => [`${r.q}|${r.em}`, r]));
  return { log: [...log.values()].sort((p, q) => Date.parse(p.em) - Date.parse(q.em)), salvas: [...new Set([...x.salvas, ...y.salvas])] };
}

/** Guarda uma resposta e conta o dia de estudo. */
export function registrarResposta(q: string, certa: boolean, dicas = 0, a: Armazem | null = armazemPadrao(), hoje = new Date()): void {
  const r = lerRespostas(a);
  gravarRespostas({ ...r, log: [...r.log, { q, c: certa, em: hoje.toISOString(), ...(dicas ? { d: dicas } : {}) }] }, a);
  registrarDia(a, hoje);
}

export const estaSalva = (q: string, a: Armazem | null = armazemPadrao()): boolean => lerRespostas(a).salvas.includes(q);

export function alternarSalva(q: string, a: Armazem | null = armazemPadrao()): boolean {
  const r = lerRespostas(a);
  const salva = !r.salvas.includes(q);
  gravarRespostas({ ...r, salvas: salva ? [...r.salvas, q] : r.salvas.filter((s) => s !== q) }, a);
  return salva;
}

// ---------- praticar ----------
export interface ItemQuestao {
  id: string;
  trilha: string;
  modulo: string;
  tipo: string;
}
export type Situacao = 'todas' | 'salvas' | 'nao-vistas' | 'erros';
export interface Filtro {
  trilha: string | null;
  tipo: string | null;
  modulo: string | null;
  situacao: Situacao;
}

/** Última resposta de cada questão. */
export const ultimas = (log: Resposta[]): Map<string, boolean> => new Map(log.map((r) => [r.q, r.c]));

export function filtrarQuestoes(itens: ItemQuestao[], f: Filtro, r: Respostas): ItemQuestao[] {
  const u = ultimas(r.log);
  const salvas = new Set(r.salvas);
  return itens.filter(
    (i) =>
      (!f.trilha || i.trilha === f.trilha) &&
      (!f.tipo || i.tipo === f.tipo) &&
      (!f.modulo || i.modulo === f.modulo) &&
      (f.situacao === 'todas' || (f.situacao === 'salvas' ? salvas.has(i.id) : f.situacao === 'erros' ? u.get(i.id) === false : !u.has(i.id))),
  );
}

/** Sorteia até n questões: primeiro as não vistas, depois as erradas, depois as já certas. */
export function montarTreino(itens: ItemQuestao[], r: Respostas, n = 10, sorteio: () => number = Math.random): ItemQuestao[] {
  const u = ultimas(r.log);
  const ordem = (i: ItemQuestao) => (!u.has(i.id) ? 0 : u.get(i.id) ? 2 : 1);
  return itens
    .map((i) => ({ i, o: ordem(i), s: sorteio() }))
    .sort((x, y) => x.o - y.o || x.s - y.s)
    .slice(0, n)
    .map((x) => x.i);
}

// ---------- desempenho ----------
export interface Placar {
  chave: string;
  feitas: number;
  certas: number;
}
/** Abaixo disso a porcentagem diria pouco. */
export const MINIMO_PORCENTAGEM = 5;
const MINIMO_REVER = 3;
const LIMITE_REVER = 0.7;

export function desempenho(itens: ItemQuestao[], log: Resposta[], dias: number | null, hoje = new Date()) {
  const desde = new Date(hoje.getFullYear(), hoje.getMonth(), hoje.getDate() - (dias ?? 1) + 1).getTime();
  const porId = new Map(itens.map((i) => [i.id, i]));
  const valem = log.filter((r) => porId.has(r.q) && (dias === null || Date.parse(r.em) >= desde));
  const contar = (chave: (i: ItemQuestao) => string): Placar[] => {
    const m = new Map<string, Placar>();
    for (const r of valem) {
      const k = chave(porId.get(r.q)!);
      const p = m.get(k) ?? { chave: k, feitas: 0, certas: 0 };
      p.feitas++;
      if (r.c) p.certas++;
      m.set(k, p);
    }
    return [...m.values()];
  };
  const rever = contar((i) => `${i.trilha}/${i.modulo}`)
    .filter((p) => p.feitas >= MINIMO_REVER && p.certas / p.feitas < LIMITE_REVER)
    .sort((x, y) => x.certas / x.feitas - y.certas / y.feitas || y.feitas - x.feitas);
  return { feitas: valem.length, certas: valem.filter((r) => r.c).length, porTrilha: contar((i) => i.trilha), rever };
}

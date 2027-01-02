// respostas.ts — respostas das questões e questões salvas, guardadas neste aparelho (localStorage) e, com conta, sincronizadas.
// Vale a primeira verificação de cada vez que a questão é aberta; ver a resolução antes não conta.
import { mesclarProgresso } from './mescla-progresso';
import { armazemPadrao, chaveDoDia, registrarDia, type Armazem, type ProgressoModulo } from './progresso';

export interface Resposta {
  q: string; // id da questão
  c: boolean; // certa na primeira tentativa
  em: string; // ISO
  d?: number; // dicas vistas antes de responder
}
export interface Respostas {
  log: Resposta[];
  salvas: string[];
  /** Quando cada questão foi salva ou tirada da lista (ISO). Falta no que foi salvo antes da sincronização. */
  marcas?: Record<string, string>;
}

export const CHAVE_RESPOSTAS = 'chemlivre:respostas';
export const MAX_RESPOSTAS = 3000;

export function normalizar(x: unknown): Respostas {
  const o = (x ?? {}) as Partial<Respostas>;
  const log = Array.isArray(o.log)
    ? o.log.filter((r) => typeof r?.q === 'string' && typeof r.c === 'boolean' && typeof r.em === 'string' && !Number.isNaN(Date.parse(r.em)))
    : [];
  const salvas = Array.isArray(o.salvas) ? [...new Set(o.salvas.filter((s) => typeof s === 'string'))] : [];
  const marcas = Object.fromEntries(Object.entries(o.marcas ?? {}).filter(([, em]) => typeof em === 'string' && !Number.isNaN(Date.parse(em))));
  return { log, salvas, ...(Object.keys(marcas).length ? { marcas } : {}) };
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
    a?.setItem(CHAVE_RESPOSTAS, JSON.stringify({ log: r.log.slice(-MAX_RESPOSTAS), salvas: r.salvas, marcas: r.marcas }));
    return a !== null;
  } catch {
    return false;
  }
}

/** A mesma questão no mesmo instante é a mesma resposta. */
export const chaveDaResposta = (r: Resposta): string => `${r.q}|${Date.parse(r.em)}`;

export function mesclarLog(x: Resposta[], y: Resposta[]): Resposta[] {
  return [...new Map([...x, ...y].map((r) => [chaveDaResposta(r), r])).values()].sort((p, q) => Date.parse(p.em) - Date.parse(q.em));
}

/** Questões salvas no formato da mescla de módulos: a regra é a mesma (vale a última ação). */
export const marcasDeSalvas = (r: Respostas): ProgressoModulo[] =>
  [...new Set([...r.salvas, ...Object.keys(r.marcas ?? {})])].map((q) => ({ modulo: q, concluido: r.salvas.includes(q), em: r.marcas?.[q] }));

export function deMarcas(lista: ProgressoModulo[]): Pick<Respostas, 'salvas' | 'marcas'> {
  const datadas = lista.filter((p) => Date.parse(p.em ?? '') > 0);
  return {
    salvas: lista.filter((p) => p.concluido).map((p) => p.modulo),
    ...(datadas.length ? { marcas: Object.fromEntries(datadas.map((p) => [p.modulo, p.em!])) } : {}),
  };
}

/** Junta dois históricos do mesmo aparelho. O que não tinha data continua sem data. */
export function mesclarRespostas(x: Respostas, y: Respostas): Respostas {
  return { log: mesclarLog(x.log, y.log), ...deMarcas(mesclarProgresso(marcasDeSalvas(y), marcasDeSalvas(x), new Date(0)).lista) };
}

/** Guarda uma resposta e conta o dia de estudo. */
export function registrarResposta(q: string, certa: boolean, dicas = 0, a: Armazem | null = armazemPadrao(), hoje = new Date()): void {
  const r = lerRespostas(a);
  gravarRespostas({ ...r, log: [...r.log, { q, c: certa, em: hoje.toISOString(), ...(dicas ? { d: dicas } : {}) }] }, a);
  registrarDia(a, hoje);
}

export const estaSalva = (q: string, a: Armazem | null = armazemPadrao()): boolean => lerRespostas(a).salvas.includes(q);

export function alternarSalva(q: string, a: Armazem | null = armazemPadrao(), agora = new Date()): boolean {
  const r = lerRespostas(a);
  const salva = !r.salvas.includes(q);
  const em = new Date(Math.max(agora.getTime(), (Date.parse(r.marcas?.[q] ?? '') || 0) + 1)).toISOString();
  gravarRespostas({ ...r, salvas: salva ? [...r.salvas, q] : r.salvas.filter((s) => s !== q), marcas: { ...r.marcas, [q]: em } }, a);
  return salva;
}

// ---------- revisão espaçada ----------
/** Dias até a próxima revisão: depois do erro, e depois de cada acerto seguido na data. */
export const INTERVALOS = [1, 3, 7, 14];

/**
 * Questões que o aluno errou e o dia (AAAA-MM-DD) em que cada uma volta. Calculada das respostas, sem guardar nada à parte.
 * Errar recomeça em 1 dia; acertar no dia marcado ou depois avança; acertar antes não muda a data; depois do último intervalo, sai.
 */
export function agendaDeRevisao(log: Resposta[]): Map<string, string> {
  const fila = new Map<string, { etapa: number; dia: string }>();
  const daqui = (em: Date, etapa: number) => chaveDoDia(new Date(em.getFullYear(), em.getMonth(), em.getDate() + INTERVALOS[etapa], 12));
  for (const r of mesclarLog(log, [])) {
    const em = new Date(r.em);
    const atual = fila.get(r.q);
    if (!r.c) fila.set(r.q, { etapa: 0, dia: daqui(em, 0) });
    else if (atual && chaveDoDia(em) >= atual.dia) {
      const etapa = atual.etapa + 1;
      if (etapa < INTERVALOS.length) fila.set(r.q, { etapa, dia: daqui(em, etapa) });
      else fila.delete(r.q);
    }
  }
  return new Map([...fila].map(([q, { dia }]) => [q, dia]));
}

// ---------- praticar ----------
export interface ItemQuestao {
  id: string;
  trilha: string;
  modulo: string;
  tipo: string;
}
export type Situacao = 'todas' | 'salvas' | 'nao-vistas' | 'erros' | 'revisar';
export interface Filtro {
  trilha: string | null;
  tipo: string | null;
  modulo: string | null;
  situacao: Situacao;
}

/** Última resposta de cada questão. */
export const ultimas = (log: Resposta[]): Map<string, boolean> => new Map(log.map((r) => [r.q, r.c]));

export function filtrarQuestoes(itens: ItemQuestao[], f: Filtro, r: Respostas, hoje = new Date()): ItemQuestao[] {
  const u = ultimas(r.log);
  const salvas = new Set(r.salvas);
  const agenda = f.situacao === 'revisar' ? agendaDeRevisao(r.log) : null;
  const dia = chaveDoDia(hoje);
  const naSituacao = (q: string): boolean => {
    switch (f.situacao) {
      case 'salvas': return salvas.has(q);
      case 'erros': return u.get(q) === false;
      case 'nao-vistas': return !u.has(q);
      case 'revisar': return (agenda!.get(q) ?? '9') <= dia;
      default: return true;
    }
  };
  return itens.filter(
    (i) =>
      (!f.trilha || i.trilha === f.trilha) &&
      (!f.tipo || i.tipo === f.tipo) &&
      (!f.modulo || i.modulo === f.modulo) &&
      naSituacao(i.id),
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

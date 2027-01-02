// trilhas-salvas.ts — trilhas montadas a partir de uma ementa e guardadas pelo aluno. Só a lista de módulos; o arquivo nunca.
import { armazemPadrao, type Armazem } from './progresso';

export interface TrilhaSalva {
  id: string;
  nome: string;
  modulos: string[]; // 'rota/id'
  em: string; // ISO da última mudança
  /** Apagada pelo aluno: fica sem nome nem módulos, só para sumir também nos outros aparelhos. */
  apagada?: boolean;
}

export const CHAVE_TRILHAS = 'chemlivre:trilhas';
/** Até 01/2027 só cabia uma trilha, guardada aqui como lista de módulos. */
const CHAVE_ANTIGA = 'chemlivre:trilha-ementa';

const tempo = (t: TrilhaSalva) => Date.parse(t.em) || 0;
const textos = (x: unknown): string[] => (Array.isArray(x) ? x.filter((m) => typeof m === 'string') : []);

export function normalizarTrilhas(x: unknown): TrilhaSalva[] {
  if (!Array.isArray(x)) return [];
  return x
    .filter((t) => typeof t?.id === 'string' && typeof t.nome === 'string' && !Number.isNaN(Date.parse(t.em)))
    .map((t) => ({ id: t.id, nome: t.nome, modulos: textos(t.modulos), em: new Date(t.em).toISOString(), ...(t.apagada ? { apagada: true } : {}) }));
}

function json(a: Armazem | null, chave: string): unknown {
  try {
    return JSON.parse(a?.getItem(chave) ?? 'null');
  } catch {
    return null;
  }
}

/** Tudo o que está guardado, inclusive as apagadas (a sincronização precisa delas). */
export function lerTodasAsTrilhas(a: Armazem | null = armazemPadrao()): TrilhaSalva[] {
  return normalizarTrilhas(json(a, CHAVE_TRILHAS));
}

export function gravarTrilhas(t: TrilhaSalva[], a: Armazem | null = armazemPadrao()): boolean {
  try {
    a?.setItem(CHAVE_TRILHAS, JSON.stringify(t));
    return a !== null;
  } catch {
    return false;
  }
}

/** As trilhas à mostra, da mais nova para a mais antiga. */
export const lerTrilhas = (a: Armazem | null = armazemPadrao()): TrilhaSalva[] =>
  lerTodasAsTrilhas(a).filter((t) => !t.apagada).sort((x, y) => tempo(y) - tempo(x));

export function salvarTrilha(nome: string, modulos: string[], a: Armazem | null = armazemPadrao(), agora = new Date(), id: string = crypto.randomUUID()): boolean {
  return gravarTrilhas([...lerTodasAsTrilhas(a), { id, nome, modulos, em: agora.toISOString() }], a);
}

export function apagarTrilha(id: string, a: Armazem | null = armazemPadrao(), agora = new Date()): boolean {
  return gravarTrilhas(
    lerTodasAsTrilhas(a).map((t) => (t.id === id ? { id, nome: '', modulos: [], em: new Date(Math.max(agora.getTime(), tempo(t) + 1)).toISOString(), apagada: true } : t)),
    a,
  );
}

/** Passa a trilha única de antes para o formato novo. */
export function converterTrilhaAntiga(a: Storage | null = armazemPadrao()): void {
  const modulos = textos(json(a, CHAVE_ANTIGA));
  if (!modulos.length || salvarTrilha('Trilha por ementa', modulos, a)) a?.removeItem(CHAVE_ANTIGA);
}

/** A mudança mais recente vence; no empate, a apagada. `enviar` traz o que falta no servidor. */
export function mesclarTrilhas(local: TrilhaSalva[], remoto: TrilhaSalva[]): { lista: TrilhaSalva[]; enviar: TrilhaSalva[] } {
  const mapa = new Map(remoto.map((t) => [t.id, t]));
  const enviar: TrilhaSalva[] = [];
  for (const t of local) {
    const r = mapa.get(t.id);
    if (r && (tempo(r) > tempo(t) || (tempo(r) === tempo(t) && (r.apagada || !t.apagada)))) continue;
    mapa.set(t.id, t);
    enviar.push(t);
  }
  return { lista: [...mapa.values()], enviar };
}

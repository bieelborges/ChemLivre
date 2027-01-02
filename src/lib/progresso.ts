// progresso.ts — progresso do aluno guardado neste aparelho (localStorage).
// Com conta (Supabase), a sincronização entra por cima (ver sincronizacao.ts); aqui nada depende de rede.

export interface ProgressoModulo {
  modulo: string; // 'rota/id', ex.: 'organica/organica-01-estrutura-e-ressonancia'
  concluido: boolean;
  /** Quando foi marcado ou desmarcado (ISO). Falta no que foi guardado antes da conta existir. */
  em?: string;
}

export const CHAVE_PROGRESSO = 'chemlivre:progresso';
export const CHAVE_DIAS = 'chemlivre:dias';
/** Dias guardados no aparelho (pouco mais de um ano). */
export const MAX_DIAS = 400;

export type Armazem = Pick<Storage, 'getItem' | 'setItem'>;

export function armazemPadrao(): Storage | null {
  try {
    return typeof localStorage === 'undefined' ? null : localStorage;
  } catch {
    return null;
  }
}

function ler<T>(chave: string, vazio: T, a: Armazem | null): T {
  try {
    const bruto = a?.getItem(chave);
    return bruto ? (JSON.parse(bruto) as T) : vazio;
  } catch {
    return vazio;
  }
}

/** Devolve false se o armazenamento estiver bloqueado ou cheio: o site segue sem guardar. */
function gravar(chave: string, valor: unknown, a: Armazem | null): boolean {
  try {
    a?.setItem(chave, JSON.stringify(valor));
    return a !== null;
  } catch {
    return false;
  }
}

export const gravarProgresso = (lista: ProgressoModulo[], a: Armazem | null = armazemPadrao()): boolean =>
  gravar(CHAVE_PROGRESSO, lista, a);

export const gravarDias = (dias: string[], a: Armazem | null = armazemPadrao()): boolean => gravar(CHAVE_DIAS, dias, a);

export function lerProgresso(a: Armazem | null = armazemPadrao()): ProgressoModulo[] {
  const lista = ler<ProgressoModulo[]>(CHAVE_PROGRESSO, [], a);
  return Array.isArray(lista) ? lista.filter((p) => typeof p?.modulo === 'string') : [];
}

export function estaConcluido(modulo: string, a: Armazem | null = armazemPadrao()): boolean {
  return lerProgresso(a).some((p) => p.modulo === modulo && p.concluido);
}

/** Marca (ou desmarca) um módulo e registra o dia de hoje na sequência. */
export function marcarConcluido(modulo: string, concluido = true, a: Armazem | null = armazemPadrao(), hoje = new Date()): void {
  const lista = lerProgresso(a);
  // A última ação do aluno sempre fica com a data mais nova, mesmo se o relógio do aparelho tiver voltado.
  const anterior = Date.parse(lista.find((p) => p.modulo === modulo)?.em ?? '') || 0;
  const em = new Date(Math.max(hoje.getTime(), anterior + 1)).toISOString();
  gravarProgresso([...lista.filter((p) => p.modulo !== modulo), { modulo, concluido, em }], a);
  if (concluido) registrarDia(a, hoje);
}

/**
 * Onde continuar: o primeiro módulo não estudado depois do último que o aluno marcou, na mesma trilha; se não houver,
 * o primeiro que falta nela; se a trilha acabou, o mesmo na trilha marcada antes dela. `ordem` traz as chaves em ordem de estudo.
 */
export function proximoModulo(ordem: string[], lista: ProgressoModulo[]): string | null {
  const feitos = lista.filter((p) => p.concluido && ordem.includes(p.modulo)).sort((x, y) => (Date.parse(y.em ?? '') || 0) - (Date.parse(x.em ?? '') || 0));
  const estudado = new Set(feitos.map((p) => p.modulo));
  for (const { modulo } of feitos) {
    const trilha = ordem.filter((m) => m.split('/')[0] === modulo.split('/')[0]);
    const falta = trilha.slice(trilha.indexOf(modulo)).find((m) => !estudado.has(m)) ?? trilha.find((m) => !estudado.has(m));
    if (falta) return falta;
  }
  return null;
}

/** Data local AAAA-MM-DD. */
export function chaveDoDia(d: Date): string {
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const dia = String(d.getDate()).padStart(2, '0');
  return `${d.getFullYear()}-${m}-${dia}`;
}

const EH_DIA = /^\d{4}-\d{2}-\d{2}$/;

export function lerDias(a: Armazem | null = armazemPadrao()): string[] {
  const dias = ler<string[]>(CHAVE_DIAS, [], a);
  return Array.isArray(dias) ? dias.filter((d) => typeof d === 'string' && EH_DIA.test(d) && !Number.isNaN(Date.parse(d))) : [];
}

export function registrarDia(a: Armazem | null = armazemPadrao(), hoje = new Date()): void {
  const dias = lerDias(a);
  const k = chaveDoDia(hoje);
  if (!dias.includes(k)) gravarDias([...dias, k].sort().slice(-MAX_DIAS), a);
}

/** Dias seguidos até hoje (ou até ontem, se hoje ainda não teve atividade). */
export function sequenciaDeDias(a: Armazem | null = armazemPadrao(), hoje = new Date()): number {
  const dias = new Set(lerDias(a));
  const d = new Date(hoje);
  if (!dias.has(chaveDoDia(d))) d.setDate(d.getDate() - 1);
  let n = 0;
  while (dias.has(chaveDoDia(d))) {
    n++;
    d.setDate(d.getDate() - 1);
  }
  return n;
}

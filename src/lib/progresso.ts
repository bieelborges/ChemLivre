// progresso.ts — progresso do aluno guardado neste aparelho (localStorage).
// Com conta (Supabase), a sincronização entra por cima; a interface destas funções não muda.

export interface ProgressoModulo {
  modulo: string; // 'rota/id', ex.: 'organica/organica-01-estrutura-e-ressonancia'
  concluido: boolean;
}

export const CHAVE_PROGRESSO = 'chemlivre:progresso';
export const CHAVE_DIAS = 'chemlivre:dias';

type Armazem = Pick<Storage, 'getItem' | 'setItem'>;

function armazemPadrao(): Armazem | null {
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

function gravar(chave: string, valor: unknown, a: Armazem | null): void {
  try {
    a?.setItem(chave, JSON.stringify(valor));
  } catch {
    // armazenamento bloqueado: segue sem guardar
  }
}

export function lerProgresso(a: Armazem | null = armazemPadrao()): ProgressoModulo[] {
  const lista = ler<ProgressoModulo[]>(CHAVE_PROGRESSO, [], a);
  return Array.isArray(lista) ? lista.filter((p) => typeof p?.modulo === 'string') : [];
}

export function estaConcluido(modulo: string, a: Armazem | null = armazemPadrao()): boolean {
  return lerProgresso(a).some((p) => p.modulo === modulo && p.concluido);
}

/** Marca (ou desmarca) um módulo e registra o dia de hoje na sequência. */
export function marcarConcluido(modulo: string, concluido = true, a: Armazem | null = armazemPadrao(), hoje = new Date()): void {
  const resto = lerProgresso(a).filter((p) => p.modulo !== modulo);
  gravar(CHAVE_PROGRESSO, [...resto, { modulo, concluido }], a);
  if (concluido) registrarDia(a, hoje);
}

/** Data local AAAA-MM-DD. */
export function chaveDoDia(d: Date): string {
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const dia = String(d.getDate()).padStart(2, '0');
  return `${d.getFullYear()}-${m}-${dia}`;
}

export function registrarDia(a: Armazem | null = armazemPadrao(), hoje = new Date()): void {
  const dias = ler<string[]>(CHAVE_DIAS, [], a);
  const k = chaveDoDia(hoje);
  if (!dias.includes(k)) gravar(CHAVE_DIAS, [...dias, k].sort().slice(-400), a);
}

/** Dias seguidos até hoje (ou até ontem, se hoje ainda não teve atividade). */
export function sequenciaDeDias(a: Armazem | null = armazemPadrao(), hoje = new Date()): number {
  const dias = new Set(ler<string[]>(CHAVE_DIAS, [], a));
  const d = new Date(hoje);
  if (!dias.has(chaveDoDia(d))) d.setDate(d.getDate() - 1);
  let n = 0;
  while (dias.has(chaveDoDia(d))) {
    n++;
    d.setDate(d.getDate() - 1);
  }
  return n;
}

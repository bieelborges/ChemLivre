// ============================================================
// organica-03-estereoquimica.ts — modelo puro do módulo 3 de Orgânica.
// Prioridades CIP (Z + vizinhos duplicados), R/S pelo sinal do produto misto, rotação óptica,
// excesso enantiomérico e relação entre estereoisômeros. Dados: src/data/organica-03-estereoquimica.json.
// ============================================================
import dados from '../data/organica-03-estereoquimica.json';

export type Vec3 = [number, number, number];
export interface LiganteCIP { rotulo: string; Z: number; vizinhos: number[] }
export type Config = 'R' | 'S';

/** Compara dois ligantes pela regra CIP: Z, depois os vizinhos em ordem decrescente (1ª diferença). >0 se a tem prioridade maior. */
export function compararCIP(a: LiganteCIP, b: LiganteCIP): number {
  if (a.Z !== b.Z) return a.Z - b.Z;
  const va = [...a.vizinhos].sort((x, y) => y - x);
  const vb = [...b.vizinhos].sort((x, y) => y - x);
  for (let i = 0; i < Math.max(va.length, vb.length); i++) {
    const x = va[i] ?? 0, y = vb[i] ?? 0;
    if (x !== y) return x - y;
  }
  return 0;
}

/** Índices dos ligantes da maior para a menor prioridade; `empate` lista pares sem desempate nesta camada. */
export function ordenarPrioridadesCIP(ligantes: LiganteCIP[]): { ordem: number[]; empate: boolean; arvoreComparacao: string[] } {
  const idx = ligantes.map((_, i) => i);
  idx.sort((i, j) => compararCIP(ligantes[j], ligantes[i]) || i - j);
  const arvore: string[] = [];
  let empate = false;
  for (let k = 0; k < idx.length - 1; k++) {
    const a = ligantes[idx[k]], b = ligantes[idx[k + 1]];
    const c = compararCIP(a, b);
    if (c === 0) { empate = true; arvore.push(`${a.rotulo} e ${b.rotulo}: sem desempate nesta camada`); continue; }
    arvore.push(a.Z !== b.Z
      ? `${a.rotulo} (Z = ${a.Z}) vence ${b.rotulo} (Z = ${b.Z}): maior número atômico`
      : `${a.rotulo} e ${b.rotulo} têm o mesmo átomo (Z = ${a.Z}); no 2º átomo: (${[...a.vizinhos].sort((x, y) => y - x).join(', ') || '–'}) vence (${[...b.vizinhos].sort((x, y) => y - x).join(', ') || '–'})`);
  }
  return { ordem: idx, empate, arvoreComparacao: arvore };
}

/** Um centro é estereogênico se os quatro ligantes são todos diferentes na camada CIP. */
export function ehEstereocentro(ligantes: LiganteCIP[]): boolean {
  if (ligantes.length !== 4) return false;
  for (let i = 0; i < 4; i++) for (let j = i + 1; j < 4; j++) if (compararCIP(ligantes[i], ligantes[j]) === 0) return false;
  return true;
}

const cruz = (a: Vec3, b: Vec3): Vec3 => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const ponto = (a: Vec3, b: Vec3) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];

/** R ou S pelo sinal de (v1 × v2)·v3 (vetores do centro aos ligantes de prioridade 1, 2, 3). Positivo = anti-horário visto com o 4 atrás = S. */
export function determinarRS(v1: Vec3, v2: Vec3, v3: Vec3): Config {
  return ponto(cruz(v1, v2), v3) > 0 ? 'S' : 'R';
}

/** Rotação específica [α] = α / (l·c), l em dm e c em g/mL (McMurry, Ex. 9.2, p. 296). */
export function rotacaoEspecifica(alfaObsGraus: number, caminhoDm: number, concentracaoGmL: number): number {
  return alfaObsGraus / (caminhoDm * concentracaoGmL);
}
export function rotacaoObservada(alfaEspecifica: number, caminhoDm: number, concentracaoGmL: number): number {
  return alfaEspecifica * caminhoDm * concentracaoGmL;
}

/** ee = |[α]mistura| / |[α]puro| × 100; fração do enantiômeros maior = 50 + ee/2. */
export function excessoEnantiomerico(alfaMistura: number, alfaPuro: number) {
  const ee = (Math.abs(alfaMistura) / Math.abs(alfaPuro)) * 100;
  return { eePct: ee, fracaoMaiorPct: 50 + ee / 2, fracaoMenorPct: 50 - ee / 2 };
}
/** [α] da mistura com fração (0–1) do enantiômero cuja rotação pura é alfaPuroR. */
export function misturaParaRotacao(fracaoR: number, alfaPuroR: number): number {
  return (2 * fracaoR - 1) * alfaPuroR;
}

export type Relacao = 'identicos' | 'enantiomeros' | 'diastereoisomeros';
const inverte = (c: Config[]) => c.map((x) => (x === 'R' ? 'S' : 'R')) as Config[];
const igual = (a: Config[], b: Config[]) => a.length === b.length && a.every((x, i) => x === b[i]);

/**
 * Relação entre dois estereoisômeros dados pelas configurações de cada centro.
 * `extremosIguais`: os dois centros têm os mesmos substituintes (ácido tartárico): então (R,S) ≡ (S,R) e o composto é meso.
 */
export function classificarRelacao(a: Config[], b: Config[], extremosIguais = false): Relacao {
  const canon = (c: Config[]) => (extremosIguais && c.length === 2 && c[0] === 'S' && c[1] === 'R' ? (['R', 'S'] as Config[]) : c);
  const A = canon(a), B = canon(b);
  if (igual(A, B)) return 'identicos';
  if (igual(canon(inverte(A)), B)) return 'enantiomeros';
  return 'diastereoisomeros';
}

/** Composto meso: centros com mesmos substituintes e configuração (R,S). */
export function ehMeso(c: Config[], extremosIguais = true): boolean {
  return extremosIguais && c.length === 2 && c[0] !== c[1];
}

/** Máximo 2ⁿ estereoisômeros; com n par de centros "espelhados" o número real é menor por causa dos meso. */
export function maximoEstereoisomeros(n: number): number { return 2 ** n; }
/** Ácido tartárico (2 centros equivalentes): 3 estereoisômeros distintos (Tab. 9.3, p. 306). */
export const ESTEREOISOMEROS_TARTARICO = dados.acido_tartarico_tab_9_3.itens.length;

/** Dados de um dos exemplos de ligantes pelo id. */
export function exemploLigantes(id: string) {
  const e = dados.ligantes_exemplos.find((x) => x.id === id);
  if (!e) throw new Error(`exemplo inexistente: ${id}`);
  return e;
}

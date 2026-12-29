// ============================================================
// cromatografia-papel.ts — a folha: onde está o eluente, onde está cada mancha e como ela aparece.
// Rf de Giri e Rao (1953); subida com a raiz do tempo e forma das manchas são DIDÁTICAS. Unidade: cm, a partir da linha de base.
// ============================================================
import d from '../../data/lab/cromatografia-aminoacidos.json';
const F = d.literatura.folha, S = d.simulacao;
export const AA = d.literatura.aminoacidos.itens;
export const RAIAS = 6;
export const FOLHA = { L: 2 * F.margem_cm + (RAIAS - 1) * F.passo_cm, H: F.base_cm + S.corrida_cm + F.topo_cm, base: F.base_cm, chegada: S.corrida_cm };
/** centro da raia `i` (0 a 5; a última é o desconhecido) */
export const xRaia = (i: number) => F.margem_cm + i * F.passo_cm;

/** altura do eluente acima da linha de base depois de `t` minutos */
export const subida = (t: number) => S.corrida_cm * Math.sqrt(Math.max(0, t) / S.corrida_min);
/** com as bordas encostadas, o eluente sobe mais depressa pela emenda e a frente entorta */
export const frenteEm = (x: number, f: number, toca: boolean) => f * (1 + (toca ? S.desvio * Math.exp(-Math.min(x, FOLHA.L - x) / 2.2) : 0));

export interface EstadoFolha { gotas: number[]; quem: number; fator: number; f: number; toca: boolean; lavada: boolean; cor: number }
export interface MarcaFolha { raia: number; x: number; y: number; rx: number; ry: number; op: number }
/** índice do aminoácido em cada raia */
export const naRaia = (raia: number, quem: number) => (raia < AA.length ? raia : quem);
/** distância real percorrida na raia */
export const distancia = (raia: number, e: Pick<EstadoFolha, 'quem' | 'fator' | 'f' | 'toca'>) => AA[naRaia(raia, e.quem)].rf * e.fator * frenteEm(xRaia(raia), e.f, e.toca);

export function manchas(e: EstadoFolha): MarcaFolha[] {
  return e.gotas.flatMap((g, i) => {
    if (!g) return [];
    const y = distancia(i, e), x = xRaia(i);
    const lado = e.toca ? (x < FOLHA.L / 2 ? 1 : -1) * 0.05 * y : 0; // a frente torta empurra a mancha para o lado
    return [{ raia: i, x: x + lado, y, rx: 0.3 + 0.012 * y, ry: 0.22 + 0.03 * y, op: e.cor * (g > 1 ? 0.95 : 0.5) * (e.lavada ? 0.12 : 1) }];
  });
}
export const rf = (dist: number, f: number) => (f > 0 ? dist / f : 0);
/** o padrão mais próximo do desconhecido, na mesma folha */
export const maisProximo = (rfs: number[], alvo: number) => rfs.reduce((m, r, i) => (Math.abs(r - alvo) < Math.abs(rfs[m] - alvo) ? i : m), 0);

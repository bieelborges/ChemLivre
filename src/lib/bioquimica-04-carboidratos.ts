// Modelo do módulo 4 de Bioquímica: estereoquímica, mutarrotação, dissacarídeos e cadeias. Fontes em src/data/bioquimica-04-carboidratos.json.
import dados from '../data/bioquimica-04-carboidratos.json';
export { dados };
export type Lado = 'D' | 'E';
const R = 8.314462618;
const { alfa: A, beta: B, equilibrio: EQ } = dados.rotacoes;

/** Fração de α numa mistura só de α e β, pela rotação específica. */
export const fracaoAlfa = (rotacao: number) => (rotacao - B) / (A - B);
export const rotacaoDaMistura = (fracao: number) => B + fracao * (A - B);
/** K e ΔG° (kJ/mol) de α → β. */
export function equilibrioAnomeros(T_K = 298.15) {
  const f = fracaoAlfa(EQ), K = (1 - f) / f;
  return { K, dG_kJ: (-R * T_K * Math.log(K)) / 1000 };
}
/** Rotação específica no tempo: primeira ordem até o equilíbrio. */
export const rotacao = (t_s: number, inicio: number, k: number) => EQ + (inicio - EQ) * Math.exp(-k * t_s);

const outro = (l: string): Lado => (l === 'D' ? 'E' : 'D');
/** Nome da aldo-hexose pelos lados do OH em C2, C3, C4 e C5 na projeção de Fischer. */
export function nomeAldohexose(lados: readonly string[]) {
  const serie = lados[3] === 'D' ? 'D' : 'L';
  const d = serie === 'D' ? lados : lados.map(outro); // a L é a imagem no espelho da D de mesmo nome
  const a = dados.acucares.find((x) => x.fischer.every((l, i) => l === d[i]))!;
  return { serie, nome: a.nome, completo: `${serie}-${a.nome}` };
}
/** Troca o lado do OH de um só carbono (2 a 5) e devolve o nome novo. */
export function epimero(nome: string, carbono: number) {
  const f = [...dados.acucares.find((x) => x.nome === nome)!.fischer];
  f[carbono - 2] = outro(f[carbono - 2]);
  return nomeAldohexose(f).completo;
}
export const redutor = (nome: string) => dados.dissacarideos.find((d) => d.nome === nome)!.redutor;

/** Orientação de cada unidade ao longo da cadeia, em graus. */
export const geometriaCadeia = (tipo: 'alfa' | 'beta', n: number) => Array.from({ length: n }, (_, i) => (i * (tipo === 'alfa' ? 60 : 180)) % 360);
export const pontasNaoRedutoras = (ramificacoes: number) => ramificacoes + 1;
/** Rodadas para soltar `n` glicoses, com uma enzima por ponta tirando uma por rodada. */
export const rodadas = (n: number, ramificacoes: number) => Math.ceil(n / pontasNaoRedutoras(ramificacoes));

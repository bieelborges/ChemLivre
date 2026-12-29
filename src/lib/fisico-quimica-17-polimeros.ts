// Modelo puro do módulo 17 de Físico-Química: crescimento em etapas, médias de massa, passeio aleatório e mola de entropia.
import dados from '../data/fisico-quimica-17-polimeros.json';
export { dados };
/** Comprimento médio de cadeia com fração p de pontas unidas (Atkins 23.8a). */
export const comprimento = (p: number) => 1 / (1 - p);
export const acaso = (s: number) => () => { s = (s * 1664525 + 1013904223) % 4294967296; return s / 4294967296; };
/** Ordem sorteada, mas fixa, em que n vãos se fecham. */
export function ordem(n: number, semente = 7) {
  const r = acaso(semente), v = Array.from({ length: n }, (_, i) => i);
  for (let i = n - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [v[i], v[j]] = [v[j], v[i]]; }
  return v;
}
/** Médias em número e em massa para cadeias de massa M (uma de cada). */
export function medias(M: number[]) {
  const s = M.reduce((a, x) => a + x, 0), q = M.reduce((a, x) => a + x * x, 0), n = s / M.length, w = q / s;
  return { n, w, d: w / n };
}
export const mediasPorMassa = (M: number[], m: number[]) => {
  const mt = m.reduce((a, x) => a + x, 0), nt = m.reduce((a, x, i) => a + x / M[i], 0);
  return { n: mt / nt, w: m.reduce((a, x, i) => a + x * M[i], 0) / mt };
};
/** Passeio de N passos de tamanho 1 no plano; devolve os pontos. */
export function passeio(N: number, r: () => number) {
  const p: [number, number][] = [[0, 0]];
  for (let i = 0; i < N; i++) { const a = r() * 2 * Math.PI, q = p[i]; p.push([q[0] + Math.cos(a), q[1] + Math.sin(a)]); }
  return p;
}
/** Extensão relativa de uma cadeia com peso W à temperatura T: inversa de 19.37a, ν = tanh(Fl/kT). */
export const extensao = (W: number, T: number) => Math.tanh((dados.borracha.a * W) / T);
/** Quanto a amostra deixa puxar, em px, e se volta, conforme o número de nós. */
export const puxada = (nos: number) => ({ max: [100, 92, 80, 64, 34, 12, 6][nos], volta: nos > 0 });

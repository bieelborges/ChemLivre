// ============================================================
// funilLogica.ts — geometria PURA do funil de separação de 125 mL (pera): volume ↔ altura.
// Sem catálogo conferido: a pera tem proporção aproximada e guarda cerca de 160 mL até a boca.
// Unidade: cm; y = 0 na saída do corpo (logo acima da torneira).
// ============================================================
/** [raio interno, y] de baixo para cima */
export const PERFIL_FUNIL: [number, number][] = [
  [0.3, 0], [0.75, 1.1], [1.55, 2.8], [2.4, 4.7], [2.95, 6.4], [3.1, 7.8], [2.85, 9.2], [2.1, 10.4], [1.25, 11.1], [1.05, 11.6], [1.05, 13],
];
export const ALTURA_FUNIL = PERFIL_FUNIL[PERFIL_FUNIL.length - 1][1];

export function raioFunil(y: number): number {
  const p = PERFIL_FUNIL;
  if (y <= p[0][1]) return p[0][0];
  for (let i = 1; i < p.length; i++) {
    if (y <= p[i][1]) {
      const k = (y - p[i - 1][1]) / (p[i][1] - p[i - 1][1]);
      return p[i - 1][0] + k * (p[i][0] - p[i - 1][0]);
    }
  }
  return p[p.length - 1][0];
}

const N = 260;
const DY = ALTURA_FUNIL / N;
const ACUM = [0];
for (let i = 0; i < N; i++) {
  const [a, b] = [raioFunil(i * DY), raioFunil((i + 1) * DY)];
  ACUM.push(ACUM[i] + (Math.PI * DY * (a * a + a * b + b * b)) / 3); // tronco de cone; 1 cm³ = 1 mL
}
/** volume até a boca (mL) */
export const CAPACIDADE_FUNIL = ACUM[N];

/** altura da superfície (cm) com V mL dentro, com a torneira para baixo */
export function alturaNoFunil(V: number): number {
  if (V <= 0) return 0;
  if (V >= CAPACIDADE_FUNIL) return ALTURA_FUNIL;
  let i = 0;
  while (ACUM[i + 1] < V) i++;
  return (i + (V - ACUM[i]) / (ACUM[i + 1] - ACUM[i])) * DY;
}
/** a mesma altura com o funil invertido (torneira para cima): o líquido se apoia na rolha */
export const alturaInvertida = (V: number) => alturaNoFunil(CAPACIDADE_FUNIL - V);

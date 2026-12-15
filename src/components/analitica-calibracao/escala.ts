// Escalas e marcas simples para os gráficos SVG do módulo (sem química).
export const escala = (d0: number, d1: number, r0: number, r1: number) => (v: number) => r0 + ((v - d0) / (d1 - d0)) * (r1 - r0);

/** Marcas "redondas" entre d0 e d1 (cerca de n). */
export function marcas(d0: number, d1: number, n = 5): number[] {
  const bruto = (d1 - d0) / n;
  const pot = 10 ** Math.floor(Math.log10(bruto));
  const f = bruto / pot;
  const passo = (f < 1.5 ? 1 : f < 3.5 ? 2 : f < 7.5 ? 5 : 10) * pot;
  const out: number[] = [];
  for (let v = Math.ceil(d0 / passo) * passo; v <= d1 + passo * 1e-9; v += passo) out.push(Math.abs(v) < passo * 1e-9 ? 0 : Number(v.toPrecision(12)));
  return out;
}

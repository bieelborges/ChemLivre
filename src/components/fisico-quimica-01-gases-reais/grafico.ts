// Pequenos auxiliares de desenho dos gráficos SVG do módulo (sem química aqui).
export interface Ponto { x: number; y: number }

/** Divide uma curva em trechos contínuos que ficam dentro de [yMin, yMax] (fora disso, interrompe o traço). */
export function trechos(pontos: Ponto[], yMin: number, yMax: number): Ponto[][] {
  const saida: Ponto[][] = [];
  let atual: Ponto[] = [];
  for (const p of pontos) {
    if (Number.isFinite(p.y) && p.y >= yMin && p.y <= yMax) atual.push(p);
    else if (atual.length) { saida.push(atual); atual = []; }
  }
  if (atual.length) saida.push(atual);
  return saida;
}

export const polilinha = (ps: Ponto[], fx: (x: number) => number, fy: (y: number) => number) =>
  ps.map((p) => `${fx(p.x).toFixed(1)},${fy(p.y).toFixed(1)}`).join(' ');

/** Escala linear de [d0, d1] para [r0, r1]. */
export const linear = (d0: number, d1: number, r0: number, r1: number) => (v: number) => r0 + ((v - d0) / (d1 - d0)) * (r1 - r0);
/** Escala logarítmica de [d0, d1] para [r0, r1]. */
export const logaritmica = (d0: number, d1: number, r0: number, r1: number) => (v: number) => r0 + (Math.log(v / d0) / Math.log(d1 / d0)) * (r1 - r0);

export const fmt = (v: number, casas = 2) => v.toLocaleString('pt-BR', { minimumFractionDigits: casas, maximumFractionDigits: casas });

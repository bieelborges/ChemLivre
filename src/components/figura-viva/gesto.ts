// Peças comuns dos gestos das figuras (módulos feitos a partir de 29/12/2026).
export const lim = (v: number, a: number, b: number) => Math.min(b, Math.max(a, v));
/** Posição do ponteiro nas unidades do viewBox (não usa getBoundingClientRect com escala à mão). */
export function noSvg(svg: SVGSVGElement, e: PointerEvent): { x: number; y: number } {
  const q = new DOMPoint(e.clientX, e.clientY).matrixTransform(svg.getScreenCTM()!.inverse());
  return { x: q.x, y: q.y };
}
/** Setas → passo (+1 direita/cima, −1 esquerda/baixo); 0 = outra tecla. */
export const seta = (e: KeyboardEvent): number =>
  e.key === 'ArrowRight' || e.key === 'ArrowUp' ? 1 : e.key === 'ArrowLeft' || e.key === 'ArrowDown' ? -1 : 0;
export const semMovimento = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;

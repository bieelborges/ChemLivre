import { semMovimento } from './gesto';
/** Laço de animação para usar dentro de um $effect: chama `passo(dt em s)` a cada quadro. Com movimento reduzido, não roda. */
export function animar(passo: (dt: number) => void): (() => void) | undefined {
  if (semMovimento()) return;
  let id = 0, t0 = performance.now();
  const q = (t: number) => { passo(Math.min(0.05, (t - t0) / 1000)); t0 = t; id = requestAnimationFrame(q); };
  id = requestAnimationFrame(q);
  return () => cancelAnimationFrame(id);
}

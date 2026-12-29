import { semMovimento } from './gesto';
/** Laço de animação para usar dentro de um $effect: chama `passo(dt em s)` a cada quadro. Com movimento reduzido, não roda. */
export function animar(passo: (dt: number) => void): (() => void) | undefined {
  if (semMovimento()) return;
  let id = 0, t0 = performance.now();
  const q = (t: number) => { passo(Math.max(0, Math.min(0.05, (t - t0) / 1000))); t0 = t; id = requestAnimationFrame(q); };
  id = requestAnimationFrame(q);
  return () => cancelAnimationFrame(id);
}

/** Igual a `animar`, para processos que precisam chegar ao fim: com movimento reduzido, avança em saltos espaçados em vez de deslizar. */
export function correr(passo: (dt: number) => void): (() => void) | undefined {
  if (!semMovimento()) return animar(passo);
  const id = setInterval(() => passo(0.4), 400);
  return () => clearInterval(id);
}

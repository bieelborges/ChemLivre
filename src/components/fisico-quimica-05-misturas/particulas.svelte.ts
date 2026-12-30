import { animar } from '../figura-viva/animar';
import { semMovimento } from '../figura-viva/gesto';
export interface Caixa { x0: number; x1: number; y0: number; y1: number }
export interface Bolinha { id: number; tipo: string; x: number; y: number; vx: number; vy: number }
/** Bolinhas que passeiam cada uma na sua caixa; se a caixa muda, elas caminham até a nova. A cada quadro, `caixa(p)` diz onde ela pode estar. */
export function andar(ps: Bolinha[], caixa: (p: Bolinha) => Caixa, rapidez: (p: Bolinha) => number, extra?: (dt: number) => void) {
  // com movimento reduzido ninguém anda, mas todas mudam de lugar junto com a caixa (dentro de um $effect, isto refaz sozinho)
  if (semMovimento()) { for (const p of ps) { const c = caixa(p); p.x = c.x0 + sorte(p.id) * (c.x1 - c.x0); p.y = c.y0 + sorte(p.id, 2) * (c.y1 - c.y0); } return; }
  return animar((dt) => {
    for (const p of ps) {
      const c = caixa(p), v = rapidez(p);
      p.x += p.vx * v * dt; p.y += p.vy * v * dt;
      if (p.x < c.x0) p.vx = Math.abs(p.vx); else if (p.x > c.x1) p.vx = -Math.abs(p.vx);
      if (p.y < c.y0) p.vy = Math.abs(p.vy); else if (p.y > c.y1) p.vy = -Math.abs(p.vy);
      // fora da caixa por muito (a caixa mudou): anda direto para ela
      const fora = Math.max(c.x0 - p.x, p.x - c.x1, c.y0 - p.y, p.y - c.y1);
      if (fora > 6) { p.x += (Math.min(c.x1, Math.max(c.x0, p.x)) - p.x) * 3 * dt; p.y += (Math.min(c.y1, Math.max(c.y0, p.y)) - p.y) * 3 * dt; }
    }
    extra?.(dt);
  });
}
/** Sorteio repetível (não muda entre servidor e navegador). */
export const sorte = (i: number, k = 1) => { const s = Math.sin(i * 127.1 + k * 311.7) * 43758.5453; return s - Math.floor(s); };
export const criar = (n: number, tipo: (i: number) => string, c: (i: number) => Caixa): Bolinha[] => Array.from({ length: n }, (_, i) => { const k = c(i), a = sorte(i, 3) * 6.283; return { id: i, tipo: tipo(i), x: k.x0 + sorte(i) * (k.x1 - k.x0), y: k.y0 + sorte(i, 2) * (k.y1 - k.y0), vx: Math.cos(a), vy: Math.sin(a) }; });

// toque-proximo.ts — no celular, o dedo que cai ao lado de um botão pequeno de uma figura aciona o mais próximo.
// Vale para botões desenhados em SVG (pontos, colunas, fichas), que não podem crescer sem cobrir o desenho.

/** Meio alvo de 44 px: o toque vale até esta distância da borda do botão. */
export const RAIO_PX = 22;

export type Caixa = Pick<DOMRect, 'left' | 'right' | 'top' | 'bottom'>;

export function distanciaAteCaixa(x: number, y: number, c: Caixa): number {
  return Math.hypot(Math.max(c.left - x, 0, x - c.right), Math.max(c.top - y, 0, y - c.bottom));
}

/** Índice da caixa mais próxima dentro do raio; -1 se o toque foi longe de todas. */
export function maisProxima(x: number, y: number, caixas: Caixa[], raio = RAIO_PX): number {
  let [melhor, menor] = [-1, raio];
  caixas.forEach((c, i) => {
    const d = distanciaAteCaixa(x, y, c);
    if (d <= menor) [melhor, menor] = [i, d];
  });
  return melhor;
}

const INTERATIVO = 'button, a, input, summary, [role="button"], [role="slider"], [role="radio"], [role="switch"], [role="checkbox"]';

export function ligarToqueProximo(doc: Document = document): void {
  let dedo = false;
  let inicio = { x: 0, y: 0 };
  doc.addEventListener('pointerdown', (e) => { dedo = e.pointerType === 'touch'; inicio = { x: e.clientX, y: e.clientY }; }, true);
  doc.addEventListener('click', (e) => {
    const alvo = e.target as Element | null;
    if (!dedo || e.detail === 0 || !alvo?.closest || alvo.closest(INTERATIVO)) return;
    if (Math.hypot(e.clientX - inicio.x, e.clientY - inicio.y) > 10) return; // foi arraste
    const svg = alvo.closest('astro-island svg');
    if (!svg) return;
    const botoes = [...svg.querySelectorAll('[role="button"], [role="radio"]')].filter((b) => b.getAttribute('aria-disabled') !== 'true');
    const i = maisProxima(e.clientX, e.clientY, botoes.map((b) => b.getBoundingClientRect()).map((c) => (c.width ? c : { left: Infinity, right: Infinity, top: 0, bottom: 0 })));
    if (i >= 0) botoes[i].dispatchEvent(new MouseEvent('click', { bubbles: true, cancelable: true, clientX: e.clientX, clientY: e.clientY }));
  });
}

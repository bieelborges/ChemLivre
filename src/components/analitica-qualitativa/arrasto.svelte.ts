// Arrastar peças dentro de um <svg>: guarda qual peça está na mão e o deslocamento em unidades do viewBox.
export class Arrasto {
  id = $state<string | null>(null);
  dx = $state(0);
  dy = $state(0);
  #ini = { x: 0, y: 0 };
  #svg: SVGSVGElement | null = null;
  #ponto(e: PointerEvent) {
    return new DOMPoint(e.clientX, e.clientY).matrixTransform(this.#svg!.getScreenCTM()!.inverse());
  }
  pegar(id: string, e: PointerEvent) {
    if (e.button !== 0) return;
    const el = e.currentTarget as SVGElement;
    this.#svg = el.ownerSVGElement;
    el.setPointerCapture(e.pointerId);
    this.#ini = this.#ponto(e);
    this.id = id; this.dx = 0; this.dy = 0;
  }
  mover(e: PointerEvent) {
    if (!this.id) return;
    const p = this.#ponto(e);
    this.dx = p.x - this.#ini.x; this.dy = p.y - this.#ini.y;
  }
  /** Solta a peça e devolve quem era e quanto andou (null se não havia nada na mão). */
  soltar(): { id: string; dx: number; dy: number } | null {
    if (!this.id) return null;
    const r = { id: this.id, dx: this.dx, dy: this.dy };
    this.id = null; this.dx = 0; this.dy = 0;
    return r;
  }
  de(id: string) { return this.id === id ? `translate(${this.dx}px, ${this.dy}px)` : 'translate(0px, 0px)'; }
}
export const ativa = (e: KeyboardEvent, f: () => void) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); f(); } };

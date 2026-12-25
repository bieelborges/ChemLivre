// quadros.svelte.ts — quadros da parede: qual está aberto na janela de leitura (QuadroAmpliado).
export interface Quadro { alvo: string; titulo: string; texto: string; fonte: string }

export class QuadrosDaParede<Q extends Quadro = Quadro> {
  aberto = $state(false);
  private k = $state(0);
  constructor(readonly itens: readonly Q[]) {}
  /** passar como `aoQuadro` à bancada 3D */
  abrir = (alvo: string) => {
    this.k = Math.max(0, this.itens.findIndex((q) => q.alvo === alvo));
    this.aberto = true;
  };
  get atual(): Q { return this.itens[this.k]; }
  get texto() { return `${this.atual.texto}\nFonte: ${this.atual.fonte}`; }
}

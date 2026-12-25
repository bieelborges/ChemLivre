// ============================================================
// base.svelte.ts — o que todo motor de bancada tem: modo, etapa da vez,
// ajudas/estrelas, mensagem e o avanço automático das etapas cumpridas.
// Cada bancada estende MotorBancada e diz só as suas `etapas` e `cumprida(id)`.
// ============================================================
export type Modo = 'tutorial' | 'sozinho' | 'livre' | 'demonstracao';
export const MODOS: { id: Modo; nome: string }[] = [
  { id: 'tutorial', nome: 'Com tutorial' },
  { id: 'sozinho', nome: 'Sozinho' },
  { id: 'livre', nome: 'Bancada livre' },
  { id: 'demonstracao', nome: 'Demonstração' },
];
export interface Etapa { id: string; titulo: string; instrucao: string }
export interface Mensagem { tipo: 'erro' | 'aviso' | 'certo'; texto: string }

export abstract class MotorBancada<E extends Etapa = Etapa> {
  modo = $state<Modo>('tutorial');
  /** sobe a cada recomeço: a cena usa para voltar ao estado inicial */
  geracao = $state(0);
  etapa = $state(0);
  ajudas = $state(0);
  ajudaVisivel = $state(false);
  mensagem = $state<Mensagem | null>(null);

  protected abstract readonly etapas: readonly E[];
  /** a condição para sair da etapa `id` já foi atendida? */
  abstract cumprida(id: string): boolean;

  get atual(): E { return this.etapas[Math.min(this.etapa, this.etapas.length - 1)]; }
  get concluido() { return this.etapa >= this.etapas.length; }
  get estrelas() { return this.ajudas === 0 ? 3 : this.ajudas <= 2 ? 2 : 1; }

  /** Avança enquanto as etapas estiverem cumpridas (na bancada livre não há etapas). */
  conferir() {
    if (this.modo === 'livre') return;
    while (!this.concluido && this.cumprida(this.atual.id)) { this.etapa++; this.ajudaVisivel = false; }
  }
  pedirAjuda() { this.ajudas++; this.ajudaVisivel = true; }
  trocarModo(m: Modo) { this.modo = m; this.ajudaVisivel = m === 'tutorial'; }
}

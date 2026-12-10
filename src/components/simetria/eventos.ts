// eventos.ts — um "recado" entre figuras do módulo 3 na mesma página, sem estado global.
// A ficha da galeria (ou outra figura) avisa: "mostre esta molécula na âncora/no fluxograma"; a figura que
// estiver na página troca de molécula. Se ela não estiver, nada acontece (o link só rola até a cena).
export const ESCOLHER_MOLECULA = 'simetria:escolher-molecula';
export interface PedidoDeMolecula {
  molecula: string;
  alvo: 'operacoes' | 'fluxograma';
  /** id da cena de destino: se existir, só a figura DENTRO dela troca (a âncora e a cena 5 têm a mesma figura) */
  cena?: string;
}
/** A figura (com raiz `el`) deve atender o pedido? Sim se não há cena, se a cena não existe ou se a figura está nela. */
export function pedidoEhParaMim(pedido: PedidoDeMolecula, el: Element | undefined): boolean {
  if (!pedido.cena || !el) return true;
  const cena = document.getElementById(pedido.cena);
  return !cena || cena.contains(el);
}
export function pedirMolecula(pedido: PedidoDeMolecula) {
  if (typeof window !== 'undefined') window.dispatchEvent(new CustomEvent<PedidoDeMolecula>(ESCOLHER_MOLECULA, { detail: pedido }));
}

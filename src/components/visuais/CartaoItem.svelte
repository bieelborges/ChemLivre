<script lang="ts">
  // ============================================================
  // CartaoItem.svelte — o cartão (popover) que abre COLADO a um item de uma figura.
  // É o mesmo jeito do `Termo` do glossário, mas para figuras Svelte (elemento da tabela, nível do diagrama de OM,
  // ponto de um gráfico...). Regra do Gabriel (09/12/2026): a informação de um item abre num cartão junto dele;
  // nada de painel fixo grande nem de janela arrastável para ficha.
  //
  // Uso:
  //   let cartao: CartaoItem;   (no script da figura)
  //   <button onclick={(e) => cartao.abrir(e.currentTarget)}>…</button>
  //   <CartaoItem bind:this={cartao} rotulo="Ficha: Sódio">  …conteúdo (snippet)…  </CartaoItem>
  //
  // Quem abre, fecha (Esc ou clique fora) e põe o cartão por cima de tudo é o navegador (atributo `popover`);
  // aqui só posicionamos o cartão ao lado do item, o acompanhamos na rolagem e devolvemos o foco ao item ao fechar.
  // ============================================================
  import type { Snippet } from 'svelte';

  interface Props {
    /** nome do cartão para leitor de tela (ex.: "Ficha: Sódio") */
    rotulo: string;
    /** título visível (opcional); sem ele o conteúdo manda no cabeçalho */
    titulo?: string;
    /** avisa quando abre ou fecha */
    aoMudar?: (aberto: boolean) => void;
    children: Snippet;
  }
  let { rotulo, titulo, aoMudar, children }: Props = $props();

  const MARGEM = 8;
  let cartao: HTMLElement | undefined = $state();
  let item: HTMLElement | null = null; // o item clicado: o cartão fica junto dele
  let aberto = $state(false);

  /**
   * Põe o cartão junto do item sem cobri-lo. Tela larga: do lado direito (ou esquerdo, se não couber).
   * Tela estreita (celular): ABAIXO do item (ou acima, se embaixo não couber), na largura da tela.
   */
  function posicionar() {
    if (!cartao || !item) return;
    const r = item.getBoundingClientRect();
    const c = cartao.getBoundingClientRect();
    const larguraTela = document.documentElement.clientWidth;
    const estreita = larguraTela < 640;
    let left: number;
    let top: number;
    if (estreita) {
      left = Math.min(Math.max(r.left + r.width / 2 - c.width / 2, MARGEM), larguraTela - c.width - MARGEM);
      top = r.bottom + 6;
      if (top + c.height > innerHeight - MARGEM && r.top - 6 - c.height >= MARGEM) top = r.top - 6 - c.height; // sem espaço embaixo: acima
    } else {
      // 1º à direita do item; 2º à esquerda; 3º (item largo, sem espaço dos lados) ABAIXO dele, ou acima se não couber.
      // Antes, no 3º caso o cartão ficava centralizado sobre o item e o cobria (revisão do módulo 4, achado 17).
      const cabeDireita = r.right + 6 + c.width <= larguraTela - MARGEM;
      const cabeEsquerda = r.left - 6 - c.width >= MARGEM;
      if (cabeDireita || cabeEsquerda) {
        left = cabeDireita ? r.right + 6 : r.left - 6 - c.width;
        top = r.top + r.height / 2 - c.height / 2;
      } else {
        left = Math.min(Math.max(r.left + r.width / 2 - c.width / 2, MARGEM), larguraTela - c.width - MARGEM);
        top = r.bottom + 6;
        if (top + c.height > innerHeight - MARGEM && r.top - 6 - c.height >= MARGEM) top = r.top - 6 - c.height;
      }
    }
    top = Math.max(MARGEM, Math.min(top, innerHeight - c.height - MARGEM));
    cartao.style.left = `${Math.max(MARGEM, left)}px`;
    cartao.style.top = `${top}px`;
  }

  /** Abre o cartão junto de `alvo` (ou só o reposiciona, se já estiver aberto: troca de item sem piscar). */
  export function abrir(alvo: HTMLElement) {
    item = alvo;
    // espera o Svelte atualizar o conteúdo (o tamanho do cartão muda de item para item) e então abre/posiciona
    queueMicrotask(() => {
      if (!cartao) return;
      if (!cartao.matches(':popover-open')) cartao.showPopover();
      posicionar();
      cartao.focus({ preventScroll: true });
    });
  }
  /** Fecha o cartão; o navegador devolve o foco ao item. */
  export function fechar() {
    cartao?.hidePopover();
  }
  export const estaAberto = () => aberto;

  function aoAlternar(ev: Event) {
    aberto = (ev as ToggleEvent).newState === 'open';
    aoMudar?.(aberto);
  }
  // rolou a página: o cartão acompanha o item; se o item saiu da tela, o cartão fecha
  function acompanhar() {
    if (!aberto || !item) return;
    const r = item.getBoundingClientRect();
    if (r.bottom < 0 || r.top > innerHeight) fechar();
    else posicionar();
  }
</script>

<svelte:window onscrollcapture={acompanhar} onresize={acompanhar} />

<div class="cartao-item" popover="auto" role="dialog" aria-label={rotulo} tabindex="-1" bind:this={cartao} ontoggle={aoAlternar}>
  <div class="topo">
    {#if titulo}<strong class="titulo">{titulo}</strong>{:else}<span class="titulo"></span>{/if}
    <button type="button" class="fechar" aria-label="Fechar" onclick={fechar}>✕</button>
  </div>
  <div class="corpo" aria-live="polite">{@render children()}</div>
</div>

<style>
  .cartao-item {
    position: fixed;
    inset: auto;
    margin: 0;
    width: min(340px, calc(100vw - var(--espaco-4)));
    max-height: min(70vh, 30rem);
    overflow: auto;
    padding: var(--espaco-3);
    color: var(--texto-corpo);
    background: var(--superficie);
    border: var(--borda-fina) solid var(--borda);
    border-radius: var(--raio-sm);
    box-shadow: 0 8px 28px rgb(0 0 0 / 0.18);
    font-size: var(--tamanho-rotulo);
    line-height: var(--linha-rotulo);
    transition-property: none; /* o script posiciona e mede o cartão na hora */
  }
  .cartao-item:popover-open {
    display: grid;
    gap: var(--espaco-2);
  }
  .cartao-item:focus-visible {
    outline: var(--contorno-foco) solid var(--destaque);
    outline-offset: 2px;
  }
  .topo {
    display: flex;
    align-items: center;
    gap: var(--espaco-2);
  }
  .titulo {
    flex: 1;
    color: var(--texto);
  }
  .fechar {
    flex: none;
    min-width: var(--altura-toque);
    min-height: var(--altura-toque);
    margin: calc(-1 * var(--espaco-2)) calc(-1 * var(--espaco-2)) calc(-1 * var(--espaco-2)) 0;
    font: inherit;
    color: var(--texto);
    background: none;
    border: 0;
    border-radius: var(--raio-pilula);
    cursor: pointer;
  }
  .fechar:hover {
    background: var(--destaque-suave);
  }
  .fechar:focus-visible {
    outline: var(--contorno-foco) solid var(--destaque);
    outline-offset: -2px;
  }
  .corpo {
    display: grid;
    gap: var(--espaco-2);
  }
  .corpo > :global(p) {
    margin: 0;
  }
</style>

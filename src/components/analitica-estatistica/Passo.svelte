<script lang="ts">
  // Passo.svelte — um controle "− valor +" de largura fixa (sem caixa de texto, sem <select>).
  // Setas ← → ↓ ↑ no grupo também mudam o valor; Home e End vão às pontas.
  interface Props {
    rotulo: string;
    /** texto do valor atual, já formatado (ex.: "0,010 mL") */
    valor: string;
    /** posição atual e total de posições, para Home/End e para desativar nas pontas */
    indice: number;
    total: number;
    aoMudar: (novoIndice: number) => void;
    desativado?: boolean;
  }
  let { rotulo, valor, indice, total, aoMudar, desativado = false }: Props = $props();
  const ir = (i: number) => {
    const j = Math.max(0, Math.min(total - 1, i));
    if (j !== indice) aoMudar(j);
  };
  function tecla(ev: KeyboardEvent) {
    if (desativado) return;
    if (ev.key === 'ArrowLeft' || ev.key === 'ArrowDown') ir(indice - 1);
    else if (ev.key === 'ArrowRight' || ev.key === 'ArrowUp') ir(indice + 1);
    else if (ev.key === 'Home') ir(0);
    else if (ev.key === 'End') ir(total - 1);
    else return;
    ev.preventDefault();
  }
</script>

<div class="passo" role="group" aria-label={rotulo} onkeydown={tecla}>
  <span class="nome">{rotulo}</span>
  <button type="button" class="botao botao-secundario seta" aria-label={`Diminuir ${rotulo}`} aria-disabled={desativado || indice === 0} onclick={() => !desativado && ir(indice - 1)}>−</button>
  <output class="valor" aria-label={`${rotulo}: ${valor}`}>{valor}</output>
  <button type="button" class="botao botao-secundario seta" aria-label={`Aumentar ${rotulo}`} aria-disabled={desativado || indice === total - 1} onclick={() => !desativado && ir(indice + 1)}>+</button>
</div>

<style>
  .passo {
    display: grid;
    grid-template-columns: minmax(6.5rem, 9rem) var(--altura-toque) minmax(5.5rem, 1fr) var(--altura-toque);
    align-items: center;
    gap: var(--espaco-2);
  }
  .nome {
    font-size: var(--tamanho-rotulo);
    line-height: var(--linha-rotulo);
    color: var(--texto-corpo);
  }
  .seta {
    min-width: var(--altura-toque);
    padding: 0;
    font-size: 1.25rem;
  }
  .seta[aria-disabled='true'] {
    opacity: 0.45;
    cursor: not-allowed;
  }
  .valor {
    font-family: var(--fonte-mono);
    font-size: var(--tamanho-rotulo);
    color: var(--texto);
    text-align: center;
  }
  .seta:focus-visible {
    outline: var(--contorno-foco, 2px) solid var(--destaque);
    outline-offset: 2px;
  }
  @media (max-width: 420px) {
    .passo {
      grid-template-columns: var(--altura-toque) minmax(0, 1fr) var(--altura-toque);
    }
    .nome {
      grid-column: 1 / -1;
    }
  }
</style>

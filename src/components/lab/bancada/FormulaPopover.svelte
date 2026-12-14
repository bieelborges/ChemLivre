<script lang="ts">
  // ============================================================
  // FormulaPopover.svelte — botão inline que abre o CÁLCULO num popover colado ao item.
  //   <FormulaPopover rotulo="n = m/M">conteúdo</FormulaPopover>
  //   <FormulaPopover rotulo="n = m/M" calculo="$n = 0{,}5\ \text{g} / 100\ \text{g/mol}$" />
  // `rotulo` e `calculo` aceitam $...$ e \ce{...}; o conteúdo (snippet) é livre.
  // ============================================================
  import 'katex/dist/katex.min.css';
  import type { Snippet } from 'svelte';
  import CartaoItem from '../../visuais/CartaoItem.svelte';
  import { comFormulas } from '../../../lib/formulas';

  interface Props {
    rotulo: string;
    calculo?: string;
    titulo?: string;
    children?: Snippet;
  }
  let { rotulo, calculo, titulo = 'Cálculo', children }: Props = $props();
  let cartao: CartaoItem;
</script>

<button type="button" class="formula-pop" aria-haspopup="dialog" onclick={(e) => cartao.abrir(e.currentTarget)}>
  <span class="ico" aria-hidden="true">ƒ</span>{@html comFormulas(rotulo)}
</button>
<CartaoItem bind:this={cartao} rotulo={`${titulo}: ${rotulo}`} {titulo}>
  {#if calculo}<p class="conta">{@html comFormulas(calculo)}</p>{/if}
  {@render children?.()}
</CartaoItem>

<style>
  .formula-pop {
    display: inline-flex; align-items: center; gap: var(--espaco-1);
    min-height: 1.75rem; padding: 0 var(--espaco-2);
    font: inherit; color: var(--destaque-texto); background: var(--destaque-suave);
    border: var(--borda-fina) solid transparent; border-radius: var(--raio-pilula); cursor: pointer;
  }
  .formula-pop:hover { border-color: var(--destaque); }
  .formula-pop:focus-visible { outline: var(--contorno-foco) solid var(--destaque); outline-offset: 2px; }
  .ico { font-family: var(--fonte-titulo); font-style: italic; font-weight: 700; }
  .conta { margin: 0; font-size: var(--tamanho-formula); line-height: var(--linha-formula); }
</style>

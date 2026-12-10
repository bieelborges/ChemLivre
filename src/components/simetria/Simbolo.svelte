<script lang="ts">
  // Simbolo.svelte — escreve um símbolo de simetria com subscritos de verdade (<sub>): 2C3 → 2C₃, σv(xz) → σᵥ(xz),
  // A1g → A₁g, D∞h → D∞h. A regra de onde vai o subscrito está no modelo (partesDoSimbolo, src/lib/simetria-visual.ts).
  import { partesDoSimbolo } from '../../lib/simetria-visual';
  interface Props {
    texto: string;
  }
  let { texto }: Props = $props();
  const partes = $derived(partesDoSimbolo(texto));
</script>

<span class="simbolo">{#each partes as p}{#if p.sub}<sub>{p.t}</sub>{:else if p.sup}<sup>{p.t}</sup>{:else}{p.t}{/if}{/each}</span>

<style>
  .simbolo {
    white-space: nowrap;
  }
  sub,
  sup {
    font-size: 0.72em;
    line-height: 0;
  }
</style>

<script lang="ts">
  // LupaCinetica.svelte — doze enzimas da cubeta em foco: com substrato, com fosfato ou livres (proporções do modelo).
  import { fmt } from '../../../lab/formato';
  import { ocupacao } from '../../../lab/modelos/cinetica-enzimatica';
  import type { Cubeta } from '../../../lab/motor/cinetica-enzimatica.svelte';
  let { cubeta }: { cubeta: Cubeta | null } = $props();
  const o = $derived(cubeta ? ocupacao(cubeta.s, cubeta.i) : { comS: 0, comI: 0, livres: 12 });
  const estados = $derived(Array.from({ length: 12 }, (_, k) => (k < o.comS ? 's' : k < o.comS + o.comI ? 'i' : 'l')));
  const pos = (k: number) => `translate(${26 + (k % 6) * 48},${30 + Math.floor(k / 6) * 56})`;
</script>

<div class="lupa-c">
  <p><strong>Lupa: sítios da enzima</strong>{#if cubeta}{' · '}[S] = {fmt(cubeta.s, 2)} mmol/L{cubeta.i ? ', com fosfato' : ''}{/if}</p>
  <svg viewBox="0 0 292 116" role="img" aria-label={`Doze enzimas: ${o.comS} com pNPP, ${o.comI} com fosfato e ${o.livres} livres`}>
    {#each estados as e, k}
      <g transform={pos(k)}>
        <path class="enzima" d="M-19,-4 C-20,-22 -6,-20 -7,-7 A7.5,7.5 0 0 0 7,-7 C6,-20 20,-22 19,-4 C18,18 -18,18 -19,-4 z" />
        {#if e === 's'}<circle class="fosf" cx="0" cy="-8" r="6" /><path class="anel" d="M0,-27 l6,3.5 v7 l-6,3.5 l-6,-3.5 v-7 z" />{:else if e === 'i'}<circle class="fosf" cx="0" cy="-8" r="6" />{/if}
      </g>
    {/each}
  </svg>
  <p class="legenda">
    {o.comS} com pNPP (bolinha de fosfato e anel), {o.comI} só com fosfato, {o.livres} {o.livres === 1 ? 'livre' : 'livres'}.
    {cubeta ? 'Média: cada sítio troca de ocupante o tempo todo.' : 'Meça uma cubeta para ver os sítios se ocuparem.'}
  </p>
</div>

<style>
  .lupa-c { display: grid; gap: var(--espaco-1); }
  .lupa-c p { margin: 0; }
  svg { display: block; width: 100%; height: auto; }
  .enzima { fill: var(--destaque-suave); stroke: var(--destaque); stroke-width: 1.6; }
  .fosf { fill: var(--erro); }
  .anel { fill: var(--aviso-suave); stroke: var(--aviso); stroke-width: 1.8; }
</style>

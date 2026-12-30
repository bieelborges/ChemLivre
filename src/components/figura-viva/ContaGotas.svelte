<script lang="ts">
  // Frasco conta-gotas pequeno, centrado em (0, 0); `cor` é a do conteúdo.
  let { cor }: { cor: string } = $props();
</script>

<path d="M -10 -2 Q -10 -7 -5 -8 V -11 H 5 V -8 Q 10 -7 10 -2 V 16 Q 10 19 7 19 H -7 Q -10 19 -10 16 Z" class="v" /><path d="M -8.500 4 H 8.500 V 15 Q 8.500 17.500 6 17.500 H -6 Q -8.500 17.500 -8.500 15 Z" fill={cor} /><rect x="-6" y="-14" width="12" height="4" rx="1" class="t" /><path d="M -4 -14 V -20 Q 0 -25 4 -20 V -14 Z" class="t" />

<style>.v { fill: var(--superficie); stroke: var(--texto); stroke-width: 1.6; } .t { fill: var(--texto-secundario); }</style>

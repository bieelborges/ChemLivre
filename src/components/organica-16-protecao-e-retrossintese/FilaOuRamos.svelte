<script lang="ts">
  // Cena 6: oito peças, sete ligações. A ordem dos cortes define a fila de etapas e o rendimento.
  import '../figura-viva/estilo.css';
  import { arvore, rendimento } from '../../lib/organica-16-protecao-e-retrossintese';
  let { descricao }: { descricao: string } = $props();
  const N = 8, W = 40;
  let cortes = $state<number[]>([]), melhor = $state(0);
  const a = $derived(arvore(N, cortes)), r = $derived(rendimento(a.prof)), fim = $derived(cortes.length === N - 1), H = $derived(Math.min(44, 240 / Math.max(1, a.niveis.length - 1)));
  // folhas atuais: pedaços ainda inteiros, cada um no nível em que apareceu
  const pecas = $derived(a.niveis.flatMap((nv, d) => nv.map(([i, j]) => ({ i, j, d, folha: !cortes.some((c) => c >= i && c < j) }))));
  const corta = (k: number) => { cortes = [...cortes, k]; if (cortes.length === N - 1) melhor = Math.max(melhor, rendimento(arvore(N, cortes).prof)); };
</script>

<section role="group" class="bloco fv" data-area="estrutura" aria-label="Fila ou ramos">
  <svg viewBox="0 0 360 336" class="cena-svg" role="group" aria-label={descricao}>
    {#each pecas as p (p.i + '-' + p.j)}{@const y = 16 + p.d * H}<g opacity={p.folha ? 1 : 0.38}><rect x={20 + p.i * W + 3} {y} width={(p.j - p.i + 1) * W - 6} height="24" rx="8" class="pc" class:folha={p.folha} /></g>{#if p.folha}{#each Array.from({ length: p.j - p.i }, (_, q) => p.i + q) as k (k)}<!-- svelte-ignore a11y_click_events_have_key_events -->
      <g role="button" tabindex="0" class="toque" aria-label={`Cortar depois da peça ${k + 1}`} onclick={() => corta(k)} onkeydown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); corta(k); } }}><rect x={20 + (k + 1) * W - 20} y={y - 10} width="40" height="44" fill="transparent" /><path d={`M ${20 + (k + 1) * W} ${y - 3} v 30`} class="tr" /></g>{/each}{/if}{/each}
    <path d="M 20 312 H 340" class="eixo" /><rect x="20" y="302" width={320 * r} height="10" class="rend" /><text x="20" y="331" class="rot">etapas em sequência: {a.prof}</text><text x="340" y="331" text-anchor="end" class="rot-b">sobra {Math.round(r * 100)}%</text>
  </svg>
  <p class="msg" role="status" aria-live="polite">
    {#if fim && a.prof === 3}Três etapas em sequência, 51%. Foram sete reações do mesmo jeito, mas em ramos: cada peça passa por poucas perdas.
    {:else if fim}Sete reações, {a.prof} em sequência: sobram {Math.round(r * 100)}%. {melhor > r + 0.01 ? `Você já conseguiu ${Math.round(melhor * 100)}%.` : 'Dá para fazer melhor. Onde deveria ser o primeiro corte?'}
    {:else if cortes.length}{cortes.length} {cortes.length === 1 ? 'corte' : 'cortes'}. Continue até separar as oito peças.
    {:else}Uma molécula de oito peças. Cada ligação custa uma etapa, com 80% de rendimento. Toque nos traços para cortar. Que ordem perde menos?{/if}
  </p>
  {#if cortes.length}<button type="button" class="recomecar" onclick={() => (cortes = [])}>Recomeçar</button>{/if}
</section>

<style>
  .pc { fill: var(--superficie); stroke: var(--texto-secundario); stroke-width: 2; } .pc.folha { fill: var(--acidos-suave); stroke: var(--acidos); } .tr { stroke: var(--destaque); stroke-width: 4; stroke-dasharray: 5 4; } .rend { fill: var(--acidos); }
</style>

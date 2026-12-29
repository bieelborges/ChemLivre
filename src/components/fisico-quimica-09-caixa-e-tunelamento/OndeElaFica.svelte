<script lang="ts">
  // Cena 3: subir n e comparar a mancha quântica com a bolinha clássica; em n alto as duas concordam.
  import '../figura-viva/estilo.css';
  import Alca from '../figura-viva/Alca.svelte';
  import { animar } from '../figura-viva/animar';
  import { lim } from '../figura-viva/gesto';
  import { ate, dens } from '../../lib/fisico-quimica-09-caixa-e-tunelamento';
  let { descricao }: { descricao: string } = $props();
  let n = $state(1), t = $state(0), viu = $state(false);
  $effect(() => animar((dt) => { t += dt; }));
  const B = 104, XA = 30, W = 300, f = (u: number) => { const v = u % 2; return v < 1 ? v : 2 - v; }, xb = $derived(XA + 8 + f(t * 0.55) * (W - 16));
  const P = $derived(ate(n, 0.2)), hx = $derived(XA + ((n - 1) / 29) * W);
  const muda = (v: number) => { n = lim(Math.round(v), 1, 30); if (n > 20) viu = true; };
</script>

<section role="group" class="bloco fv" data-area="estrutura" aria-label="Onde ela fica">
  <svg viewBox="0 0 360 306" class="cena-svg" role="group" aria-label={descricao}>
    <text x={XA} y="20" class="rot-b">bola comum</text><rect x={XA} y="30" width={W} height="34" class="cx" /><rect x={XA} y="30" width={W * 0.2} height="34" class="jan" /><circle cx={xb} cy="47" r="8" class="bol" /><text x="352" y="20" text-anchor="end" class="rot-b">20% à esquerda</text>
    <text x={XA} y="92" class="rot-b">elétron, n = {n}</text><text x="352" y="92" text-anchor="end" class="rot-b">{(P * 100).toFixed(P < 0.1 ? 1 : 0).replace('.', ',')}% à esquerda</text>
    {#each Array.from({ length: B }) as _, i (i)}<rect x={XA + (i / B) * W} y="102" width={W / B + 0.3} height="34" class="den" style={`opacity:${dens(n, (i + 0.5) / B) / 2}`} />{/each}<rect x={XA} y="102" width={W} height="34" class="cx vazio" /><rect x={XA} y="102" width={W * 0.2} height="34" class="jan" />
    <polyline points={Array.from({ length: 241 }, (_, i) => `${XA + (i / 240) * W},${220 - dens(n, i / 240) * 30}`).join(' ')} class="curva-e fina" /><path d={`M ${XA} 220 H ${XA + W}`} class="eixo" /><path d={`M ${XA} 190 H ${XA + W}`} class="guia-c" /><text x="330" y="240" text-anchor="end" class="rot">tracejado: média</text>
    <rect x={XA} y="256" width={W} height="8" rx="4" class="trilho" /><circle cx={hx} cy="260" r="10" class="alca" /><text x={XA} y="292" class="rot">n = 1</text><text x={XA + W} y="292" text-anchor="end" class="rot">n = 30</text>
    <Alca x={hx} y={260} w={50} h={48} rotulo="Número quântico n" min={1} max={30} valor={n} texto={`n = ${n}, ${Math.round(P * 100)}% de chance no quinto da esquerda`} cursor="ew-resize" aomover={(p) => muda(1 + ((p.x - XA) / W) * 29)} aoseta={(d) => muda(n + d)} />
  </svg>
  <p class="msg" role="status" aria-live="polite">
    {#if n > 20}Com n = {n}, as listras são tão finas que a mancha parece lisa: {Math.round(P * 100)}%, como a bola. O mundo comum é o quântico visto de muito alto.
    {:else if n > 1}n = {n}: {n - 1} {n === 2 ? 'lugar proibido' : 'lugares proibidos'} dentro da caixa, onde ela nunca aparece. {viu ? '' : 'Suba até n = 30.'}
    {:else}A bola passa 20% do tempo no quinto da esquerda. O elétron do primeiro nível, só 5%: ele prefere o meio. Suba n e compare.{/if}
  </p>
</section>

<style>
  .cx { fill: var(--superficie); stroke: var(--texto); stroke-width: 2; } .cx.vazio { fill: none; } .jan { fill: var(--aviso-suave); fill-opacity: 0.35; stroke: var(--aviso); stroke-width: 1.8; } .bol { fill: var(--texto-secundario); } .den { fill: var(--destaque); } .fina { stroke-width: 1.8; } .trilho { fill: var(--superficie); stroke: var(--texto-secundario); stroke-width: 1.2; }
</style>

<script lang="ts">
  // Cena 2: dois elétrons num fio. Arrastar um mostra onde o outro pode estar; com spins paralelos abre-se um buraco em volta.
  import '../figura-viva/estilo.css';
  import Alca from '../figura-viva/Alca.svelte';
  import { lim } from '../figura-viva/gesto';
  import { conjunta, distancia } from '../../lib/fisico-quimica-11-atomos-e-termos';
  let { descricao }: { descricao: string } = $props();
  const X0 = 30, W = 300, B = 226, N = 100, X = (x: number) => X0 + x * W, dP = distancia(-1), dE = distancia(1);
  let x1 = $state(0.3), s = $state<1 | -1>(1), mexeu = $state(false), viu = $state(false);
  const c = $derived.by(() => { const v = Array.from({ length: N + 1 }, (_, i) => conjunta(x1, i / N, s)), t = v.reduce((a, b) => a + b, 0) / N || 1; return v.map((y) => y / t); });
  const linha = $derived(c.map((y, i) => `${X(i / N)},${B - Math.min(y, 3.4) * 42}`).join(' ')), aqui = $derived(c[Math.round(x1 * N)]);
  const vira = () => { s = s === 1 ? -1 : 1; viu = true; };
</script>

<section role="group" class="bloco fv" data-area="estrutura" aria-label="Os que se evitam">
  <svg viewBox="0 0 360 306" class="cena-svg" role="group" aria-label={descricao}>
    <text x="30" y="22" class="rot">onde o elétron 2 costuma estar</text>
    <polygon points={`${X0},${B} ${linha} ${X0 + W},${B}`} class="nuv" /><polyline points={linha} class="curva-e" />
    <path d={`M ${X(x1)} ${B} V 60`} class="guia-c" />
    <rect x={X0 - 6} y={B - 3} width={W + 12} height="7" rx="3" class="fio" /><path d={`M ${X0 - 8} ${B - 18} V ${B + 20} M ${X0 + W + 8} ${B - 18} V ${B + 20}`} class="lig" />
    <g transform={`translate(${X(x1)} ${B + 1})`}><circle r="17" class="e1" /><path d="M 0 9 V -9 m -5 6 l 5 -6 l 5 6" class="sp" /></g><Alca x={X(x1)} y={B + 1} w={56} h={56} rotulo="Elétron 1" min={5} max={95} valor={Math.round(x1 * 100)} texto={`a ${Math.round(x1 * 100)} por cento do fio`} aomover={(p) => { x1 = lim((p.x - X0) / W, 0.05, 0.95); mexeu = true; }} aoseta={(d) => { x1 = lim(x1 + d * 0.05, 0.05, 0.95); mexeu = true; }} />
    <!-- svelte-ignore a11y_click_events_have_key_events -->
    <g role="button" tabindex="0" class="toque" aria-label={`Virar o spin do elétron 2, agora ${s === 1 ? 'oposto' : 'paralelo'}`} transform="translate(300 274)" onclick={vira} onkeydown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); vira(); } }}><rect x="-26" y="-24" width="52" height="48" fill="transparent" /><circle r="19" class="e2" /><path d="M 0 10 V -10 m -5 6 l 5 -6 l 5 6" class="sp" transform={s === 1 ? 'rotate(180)' : ''} /></g>
    <text x="268" y="279" text-anchor="end" class="rot">elétron 2: toque e vire o spin</text>
  </svg>
  <p class="msg" role="status" aria-live="polite">
    {#if !mexeu && !viu}Arraste o elétron 1 pelo fio e observe a curva do elétron 2. Depois vire o spin dele.
    {:else if s === -1}Spins paralelos: no lugar do elétron 1, a chance do 2 é zero, onde quer que você o ponha. Em média ficam {(dP / dE).toFixed(1).replace('.', ',')} vezes mais longe.
    {:else}Spins opostos: podem ficar no mesmo ponto; aqui a curva vale {aqui.toFixed(1).replace('.', ',')}. {viu ? 'E, juntos, se repelem mais.' : 'E se os spins forem iguais?'}{/if}
  </p>
</section>

<style>
  .nuv { fill: var(--destaque-suave); } .fio { fill: var(--texto-secundario); } .e1 { fill: var(--redox-suave); stroke: var(--redox); stroke-width: 2.6; } .e2 { fill: var(--destaque-suave); stroke: var(--destaque); stroke-width: 2.6; } .sp { fill: none; stroke: var(--texto); stroke-width: 3; stroke-linecap: round; stroke-linejoin: round; }
</style>

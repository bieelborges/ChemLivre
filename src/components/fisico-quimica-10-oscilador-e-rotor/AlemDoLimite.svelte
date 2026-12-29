<script lang="ts">
  // Cena 1: descer até v = 0 e ver que a mola quântica não para e ainda passa do limite clássico.
  import '../figura-viva/estilo.css';
  import Alca from '../figura-viva/Alca.svelte';
  import { animar } from '../figura-viva/animar';
  import { lim } from '../figura-viva/gesto';
  import { fora, limite, psi } from '../../lib/fisico-quimica-10-oscilador-e-rotor';
  let { descricao }: { descricao: string } = $props();
  let v = $state(4), t = $state(0), desceu = $state(false);
  $effect(() => animar((dt) => { t += dt; }));
  const L = $derived(limite(v)), S = 30, X0 = 158, YB = 268, x = (y: number) => X0 + y * S, y = (e: number) => YB - e * 27, pf = $derived(fora(v)), N = 121;
  const muda = (n: number) => { v = lim(Math.round(n), 0, 6); if (v === 0) desceu = true; };
  const PT = Array.from({ length: N }, (_, i) => -4.8 + (i / (N - 1)) * 9.6);
  const par = Array.from({ length: 41 }, (_, i) => -4.05 + (i / 40) * 8.1).map((q) => `${x(q)},${y((q * q) / 2)}`).join(' ');
  const area = (ini: number, fim: number) => { const p = PT.filter((q) => q >= ini && q <= fim); return p.length < 2 ? '' : `M ${x(p[0])} ${y(v + 0.5)} ${p.map((q) => `L ${x(q)} ${y(v + 0.5) - psi(v, q) ** 2 * 62}`).join(' ')} L ${x(p[p.length - 1])} ${y(v + 0.5)} Z`; };
</script>

<section role="group" class="bloco fv" data-area="estrutura" aria-label="Além do limite">
  <svg viewBox="0 0 360 330" class="cena-svg" role="group" aria-label={descricao}>
    {#each [0, 1, 2, 3, 4, 5, 6] as n (n)}<path d={`M ${x(-limite(n))} ${y(n + 0.5)} H ${x(limite(n))}`} class="niv" class:eu={n === v} />{/each}<polyline points={par} class="lig" />
    <path d={area(-L, L)} class="dentro" /><path d={area(-4.8, -L)} class="fora" /><path d={area(L, 4.8)} class="fora" />
    <circle cx={x(L * Math.sin(t * 2.4))} cy={y(v + 0.5) + 7} r="7" class="bol" /><path d={`M ${x(-L)} ${y(v + 0.5) - 34} V ${y(v + 0.5) + 14} M ${x(L)} ${y(v + 0.5) - 34} V ${y(v + 0.5) + 14}`} class="guia-c" />
    <path d={`M 318 ${y(0.5)} V ${y(6.5)}`} class="eixo" /><circle cx="318" cy={y(v + 0.5)} r="11" class="alca" /><text x="318" y="60" text-anchor="middle" class="rot-b">v = {v}</text><text x="318" y="288" text-anchor="middle" class="rot">energia</text>
    <Alca x={318} y={y(v + 0.5)} w={56} h={50} rotulo="Nível de vibração" min={0} max={6} valor={v} texto={`v = ${v}, ${Math.round(pf * 100)}% fora do limite`} cursor="ns-resize" aomover={(p) => muda((YB - p.y) / 27 - 0.5)} aoseta={(d) => muda(v - d)} />
    <text x={X0} y="292" text-anchor="middle" class="rot">ligação encolhida ← → esticada</text><text x={X0} y="318" text-anchor="middle" class="rot-b">fora do limite: {Math.round(pf * 100)}%</text>
  </svg>
  <p class="msg" role="status" aria-live="polite">
    {#if v === 0}Não desce mais. Mesmo no nível 0 sobra meio degrau de energia: a ligação nunca para. E em {Math.round(pf * 100)}% das vezes ela está onde a bolinha jamais chegaria.
    {:else if desceu}v = {v}: {v} {v === 1 ? 'nó' : 'nós'}, e {Math.round(pf * 100)}% fora do limite. Quanto mais alto, mais parecido com a bolinha.
    {:else}A bolinha cinza vai e volta entre as linhas tracejadas. O vermelho passa delas. Desça a energia: dá para parar a ligação?{/if}
  </p>
</section>

<style>
  .niv { stroke: var(--borda); stroke-width: 1.6; } .niv.eu { stroke: var(--texto-secundario); } .dentro { fill: var(--destaque); opacity: 0.55; } .fora { fill: var(--erro); opacity: 0.85; } .bol { fill: var(--texto-secundario); }
</style>

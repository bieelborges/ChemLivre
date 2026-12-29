<script lang="ts">
  // Cena 3: gráfico de Tafel. Apoiar a régua na parte reta; o corte em zero dá a corrente de troca.
  import '../figura-viva/estilo.css';
  import Alca from '../figura-viva/Alca.svelte';
  import { lim } from '../figura-viva/gesto';
  import { butlerVolmer, f, pontosTafel, tafel } from '../../lib/fisico-quimica-15-eletroquimica-e-corrosao';
  let { descricao }: { descricao: string } = $props();
  const c = pontosTafel.slice(1), T = tafel(c.map((p) => p.eta), c.map((p) => p.j)), A = Math.log10(T.j0), B = A + (T.alfa * f * 0.3) / Math.LN10;
  const X = (e: number) => 300 + (e / 0.3) * 236, Y = (l: number) => 248 - ((l + 2.5) / 5.5) * 216, L = (y: number) => ((248 - y) / 216) * 5.5 - 2.5;
  let a = $state(-0.2), b = $state(1.2), mexeu = $state(false);
  const ok = $derived(Math.abs(a - A) < 0.09 && Math.abs(b - B) < 0.09), al = $derived(((b - a) * Math.LN10) / (0.3 * f)), j0 = $derived(10 ** a);
  const real = Array.from({ length: 100 }, (_, i) => -0.3 + i * 0.003).map((e) => `${X(e)},${Y(Math.max(-2.5, Math.log10(-butlerVolmer(T.j0, T.alfa, e).j)))}`).join(' ');
  const poe = (q: 'a' | 'b', v: number) => { mexeu = true; const w = lim(Math.round(v * 20) / 20, -2.4, 2.8); if (q === 'a') a = w; else b = w; };
  const erros = $derived(pontosTafel.map((p) => { const r = a + ((b - a) * -p.eta) / 0.3; return Math.abs(r - Math.log10(p.j)); })), perto = $derived(erros.filter((e) => e < 0.12).length);
</script>

<section role="group" class="bloco fv" data-area="estrutura" aria-label="A régua de Tafel">
  <svg viewBox="0 0 360 300" class="cena-svg" role="group" aria-label={descricao}>
    <path d="M 300 24 V 248 H 48" class="eixo" />{#each [-2, -1, 0, 1, 2] as k (k)}<path d={`M 296 ${Y(k)} h 8`} class="eixo" /><text x="352" y={Y(k) + 5} text-anchor="end" class="rot">{['0,01', '0,1', '1', '10', '100'][k + 2]}</text>{/each}<text x="292" y="20" text-anchor="end" class="rot">corrente, mA/cm² (escala log)</text>{#each [-0.3, -0.2, -0.1, 0] as e (e)}<text x={X(e)} y="266" text-anchor="middle" class="rot">{e === 0 ? '0' : e.toFixed(1).replace('.', ',').replace('-', '−')}</text>{/each}<text x="170" y="288" text-anchor="middle" class="rot">sobrepotencial, V</text>
    {#if ok}<polyline points={real} class="real" />{/if}<path d={`M ${X(-0.3)} ${Y(b)} L 300 ${Y(a)}`} class="reg" class:ok />{#each pontosTafel as p, i (p.eta)}<circle cx={X(p.eta)} cy={Y(Math.log10(p.j))} r="6" class="med" class:ok={erros[i] < 0.12} />{/each}
    <circle cx={X(-0.3) - 14} cy={Y(b)} r="11" class="pega" /><circle cx="300" cy={Y(a)} r="11" class="pega" />
    <Alca x={X(-0.3) - 14} y={Y(b)} rotulo="Ponta esquerda da régua" min={-2.4} max={2.8} valor={b} texto={`corrente ${(10 ** b).toPrecision(2)}`} cursor="ns-resize" aomover={(p) => poe('b', L(p.y))} aoseta={(d) => poe('b', b + d * 0.05)} />
    <Alca x={300} y={Y(a)} rotulo="Ponta direita da régua" min={-2.4} max={2.8} valor={a} texto={`corrente ${(10 ** a).toPrecision(2)}`} cursor="ns-resize" aomover={(p) => poe('a', L(p.y))} aoseta={(d) => poe('a', a + d * 0.05)} />
  </svg>
  <p class="msg" role="status" aria-live="polite">
    {#if ok}A inclinação dá α = {al.toFixed(2).replace('.', ',')}; o corte em zero dá a corrente de troca, {j0.toFixed(3).replace('.', ',')} mA/cm². Ninguém a mediu direto: perto de zero a curva real (tracejada) mergulha, porque a volta aparece.
    {:else if mexeu}A régua toca {perto} de 6 pontos. {perto >= 3 ? 'Quase lá: acerte a outra ponta.' : 'Mova as duas pontas.'}
    {:else}Correntes medidas num eletrodo de platina. Em escala logarítmica elas se alinham. Apoie a régua nos pontos: onde ela corta o zero?{/if}
  </p>
</section>

<style>
  .reg { stroke: var(--destaque); stroke-width: 4; stroke-linecap: round; } .reg.ok { stroke: var(--acidos); } .real { fill: none; stroke: var(--texto); stroke-width: 2.2; stroke-dasharray: 5 4; } .med { fill: var(--superficie); stroke: var(--texto); stroke-width: 2.4; } .med.ok { fill: var(--acidos); } .pega { fill: var(--destaque); }
</style>

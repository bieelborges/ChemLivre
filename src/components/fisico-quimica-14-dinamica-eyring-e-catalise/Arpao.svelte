<script lang="ts">
  // Âncora: mecanismo do arpão. O elétron salta quando a atração entre os íons paga o custo do salto.
  import '../figura-viva/estilo.css';
  import Alca from '../figura-viva/Alca.svelte';
  import { lim } from '../figura-viva/gesto';
  import { correr } from '../figura-viva/animar';
  import { custo, dados, esterico, rSalto } from '../../lib/fisico-quimica-14-dinamica-eyring-e-catalise';
  let { descricao }: { descricao: string } = $props();
  const R0 = 1400, X0 = 58, E = 0.19;
  let k = $state(0), r = $state(R0), foi = $state(false);
  const q = $derived(dados.arpao.pares[k]), rs = $derived(rSalto(q.I_kJ, q.Eea_kJ)), P = $derived(esterico(q.I_kJ, q.Eea_kJ, q.d_pm)), x = $derived(X0 + r * E), c = $derived(custo(q.I_kJ, q.Eea_kJ, r));
  const Y = (v: number) => 236 - lim(v, -180, 90) * 0.36;
  const poe = (v: number) => { if (foi) return; r = lim(v, q.d_pm, R0); if (r <= rs) { r = rs; foi = true; } };
  $effect(() => { if (foi && r > q.d_pm) return correr((dt) => { r = Math.max(q.d_pm, r - dt * 420); }); });
  const fim = $derived(foi && r <= q.d_pm), cur = $derived(Array.from({ length: 60 }, (_, i) => { const v = q.d_pm + i * ((1400 - q.d_pm) / 59); return `${X0 + v * E},${Y(custo(q.I_kJ, q.Eea_kJ, v))}`; }).join(' '));
</script>

<section role="group" class="bloco fv" data-area="estrutura" aria-label="O arpão">
  <svg viewBox="0 0 360 318" class="cena-svg" role="group" aria-label={descricao}>
    {#if foi}<circle cx={X0} cy="82" r={rs * E} class="alvo gr" />{/if}<circle cx={X0} cy="82" r={q.d_pm * E} class="alvo" class:fr={foi} />
    {#if foi && !fim}<path d={`M ${X0 + 24} 82 H ${x - 20}`} class="corda" />{/if}
    <circle cx={X0 - 12} cy="82" r="20" class="hal" /><circle cx={X0 + 14} cy="82" r="20" class="hal" /><text x={X0 + 1} y="87" text-anchor="middle" class="rot-b">{q.gas}{foi ? '⁻' : ''}</text>
    <circle cx={x} cy="82" r="20" class="met" /><text {x} y="87" text-anchor="middle" class="rot-b">{q.metal}{foi ? '⁺' : ''}</text>{#if !foi}<circle cx={x - 20} cy="68" r="5" class="el" />{/if}
    <text x="346" y="24" text-anchor="end" class="rot">{Math.round(r)} pm</text>
    <path d={`M ${X0} 184 V 304 M ${X0} ${Y(0)} H 340`} class="eixo" /><polyline points={cur} class="curva-e" /><circle cx={x} cy={Y(c)} r="6" class="ponto" /><text x="340" y={Y(0) + 18} text-anchor="end" class="rot">distância</text><text x={X0 + 6} y="190" class="rot">custo do salto</text>{#if foi}<path d={`M ${X0 + rs * E} 102 V ${Y(0)}`} class="guia-c" />{/if}
    <Alca {x} y={82} rotulo="Átomo de metal" min={q.d_pm} max={R0} valor={Math.round(r)} texto={`${Math.round(r)} picômetros`} aomover={(p) => poe((p.x - X0) / E)} aoseta={(d) => poe(r + d * 60)} />
  </svg>
  <p class="msg" role="status" aria-live="polite">
    {#if fim}O elétron saltou a {Math.round(rs)} pm, e a atração puxou o íon como a corda de um arpão. O alvo ficou {P.toFixed(1).replace('.', ',')} vezes maior que o das moléculas. {k ? 'Vale também para o sódio.' : 'O experimento dá 4,8.'}
    {:else if foi}Saltou! Agora são dois íons, e a corda puxa…
    {:else if r < R0}Ainda custa {Math.round(c)} kJ/mol. Quanto mais perto, mais a atração entre os íons compensa. Continue.
    {:else}Leve o {q.metal} até o {q.gas}. O círculo é a distância de toque. Será que a reação espera até lá?{/if}
  </p>
  {#if fim}<button type="button" class="recomecar" onclick={() => { k = 1 - k; r = R0; foi = false; }}>{k ? 'Voltar ao potássio' : 'Trocar por sódio e cloro'}</button>{/if}
</section>

<style>
  .hal { fill: var(--acidos-suave); stroke: var(--acidos); stroke-width: 2.4; } .met { fill: var(--redox-suave); stroke: var(--redox); stroke-width: 2.4; } .el { fill: var(--destaque); } .alvo { fill: none; stroke: var(--texto-secundario); stroke-width: 1.8; stroke-dasharray: 4 4; } .alvo.gr { fill: var(--destaque-suave); stroke: var(--destaque); opacity: 0.7; } .corda { stroke: var(--destaque); stroke-width: 3; }
</style>

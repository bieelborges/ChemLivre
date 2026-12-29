<script lang="ts">
  // Cena 3: subir o HgH degrau por degrau. Cada fóton é menor; a soma é a energia da ligação.
  import '../figura-viva/estilo.css';
  import Alca from '../figura-viva/Alca.svelte';
  import { animar } from '../figura-viva/animar';
  import { lim, semMovimento } from '../figura-viva/gesto';
  import { dados, paraKJ } from '../../lib/fisico-quimica-10-oscilador-e-rotor';
  let { descricao }: { descricao: string } = $props();
  const S = dados.hgh.saltos_cm, AC = [0, ...S.map((_, i) => S.slice(0, i + 1).reduce((a, b) => a + b, 0))];
  let k = $state(0), t = $state(0);
  $effect(() => { if (semMovimento()) voa = k === 4 ? 1 : 0; });
  $effect(() => animar((dt) => { t += dt; if (k === 4) voa = Math.min(1, voa + dt * 0.8); else voa = 0; }));
  let voa = $state(0);
  const Y = (e: number) => 286 - (e / 2973.7) * 236, amp = $derived(5 + k * 6), d = $derived(k === 4 ? 74 + voa * 54 : 58 + k * 4 + amp * Math.sin(t * (9 - k * 1.6)));
  const muda = (n: number) => (k = lim(Math.round(n), 0, 4)), n1 = (x: number) => x.toFixed(1).replace('.', ',');
  const perto = (y: number) => { let m = 0; AC.forEach((e, i) => { if (Math.abs(Y(e) - y) < Math.abs(Y(AC[m]) - y)) m = i; }); return m; };
</script>

<section role="group" class="bloco fv" data-area="estrutura" aria-label="Somar os degraus">
  <svg viewBox="0 0 360 318" class="cena-svg" role="group" aria-label={descricao}>
    <text x="62" y="20" text-anchor="middle" class="rot">energia</text>{#each AC as e, i (i)}<path d={`M 30 ${Y(e)} H 110`} class={i === 4 ? 'topo' : 'niv'} />{#if i && i <= k}<path d={`M ${54 + (i % 2) * 22} ${Y(AC[i - 1]) - 2} V ${Y(e) + 3} m -6 9 l 6 -9 l 6 9`} class="fot" />{/if}{/each}<text x="70" y={Y(AC[4]) - 10} text-anchor="middle" class="rot-b">rompe</text>
    <circle cx="124" cy={Y(AC[k])} r="11" class="alca" /><Alca x={124} y={Y(AC[k])} w={56} h={50} rotulo="Nível do HgH" min={0} max={4} valor={k} texto={k === 4 ? 'ligação rompida' : `v = ${k}`} cursor="ns-resize" aomover={(p) => muda(perto(p.y))} aoseta={(s) => muda(k - s)} />
    <circle cx="190" cy="70" r="30" class="hg" /><text x="190" y="75" text-anchor="middle" class="simb">Hg</text>{#if k < 4}<path d={`M 220 70 ${Array.from({ length: 9 }, (_, i) => `L ${220 + ((i + 0.5) / 9) * (d - 38)} ${70 + (i % 2 ? 8 : -8)}`).join(' ')} L ${190 + d + 12} 70`} class="lig" />{/if}<circle cx={190 + d + 24} cy="70" r="14" class="h" /><text x={190 + d + 24} y="75" text-anchor="middle" class="bola-t">H</text>
    <text x="170" y="140" class="rot">fótons usados (cm⁻¹)</text>{#each S as s, i (i)}<rect x="170" y={150 + i * 25} width={i < k ? (s / 1203.7) * 118 : 0} height="17" rx="4" class="bar" /><text x="352" y={164 + i * 25} text-anchor="end" class="rot-b" style={`opacity:${i < k ? 1 : 0.25}`}>{i < k ? n1(s) : '?'}</text>{/each}
    <path d="M 170 256 H 352" class="eixo" /><text x="170" y="278" class="rot-b">soma</text><text x="352" y="278" text-anchor="end" class="rot-b">{n1(AC[k])}</text><text x="352" y="302" text-anchor="end" class="simb">{n1(paraKJ(AC[k]))} kJ/mol</text>
  </svg>
  <p class="msg" role="status" aria-live="polite">
    {#if k === 4}Rompeu! A soma dos quatro degraus, 35,6 kJ/mol, é a energia da ligação. Um espectro mediu o quanto ela aguenta.
    {:else if k > 1}Outro degrau, mais baixo que o anterior: {n1(S[k - 1])} cm⁻¹. A ligação está esticando e ficando frouxa.
    {:else if k === 1}O primeiro degrau custou {n1(S[0])} cm⁻¹. O próximo vai custar o mesmo?
    {:else}O HgH tem uma das ligações mais fracas que existem. Suba um degrau de cada vez até ela romper.{/if}
  </p>
</section>

<style>
  .niv { stroke: var(--texto); stroke-width: 2.6; } .topo { stroke: var(--erro); stroke-width: 3; stroke-dasharray: 6 4; } .fot { fill: none; stroke: var(--aviso); stroke-width: 3; } .hg { fill: var(--borda); stroke: var(--texto); stroke-width: 2.4; } .h { fill: var(--superficie); stroke: var(--texto); stroke-width: 2.2; } .bar { fill: var(--aviso); transition: width 0.3s; }
  @media (prefers-reduced-motion: reduce) { .bar { transition: none; } }
</style>

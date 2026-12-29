<script lang="ts">
  // Cena 4: descobrir o degrau que não se mede (C → CO) fazendo dois caminhos chegarem ao mesmo piso.
  import '../figura-viva/estilo.css';
  import Alca from '../figura-viva/Alca.svelte';
  import { lim } from '../figura-viva/gesto';
  import { dados } from '../../lib/quimica-geral-08-termoquimica';
  let { descricao }: { descricao: string } = $props();
  const k = dados.carbono, E = 0.56, Y0 = 50, TOT = -k.total, B2 = -k.co_a_co2, CERTO = -k.c_a_co;
  let d = $state(30);
  const ok = $derived(Math.abs(d - CERTO) < 1), falta = $derived(TOT - B2 - d), y = (v: number) => Y0 + v * E;
  const muda = (v: number) => { d = lim(v, 0, 170); if (Math.abs(d - CERTO) < 5) d = CERTO; };
</script>

<section role="group" class="bloco fv" data-area="solidos" aria-label="O degrau escondido">
  <svg viewBox="0 0 360 330" class="cena-svg" role="group" aria-label={descricao}>
    <path d={`M 14 ${Y0} H 346`} class="piso" /><text x="180" y={Y0 - 12} text-anchor="middle" class="rot-b">C + O₂</text><path d={`M 14 ${y(TOT)} H 346`} class="piso" /><text x="180" y={y(TOT) + 24} text-anchor="middle" class="rot-b">CO₂</text>
    <rect x="40" y={Y0} width="90" height={TOT * E} class="bloco-h total" /><text x="85" y={y(TOT / 2)} text-anchor="middle" class="rot-b">−393,5</text><text x="85" y={y(TOT / 2) + 20} text-anchor="middle" class="rot">medido</text>
    <!-- caminho por CO -->
    <rect x="216" y={Y0} width="90" height={d * E} class="bloco-h novo" class:ok={ok} /><text x="210" y={y(d / 2) + 5} text-anchor="end" class="rot-b">{ok ? '−110,5' : `−${Math.round(d)}?`}</text>
    <rect x="216" y={y(d)} width="90" height={B2 * E} class="bloco-h" /><text x="261" y={y(d + B2 / 2)} text-anchor="middle" class="rot-b">−283,0</text><text x="261" y={y(d + B2 / 2) + 20} text-anchor="middle" class="rot">medido</text>
    <path d={`M 200 ${y(d)} H 322`} class="pat" /><circle cx="322" cy={y(d)} r="10" class="alca" /><text x="346" y={y(d) + 28} text-anchor="end" class="rot-b">CO</text>
    {#if !ok}<path d={`M 261 ${y(d + B2)} V ${y(TOT)}`} class="falha" />{:else}<path d={`M 138 ${y(TOT) - 20} h 70 m -8 -6 l 8 6 l -8 6`} class="igual" />{/if}
    <Alca x={322} y={y(d)} w={56} h={50} rotulo="Patamar do monóxido de carbono" min={0} max={170} valor={Math.round(d)} texto={`primeiro degrau de ${Math.round(d)} quilojoules por mol`} cursor="ns-resize" aomover={(p) => muda((p.y - Y0) / E)} aoseta={(s) => muda(d - s * 8)} />
  </svg>
  <p class="msg" role="status" aria-live="polite">
    {#if ok}Encaixou: C + ½ O₂ → CO vale −110,5 kJ/mol. Ninguém mediu isso direto, porque sempre se forma um pouco de CO₂ junto. A soma mostrou.
    {:else}O caminho da direita {falta > 0 ? 'ainda não chega ao' : 'afunda abaixo do'} CO₂: {falta > 0 ? 'faltam' : 'sobram'} {Math.abs(falta).toFixed(1).replace('.', ',')} kJ/mol. Mova o patamar do CO até os dois caminhos terminarem no mesmo piso.{/if}
  </p>
</section>

<style>
  .piso { stroke: var(--texto); stroke-width: 3; } .bloco-h { fill: var(--superficie); stroke: var(--texto); stroke-width: 2; } .bloco-h.total { fill: var(--solidos-suave); stroke: var(--solidos); } .bloco-h.novo { fill: var(--aviso-suave); stroke: var(--aviso); stroke-dasharray: 6 4; } .bloco-h.novo.ok { fill: var(--acidos-suave); stroke: var(--acidos); stroke-dasharray: none; } .pat { stroke: var(--destaque); stroke-width: 4; } .falha { stroke: var(--erro); stroke-width: 3; stroke-dasharray: 5 4; } .igual { fill: none; stroke: var(--acidos); stroke-width: 3; }
</style>

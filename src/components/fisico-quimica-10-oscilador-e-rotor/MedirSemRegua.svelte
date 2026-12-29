<script lang="ts">
  // Cena 4: esticar a ligação do HCl até as linhas calculadas caírem sobre as medidas. O espectro vira régua.
  import '../figura-viva/estilo.css';
  import Alca from '../figura-viva/Alca.svelte';
  import { animar } from '../figura-viva/animar';
  import { lim } from '../figura-viva/gesto';
  import { dados, rotacional } from '../../lib/fisico-quimica-10-oscilador-e-rotor';
  let { descricao }: { descricao: string } = $props();
  let R = $state(160), a = $state(0);
  const B = $derived(rotacional(R)), B0 = dados.hcl.B_cm, ok = $derived(Math.abs(R - dados.hcl.R_pm) < 1), X = (c: number) => 24 + (c / 150) * 316;
  $effect(() => animar((dt) => { a += dt * B * 5; }));
  const r1 = $derived(R * 0.46 * 0.93), r2 = $derived(R * 0.46 * 0.07 + 6), c = $derived(Math.cos(a) * 0.32), sn = $derived(Math.sin(a));
  const muda = (v: number) => (R = lim(Math.round(v), 95, 185));
</script>

<section role="group" class="bloco fv" data-area="estrutura" aria-label="Medir sem régua">
  <svg viewBox="0 0 360 326" class="cena-svg" role="group" aria-label={descricao}>
    <ellipse cx="82" cy="74" rx={r1} ry={r1 * 0.32} class="guia-c" />{#if c < 0}<circle cx={82 + sn * r1} cy={74 + c * r1} r="11" class="h" />{/if}<path d={`M ${82 - sn * r2} ${74 - c * r2} L ${82 + sn * r1} ${74 + c * r1}`} class="lig" /><circle cx={82 - sn * r2} cy={74 - c * r2} r="22" class="cl" />{#if c >= 0}<circle cx={82 + sn * r1} cy={74 + c * r1} r="12" class="h" />{/if}
    <circle cx="200" cy="74" r="22" class="cl" /><text x="200" y="79" text-anchor="middle" class="simb">Cl</text><path d={`M 222 74 H ${200 + R * 0.72 - 13}`} class="lig" /><circle cx={200 + R * 0.72} cy="74" r="13" class="h" /><text x={200 + R * 0.72} y="78" text-anchor="middle" class="bola-t">H</text><path d={`M 200 108 H ${200 + R * 0.72} M 200 102 V 114 M ${200 + R * 0.72} 102 V 114`} class="eixo" /><text x={200 + R * 0.36} y="128" text-anchor="middle" class="simb">{R} pm</text>
    <Alca x={200 + R * 0.72} y={74} w={52} h={60} rotulo="Comprimento da ligação" min={95} max={185} valor={R} texto={`${R} picômetros, linhas a cada ${(2 * B).toFixed(1).replace('.', ',')}`} cursor="ew-resize" aomover={(p) => muda((p.x - 200) / 0.72)} aoseta={(d) => muda(R + d * 2)} />
    <text x="24" y="164" class="rot-b">medido</text>{#each [1, 2, 3, 4, 5, 6, 7] as j (j)}<path d={`M ${X(2 * B0 * j)} 174 V 212`} class="med" />{/each}<path d="M 24 213 H 344" class="eixo" />
    {#each Array.from({ length: 14 }, (_, i) => i + 1) as j (j)}{#if 2 * B * j < 152}<path d={`M ${X(2 * B * j)} 214 V 252`} class="calc" class:ok />{/if}{/each}<text x="24" y="272" class="rot-b">calculado</text><text x="344" y="272" text-anchor="end" class="rot">posição no espectro →</text>
    <text x="24" y="300" class="rot">espaço entre linhas:</text><text x="344" y="300" text-anchor="end" class="rot-b">{(2 * B).toFixed(1).replace('.', ',')} cm⁻¹</text>
  </svg>
  <p class="msg" role="status" aria-live="polite">
    {#if ok}Encaixou: {R} pm. Você mediu uma ligação com uma régua de luz. As linhas ficam a 2B uma da outra, e B só depende das massas e da distância.
    {:else if R > dados.hcl.R_pm}Ligação longa demais: gira devagar e as linhas se apertam. É como um patinador de braços abertos. Encurte.
    {:else}Curta demais: gira depressa e as linhas se afastam. Estique um pouco.{/if}
  </p>
</section>

<style>
  .cl { fill: var(--acidos-suave); stroke: var(--acidos); stroke-width: 2.4; } .h { fill: var(--superficie); stroke: var(--texto); stroke-width: 2.2; } .med { stroke: var(--texto); stroke-width: 3; } .calc { stroke: var(--erro); stroke-width: 3; } .calc.ok { stroke: var(--acidos); }
</style>

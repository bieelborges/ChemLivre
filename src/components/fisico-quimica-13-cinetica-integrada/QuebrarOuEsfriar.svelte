<script lang="ts">
  // Cena 4: Lindemann. Molécula energizada: quebra sozinha ou perde energia numa batida. A pressão decide a ordem.
  import '../figura-viva/estilo.css';
  import Alca from '../figura-viva/Alca.svelte';
  import { lim } from '../figura-viva/gesto';
  import { lindemann } from '../../lib/fisico-quimica-13-cinetica-integrada';
  let { descricao }: { descricao: string } = $props();
  let g = $state(0), viu = $state([true, false]), mexeu = $state(false);
  // g = log₁₀ da concentração relativa, de 0 a 3
  const W = $derived(300 - g * 70), r = $derived(lindemann(10 ** g)), PT = [[0.1, 0.3], [0.32, 0.75], [0.5, 0.25], [0.72, 0.62], [0.9, 0.3], [0.88, 0.85], [0.12, 0.8], [0.56, 0.9]], n = $derived(Math.round(r.quebra * 10));
  const poe = (v: number) => { g = lim(Math.round(v * 10) / 10, 0, 3); mexeu = true; if (g >= 2.5) viu = [viu[0], true]; if (g <= 0.3) viu = [true, viu[1]]; };
  const GX = (x: number) => 206 + x * 44, GY = (x: number) => 300 - (Math.log10(lindemann(10 ** x).v) / 4.2) * 110;
</script>

<section role="group" class="bloco fv" data-area="estrutura" aria-label="Quebrar ou esfriar">
  <svg viewBox="0 0 360 326" class="cena-svg" role="group" aria-label={descricao}>
    <rect x="24" y="16" width={W} height="96" class="gas" /><path d="M 340 16 H 24 V 112 H 340" class="vidro-c" />{#each PT as p, i (i)}{@const x = 24 + 12 + p[0] * (W - 24)}<circle cx={x} cy={24 + p[1] * 80} r={i === 2 ? 11 : 9} class="m" class:q={i === 2} />{/each}
    <rect x={24 + W} y="17" width="12" height="94" class="emb" /><path d={`M ${36 + W} 64 H ${lim(60 + W, 0, 352)}`} class="haste" />
    <Alca x={30 + W} y={64} w={54} h={90} rotulo="Êmbolo, pressão" min={0} max={30} valor={Math.round(g * 10)} texto={`ordem aparente ${r.ordem.toFixed(1).replace('.', ',')}`} aomover={(p) => poe((330 - p.x) / 70)} aoseta={(d) => poe(g - d * 0.1)} />
    <text x="16" y="144" class="rot">de 10 energizadas:</text>{#each Array.from({ length: 10 }) as _, i (i)}<g transform={`translate(${26 + i * 17} 164)`}>{#if i < n}<path d="M -7 0 a 7 7 0 0 1 7 -7 l -2 7 l 2 7 a 7 7 0 0 1 -7 -7 Z M 9 0 a 7 7 0 0 0 -6 -7 l -2 7 l 2 7 a 7 7 0 0 0 6 -7 Z" class="qb" />{:else}<circle r="6.5" class="m" />{/if}</g>{/each}<text x="16" y="196" class="rot-b">{n} {n === 1 ? 'quebra' : 'quebram'}</text><text x="16" y="216" class="rot">{10 - n} {10 - n === 1 ? 'esfria' : 'esfriam'}</text>
    <text x="16" y="262" class="rot">ordem aparente</text><text x="16" y="292" class="gra">{r.ordem.toFixed(1).replace('.', ',')}</text>
    <path d="M 206 140 V 300 H 348" class="eixo" /><text x="348" y="318" text-anchor="end" class="rot">pressão (log)</text><text x="212" y="146" class="rot">velocidade (log)</text><polyline points={Array.from({ length: 31 }, (_, i) => `${GX(i / 10)},${GY(i / 10)}`).join(' ')} class="curva-e" /><circle cx={GX(g)} cy={GY(g)} r="8" class="bo" />
  </svg>
  <p class="msg" role="status" aria-live="polite">
    {#if viu[0] && viu[1] && g >= 2.5}Apertado: quase toda energizada bate e esfria antes de quebrar. Há sempre uma pequena reserva delas, e a velocidade segue só a quantidade de gás: ordem um.
    {:else if viu[1] && g <= 0.5}Rarefeito: quem se energiza quebra. O difícil é haver a batida entre duas, e a ordem vira dois. A mesma reação troca de ordem.
    {:else if mexeu}Ordem {r.ordem.toFixed(1).replace('.', ',')}: de cada dez, {n} {n === 1 ? 'quebra' : 'quebram'} antes de bater em outra. {viu[1] ? 'Agora solte o êmbolo todo.' : 'Aperte mais.'}
    {:else}A molécula em laranja ganhou energia numa batida. Ou quebra, ou bate de novo e esfria. Aperte o gás e aposte qual vence.{/if}
  </p>
</section>

<style>
  .gas { fill: var(--destaque); fill-opacity: 0.1; } .m { fill: var(--destaque-suave); stroke: var(--destaque); stroke-width: 2; } .m.q { fill: var(--aviso-suave); stroke: var(--aviso); stroke-width: 3.4; } .emb { fill: var(--texto-secundario); } .haste { stroke: var(--texto-secundario); stroke-width: 6; } .qb { fill: var(--aviso); } .gra { font-size: 28px; font-weight: 800; fill: var(--texto); } .bo { fill: var(--destaque); }
</style>

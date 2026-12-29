<script lang="ts">
  // Âncora: aproximar dois prótons que dividem um elétron. O gráfico usa a mesma escala horizontal da molécula.
  import '../figura-viva/estilo.css';
  import Alca from '../figura-viva/Alca.svelte';
  import { lim } from '../figura-viva/gesto';
  import { dados, densidade, energiaH2 } from '../../lib/fisico-quimica-12-estrutura-eletronica-molecular';
  let { descricao }: { descricao: string } = $props();
  const K = 0.68, A = 50, Y = 78;
  let R = $state(400), mn = $state(400), achou = $state(false), perto = $state(false);
  const GX = Array.from({ length: 37 }, (_, i) => 14 + i * 9.2), GY = Array.from({ length: 11 }, (_, i) => Y - 46 + i * 9.2), E = $derived(energiaH2(R));
  const nuv = $derived(GX.flatMap((x) => GY.map((y) => ({ x, y, r: Math.min(4.4, 6.2 * Math.sqrt(densidade((x - A) / K, (y - Y) / K, R))) })).filter((p) => p.r > 0.5)));
  const gy = (e: number) => lim(226 - e * 34, 172, 300), curva = $derived(Array.from({ length: Math.floor((400 - mn) / 4) + 1 }, (_, i) => 400 - i * 4).filter((r) => energiaH2(r) < 1.6).map((r) => `${A + r * K},${gy(energiaH2(r))}`).join(' '));
  const poe = (r: number) => { R = lim(Math.round(r / 5) * 5, 45, 400); mn = Math.min(mn, R); if (R <= 90) perto = true; };
  const solta = () => { if (Math.abs(R - 132) <= 8) achou = true; };
</script>

<section role="group" class="bloco fv" data-area="estrutura" aria-label="O poço da ligação">
  <svg viewBox="0 0 360 326" class="cena-svg" role="group" aria-label={descricao}>
    {#each nuv as p (p.x + ',' + p.y)}<circle cx={p.x} cy={p.y} r={p.r} class="nuv" />{/each}
    <path d={`M ${A + R * K} ${Y} V 300`} class="guia-c" /><circle cx={A} cy={Y} r="12" class="pr" /><text x={A} y={Y + 5} text-anchor="middle" class="sg">+</text><circle cx={A + R * K} cy={Y} r="12" class="pr" /><text x={A + R * K} y={Y + 5} text-anchor="middle" class="sg">+</text>
    <text x={A} y="146" text-anchor="middle" class="rot">próton</text><text x="350" y="146" text-anchor="end" class="rot-b">{R} pm</text>
    <path d="M 50 164 V 304 M 50 226 H 336" class="eixo" /><text x="350" y="220" text-anchor="end" class="rot">separados</text><text x="350" y="318" text-anchor="end" class="rot">distância</text><text x="44" y="176" text-anchor="end" class="rot">E</text>
    <polyline points={curva} class="curva-e" /><circle cx={A + R * K} cy={gy(E)} r="8" class="bo" />
    {#if achou}<path d={`M ${A + 106 * K} ${gy(-2.6) - 8} v 16 m -8 -8 h 16`} class="med" /><text x={A + 106 * K + 14} y={gy(-2.6) + 4} class="rot">medido: 106 pm</text>{/if}
    <Alca x={A + R * K} y={Y} w={56} h={64} rotulo="Segundo próton" min={45} max={400} valor={R} texto={`${R} picometros`} aomover={(p) => poe((p.x - A) / K)} aoseta={(d) => poe(R + d * 5)} aosoltar={solta} />
  </svg>
  <p class="msg" role="status" aria-live="polite">
    {#if achou && Math.abs(R - 132) <= 8}Fundo do poço, a cerca de 130 pm e {(-E).toFixed(2).replace('.', ',')} eV: o comprimento e a força da ligação. A cruz é o valor medido. Nosso cálculo simples chega perto.
    {:else if R <= 90}{R} pm: perto demais. Um próton empurra o outro, e a energia dispara.
    {:else if R <= 150}{R} pm: a nuvem se junta entre os dois. {perto ? 'Solte no ponto mais baixo.' : 'Continue: até onde vale a pena?'}
    {:else if R < 400}{R} pm: a energia vai caindo. O elétron começa a servir aos dois.
    {:else}Dois prótons e um só elétron: é o H₂⁺. Traga o próton da direita e procure onde ele quer ficar.{/if}
  </p>
</section>

<style>
  .nuv { fill: var(--destaque); fill-opacity: 0.6; } .pr { fill: var(--erro-suave); stroke: var(--erro); stroke-width: 2.6; } .sg { font-size: 15px; font-weight: 800; fill: var(--erro); } .bo { fill: var(--destaque); } .med { stroke: var(--acidos); stroke-width: 2.6; }
</style>

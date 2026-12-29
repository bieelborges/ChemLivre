<script lang="ts">
  // Cena 4: princípio variacional com HF: cada divisão da nuvem é um palpite; nenhum passa do fundo.
  import '../figura-viva/estilo.css';
  import Alca from '../figura-viva/Alca.svelte';
  import { lim } from '../figura-viva/gesto';
  import { energiaHF, fundoHF } from '../../lib/fisico-quimica-12-estrutura-eletronica-molecular';
  let { descricao }: { descricao: string } = $props();
  const X = (p: number) => 80 + p * 200, Y = (e: number) => 300 - (e - fundoHF()) * 19;
  let p = $state(0.5), ps = $state<number[]>([]), ok = $state(false);
  const E = $derived(energiaHF(p)), v = (n: number) => n.toFixed(1).replace('.', ',').replace('-', '−');
  const poe = (q: number) => { p = lim(Math.round(q * 20) / 20, 0, 1); if (!ps.includes(p)) ps = [...ps, p]; }, solta = () => { if (E < fundoHF() + 0.03) ok = true; };
</script>

<section role="group" class="bloco fv" data-area="estrutura" aria-label="O palpite que nunca passa do fundo">
  <svg viewBox="0 0 360 330" class="cena-svg" role="group" aria-label={descricao}>
    <circle cx="112" cy="74" r={4 + 46 * Math.sqrt(1 - p)} class="nuv" /><circle cx="236" cy="74" r={4 + 46 * Math.sqrt(p)} class="nuv" /><circle cx="112" cy="74" r="13" class="a" /><text x="112" y="79" text-anchor="middle" class="simb">H</text><circle cx="236" cy="74" r="13" class="a" /><text x="236" y="79" text-anchor="middle" class="simb">F</text>
    <path d="M 80 150 H 280" class="eixo" /><circle cx={X(p)} cy="150" r="14" class="el" /><path d={`M ${X(p)} 166 V ${Y(E) - 8}`} class="guia-c" /><text x="62" y="155" text-anchor="end" class="rot">tudo no H</text><text x="298" y="155" class="rot">tudo no F</text>
    <path d="M 60 300 H 300" class="fundo" /><text x="62" y="318" class="rot">{ok ? 'fundo: ' + v(fundoHF()) + ' eV' : 'fundo'}</text>
    {#if ok}<polyline points={Array.from({ length: 51 }, (_, i) => `${X(i / 50)},${Y(energiaHF(i / 50))}`).join(' ')} class="curva-e" />{/if}{#each ps as q (q)}<circle cx={X(q)} cy={Y(energiaHF(q))} r="4" class="pt" />{/each}<circle cx={X(p)} cy={Y(E)} r="8" class="el" /><text x="350" y={lim(Y(E) + 4, 180, 296)} text-anchor="end" class="rot-b">{v(E)} eV</text>
    <Alca x={X(p)} y={150} w={54} h={52} rotulo="Divisão da nuvem" min={0} max={100} valor={Math.round(p * 100)} texto={`${Math.round(p * 100)}% no flúor, ${v(E)} elétron-volts`} aomover={(q) => poe((q.x - 80) / 200)} aoseta={(d) => poe(p + d * 0.05)} aosoltar={solta} />
  </svg>
  <p class="msg" role="status" aria-live="polite">
    {#if ok}O melhor palpite: {Math.round(p * 100)}% no flúor. A ligação H–F nasce polar por ser essa a divisão de menor energia. Nenhum palpite passou do fundo, e nenhum passaria.
    {:else if p === 1}Tudo no flúor: {v(E)} eV. Bom, mas um pouquinho de hidrogênio na mistura ajuda. Volte só um passo.
    {:else if ps.length}{Math.round(p * 100)}% no flúor dá {v(E)} eV. {p > 0.5 ? 'Está descendo.' : 'O flúor segura elétrons mais fundo.'} Solte quando achar o mínimo.
    {:else}Como o par se divide entre H e F? Cada divisão é um palpite, com uma energia. Procure a mais baixa.{/if}
  </p>
</section>

<style>
  .nuv { fill: var(--destaque); fill-opacity: 0.35; } .a { fill: var(--superficie); stroke: var(--texto); stroke-width: 2.2; } .el { fill: var(--destaque); } .pt { fill: var(--texto-secundario); } .fundo { stroke: var(--erro); stroke-width: 3; stroke-dasharray: 6 4; }
</style>

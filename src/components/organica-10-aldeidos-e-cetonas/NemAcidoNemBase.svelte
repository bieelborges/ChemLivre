<script lang="ts">
  // Cena 3: achar o pH em que a imina se forma depressa. Ácido demais prende a amina; ácido de menos não deixa a água sair.
  import '../figura-viva/estilo.css';
  import Alca from '../figura-viva/Alca.svelte';
  import { lim } from '../figura-viva/gesto';
  import { amina, saida, vImina } from '../../lib/organica-10-aldeidos-e-cetonas';
  let { descricao }: { descricao: string } = $props();
  let pH = $state(8), rastro = $state<number[]>([]);
  const v = $derived(vImina(pH)), X = (p: number) => 34 + (p / 9) * 292, Y = (q: number) => 292 - q * 92;
  const muda = (q: number) => { pH = lim(Math.round(q * 4) / 4, 0, 9); if (!rastro.includes(pH)) rastro = [...rastro, pH].sort((a, b) => a - b); };
  const nA = $derived(Math.round(amina(pH) * 8)), nS = $derived(Math.round(saida(pH) * 8)), s = $derived(pH.toFixed(pH % 1 === 0 ? 0 : pH % 0.5 === 0 ? 1 : 2).replace('.', ','));
</script>

<section role="group" class="bloco fv" data-area="estrutura" aria-label="Nem ácido nem base demais">
  <svg viewBox="0 0 360 330" class="cena-svg" role="group" aria-label={descricao}>
    <text x="16" y="20" class="rot-b">1. a amina ataca</text>{#each Array.from({ length: 8 }) as _, i (i)}{@const x = 30 + (i % 4) * 36}{@const y = 44 + Math.floor(i / 4) * 34}<circle cx={x} cy={y} r="14" class={i < nA ? 'livre' : 'presa'} /><text x={x} y={y + 4} text-anchor="middle" class="mini">{i < nA ? 'NH₂' : 'NH₃⁺'}</text>{/each}<text x="16" y="116" class="rot">{nA} de 8 livres</text>
    <text x="344" y="20" text-anchor="end" class="rot-b">2. a água sai</text>{#each Array.from({ length: 8 }) as _, i (i)}{@const x = 222 + (i % 4) * 36}{@const y = 44 + Math.floor(i / 4) * 34}<circle cx={x} cy={y} r="14" class={i < nS ? 'sai' : 'fica'} /><text x={x} y={y + 4} text-anchor="middle" class="mini">{i < nS ? 'OH₂⁺' : 'OH'}</text>{/each}<text x="344" y="116" text-anchor="end" class="rot">{nS} de 8 prontas</text>
    <path d="M 160 60 H 196 m -9 -7 l 9 7 l -9 7" class="seta-f-c" style={`stroke-width:${1 + v * 8}`} />
    <text x="34" y="184" class="rot">velocidade</text><path d="M 34 292 H 330" class="eixo" />{#each [0, 3, 6, 9] as q (q)}<text x={X(q)} y="312" text-anchor="middle" class="rot">{q}</text>{/each}<text x="180" y="326" text-anchor="middle" class="rot-b">pH {s}</text>
    {#if rastro.length > 1}<polyline points={rastro.map((q) => `${X(q)},${Y(vImina(q))}`).join(' ')} class="curva-e" />{/if}{#each rastro as q (q)}<circle cx={X(q)} cy={Y(vImina(q))} r="3.4" class="pt" />{/each}<circle cx={X(pH)} cy={Y(v)} r="11" class="alca" />
    <Alca x={X(pH)} y={Y(v)} w={52} h={60} rotulo="pH" min={0} max={9} valor={pH} texto={`pH ${s}, velocidade ${Math.round(v * 100)}% da máxima`} cursor="ew-resize" aomover={(p) => muda(((p.x - 34) / 292) * 9)} aoseta={(d) => muda(pH + d * 0.25)} />
  </svg>
  <p class="msg" role="status" aria-live="polite">
    {#if Math.abs(pH - 4.5) < 0.3}Achou o ponto: pH {s}. Há amina livre para atacar e ácido para transformar OH em água, que sai fácil. {Math.round(v * 100)}% da máxima.
    {:else if pH < 4.5}Ácido demais: a amina pegou um H⁺ e ficou sem par para atacar. {Math.round(v * 100)}% da máxima.
    {:else}Pouco ácido: a amina ataca, mas o OH não consegue sair. {Math.round(v * 100)}% da máxima. Ache o melhor pH.{/if}
  </p>
</section>

<style>
  .livre { fill: var(--acidos-suave); stroke: var(--acidos); stroke-width: 2; } .presa, .fica { fill: var(--superficie); stroke: var(--texto-secundario); stroke-width: 1.6; } .sai { fill: var(--aviso-suave); stroke: var(--aviso); stroke-width: 2; } .mini { font-size: 9.5px; font-weight: 600; fill: var(--texto); pointer-events: none; } .pt { fill: var(--destaque); }
</style>

<script lang="ts">
  // Âncora: cem monômeros de duas mãos. Fechar vãos numa ordem sorteada; o comprimento médio só dispara no fim.
  import '../figura-viva/estilo.css';
  import Alca from '../figura-viva/Alca.svelte';
  import { lim } from '../figura-viva/gesto';
  import { comprimento, ordem } from '../../lib/fisico-quimica-17-polimeros';
  let { descricao }: { descricao: string } = $props();
  const O = ordem(99), P = Array.from({ length: 100 }, (_, i) => { const l = Math.floor(i / 10), c = i % 10; return [24 + (l % 2 ? 9 - c : c) * 19, 30 + l * 19]; }), X = (p: number) => 236 + p * 104, Y = (n: number) => 214 - n * 1.76, XT = (k: number) => 40 + (k / 99) * 280;
  let k = $state(0);
  const fechados = $derived(new Set(O.slice(0, k))), media = $derived(100 / (100 - k));
  const cad = $derived.by(() => { const r: number[][] = [[0]]; for (let i = 1; i < 100; i++) { if (fechados.has(i - 1)) r[r.length - 1].push(i); else r.push([i]); } return r; }), maior = $derived(cad.reduce((a, c) => (c.length > a.length ? c : a)));
  const muda = (v: number) => { k = lim(Math.round(v), 0, 99); };
  const curva = Array.from({ length: 100 }, (_, i) => `${X(i / 100)},${Y(comprimento(i / 100))}`);
</script>

<section role="group" class="bloco fv" data-area="estrutura" aria-label="A última mão">
  <svg viewBox="0 0 360 310" class="cena-svg" role="group" aria-label={descricao}>
    {#each cad as c (c[0])}{#if c.length > 1}<polyline points={c.map((i) => P[i].join(',')).join(' ')} class="lg" class:m={c === maior && k > 0} />{/if}{/each}{#each P as [x, y], i (i)}<circle cx={x} cy={y} r="5.4" class="mo" class:m={k > 0 && i >= maior[0] && i <= maior[maior.length - 1]} />{/each}
    <path d="M 236 30 V 214 H 344" class="eixo" /><polyline points={curva.slice(0, k + 1).join(' ')} class="cv" /><circle cx={X(k / 100)} cy={Y(media)} r="6.5" class="bol" /><text x="232" y="20" class="rot">média por cadeia</text><text x="244" y="48" class="rot-b">{media < 10 ? media.toFixed(1).replace('.', ',') : Math.round(media)}</text><text x="344" y="232" text-anchor="end" class="rot">mãos unidas</text>
    <path d="M 40 262 H 320" class="trilho" /><path d={`M 40 262 H ${XT(k)}`} class="trilho cheio" /><circle cx={XT(k)} cy="262" r="12" class="pega" /><text x="180" y="300" text-anchor="middle" class="rot-b">{k}% das mãos unidas</text>
    <Alca x={XT(k)} y={262} rotulo="Mãos unidas" min={0} max={99} valor={k} texto={`${k} por cento unidas, média de ${media.toFixed(1).replace('.', ',')} por cadeia`} cursor="ew-resize" aomover={(q) => muda(((q.x - 40) / 280) * 99)} aoseta={(d) => muda(k + d * 5)} />
  </svg>
  <p class="msg" role="status" aria-live="polite">
    {#if k >= 99}Uma cadeia de cem. Os últimos poucos por cento fizeram quase todo o trabalho, por isso a fábrica precisa de reagentes puríssimos.
    {:else if k >= 88}{k}% unidas e média de {Math.round(media)}. Agora cada mão junta cadeias inteiras. Vá até o fim.
    {:else if k >= 45}{k}% já unidas, e a média é de só {media.toFixed(1).replace('.', ',')} por cadeia. Ainda não é plástico.
    {:else if k}Pares e trios por toda parte. Quanto é preciso unir para ter cadeias longas?
    {:else}Cem peças, cada uma com duas mãos. Com metade das mãos unidas, qual será o tamanho médio das cadeias? Aposte e arraste.{/if}
  </p>
</section>

<style>
  .lg { fill: none; stroke: var(--destaque); stroke-width: 4; stroke-linejoin: round; } .lg.m { stroke: var(--erro); stroke-width: 5; } .mo { fill: var(--superficie); stroke: var(--destaque); stroke-width: 2; } .mo.m { fill: var(--erro); stroke: var(--erro); } .cv { fill: none; stroke: var(--redox); stroke-width: 3; } .bol { fill: var(--redox); stroke: var(--texto); stroke-width: 1.6; } .trilho { stroke: var(--borda); stroke-width: 7; stroke-linecap: round; } .trilho.cheio { stroke: var(--destaque); } .pega { fill: var(--destaque); }
</style>

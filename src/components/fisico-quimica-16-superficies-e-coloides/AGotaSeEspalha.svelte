<script lang="ts">
  // Cena 6: sabão numa gota sobre folha encerada. Primeiro a superfície enche (a gota se achata); depois vêm as micelas.
  import '../figura-viva/estilo.css';
  import Peca from '../figura-viva/Peca.svelte';
  import { angulo, dados } from '../../lib/fisico-quimica-16-superficies-e-coloides';
  let { descricao }: { descricao: string } = $props();
  const CHEIA = dados.sabao.gama.length - 1, B = 190, CX = 160;
  let n = $state(0), oleo = $state(0); // óleo: 0 fora, 1 rejeitado, 2 dentro da micela
  const t = $derived(angulo(n)), R = $derived(Math.sqrt(9000 / (t - Math.sin(t) * Math.cos(t)))), w = $derived(R * Math.sin(t)), cy = $derived(B + R * Math.cos(t)), mic = $derived(Math.max(0, n - CHEIA)), sup = $derived(Math.min(n, CHEIA) * 5);
  const MP = [[-34, -26], [26, -22], [-4, -44]];
</script>

<section role="group" class="bloco fv" data-area="estrutura" aria-label="A gota se espalha">
  <svg viewBox="0 0 360 306" class="cena-svg" role="group" aria-label={descricao}>
    <text x="14" y="22" class="rot-b">ângulo: {Math.round((t * 180) / Math.PI)}°</text><path d="M 10 192 Q 160 188 350 194 Q 200 222 10 192 Z" class="folha" /><path d={`M ${CX - w} ${B} A ${R} ${R} 0 ${t > Math.PI / 2 ? 1 : 0} 1 ${CX + w} ${B} Z`} class="gota" />
    {#each Array.from({ length: sup }, (_, i) => i) as i (i)}{@const a = -t + (2 * t * (i + 0.5)) / sup}<g transform={`translate(${CX + R * Math.sin(a)} ${cy - R * Math.cos(a)}) rotate(${(a * 180) / Math.PI})`}><path d="M 0 0 l 2 -5 l -4 -4 l 3 -5" class="cau" /><circle r="3.6" class="cab" /></g>{/each}
    {#each MP.slice(0, mic) as [mx, my], j (j)}<g transform={`translate(${CX + mx} ${B + my})`}>{#if oleo === 2 && j === 0}<circle r="8" class="ol" />{/if}{#each [0, 1, 2, 3, 4, 5, 6, 7] as k (k)}<g transform={`rotate(${k * 45}) translate(0 -15)`}><path d="M 0 0 l 2 4 l -3 4 l 1 3" class="cau" /><circle r="3.4" class="cab" /></g>{/each}</g>{/each}
    {#if oleo === 1}<circle cx={CX + w + 26} cy={B - 10} r="9" class="ol" />{/if}
    {#if n < CHEIA + 3}<Peca casa={{ x: 110, y: 250 }} w={60} h={54} raio={96} mostrarLugares={false} alvos={[{ id: 'g', x: CX, y: 140, nome: 'gota' }]} rotulo="Sabão" aoencaixar={() => { n++; oleo = 0; }}><rect x="-24" y="-14" width="48" height="28" rx="10" class="sab" /></Peca>{/if}<text x="110" y="292" text-anchor="middle" class="rot">sabão</text>
    {#if oleo !== 2}<Peca casa={{ x: 236, y: 250 }} w={60} h={54} raio={96} mostrarLugares={false} alvos={[{ id: 'g', x: CX, y: 140, nome: 'gota' }]} rotulo="Óleo" aoencaixar={() => (oleo = mic ? 2 : 1)}><circle r="12" class="ol" /></Peca>{/if}<text x="236" y="292" text-anchor="middle" class="rot">óleo</text>
  </svg>
  <p class="msg" role="status" aria-live="polite">
    {#if oleo === 2}O óleo entrou no miolo da micela e agora viaja com a água. É assim que o sabão tira gordura.
    {:else if oleo === 1 && !mic}A água empurrou o óleo para fora: ainda não há onde escondê-lo. Ponha mais sabão.
    {:else if mic}A gota parou de se achatar. O sabão que sobra se junta em {mic === 1 ? 'uma micela' : `${mic} micelas`}, com as caudas para dentro. Leve o óleo.
    {:else if n === CHEIA}A superfície encheu. Para onde vai a próxima porção?
    {:else if n}O sabão foi para a superfície, com as caudas para o ar. A água segura menos a própria pele, e a gota se abre.
    {:else}Uma gota de água numa folha encerada. Leve sabão até ela, várias vezes. O que muda primeiro, e o que para de mudar?{/if}
  </p>
  {#if n}<button type="button" class="recomecar" onclick={() => { n = 0; oleo = 0; }}>Recomeçar</button>{/if}
</section>

<style>
  .folha { fill: var(--acidos-suave); stroke: var(--acidos); stroke-width: 2.4; } .gota { fill: var(--destaque-suave); stroke: var(--destaque); stroke-width: 2.6; } .cau { fill: none; stroke: var(--texto); stroke-width: 1.7; } .cab { fill: var(--erro); } .ol { fill: var(--aviso); stroke: var(--texto-secundario); stroke-width: 1.4; } .sab { fill: var(--erro-suave); stroke: var(--erro); stroke-width: 2.4; }
</style>

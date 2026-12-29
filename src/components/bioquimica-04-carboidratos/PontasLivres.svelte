<script lang="ts">
  // Cena 6: 36 glicoses sempre. Cortar seis da ponta e prender como ramo α(1→6) cria uma ponta nova; as enzimas trabalham em todas ao mesmo tempo.
  import '../figura-viva/estilo.css';
  import Peca from '../figura-viva/Peca.svelte';
  import { semMovimento } from '../figura-viva/gesto';
  import { pontasNaoRedutoras, rodadas } from '../../lib/bioquimica-04-carboidratos';
  let { descricao }: { descricao: string } = $props();

  const N = 36, TAM = 6, META = 18, MAXR = 4, Y = 104, PX = 10, X0 = 24;
  let ramos = $state<number[]>([]); // posição de cada ramo no tronco
  let rodada = $state(-1), aviso = $state(''), feitos = $state<Record<number, number>>({});
  const tronco = $derived(N - TAM * ramos.length), r = $derived(ramos.length), pontas = $derived(pontasNaoRedutoras(r)), total = $derived(rodadas(META, r));
  const lado = (k: number) => (k % 2 ? 1 : -1);
  const un = (j: number) => ({ x: X0 + j * PX, y: Y });
  const noRamo = (k: number, i: number) => ({ x: un(ramos[k]).x + (i + 1) * 5, y: Y + lado(k) * (i + 1) * 11.500 });
  // na rodada n, cada ponta já perdeu n glicoses, até somar META
  const perdeu = $derived.by(() => { const c = Array(pontas).fill(0); let s = 0; for (let n = 0; n < Math.max(0, rodada); n++) for (let k = 0; k < pontas && s < META; k++) if (c[k] < (k ? TAM : N)) { c[k]++; s++; } return { c, s }; });
  let relogio: ReturnType<typeof setInterval> | undefined;
  $effect(() => () => clearInterval(relogio));
  function fim() { clearInterval(relogio); rodada = total; feitos[r] = total; }
  function soltar() { clearInterval(relogio); aviso = ''; if (semMovimento()) { fim(); return; } rodada = 0; relogio = setInterval(() => { rodada++; if (rodada >= total) fim(); }, 380); }
  const livres = $derived(r < MAXR ? Array.from({ length: Math.max(0, tronco - TAM - 3) }, (_, j) => j + 2).filter((j) => ramos.every((q) => Math.abs(q - j) >= 2)) : []);
  function prender(id: string) { clearInterval(relogio); rodada = -1; ramos = [...ramos, +id]; aviso = ''; }
  const cauda = $derived(un(tronco - TAM / 2 - 0.5));
  const nomeR = $derived(r === 0 ? 'sem ramos, como a amilose' : r === 1 ? 'com um ramo, espaçamento parecido com o da amilopectina' : r === 2 ? 'com dois ramos, entre a amilopectina e o glicogênio' : 'com muitos ramos, como o glicogênio');
</script>

<section role="group" class="bloco fv" data-area="acidos" aria-label="Ramos e pontas livres">
  <svg viewBox="0 0 400 318" class="cena-svg" role="group" aria-label={descricao}>
    <text x="14" y="20" class="rot-b">{N} glicoses, {pontas} {pontas === 1 ? 'ponta' : 'pontas'}</text>
    {#each ramos as _, k (k)}
      <path d={`M ${un(ramos[k]).x} ${Y} L ${noRamo(k, TAM - 1 - perdeu.c[k + 1]).x} ${noRamo(k, TAM - 1 - perdeu.c[k + 1]).y}`} class="elo ramo" />
      {#each Array(TAM) as _, i (i)}<circle cx={noRamo(k, i).x} cy={noRamo(k, i).y} r="5" class="g ram" class:foi={i >= TAM - perdeu.c[k + 1]} />{/each}
    {/each}
    <line x1={X0} y1={Y} x2={un(tronco - 1 - perdeu.c[0]).x} y2={Y} class="elo" />
    {#each Array(tronco) as _, j (j)}<circle cx={un(j).x} cy={Y} r="5" class="g" class:foi={j >= tronco - perdeu.c[0]} class:red={j === 0} />{/each}
    <!-- enzimas nas pontas -->
    {#if rodada >= 0}{#each Array(pontas) as _, k (k)}{@const c = perdeu.c[k]}{@const q = k ? noRamo(k - 1, Math.max(-1, TAM - 1 - c)) : un(tronco - 1 - c)}{@const g = k ? (lado(k - 1) > 0 ? -113 : 113) : 180}<path d="M 8 -5 a 9 9 0 1 0 0 10 l -7 -5 z" transform={`translate(${q.x + (k ? 2.5 : 5)} ${q.y + (k ? lado(k - 1) * 6 : 0)}) rotate(${g})`} class="enz" />{/each}{/if}
    <text x="386" y="20" text-anchor="end" class="rot">azul: ponta redutora</text>

    <!-- placar: rodadas para soltar 18 -->
    <text x="14" y="206" class="rot">rodadas para soltar {META} glicoses</text>
    {#each [0, 1, 2, 3, 4] as k (k)}<text x="66" y={228 + k * 19} text-anchor="end" class={k === r ? 'rot-b' : 'rot'}>{k + 1} {k ? 'pontas' : 'ponta'}</text>{#if feitos[k]}<rect x="74" y={218 + k * 19} width={feitos[k] * 9} height="12" rx="3" class="barra" /><text x={80 + feitos[k] * 9} y={228 + k * 19} class="rot-b">{feitos[k]}</text>{:else}<line x1="74" y1={224 + k * 19} x2="90" y2={224 + k * 19} class="falta" />{/if}{/each}

    <text x="342" y="300" text-anchor="middle" class="rot">enzimas</text>
    {#if r < MAXR && rodada < 0}<Peca casa={{ x: cauda.x, y: Y }} w={66} h={48} raio={26} alvos={livres.map((j) => ({ id: String(j), x: un(j).x, y: Y, nome: `glicose ${j + 1} do tronco` }))} mostrarLugares={false} rotulo="Ponta da cadeia: seis glicoses para prender como ramo" aoencaixar={prender}><rect x="-33" y="-11" width="66" height="22" rx="11" class="corte" />{#each Array(TAM) as _, i (i)}<circle cx={(i - 2.500) * PX} r="5" class="g ram" />{/each}</Peca>{/if}
    <Peca casa={{ x: 342, y: 262 }} w={64} h={56} raio={110} mostrarLugares={false} alvos={[{ id: 'e', x: 200, y: Y, nome: 'cadeia' }]} rotulo="Enzimas: soltar na cadeia" aoencaixar={soltar}>{#each [[-13, -8], [13, -4], [-2, 14]] as [x, y], i (i)}<path d={`M ${x} ${y} m 9 -5 a 9 9 0 1 0 0 10 l -6 -5 z`} class="enz" />{/each}</Peca>
  </svg>
  <p class="msg" role="status" aria-live="polite">
    {#if aviso}{aviso}
    {:else if rodada >= 0 && rodada < total}Cada enzima tira uma glicose por rodada, da ponta para dentro. Rodada {rodada}: {perdeu.s} soltas.
    {:else if rodada >= 0}{total} rodadas para soltar {META} glicoses, com {pontas} {pontas === 1 ? 'ponta' : 'pontas'}. {r < MAXR ? 'Recomponha, ponha mais um ramo e compare.' : 'A mesma quantidade de glicose sai muito mais depressa: é assim que o glicogênio atende um músculo com pressa.'}
    {:else if r}Cadeia {nomeR}. As glicoses são as mesmas {N}, agora com {pontas} pontas. Solte as enzimas, ou prenda mais um ramo.
    {:else}Solte as enzimas na cadeia reta e conte as rodadas. Depois arraste as seis glicoses da ponta para o meio do tronco: elas viram um ramo α(1→6).{/if}
  </p>
  <div class="linha">{#if rodada >= 0}<button type="button" class="recomecar" onclick={() => { clearInterval(relogio); rodada = -1; }}>Recompor a cadeia</button>{/if}<button type="button" class="recomecar" onclick={() => { clearInterval(relogio); ramos = []; rodada = -1; feitos = {}; aviso = ''; }}>Recomeçar</button></div>
</section>

<style>
  .linha { display: flex; gap: var(--espaco-2); flex-wrap: wrap; }
  .elo { stroke: var(--acidos); stroke-width: 3; } .elo.ramo { stroke: var(--elementos); }
  .g { fill: var(--acidos); stroke: var(--superficie); stroke-width: 1.2; } .g.ram { fill: var(--elementos); } .g.red { fill: var(--destaque); } .g.foi { opacity: 0.16; }
  .enz { fill: var(--redox); stroke: var(--superficie); stroke-width: 1.2; }
  .corte { fill: var(--elementos-suave); stroke: var(--destaque); stroke-width: 2; stroke-dasharray: 4 3; }
  .barra { fill: var(--redox); } .falta { stroke: var(--borda); stroke-width: 3; }
</style>

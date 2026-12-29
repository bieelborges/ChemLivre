<script lang="ts">
  // Cena 4: separar no quente, prender iniciadores no frio, copiar no morno. As cópias dobram; as fitas originais continuam sendo duas.
  import '../figura-viva/estilo.css';
  import Peca from '../figura-viva/Peca.svelte';
  import Alca from '../figura-viva/Alca.svelte';
  import { lim } from '../figura-viva/gesto';
  import { copias } from '../../lib/bioquimica-06-acidos-nucleicos';
  let { descricao }: { descricao: string } = $props();

  const B = [{ id: 'q', nome: 'quente', x: 66 }, { id: 'f', nome: 'frio', x: 180 }, { id: 'm', nome: 'morno', x: 294 }];
  let em = $state(-1), n = $state(0), erro = $state(''), salto = $state(3);
  // cada dúplex: [fita de cima, fita de baixo]; 'v' = velha (original), 'n' = nova
  let dup = $state<[string, string][]>([['v', 'v']]);
  const livre = $derived(n >= 3 && em === 2), ciclos = $derived(livre ? salto : n);
  function ir(id: string) {
    const k = B.findIndex((b) => b.id === id), certo = (em + 1) % 3;
    if (k !== certo) { erro = k === 1 ? 'Sem separar as fitas, os iniciadores não têm onde se prender. Antes, o quente.' : k === 2 ? 'A enzima só continua uma ponta que já existe. Antes, prenda os iniciadores no frio.' : 'Falta copiar. Leve ao morno.'; return; }
    erro = ''; em = k; if (k === 2) { dup = dup.flatMap(([a, b]) => [[a, 'n'], ['n', b]] as [string, string][]); n++; salto = n; }
  }
  const pares = $derived(dup.slice(0, 8)), sep = $derived(em === 0 || em === 1);
  const cols = $derived(pares.length > 4 ? 2 : 1), W = $derived(cols === 2 ? 142 : 220), dy = $derived(pares.length > 2 ? 32 : 46);
  const pos = $derived((k: number) => ({ x: cols === 2 ? 24 + (k % 2) * 170 : 70, y: 34 + Math.floor(k / cols) * dy }));
  const h = $derived(sep ? Math.min(11, dy / 3) : 4);
  const num = (x: number) => x.toLocaleString('pt-BR');
  const gx = (c: number) => 60 + (c / 30) * 250;
</script>

<section role="group" class="bloco fv" data-area="acidos" aria-label="Os ciclos da PCR">
  <svg viewBox="0 0 360 340" class="cena-svg" role="group" aria-label={descricao}>
    <rect x="14" y="12" width="332" height="140" rx="10" class="cuba" />
    {#if ciclos <= 3}{#each pares as d, k (k)}{@const p = pos(k)}
      {#each [0, 1] as f (f)}{@const y = p.y + (f ? h : -h)}<line x1={p.x} x2={p.x + W} y1={y} y2={y} class="fita" class:velha={d[f] === 'v'} class:nova={d[f] === 'n'} />
        {#if em === 1}<line x1={f ? p.x : p.x + W - W * 0.22} x2={f ? p.x + W * 0.22 : p.x + W} y1={y + (f ? -5 : 5)} y2={y + (f ? -5 : 5)} class="ini" />{/if}{/each}
      {#if !sep}{#each Array(9) as _, j (j)}<line x1={p.x + 6 + (j * (W - 12)) / 8} x2={p.x + 6 + (j * (W - 12)) / 8} y1={p.y - 3} y2={p.y + 3} class="dg" />{/each}{/if}{/each}
    {:else}{#each Array(Math.min(220, copias(ciclos))) as _, k (k)}<line x1={24 + (k % 22) * 14.4} x2={33 + (k % 22) * 14.4} y1={26 + Math.floor(k / 22) * 12} y2={26 + Math.floor(k / 22) * 12} class="fita mini" class:velha={k < 2} class:nova={k >= 2} />{/each}{/if}
    <text x="24" y="172" class="rot-b">ciclo {ciclos}</text><text x="336" y="172" text-anchor="end" class="rot-b">{num(copias(ciclos))} {ciclos ? 'cópias' : 'molécula'}</text>
    {#if livre}
      <path d="M 60 196 V 290 H 312" class="eixo" /><polyline points={`${gx(0)},288 ${gx(30)},198`} class="curva-e" /><circle cx={gx(salto)} cy={288 - salto * 3} r="9" class="alca" /><text x="66" y="206" class="rot">cópias, escala × 10</text><text x="312" y="308" text-anchor="end" class="rot">30 ciclos</text><text x="60" y="308" class="rot">0</text>
      <Alca x={gx(salto)} y={288 - salto * 3} rotulo="Número de ciclos" min={3} max={30} valor={salto} texto={`${salto} ciclos`} cursor="ew-resize" aomover={(p) => (salto = Math.round(lim(((p.x - 60) / 250) * 30, 3, 30)))} aoseta={(d) => (salto = lim(salto + d, 3, 30))} />
    {:else}
      {#each B as b, k (b.id)}<rect x={b.x - 42} y="248" width="84" height="56" rx="8" class={`bloc ${b.id}`} class:on={em === k} /><path d={`M ${b.x - 15} 248 v 20 l 15 16 l 15 -16 v -20`} class="furo" /><text x={b.x} y="324" text-anchor="middle" class="rot-b">{b.nome}</text>{/each}
      <Peca casa={em < 0 ? { x: 180, y: 206 } : { x: B[em].x, y: 252 }} raio={56} alvos={B.filter((_, k) => k !== em).map((b) => ({ id: b.id, x: b.x, y: 252, nome: `bloco ${b.nome}` }))} rotulo="Tubo da reação" aoencaixar={ir}><path d="M -13 -24 H 13 V 8 L 0 24 L -13 8 Z" class="tubo" /><path d="M -11 2 H 11 V 8 L 0 21 L -11 8 Z" class="liq" /></Peca>{/if}
  </svg>
  <p class="msg" role="status" aria-live="polite">
    {#if erro}{erro}
    {:else if livre && salto > 3}Depois de {salto} ciclos, {num(copias(salto))} cópias. {salto >= 20 ? 'A partir de uma única molécula. Por isso basta um fio de cabelo.' : 'Cada ciclo dobra. Continue.'}
    {:else if livre}Três ciclos: 8 moléculas, e só 2 fitas são as do começo, uma em cada molécula. Puxe a alça: quantas cópias haverá em 30 ciclos?
    {:else if em === 0}No quente, as fitas se separam. Agora, o frio.
    {:else if em === 1}No frio, os iniciadores se prendem às pontas. Agora, o morno.
    {:else if em === 2}A polimerase completou cada fita. Cada molécula tem uma fita velha e uma nova{n > 1 ? ' ou duas novas' : ''}. Repita o ciclo.
    {:else}Uma molécula de DNA, iniciadores, nucleotídeos e uma enzima que resiste ao calor. O tubo passa por três blocos. Por qual começar?{/if}
  </p>
  {#if em >= 0}<button type="button" class="recomecar" onclick={() => { em = -1; n = 0; erro = ''; dup = [['v', 'v']]; salto = 3; }}>Tubo novo</button>{/if}
</section>

<style>
  .cuba { fill: var(--superficie); stroke: var(--borda); } .fita { stroke-width: 4.4; stroke-linecap: round; } .mini { stroke-width: 3.4; } .velha { stroke: var(--texto); } .nova { stroke: var(--destaque); } .ini { stroke: var(--erro); stroke-width: 4; stroke-linecap: round; } .dg { stroke: var(--texto-secundario); stroke-width: 1.4; }
  .bloc { stroke: var(--texto); stroke-width: 1.6; } .on { stroke-width: 3.4; stroke: var(--destaque); } .q { fill: var(--erro-suave); } .f { fill: var(--destaque-suave); } .m { fill: var(--solidos-suave); } .furo { fill: var(--superficie); stroke: var(--texto-secundario); } .tubo { fill: var(--superficie); stroke: var(--texto); stroke-width: 2; } .liq { fill: var(--redox); opacity: 0.6; }
</style>

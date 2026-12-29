<script lang="ts">
  // Cena 2: aquecer DNA na cubeta. Abre primeiro nas regiões ricas em A–T; a absorbância em 260 nm sobe.
  import '../figura-viva/estilo.css';
  import Alca from '../figura-viva/Alca.svelte';
  import Peca from '../figura-viva/Peca.svelte';
  import { lim } from '../figura-viva/gesto';
  import { aberta, dados, Tm } from '../../lib/bioquimica-06-acidos-nucleicos';
  let { descricao }: { descricao: string } = $props();

  const AM = dados.amostras.itens, T0 = 55, T1 = 100;
  let id = $state('x'), T = $state(60), sal = $state(true), aposta = $state(75), visto = $state<Record<string, number>>({}), max = $state(60);
  const am = $derived(AM.find((a) => a.id === id)!), tm = $derived(Tm(am.gc, !sal)), f = $derived(aberta(T, tm)), chave = $derived(id + (sal ? '' : '−'));
  $effect(() => { if (f > 0.5 && !visto[chave]) visto = { ...visto, [chave]: tm }; });
  const N = 30, gcDe = $derived((k: number) => (Math.sin(k * 12.9898 + am.gc) * 43758.5453 % 1 + 1) % 1 < am.gc / 100);
  // facilidade de abrir: vizinhança rica em A–T e pontas abrem antes
  const ordem = $derived(Array.from({ length: N }, (_, k) => ({ k, d: [-2, -1, 0, 1, 2].reduce((s, j) => s + (gcDe(lim(k + j, 0, N - 1)) ? 1 : 0), 0) - (k < 3 || k > N - 4 ? 1.2 : 0) + k * 0.001 })).sort((a, b) => a.d - b.d).map((o) => o.k));
  const abertos = $derived(new Set(ordem.slice(0, Math.round(f * N))));
  const alt = $derived((k: number) => { const v = (j: number) => (j >= 0 && j < N && abertos.has(j) ? 1 : 0); return 7 + 11 * v(k) + 4 * (v(k - 1) + v(k + 1)) * v(k); });
  const xs = (k: number) => 30 + k * 10.3, fita = $derived((s: number) => Array.from({ length: N }, (_, k) => `${xs(k)},${54 + s * alt(k)}`).join(' '));
  const gx = (t: number) => 40 + ((t - T0) / (T1 - T0)) * 250, gy = (a: number) => 262 - a * 96, abs = (t: number) => 0.18 + 0.66 * aberta(t, tm);
  const curva = $derived(Array.from({ length: Math.max(2, Math.round((max - T0) * 2) + 1) }, (_, k) => T0 + k / 2).map((t) => `${gx(t)},${gy(abs(t))}`).join(' '));
  const n1 = (x: number) => x.toFixed(1).replace('.', ',');
  const novo = () => { T = 60; max = 60; };
  const muda = (t: number) => { T = lim(t, T0, T1); max = Math.max(max, T); };
</script>

<section role="group" class="bloco fv" data-area="acidos" aria-label="Derreter o DNA">
  <svg viewBox="0 0 360 366" class="cena-svg" role="group" aria-label={descricao}>
    <rect x="16" y="14" width="328" height="80" rx="8" class="cuba" />
    {#each Array(N) as _, k (k)}{#if !abertos.has(k)}<line x1={xs(k)} x2={xs(k)} y1="48" y2="60" class="deg" class:gc={gcDe(k)} />{/if}{/each}
    <polyline points={fita(-1)} class="esq" /><polyline points={fita(1)} class="esq nova" />
    <line x1="28" x2="28" y1="101" y2="114" class="deg" /><text x="36" y="112" class="rot">A–T</text><line x1="78" x2="78" y1="101" y2="114" class="deg gc" /><text x="86" y="112" class="rot">G–C</text><text x="282" y="112" text-anchor="end" class="rot-b">{am.gc}% G+C{sal ? '' : ', pouco sal'}</text>
    <!-- gráfico: a curva nasce com o aquecimento -->
    <path d="M 40 150 V 262 H 296" class="eixo" /><text x="44" y="146" class="rot">absorbância, 260 nm</text>{#each [60, 80, 100] as t (t)}<text x={gx(t)} y="278" text-anchor="middle" class="rot">{t} °C</text>{/each}
    <polyline points={curva} class="curva-e" /><circle cx={gx(T)} cy={gy(abs(T))} r="5" class="ponto" />
    <path d={`M ${gx(aposta)} 262 V 168 l 20 8 l -20 8`} class="band" />
    <Alca x={gx(aposta) + 6} y={176} w={48} h={44} rotulo="Bandeira: temperatura em que metade abre" min={T0} max={T1} valor={Math.round(aposta)} texto={`${Math.round(aposta)} graus`} cursor="ew-resize" aomover={(p) => (aposta = lim(T0 + ((p.x - 46) / 250) * 45, T0, T1))} aoseta={(d) => (aposta = lim(aposta + d, T0, T1))} />
    <!-- termômetro -->
    <rect x="318" y="134" width="13" height="136" rx="6.5" class="vidro-c" /><rect x="321" y={262 - ((T - T0) / 45) * 118} width="7" height={6 + ((T - T0) / 45) * 118} class="merc" /><path d={`M 315 ${262 - ((T - T0) / 45) * 118} l -11 -7 v 14 Z`} class="alca" /><text x="340" y="128" text-anchor="end" class="rot-b">{Math.round(T)} °C</text>
    <Alca x={314} y={262 - ((T - T0) / 45) * 118} rotulo="Temperatura" min={T0} max={T1} valor={Math.round(T)} texto={`${Math.round(T)} graus`} cursor="ns-resize" aomover={(p) => muda(T0 + ((262 - p.y) / 118) * 45)} aoseta={(d) => muda(T + d * 2)} />
    <!-- amostras -->
    {#each AM as a, k (a.id)}<text x={48 + k * 88} y="356" text-anchor="middle" class="rot">{a.nome}</text>{#if a.id !== id}<Peca casa={{ x: 48 + k * 88, y: 316 }} raio={90} alvos={[{ id: a.id, x: 180, y: 54, nome: 'cubeta' }]} rotulo={`DNA: ${a.nome}, ${a.gc}% de G+C`} aoencaixar={(q) => { id = q; novo(); }}><path d="M -11 -18 H 11 V 8 L 0 22 L -11 8 Z" class="tubo" /><text y="4" text-anchor="middle" class="bola-t">{a.gc}</text></Peca>{/if}{/each}
    <Peca casa={{ x: 318, y: 316 }} raio={90} alvos={[{ id: 's', x: 180, y: 54, nome: 'cubeta' }]} rotulo={sal ? 'Tampão com pouco sal' : 'Tampão com sal'} aoencaixar={() => { sal = !sal; novo(); }}><path d="M 0 -20 C 14 -2 16 6 12 13 A 14 14 0 0 1 -12 13 C -16 6 -14 -2 0 -20 Z" class="gota" /></Peca><text x="318" y="356" text-anchor="middle" class="rot">{sal ? 'pouco sal' : 'com sal'}</text>
  </svg>
  <p class="msg" role="status" aria-live="polite">
    {#if visto[chave] && T > tm - 1}Metade abriu em {n1(tm)} °C; sua bandeira está em {Math.round(aposta)}. {!sal ? 'Com pouco sal, 20 °C a menos: faltam cátions entre os fosfatos, que se repelem.' : Object.keys(visto).length < 2 ? 'Troque o DNA: com mais G+C, onde ele abre?' : 'Mais G+C, mais quente. Experimente trocar o tampão por um com pouco sal.'}
    {:else if f > 0.06}Abriu primeiro onde há mais A–T. As bases soltas da pilha absorvem mais ultravioleta.
    {:else}DNA com {am.gc}% de G+C. Finque a bandeira na temperatura em que você espera metade aberta e aqueça.{/if}
  </p>
</section>

<style>
  .cuba { fill: var(--destaque-suave); } .esq { fill: none; stroke: var(--texto-secundario); stroke-width: 3.6; stroke-linejoin: round; } .nova { stroke: var(--destaque); } .deg { stroke: var(--acidos); stroke-width: 3; opacity: 0.45; } .gc { stroke: var(--texto); opacity: 1; }
  .band { fill: var(--redox); stroke: var(--redox); stroke-width: 2; } .merc { fill: var(--erro); } .tubo { fill: var(--superficie); stroke: var(--texto); stroke-width: 1.8; } .gota { fill: var(--destaque-suave); stroke: var(--destaque); stroke-width: 1.8; }
</style>

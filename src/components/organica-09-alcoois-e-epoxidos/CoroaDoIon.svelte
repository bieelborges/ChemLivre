<script lang="ts">
  // Cena 6: esticar a coroa (4, 5 ou 6 oxigênios) para abraçar um cátion; encaixado, o sal passa ao tolueno.
  import '../figura-viva/estilo.css';
  import Alca from '../figura-viva/Alca.svelte';
  import Peca from '../figura-viva/Peca.svelte';
  import { lim } from '../figura-viva/gesto';
  import { dados, encaixe } from '../../lib/organica-09-alcoois-e-epoxidos';
  let { descricao }: { descricao: string } = $props();
  const IO = [{ id: 'Li', r: 11 }, { id: 'Na', r: 15 }, { id: 'K', r: 21 }], CX = 116, CY = 118;
  let n = $state(5), ion = $state(''), feitos = $state<string[]>([]), tenta = $state('');
  const RR = $derived([0, 0, 0, 0, 44, 53, 64][n]), fit = $derived(ion ? encaixe(ion, n) : 9), nome = $derived(dados.coroas.itens.find((c) => c.n === n)!.nome);
  const muda = (v: number) => { const k = lim(Math.round(v), 4, 6); if (k !== n) { n = k; ion = ''; tenta = ''; } };
  function poe(id: string) { tenta = id; const e = encaixe(id, n); ion = e < 0 ? '' : id; if (e === 0 && !feitos.includes(id)) feitos = [...feitos, id]; }
  const v = (i: number, r: number, m = 0) => { const a = ((i + m) * 2 * Math.PI) / n - Math.PI / 2; return { x: CX + r * Math.cos(a), y: CY + r * Math.sin(a) }; };
  const anel = $derived(Array.from({ length: n }, (_, i) => { const o = v(i, RR), a = v(i, RR + 15, 0.34), b = v(i, RR + 15, 0.66), q = v(i + 1, RR); return `M ${o.x} ${o.y} L ${a.x} ${a.y} L ${b.x} ${b.y} L ${q.x} ${q.y}`; }).join(' '));
  const ax = $derived(CX + RR + 24);
</script>

<section role="group" class="bloco fv" data-area="estrutura" aria-label="Uma coroa para cada íon">
  <svg viewBox="0 0 360 330" class="cena-svg" role="group" aria-label={descricao}>
    <path d={anel} class="cad" />{#each Array.from({ length: n }) as _, i (i)}{@const o = v(i, RR)}<circle cx={o.x} cy={o.y} r="11" class="oo" /><text x={o.x} y={o.y + 4.5} text-anchor="middle" class="bola-t">O</text>{/each}
    {#if ion}{@const q = IO.find((x) => x.id === ion)!}<g class:solta={fit > 0}><circle cx={CX} cy={CY} r={q.r} class="ion" /><text x={CX} y={CY + 5} text-anchor="middle" class="bola-t">{ion}⁺</text></g>{:else}<circle cx={CX} cy={CY} r="10" class="vaga" />{/if}
    <text x={CX} y="24" text-anchor="middle" class="rot-b">{nome}</text><path d={`M ${ax - 5} ${CY - 8} l 12 8 l -12 8 Z`} class="alca" />
    <Alca x={ax} y={CY} w={48} h={60} rotulo="Tamanho da coroa" min={4} max={6} valor={n} texto={`${n} oxigênios, ${nome}`} cursor="ew-resize" aomover={(p) => muda(4 + (p.x - 24 - CX - 40) / 11)} aoseta={(d) => muda(n + d)} />
    <!-- frasco de tolueno -->
    <path d="M 270 40 V 78 L 236 168 Q 232 184 250 184 H 318 Q 336 184 332 168 L 298 78 V 40 Z" class="frasco" /><path d="M 254 124 H 314 L 330 170 Q 333 182 318 182 H 250 Q 235 182 238 170 Z" class="tol" class:roxo={fit === 0} />{#if fit !== 0}<path d="M 262 180 l 8 -8 l 8 8 Z M 282 180 l 7 -7 l 7 7 Z M 298 180 l 6 -6 l 6 6 Z" class="sal" />{/if}<text x="284" y="206" text-anchor="middle" class="rot">permanganato</text><text x="284" y="224" text-anchor="middle" class="rot">em tolueno</text>
    {#each IO as q, i (q.id)}<Peca casa={{ x: 60 + i * 84, y: 276 }} w={58} h={58} raio={56} alvos={[{ id: q.id, x: CX, y: CY, nome: 'centro da coroa' }]} rotulo={`Íon ${q.id}`} aoencaixar={poe}><circle r={q.r} class="ion" /><text y="5" text-anchor="middle" class="bola-t">{q.id}⁺</text></Peca>{/each}
  </svg>
  <p class="msg" role="status" aria-live="polite">
    {#if feitos.length === 3}Três íons, três coroas: 12-coroa-4 para o lítio, 15-coroa-5 para o sódio, 18-coroa-6 para o potássio.
    {:else if fit === 0}Encaixe justo: os oxigênios abraçam o {ion}⁺, e por fora a coroa parece óleo. O sal se dissolve no tolueno, com o ânion quase nu. Ache a coroa dos outros íons.
    {:else if fit === 1}O {ion}⁺ fica dançando lá dentro: poucos oxigênios o tocam de verdade. Encolha a coroa.
    {:else if tenta}O {tenta}⁺ não entra. Estique a coroa.
    {:else}Sal não se dissolve em tolueno. Vista o íon com oxigênios por dentro e carbonos por fora: ajuste a coroa e ponha um íon no centro.{/if}
  </p>
</section>

<style>
  .cad { fill: none; stroke: var(--texto); stroke-width: 2.6; stroke-linejoin: round; } .oo { fill: var(--erro-suave); stroke: var(--erro); stroke-width: 2; } .ion { fill: var(--redox-suave); stroke: var(--redox); stroke-width: 2.4; } .solta { opacity: 0.75; } .solta circle { stroke-dasharray: 4 3; } .vaga { fill: none; stroke: var(--texto-secundario); stroke-width: 1.6; stroke-dasharray: 4 4; } .frasco { fill: var(--superficie); stroke: var(--texto); stroke-width: 2.4; stroke-linejoin: round; } .tol { fill: var(--aviso-suave); } .tol.roxo { fill: var(--redox); } .sal { fill: var(--redox); }
</style>

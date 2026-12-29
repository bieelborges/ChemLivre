<script lang="ts">
  // Cena 2: o vizinho do CH3 puxa elétrons, a nuvem em volta dos hidrogênios afina e o sinal anda para a esquerda.
  import '../figura-viva/estilo.css';
  import Peca from '../figura-viva/Peca.svelte';
  let { descricao }: { descricao: string } = $props();
  // Faixas de McMurry, 7ª ed., p. 458, Tabela 13.3.
  const V = [{ t: 'C', n: 'carbono', a: 0.7, b: 1.3 }, { t: 'C=O', n: 'carbonila', a: 2.0, b: 2.4 }, { t: 'Cl', n: 'halogênio', a: 2.5, b: 4.0 }, { t: 'O', n: 'oxigênio', a: 3.3, b: 4.5 }], X = (d: number) => 336 - d * 62, PX = (i: number) => 54 + i * 84, br = (x: number) => x.toFixed(1).replace('.', ',');
  const COR = ['var(--destaque)', 'var(--acidos)', 'var(--redox)', 'var(--erro)'];
  let v = $state(-1), vis = $state<number[]>([]);
  const meio = $derived(v < 0 ? 0 : (V[v].a + V[v].b) / 2), r = $derived(52 - meio * 7.4);
  const poe = (i: number) => { v = i; if (!vis.includes(i)) vis = [...vis, i]; };
</script>

<section role="group" class="bloco fv" data-area="estrutura" aria-label="O vizinho guloso">
  <svg viewBox="0 0 360 330" class="cena-svg" role="group" aria-label={descricao}>
    <circle cx="120" cy="74" r={r} class="nuvem" /><path d="M 120 74 L 92 46 M 120 74 L 88 84 M 120 74 L 122 114" class="lig" /><path d="M 120 74 H 214" class="lig" />{#each [[92, 46], [88, 84], [122, 114]] as [x, y] (x)}<circle cx={x} cy={y} r="11" class="h" /><text {x} y={y + 5} text-anchor="middle" class="ht">H</text>{/each}<circle cx="120" cy="74" r="15" class="c" /><text x="120" y="80" text-anchor="middle" class="rot-b">C</text>
    {#if v >= 0}{#if v > 0}<path d="M 150 60 H 186 m -8 -6 l 8 6 l -8 6" class="puxa" style={`stroke-width: ${1.4 + meio}`} />{/if}<circle cx="232" cy="74" r="25" class="viz" style={`--c: ${COR[v]}`} /><text x="232" y="80" text-anchor="middle" class="rot-b">{V[v].t}</text>{:else}<circle cx="232" cy="74" r="25" class="lugar" />{/if}
    <path d="M 24 202 H 344" class="eixo" />{#each [0, 1, 2, 3, 4, 5] as d (d)}<path d={`M ${X(d)} 198 v 8`} class="eixo" /><text x={X(d)} y="222" text-anchor="middle" class="rot">{d}</text>{/each}<text x="4" y="206" class="rot">δ</text>
    {#each vis as i (i)}<rect x={X(V[i].b)} y={i === 2 ? 178 : 188} width={X(V[i].a) - X(V[i].b)} height="8" rx="4" class="fx" style={`--c: ${COR[i]}`} />{/each}{#if v >= 0}<g class="sinal" style={`transform: translateX(${X(meio)}px)`}><path d="M 0 198 V 150" /></g>{/if}
    {#each V as q, i (q.t)}{#if v !== i}<Peca casa={{ x: PX(i), y: 268 }} w={62} h={58} raio={90} mostrarLugares={false} alvos={[{ id: 'v', x: 232, y: 74, nome: 'vizinho do CH₃' }]} rotulo={`Vizinho: ${q.n}`} aoencaixar={() => poe(i)}><circle r="25" class="viz" style={`--c: ${COR[i]}`} /><text y="6" text-anchor="middle" class="rot-b">{q.t}</text></Peca>{/if}<text x={PX(i)} y="314" text-anchor="middle" class="rot">{q.n}</text>{/each}
  </svg>
  <p class="msg" role="status" aria-live="polite">
    {#if vis.length === 4}Quanto mais o vizinho puxa elétrons, mais exposto fica o hidrogênio e mais à esquerda sai o sinal.
    {:else if v >= 0}Vizinho {V[v].n}: δ entre {br(V[v].a)} e {br(V[v].b)}. {v === 0 ? 'Nuvem larga, hidrogênios protegidos.' : 'A nuvem afinou em volta dos hidrogênios.'} Troque o vizinho.
    {:else}Um CH₃ à espera de vizinho. Qual deles levará o sinal mais para a esquerda? Aposte e arraste.{/if}
  </p>
</section>

<style>
  .nuvem { fill: var(--destaque-suave); stroke: var(--destaque); stroke-width: 1.6; transition: r 0.5s; } .h { fill: var(--superficie); stroke: var(--texto); stroke-width: 1.8; } .ht { fill: var(--texto); font-size: 13px; font-weight: 700; } .c { fill: var(--superficie); stroke: var(--texto-secundario); stroke-width: 2; } .viz { fill: var(--superficie); stroke: var(--c); stroke-width: 4; } .puxa { fill: none; stroke: var(--erro); } .fx { fill: var(--c); } .sinal { stroke: var(--texto); stroke-width: 4; transition: transform 0.5s; } @media (prefers-reduced-motion: reduce) { .sinal, .nuvem { transition: none; } }
</style>

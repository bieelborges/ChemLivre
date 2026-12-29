<script lang="ts">
  // Cena 6: três garrafas e um funil. O ponto do triângulo anda para o canto da garrafa usada; o ácido apaga a divisa entre as camadas.
  import '../figura-viva/estilo.css';
  import Peca from '../figura-viva/Peca.svelte';
  import { DOMO, amarracao, misturar, ternario, xy, type Comp } from '../../lib/fisico-quimica-06-diagramas';
  let { descricao }: { descricao: string } = $props();

  const G = [{ id: 'acido', nome: 'ácido acético', curto: 'ácido', x: 44 }, { id: 'agua', nome: 'água', curto: 'água', x: 112 }, { id: 'ester', nome: 'acetato de etila', curto: 'acetato', x: 316 }];
  let g = $state<Comp>([0, 20, 20]), rastro = $state<Comp[]>([[0, 0.5, 0.5]]);
  const m = $derived(misturar(g)), r = $derived(ternario(m)), total = $derived(g[0] + g[1] + g[2]);
  function verter(id: string) { if (total > 95) return; const k = G.findIndex((q) => q.id === id); g = g.map((q, i) => q + (i === k ? 5 : 0)) as Comp; rastro = [...rastro.slice(-14), misturar(g)]; }
  const recomecar = () => { g = [0, 20, 20]; rastro = [[0, 0.5, 0.5]]; };
  // funil: a altura acompanha a massa; a divisa, a alavanca
  const alt = $derived(30 + total * 1.05), y0 = $derived(236 - alt), yi = $derived(y0 + alt * (1 - (r.massaAq ?? 1)));
  const meia = (y: number) => (y > 196 ? 34 * (1 - (y - 196) / 44) + 4 : 40);
  const forma = (a: number, b: number) => { const n = 8, L: string[] = [], R: string[] = []; for (let i = 0; i <= n; i++) { const y = a + ((b - a) * i) / n; L.push(`${214 - meia(y)},${y}`); R.unshift(`${214 + meia(y)},${y}`); } return [...L, ...R].join(' '); };
  const p = (c: Comp) => { const [x, y] = xy(c); return [18 + x * 184, 176 - y * 184]; };
  const cor = (c: Comp) => `color-mix(in srgb, var(--solidos-suave) ${Math.round(c[2] * 100)}%, var(--destaque-suave))`;
  const pc = (v: number) => Math.round(v * 100);
</script>

<section role="group" class="bloco fv" data-area="solidos" aria-label="Três líquidos num triângulo">
  <div class="par">
    <svg viewBox="0 0 360 300" class="cena-svg" role="group" aria-label={descricao}>
      <path d="M 206 40 V 70 Q 174 80 174 110 V 196 L 210 242 V 276 M 222 40 V 70 Q 254 80 254 110 V 196 L 218 242 V 276" class="vidro-c" /><rect x="198" y="250" width="32" height="8" rx="4" class="torneira" />
      {#if r.fases === 2}<polygon points={forma(y0, yi)} style={`fill:${cor(r.org!)}`} /><polygon points={forma(yi, 238)} style={`fill:${cor(r.aq!)}`} /><line x1={214 - meia(yi)} x2={214 + meia(yi)} y1={yi} y2={yi} class="lig" />
        <text x="214" y={Math.min(yi - 6, (y0 + yi) / 2 + 4)} text-anchor="middle" class="rot-b">acetato</text><text x="214" y={(yi + 226) / 2 + 2} text-anchor="middle" class="rot-b">água</text>
      {:else}<polygon points={forma(y0, 238)} style={`fill:${cor(m)}`} /><text x="214" y={(y0 + 230) / 2} text-anchor="middle" class="rot-b">uma só</text>{/if}
      {#each G as q, k (q.id)}<text x={q.x} y="284" text-anchor="middle" class="rot">{q.curto}</text><text x={q.x} y="299" text-anchor="middle" class="rot-b">{g[k]} g</text>{/each}
      {#each G as q (q.id)}
        <Peca casa={{ x: q.x, y: 226 }} w={52} h={86} raio={90} alvos={[{ id: q.id, x: 214, y: 20, nome: 'boca do funil' }]} rotulo={`Garrafa de ${q.nome}`} aoencaixar={verter}><path d="M -8 -40 V -22 Q -24 -16 -24 0 V 36 Q -24 40 -20 40 H 20 Q 24 40 24 36 V 0 Q 24 -16 8 -22 V -40 Z" class={`garrafa ${q.id}`} /></Peca>
      {/each}
    </svg>
    <svg viewBox="0 0 220 214" class="cena-svg grafico" role="img" aria-label={`Triângulo de composições: ${pc(m[0])}% de ácido, ${pc(m[1])}% de água e ${pc(m[2])}% de acetato.`}>
      <polygon points={[[1, 0, 0], [0, 1, 0], [0, 0, 1]].map((c) => p(c as Comp).join(',')).join(' ')} class="tri" /><polygon points={DOMO.map((c) => p(c).join(',')).join(' ')} class="domo" />
      {#each [0.04, 0.09, 0.14] as a (a)}{@const [u, w] = amarracao(a).map(p)}<line x1={u[0]} y1={u[1]} x2={w[0]} y2={w[1]} class="amarra" />{/each}
      {#if r.fases === 2}{@const u = p(r.aq!)}{@const w = p(r.org!)}<line x1={u[0]} y1={u[1]} x2={w[0]} y2={w[1]} class="lig" />{/if}
      <polyline points={rastro.map((c) => p(c).join(',')).join(' ')} class="rastro" /><circle cx={p(m)[0]} cy={p(m)[1]} r="5" class="ponto" />
      <text x="110" y="12" text-anchor="middle" class="rot">ácido</text><text x="4" y="192" class="rot">água</text><text x="216" y="192" text-anchor="end" class="rot">acetato</text>
      <text x="110" y="209" text-anchor="middle" class="rot-b">{pc(m[0])}% ácido</text>
    </svg>
  </div>
  <p class="msg" role="status" aria-live="polite">
    {#if g[0] === 0 && r.fases === 2}Água e acetato de etila quase não se misturam. Verta ácido acético aos poucos. Quanto você acha que falta para as camadas virarem uma?
    {:else if r.fases === 2}{pc(m[0])}% de ácido, e ele se reparte: {pc(r.aq![0])}% na camada de água, {pc(r.org![0])}% na de acetato. O ponto está sobre uma linha que liga as duas camadas.
    {:else if g[0] === 0}Uma camada só: tudo coube no líquido que está em excesso.
    {:else}Uma camada só, com {pc(m[0])}% de ácido: o ponto saiu da região de duas fases. Verta água ou acetato e veja o ponto andar para o canto da garrafa.{/if}
    {total > 95 ? ' O funil está cheio.' : ''}
  </p>
  <button type="button" class="recomecar" onclick={recomecar}>Recomeçar</button>
</section>

<style>
  .torneira { fill: var(--texto-secundario); } .garrafa { stroke: var(--texto); stroke-width: 1.8; } .acido { fill: var(--acidos-suave); } .agua { fill: var(--destaque-suave); } .ester { fill: var(--solidos-suave); }
  .tri { fill: none; stroke: var(--texto-secundario); stroke-width: 1.4; } .domo { fill: var(--solidos-suave); stroke: var(--solidos); stroke-width: 1.8; } .amarra { stroke: var(--solidos); stroke-width: 0.9; } .rastro { fill: none; stroke: var(--destaque); stroke-width: 1.4; stroke-dasharray: 3 3; }
</style>

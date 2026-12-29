<script lang="ts">
  // Cena 4: palpite de pH para seis líquidos numa régua; depois o medidor mostra o valor.
  import '../figura-viva/estilo.css';
  import Alca from '../figura-viva/Alca.svelte';
  import { lim } from '../figura-viva/gesto';
  import { dados } from '../../lib/quimica-geral-10-equilibrio-e-ph';
  let { descricao }: { descricao: string } = $props();
  const ORD = ['leite', 'limao', 'sangue', 'amoniaco', 'agua', 'urina'], I = ORD.map((id) => dados.liquidos.itens.find((q) => q.id === id)!), X = (p: number) => 28 + (p / 14) * 304;
  let g = $state<number[]>(I.map(() => 7)), mex = $state<boolean[]>(I.map(() => false)), med = $state(false);
  const n = $derived(mex.filter(Boolean).length), perto = $derived(I.filter((q, i) => Math.abs(q.pH - g[i]) <= 1).length), pior = $derived(I.reduce((m, q, i) => (Math.abs(q.pH - g[i]) > Math.abs(I[m].pH - g[m]) ? i : m), 0)), n1 = (x: number) => x.toFixed(1).replace('.', ',');
  const muda = (i: number, v: number) => { if (med) return; g[i] = lim(Math.round(v * 2) / 2, 0, 14); mex[i] = true; };
  const esq = (i: number) => (med ? I[i].pH >= 7 : g[i] >= 7); // nome do lado livre
  const cor = (p: number) => (p < 7 ? `color-mix(in srgb, var(--erro) ${Math.round(((7 - p) / 7) * 100)}%, var(--acidos))` : `color-mix(in srgb, var(--redox) ${Math.round(((p - 7) / 7) * 100)}%, var(--acidos))`);
</script>

<section role="group" class="bloco fv" data-area="solidos" aria-label="Seis líquidos na régua">
  <svg viewBox="0 0 360 330" class="cena-svg" role="group" aria-label={descricao}>
    {#each Array.from({ length: 14 }) as _, p (p)}<rect x={X(p)} y="24" width={304 / 14 + 0.5} height="16" style={`fill:${cor(p + 0.5)}`} />{/each}{#each [0, 2, 4, 6, 8, 10, 12, 14] as p (p)}<text x={X(p)} y="17" text-anchor="middle" class="rot">{p}</text>{/each}<path d={`M ${X(7)} 42 V 322`} class="guia-c" />
    {#each I as q, i (q.id)}{@const y = 74 + i * 46}<path d={`M 28 ${y} H 332`} class="eixo" /><text x={esq(i) ? 28 : 332} y={y - 10} text-anchor={esq(i) ? 'start' : 'end'} class="rot-b">{q.nome}</text>
      {#if med}<path d={`M ${X(g[i])} ${y} H ${X(q.pH)}`} class="erro" /><circle cx={X(q.pH)} cy={y} r="14" style={`fill:${cor(q.pH)}`} class="real" /><text x={X(q.pH)} y={y + 4} text-anchor="middle" class="vv">{n1(q.pH)}</text>{/if}
      <path d={`M ${X(g[i]) - 9} ${y - 13} h 18 l -2 24 q -7 5 -14 0 Z`} class="copo" class:pal={med} class:ok={mex[i]} />{#if !med}<Alca x={X(g[i])} y={y} w={52} h={44} rotulo={q.nome} min={0} max={14} valor={g[i]} texto={`palpite pH ${n1(g[i])}`} cursor="ew-resize" aomover={(p) => muda(i, ((p.x - 28) / 304) * 14)} aoseta={(d) => muda(i, g[i] + d * 0.5)} />{/if}{/each}
  </svg>
  <p class="msg" role="status" aria-live="polite">
    {#if med}{perto} de 6 a menos de uma unidade. {perto === 6 ? 'Olho de químico!' : `Maior surpresa: ${I[pior].nome}, pH ${n1(I[pior].pH)}.`} Cada unidade vale dez vezes: o limão tem cerca de 50 mil vezes mais H₃O⁺ que a água.
    {:else if n}{n} de 6 com palpite. {n === 6 ? 'Agora meça.' : 'Leve os outros copos para onde acha que ficam.'}
    {:else}Todos começam no meio, em pH 7. Leve cada copo para onde você acha que ele fica: ácido à esquerda, básico à direita.{/if}
  </p>
  {#if med}<button type="button" class="recomecar" onclick={() => { med = false; g = I.map(() => 7); mex = I.map(() => false); }}>Recomeçar</button>{:else if n}<button type="button" class="recomecar" onclick={() => (med = true)}>Medir</button>{/if}
</section>

<style>
  .copo { fill: var(--superficie); stroke: var(--texto-secundario); stroke-width: 2.2; } .copo.ok { fill: var(--destaque-suave); stroke: var(--destaque); } .copo.pal { opacity: 0.45; } .real { stroke: var(--texto); stroke-width: 1.8; } .vv { font-size: 11px; font-weight: 700; fill: var(--superficie); } .erro { stroke: var(--aviso); stroke-width: 4; }
</style>

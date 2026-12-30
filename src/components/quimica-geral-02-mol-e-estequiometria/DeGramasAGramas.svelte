<script lang="ts">
  // Cena 5: duas balanças ligadas pela equação. Puxe qualquer dos montes; os sacos de 1 mol no meio fazem a ponte.
  import '../figura-viva/estilo.css';
  import Alca from '../figura-viva/Alca.svelte';
  import { lim } from '../figura-viva/gesto';
  import { REACOES, equacaoTexto, formulaParaTexto, massaMolarDe } from '../../lib/quimica-geral-02-mol-e-estequiometria';
  import { fmt } from '../fisico-quimica-01-gases-reais/grafico';
  let { descricao }: { descricao: string } = $props();
  const LISTA = [{ id: 'amonia', b: 0, max: 3 }, { id: 'agua', b: 0, max: 4 }, { id: 'ferro', b: 0, max: 3 }, { id: 'propano', b: 0, max: 2 }];
  let k = $state(0), n = $state(0.5), lado = $state(0);
  const L = $derived(LISTA[k]!), r = $derived(REACOES.find((q) => q.id === L.id)!), A = $derived(r.reagentes[0]!), B = $derived(r.produtos[L.b]!), raz = $derived(B.coef / A.coef);
  const q = $derived([{ e: A, n, x: 74 }, { e: B, n: n * raz, x: 326 }]), alt = (v: number, i: number) => 6 + (v / (L.max * (i ? raz : 1))) * 84;
  const ir = (v: number, i: number) => { let m = lim(i ? v / raz : v, 0, L.max); for (const z of [0.5, 1, 1.5, 2, 3]) if (Math.abs(m - z) < 0.04) m = z; n = m; lado = i; };
  const saco = (v: number, j: number) => lim(v - j, 0, 1);
  const pos = (j: number, tot: number) => ({ x: (j % (tot > 6 ? 4 : 3)) * 27, y: Math.floor(j / (tot > 6 ? 4 : 3)) * 30 });
</script>

<section role="group" class="bloco fv" data-area="solidos" aria-label="De gramas a gramas">
  <svg viewBox="0 0 400 356" class="cena-svg" role="group" aria-label={descricao}>
    <text x="200" y="18" text-anchor="middle" class="simb">{equacaoTexto(r)}</text>
    {#each q as p, i (i)}{@const h = alt(p.n, i)}{@const M = massaMolarDe(p.e.formula)}
      <path d={`M ${p.x - 52} 150 Q ${p.x - 24} ${150 - h * 0.5} ${p.x} ${150 - h} Q ${p.x + 24} ${150 - h * 0.5} ${p.x + 52} 150 Z`} class={i ? 'monte b' : 'monte'} />
      <rect x={p.x - 62} y="150" width="124" height="7" rx="3" class="pratoB" /><path d={`M ${p.x - 48} 157 H ${p.x + 48} L ${p.x + 56} 190 H ${p.x - 56} Z`} class="corpo" /><text x={p.x} y="180" text-anchor="middle" class="simb">{fmt(p.n * M, 1)} g</text>
      <circle cx={p.x} cy={150 - h} r="11" class="alca" /><text x={p.x} y="38" text-anchor="middle" class="rot-b">{formulaParaTexto(p.e.formula)}</text>
      <Alca x={p.x} y={150 - h} rotulo={`Monte de ${formulaParaTexto(p.e.formula)}`} min={0} max={Math.round(L.max * (i ? raz : 1) * M)} valor={Math.round(p.n * M)} texto={`${fmt(p.n * M, 1)} gramas, ${fmt(p.n, 2)} mol`} cursor="ns-resize" aomover={(z) => ir(((150 - z.y - 6) / 84) * L.max * (i ? raz : 1), i)} aoseta={(d) => ir(p.n + d * 0.1 * (i ? raz : 1), i)} />
      <!-- sacos de 1 mol -->
      {@const tot = Math.round(L.max * (i ? raz : 1))}{#each Array(Math.ceil(tot)) as _, j (j)}{@const z = pos(j, tot)}{@const s = saco(p.n, j)}<g transform={`translate(${(i ? 330 : 70) - (tot > 6 ? 52 : 38) + z.x} ${252 + z.y})`}><rect y={24 * (1 - s)} width="22" height={24 * s} rx="3" class={i ? 'ench b' : 'ench'} /><rect width="22" height="24" rx="5" class="saco" /></g>{/each}
      <path d={i ? `M ${p.x} 240 V 200 m -5 9 l 5 -9 l 5 9` : `M ${p.x} 200 V 240 m -5 -9 l 5 9 l 5 -9`} class="fluxo" /><text x={i ? p.x - 10 : p.x + 10} y="222" text-anchor={i ? 'end' : 'start'} class="rot">{i ? '×' : '÷'} {fmt(M, 1)} g/mol</text>
      <text x={p.x} y="334" text-anchor="middle" class="rot-b">{fmt(p.n, 2)} mol</text>{/each}
    <path d="M 142 282 H 252 m -9 -5 l 9 5 l -9 5" class="fluxo" /><text x="197" y="272" text-anchor="middle" class="simb">{A.coef} : {B.coef}</text><text x="197" y="302" text-anchor="middle" class="rot">sacos de 1 mol</text>
  </svg>
  <p class="msg" role="status" aria-live="polite">
    {#if n < 0.02}Balanças vazias. Puxe um dos montes.
    {:else if lado}Ao contrário também funciona: para obter {fmt(n * raz * massaMolarDe(B.formula), 1)} g de {formulaParaTexto(B.formula)}, você precisa de {fmt(n * massaMolarDe(A.formula), 1)} g de {formulaParaTexto(A.formula)}.
    {:else}{fmt(n * massaMolarDe(A.formula), 1)} g de {formulaParaTexto(A.formula)} são {fmt(n, 2)} mol. Cada {A.coef > 1 ? `${A.coef} sacos viram` : 'saco vira'} {B.coef}, e a balança da direita marca {fmt(n * raz * massaMolarDe(B.formula), 1)} g. Agora puxe o monte da direita.{/if}
  </p>
  <button type="button" class="recomecar" onclick={() => { k = (k + 1) % LISTA.length; n = 0.5; lado = 0; }}>Trocar a reação</button>
</section>

<style>
  .monte { fill: var(--destaque-suave); stroke: var(--destaque); stroke-width: 2; } .monte.b { fill: var(--solidos-suave); stroke: var(--solidos); } .pratoB { fill: var(--texto-secundario); } .corpo { fill: var(--superficie); stroke: var(--texto-secundario); stroke-width: 2; stroke-linejoin: round; }
  .saco { fill: none; stroke: var(--texto); stroke-width: 1.8; } .ench { fill: var(--destaque); } .ench.b { fill: var(--solidos); } .fluxo { fill: none; stroke: var(--texto-secundario); stroke-width: 2.4; }
</style>

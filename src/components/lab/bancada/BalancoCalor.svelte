<script lang="ts">
  // ============================================================
  // BalancoCalor.svelte — a conta do ΔH montada no desenho: tocar na água e no copo soma o calor de cada um;
  // tocar num béquer divide pelos mols dele. O resultado muda na hora.
  // ============================================================
  import { fmt } from '../../../lab/formato';
  import { MC, MOL_ACIDO, MOL_BASE } from '../../../lab/modelos/calorimetria';
  import { nomeDe, type BancadaCalorimetria } from '../../../lab/motor/calorimetria.svelte';
  let { b }: { b: BancadaCalorimetria } = $props();
  const a = $derived(b.acidoDaConta);
  const dT = $derived(a ? b.dT(a)! : 0);
  const C = $derived(b.C ?? 0);
  const qAgua = $derived((2 * MC * dT) / 1000), qCopo = $derived((C * dT) / 1000);
  const q = $derived((b.comAgua ? qAgua : 0) + (b.comCopo ? qCopo : 0));
  const alt = (kJ: number) => kJ * 40;
  const toque = (fn: () => void) => ({
    onclick: fn,
    onkeydown: (e: KeyboardEvent) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); fn(); } },
  });
</script>

{#if !a}
  <p class="legenda">A conta abre quando você ler o ΔT de uma neutralização.</p>
{:else}
  <div class="balanco">
    <svg viewBox="0 0 320 168" role="group" aria-label="Conta do calor">
      <text class="t" x="52" y="12" text-anchor="middle">recebeu calor</text>
      <text class="t" x="156" y="12" text-anchor="middle">soma</text>
      <text class="t" x="264" y="12" text-anchor="middle">mols que reagiram</text>
      <!-- copo e água -->
      <g class="toque copo" class:sim={b.comCopo} role="button" tabindex="0" aria-pressed={b.comCopo} aria-label={`Copo: ${fmt(qCopo, 2)} quilojoules`} {...toque(() => b.alternarParte('copo'))}>
        <rect class="area" x="4" y="24" width="96" height="142" />
        <path d="M14,34 L26,146 H78 L90,34 H78 L68,136 H36 L26,34 Z" />
        <text class="t" x="52" y="162" text-anchor="middle">copo</text>
      </g>
      <g class="toque agua" class:sim={b.comAgua} role="button" tabindex="0" aria-pressed={b.comAgua} aria-label={`Água: ${fmt(qAgua, 2)} quilojoules`} {...toque(() => b.alternarParte('agua'))}>
        <path d="M30,72 L36.4,134 H67.6 L74,72 Z" />
        <text class="dentro" x="52" y="106" text-anchor="middle">água</text>
      </g>
      <!-- barra -->
      <line class="eixo" x1="126" x2="186" y1="146" y2="146" />
      {#if b.comAgua}<rect class="bagua" x="134" width="44" y={146 - alt(qAgua)} height={alt(qAgua)} /><text class="dentro" x="156" y={150 - alt(qAgua) / 2} text-anchor="middle">{fmt(qAgua, 2)}</text>{/if}
      {#if b.comCopo}<rect class="bcopo" x="134" width="44" y={146 - alt(q)} height={alt(qCopo)} /><text class="t" x="182" y={150 - alt(q) + alt(qCopo) / 2}>{fmt(qCopo, 2)}</text>{/if}
      <text class="t" x="156" y="162" text-anchor="middle">{fmt(q, 2)} kJ</text>
      <!-- béqueres -->
      {#each [{ id: 'base', x: 238, nome: 'NaOH', n: MOL_BASE }, { id: 'acido', x: 291, nome: a === 'hac' ? 'acético' : nomeDe(a), n: MOL_ACIDO }] as const as r}
        <g class="toque beq" class:sim={b.divisor === r.id} role="button" tabindex="0" aria-pressed={b.divisor === r.id} aria-label={`Dividir por ${fmt(r.n, 4)} mol de ${r.nome}`} {...toque(() => b.dividirPor(r.id))}>
          <rect class="area" x={r.x - 28} y="50" width="56" height="106" />
          <path d={`M${r.x - 20},62 V134 Q${r.x - 20},140 ${r.x - 14},140 H${r.x + 14} Q${r.x + 20},140 ${r.x + 20},134 V62`} />
          <path class="liq" d={`M${r.x - 18},96 V134 Q${r.x - 18},138 ${r.x - 14},138 H${r.x + 14} Q${r.x + 18},138 ${r.x + 18},134 V96 Z`} />
          <text class="t" x={r.x} y="46" text-anchor="middle">{r.nome}</text>
          <text class="n" x={r.x} y="156" text-anchor="middle">{fmt(r.n, 4)}</text>
        </g>
      {/each}
    </svg>
    <p class="mono" role="status">ΔH = {b.dHMontado === null ? '− calor ÷ mols' : `−${fmt(q, 2)} ÷ ${fmt(b.divisor === 'base' ? MOL_BASE : MOL_ACIDO, 4)} = ${fmt(b.dHMontado, 1)} kJ/mol`}</p>
    <p class="legenda">ΔT = {fmt(dT, 2)} °C · água: {fmt(2 * MC, 0)} J/K · copo: {fmt(C, 0)} J/K.</p>
    {#if !b.contaFeita}<button type="button" class="botao botao-principal" onclick={() => b.fecharConta()}>Fechar a conta</button>{/if}
  </div>
{/if}

<style>
  .balanco { display: grid; gap: var(--espaco-1); justify-items: start; }
  .balanco p { margin: 0; }
  svg { display: block; width: 100%; height: auto; }
  .t, .n, .dentro { fill: var(--texto); font-family: var(--fonte-mono); font-size: 11px; }
  .eixo { stroke: var(--texto-secundario); stroke-width: 1.4; }
  .toque { cursor: pointer; }
  .toque path { fill: var(--superficie); stroke: var(--texto-secundario); stroke-width: 1.6; stroke-dasharray: 4 3; }
  .toque.sim path { stroke-dasharray: none; stroke: var(--destaque); stroke-width: 2.4; }
  .agua.sim path, .bagua { fill: var(--destaque-suave); }
  .copo.sim path, .bcopo { fill: var(--aviso-suave); }
  .copo.sim path { stroke: var(--aviso); }
  .bagua { stroke: var(--destaque); }
  .bcopo { stroke: var(--aviso); }
  .area { fill: transparent; stroke: none; }
  .beq .liq { fill: var(--fundo); stroke: none; }
  .beq.sim .liq { fill: var(--destaque-suave); }
  .toque:focus, .toque:focus-visible { outline: none !important; }
  .toque:focus-visible path { stroke: var(--destaque); stroke-width: 3.4; }
</style>

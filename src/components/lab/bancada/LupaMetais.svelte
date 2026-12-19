<script lang="ts">
  // ============================================================
  // LupaMetais.svelte — lupa molecular da bancada A-6b, DIRIGIDA PELO MODELO:
  // a gota de Hg do eletrodo de trabalho. Na deposição os íons se reduzem e se acumulam como átomos
  // dentro do Hg (quantidade ∝ tempo de deposição); na varredura eles saem. Pontos cinza = O₂ dissolvido
  // (proporcional à fração que resta). Esquema: só mostra proporção, não escala.
  // ============================================================
  import type { BancadaMetais } from '../../../lab/motor/metais-asv.svelte';
  import { METAIS } from '../../../lab/modelos/metais-asv';

  let { b }: { b: BancadaMetais } = $props();
  const fmt = (x: number, c: number) => x.toFixed(c).replace('.', ',').replace('-', '−');

  // átomos acumulados no Hg: 1 ponto de cada metal por 60 s de deposição (a mais de 3 já não cabe no desenho)
  const nAt = $derived(b.depositado ? Math.max(1, Math.round((b.tdep / 60) * 2)) : 0);
  const pos = (j: number, k: number) => ({ x: 62 + ((j * 29 + k * 13) % 36) - 18 + k * 2, y: 52 + ((j * 17 + k * 23) % 28) - 14 });
  const ox = $derived(Math.round(b.o2 * 14));
  const ions = Array.from({ length: 18 }, (_, j) => ({ x: 120 + ((j * 47) % 150), y: 12 + ((j * 31) % 90), m: j % 3 }));
</script>

<div class="lupa">
  <p class="legenda"><strong>Lupa: o eletrodo de mercúrio.</strong> {#if !b.celulaPronta}Monte a célula para ver o eletrodo.{:else if b.depositado}Deposição de {b.tdep} s: {nAt} átomo(s) de cada metal entram no Hg (esquema).{:else}Sem potencial aplicado: íons soltos na solução.{/if}</p>
  <svg viewBox="0 0 280 120" role="img" aria-label={b.depositado ? `Átomos dos três metais acumulados na gota de mercúrio após ${b.tdep} s` : 'Gota de mercúrio sem metal acumulado; íons na solução'}>
    <circle cx="62" cy="52" r="42" fill="var(--superficie)" stroke="var(--texto-secundario)" stroke-width="2" />
    <text class="marca" x="62" y="108" text-anchor="middle">gota de Hg</text>
    {#each METAIS as m, j}
      {#each Array.from({ length: nAt }, (_, k) => k) as k}
        <circle cx={pos(j, k).x} cy={pos(j, k).y} r="4.5" fill={m.cor} />
      {/each}
    {/each}
    {#each ions as ion}
      <circle cx={ion.x} cy={ion.y} r="4" fill="none" stroke={METAIS[ion.m].cor} stroke-width="2" />
    {/each}
    {#each Array.from({ length: ox }, (_, j) => j) as j}
      <circle cx={112 + ((j * 53) % 160)} cy={18 + ((j * 41) % 86)} r="2.5" fill="var(--texto-secundario)" opacity="0.8" />
    {/each}
    {#each METAIS as m, j}
      <circle cx={130 + j * 50} cy="116" r="4" fill={m.cor} />
      <text class="marca" x={138 + j * 50} y="119">{m.simbolo}</text>
    {/each}
  </svg>
  <p class="legenda">Círculo vazado: íon na solução; cheio: átomo no mercúrio. Pontos cinza: O₂ dissolvido ({fmt(b.o2 * 100, 0)}% do inicial).</p>
</div>

<style>
  .lupa {
    display: grid;
    gap: var(--espaco-1);
  }
  .lupa p {
    margin: 0;
  }
  svg {
    width: 100%;
    height: auto;
  }
  .marca {
    fill: var(--texto-secundario);
    font-family: var(--fonte-mono);
    font-size: 9px;
  }
</style>

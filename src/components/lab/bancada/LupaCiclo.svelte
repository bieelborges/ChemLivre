<script lang="ts">
  // LupaCiclo.svelte — quem está em volta do cobre em cada parada do ciclo. Cada bola é um átomo ou íon; sem escala de tamanho.
  import type { BancadaCiclo } from '../../../lab/motor/ciclo-do-cobre.svelte';
  let { b }: { b: BancadaCiclo } = $props();
  const e = $derived(b.especie), x = $derived(b.x);
  const grade = Array.from({ length: 12 }, (_, i) => ({ x: 62 + (i % 6) * 36, y: 56 + Math.floor(i / 6) * 40 }));
  const longe = [[58, 40], [112, 84], [168, 38], [222, 82], [264, 40]];
  /** quantos dos 12 cobres da rede já saíram (dissolver) ou já chegaram (depositar) */
  const n = $derived(Math.round(x * 12));
  const TEXTO: Record<string, [string, string]> = {
    metal: ['O fio', 'Átomos de cobre, um encostado no outro. Sem carga.'],
    nitrato: ['Cu perde 2 elétrons', 'O ácido nítrico leva os elétrons e vira NO₂. O cobre sai como Cu²⁺, rodeado de água: é isso que é azul.'],
    hidroxido: ['Cu²⁺ encontra OH⁻', 'Dois OH⁻ para cada Cu²⁺. Juntos, saem da água como sólido.'],
    oxido: ['O calor tira água', 'De cada Cu(OH)₂ sai uma H₂O. Fica um O por Cu: CuO, preto. O cobre continua Cu²⁺.'],
    sulfato: ['O ácido leva o O', 'Dois H⁺ pegam o O do CuO e formam água. O Cu²⁺ volta a ficar solto, e azul.'],
    cobre: ['Cu²⁺ recebe 2 elétrons', 'O zinco entrega 2 elétrons e vai para a água como Zn²⁺. O cobre volta a ser metal.'],
  };
</script>

<div class="lupa-ci">
  <p><strong>Lupa: {TEXTO[e][0]}</strong></p>
  <svg viewBox="0 0 304 128" role="img" aria-label={TEXTO[e][1]}>
    <rect class="meio" x="2" y="2" width="300" height="124" rx="8" />
    {#snippet hidratado(cx: number, cy: number)}
      {#each { length: 6 } as _, k}<circle class="agua" cx={cx + 17 * Math.cos((k * Math.PI) / 3)} cy={cy + 17 * Math.sin((k * Math.PI) / 3)} r="5" />{/each}
      <circle class="ion" {cx} {cy} r="12" /><text class="b" x={cx} y={cy + 4} text-anchor="middle">Cu²⁺</text>
    {/snippet}
    {#if e === 'metal' || (e === 'nitrato' && x < 1)}
      {#each grade as g, i}{#if i >= (e === 'metal' ? 0 : n)}<circle class="cu" cx={g.x} cy={g.y} r="17" /><text class="b" x={g.x} y={g.y + 4} text-anchor="middle">Cu</text>{:else}<g>{@render hidratado(g.x, g.y - 6)}</g>{/if}{/each}
    {:else if e === 'nitrato' || (e === 'sulfato' && x >= 1)}
      {#each longe as [cx, cy]}{@render hidratado(cx, cy)}{/each}
      {#each [[84, 108], [146, 108], [196, 110]] as [cx, cy]}<text class="t" x={cx} y={cy} text-anchor="middle">{e === 'nitrato' ? 'NO₃⁻' : 'SO₄²⁻'}</text>{/each}
    {:else if e === 'hidroxido' || e === 'oxido' || e === 'sulfato'}
      {#each grade as g, i}
        {@const cedo = i < n}
        {#if e === 'sulfato' && cedo}{@render hidratado(g.x, g.y - 6)}
        {:else}
          <circle class="ion" class:solido={e !== 'hidroxido' || cedo} cx={g.x} cy={g.y} r="11" /><text class="b" x={g.x} y={g.y + 4} text-anchor="middle">Cu</text>
          {#if e === 'hidroxido' ? cedo : e === 'oxido' && !cedo}<circle class="o" cx={g.x - 15} cy={g.y - 9} r="7" /><circle class="o" cx={g.x + 15} cy={g.y - 9} r="7" /><circle class="h" cx={g.x - 20} cy={g.y - 16} r="3.5" /><circle class="h" cx={g.x + 20} cy={g.y - 16} r="3.5" />
          {:else if e !== 'hidroxido'}<circle class="o" cx={g.x + 16} cy={g.y} r="8" />{/if}
        {/if}
      {/each}
      {#if e === 'oxido' && x > 0}<text class="t sai" x="152" y="20" text-anchor="middle">H₂O sai ↑</text>{/if}
    {:else}
      <rect class="zn" x="112" y="34" width="80" height="60" rx="4" /><text class="b" x="152" y="69" text-anchor="middle">Zn</text>
      {#each { length: 12 } as _, i}
        {@const a = (i / 12) * 2 * Math.PI}
        {#if i < n}<circle class="cu" cx={152 + 56 * Math.cos(a)} cy={64 + 44 * Math.sin(a)} r="10" />{/if}
      {/each}
      {#if x < 1}{#each [[36, 40], [268, 44], [34, 92]] as [cx, cy]}{@render hidratado(cx, cy)}{/each}{/if}
      {#each x < 1 ? [[74, 116], [232, 112]] : [[40, 40], [262, 40], [40, 96], [264, 98]] as [cx, cy]}<text class="t" x={cx} y={cy} text-anchor="middle">Zn²⁺</text>{/each}
    {/if}
  </svg>
  <p class="legenda">{TEXTO[e][1]} Esquema, fora de escala.</p>
</div>

<style>
  .lupa-ci { display: grid; gap: var(--espaco-1); }
  .lupa-ci p { margin: 0; }
  svg { display: block; width: 100%; max-width: 26rem; height: auto; }
  .meio { fill: var(--fundo); stroke: var(--borda); }
  .cu { fill: #a5482a; stroke: var(--texto); }
  .ion { fill: #1f66a8; stroke: var(--texto); }
  .ion.solido { fill: #173f66; }
  .agua { fill: var(--destaque-suave); stroke: var(--destaque); }
  .o { fill: #b3261e; }
  .h { fill: #ffffff; stroke: #555; }
  .zn { fill: #5f6975; stroke: var(--texto); }
  text { font-family: var(--fonte-texto); font-size: 11px; font-weight: 700; }
  .b { fill: #fff; font-size: 10px; }
  .t { fill: var(--texto); font-size: 12px; }
  .sai { fill: var(--destaque); }
</style>

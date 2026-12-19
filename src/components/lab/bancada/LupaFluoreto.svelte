<script lang="ts">
  // ============================================================
  // LupaFluoreto.svelte — lupa molecular da bancada A-6a, DIRIGIDA PELO MODELO:
  // (1) o cristal de LaF₃ dopado: o F⁻ salta pelas vacâncias; (2) o destino do fluoreto na solução do béquer:
  // F⁻ livre (o eletrodo vê), HF (pH < 5) e F⁻ preso ao Al³⁺ (sem TISAB). Frações vêm de modelos/fluoreto-ise.ts.
  // Escala: desenho esquemático, só mostra proporção.
  // ============================================================
  import type { BancadaFluoreto } from '../../../lab/motor/fluoreto-ise.svelte';

  let { b }: { b: BancadaFluoreto } = $props();
  const fmt = (x: number, c: number) => x.toFixed(c).replace('.', ',').replace('-', '−');
  const reduz = typeof matchMedia !== 'undefined' && matchMedia('(prefers-reduced-motion: reduce)').matches;

  const det = $derived(b.detalhe);
  const NOMES = ['F⁻ livre', 'HF', 'F⁻–Al³⁺'];
  const COR = ['var(--destaque)', 'var(--aviso)', 'var(--erro)'];
  const frac = $derived(det ? [det.livre, det.hf, det.al] : [0, 0, 0]);

  // cristal: grade 6×3 de íons; algumas posições são vacâncias; um F⁻ salta entre duas vacâncias vizinhas
  const GX = 6, GY = 3;
  const vacancias = new Set(['2,1', '3,1', '4,0']);
</script>

<div class="lupa">
  <p class="legenda"><strong>Lupa: o cristal e a solução.</strong> {#if !det}Ponha solução no béquer para ver o destino do F⁻.{:else}pH {fmt(det.pH, 1)}, μ = {fmt(det.mu, 3)} mol/L, γ(F⁻) = {fmt(det.gamma, 2)}.{/if}</p>
  <svg viewBox="0 0 280 150" role="img" aria-label={det ? `Fluoreto no béquer: ${NOMES.map((n, j) => `${n} ${fmt(frac[j] * 100, 0)}%`).join(', ')}` : 'Sem solução no béquer'}>
    <text class="marca" x="4" y="9">cristal LaF₃:Eu²⁺ (esquema)</text>
    {#each Array.from({ length: GY }, (_, y) => y) as y}
      {#each Array.from({ length: GX }, (_, x) => x) as x}
        {#if vacancias.has(`${x},${y}`)}
          <circle cx={26 + x * 22} cy={26 + y * 18} r="6" fill="none" stroke="var(--texto-secundario)" stroke-dasharray="2 2" />
        {:else}
          <circle cx={26 + x * 22} cy={26 + y * 18} r="6" fill={(x + y) % 2 ? 'var(--texto-secundario)' : 'var(--destaque)'} opacity="0.8" />
        {/if}
      {/each}
    {/each}
    <circle r="6" fill="var(--destaque)" stroke="var(--texto)" cy="44">
      {#if !reduz}
        <animate attributeName="cx" values="70;92;92;70" dur="3s" repeatCount="indefinite" />
      {:else}
        <set attributeName="cx" to="70" />
      {/if}
    </circle>
    <text class="marca" x="168" y="30">vacância (círculo tracejado):</text>
    <text class="marca" x="168" y="41">o F⁻ salta para ela e</text>
    <text class="marca" x="168" y="52">carrega a corrente da membrana</text>
    <line class="eixo" x1="4" y1="76" x2="276" y2="76" />
    <text class="marca" x="4" y="88">fluoreto no béquer</text>
    {#each NOMES as n, j}
      <rect x={30 + j * 80} y={132 - frac[j] * 36} width="48" height={Math.max(1, frac[j] * 36)} fill={COR[j]} rx="3" />
      <text class="marca" x={54 + j * 80} y="141" text-anchor="middle">{n}</text>
      <text class="marca" x={54 + j * 80} y={Math.max(104, 128 - frac[j] * 36)} text-anchor="middle">{fmt(frac[j] * 100, 0)}%</text>
    {/each}
  </svg>
  <p class="legenda">O eletrodo só vê o F⁻ livre. Sem TISAB, o Al³⁺ prende parte do F⁻; abaixo de pH 5 ele vira HF.{#if det && det.pesoOH > 0.02} Acima de pH 8 o OH⁻ responde no cristal ({fmt(det.pesoOH * 100, 0)}% do sinal).{/if}</p>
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
  .eixo {
    stroke: var(--texto-secundario);
    stroke-width: 1;
  }
</style>

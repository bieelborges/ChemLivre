<script lang="ts">
  // ============================================================
  // LupaFerro.svelte — lupa molecular da cubeta no feixe de 510 nm, DIRIGIDA PELO MODELO:
  // quantos fótons de 510 nm atravessam (T = 10^−A) e quantos [Fe(phen)₃]²⁺ há por mL
  // (c = A/(ε·b)). Transição esquemática Fe²⁺(t2g) → phen(π*). Escala: constante de Avogadro (SI 2019).
  // ============================================================
  import { epsilonFe, EPSILON_MAX } from '../../../lab/modelos/ferro-fenantrolina';
  import { type BancadaFerro } from '../../../lab/motor/ferro-fenantrolina.svelte';

  let { b }: { b: BancadaFerro } = $props();
  const NA = 6.02214076e23; // mol⁻¹, valor exato (SI 2019)
  const fmt = (x: number, c: number) => x.toFixed(c).replace('.', ',').replace('-', '−');
  const exp10 = (x: number) => {
    if (x <= 0) return '0';
    const e = Math.floor(Math.log10(x));
    return `${(x / 10 ** e).toFixed(1).replace('.', ',')} × 10^${e}`;
  };

  const A = $derived(b.aVerdadeiraDe(b.cubeta));
  const T = $derived(10 ** -A);
  const N = 12;
  const passam = $derived(Math.max(0, Math.round(N * T)));
  const cComplexo = $derived(A / (epsilonFe(b.lambdaNm) * 1)); // mol/L (caminho de 1,00 cm)
  const porMl = $derived(cComplexo * 1e-3 * NA);
  const vazia = $derived(b.cubeta.tipo === 'vazia');
</script>

<div class="lupa">
  <p class="legenda"><strong>Lupa: a cubeta no feixe.</strong> {#if vazia}Coloque uma cubeta no aparelho para ver os fótons de {b.lambdaNm} nm atravessando.{:else}λ = {b.lambdaNm} nm · ε = {exp10(epsilonFe(b.lambdaNm))} L mol⁻¹ cm⁻¹ ({fmt((epsilonFe(b.lambdaNm) / EPSILON_MAX) * 100, 0)}% do máximo).{/if}</p>
  {#if !vazia}
    <svg viewBox="0 0 280 96" role="img" aria-label={`${passam} de ${N} fótons atravessam a cubeta; T = ${fmt(T * 100, 1)}%`}>
      <rect x="100" y="8" width="80" height="62" fill="#d8541f" opacity={Math.min(0.75, 0.1 + A * 0.35)} stroke="currentColor" />
      {#each Array(N) as _, i}
        <line x1="10" y1={14 + i * 4.6} x2="100" y2={14 + i * 4.6} stroke="#2fa05a" stroke-width="1.6" />
        {#if i < passam}<line x1="180" y1={14 + i * 4.6} x2="270" y2={14 + i * 4.6} stroke="#2fa05a" stroke-width="1.6" />{/if}
      {/each}
      <text class="marca" x="140" y="84" text-anchor="middle">Fe²⁺(t2g) → phen(π*): {fmt(T * 100, 1)}% passa</text>
    </svg>
    <p class="legenda mono">A = {fmt(A, 3)} (verdadeira) · {passam} de {N} fótons atravessam</p>
    {#if A > 0}<p class="legenda">Escala: 1 mL da cubeta tem ≈ {exp10(porMl)} íons [Fe(phen)₃]²⁺; o desenho mostra só a proporção de luz que sobra.</p>{/if}
  {/if}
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
    color: var(--texto-secundario);
  }
  .marca {
    fill: var(--texto-secundario);
    font-family: var(--fonte-mono);
    font-size: 9px;
  }
</style>

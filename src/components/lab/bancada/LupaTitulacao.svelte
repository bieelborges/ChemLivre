<script lang="ts">
  // ============================================================
  // LupaTitulacao.svelte — lupa molecular do béquer, DIRIGIDA PELO MODELO:
  // quanto de cada espécie do H₃PO₄ existe no pH do béquer (frações α, Ka de Skoog-Fund8 p. 405).
  // Escala: 1 mL do béquer tem ≈ 10¹⁹ moléculas de fósforo (constante de Avogadro, SI 2019).
  // ============================================================
  import { fracoesH3PO4 } from '../../../lab/modelos/titulacao-acido-base';
  import { SIM, type BancadaTitulacao } from '../../../lab/motor/titulacao-acido-base.svelte';

  let { b }: { b: BancadaTitulacao } = $props();
  const NA = 6.02214076e23; // mol⁻¹, valor exato (SI 2019)
  const fmt = (x: number, c: number) => x.toFixed(c).replace('.', ',').replace('-', '−');

  const ph = $derived(b.fase === 'h3po4' ? b.phReal : null);
  const alfa = $derived(ph === null ? [0, 0, 0, 0] : fracoesH3PO4(ph));
  const NOMES = ['H₃PO₄', 'H₂PO₄⁻', 'HPO₄²⁻', 'PO₄³⁻'];
  const COR = ['var(--erro)', 'var(--aviso)', 'var(--destaque)', 'var(--texto-secundario)'];
  const conc = $derived((SIM.c_h3po4_mol_L * SIM.volume_alicuota_h3po4_mL) / (SIM.volume_alicuota_h3po4_mL + SIM.agua_h3po4_mL + b.vBase));
  const porMl = $derived(conc * 1e-3 * NA);
  const exp10 = (x: number) => {
    const e = Math.floor(Math.log10(x));
    return `${(x / 10 ** e).toFixed(1).replace('.', ',')} × 10^${e}`;
  };

  // curvas α × pH (modelo)
  const CW = 280, CH = 84, E = 22, T = 6, B = 16;
  const cx = (p: number) => E + (p / 14) * (CW - E - 6);
  const cy = (f: number) => CH - B - f * (CH - T - B);
  const caminhos = $derived(
    [0, 1, 2, 3].map((j) =>
      Array.from({ length: 71 }, (_, k) => k * 0.2).map((p, k) => `${k ? 'L' : 'M'}${cx(p).toFixed(1)},${cy(fracoesH3PO4(p)[j]).toFixed(1)}`).join(' '),
    ),
  );
</script>

<div class="lupa">
  <p class="legenda"><strong>Lupa: H₃PO₄ no béquer.</strong> {#if ph === null}Pipete o ácido e junte a água para ver as espécies.{:else}pH {fmt(ph, 2)}; cada barra é a fração de uma espécie.{/if}</p>
  <svg viewBox={`0 0 ${CW} ${CH + 56}`} role="img" aria-label={ph === null ? 'Sem solução de H₃PO₄ no béquer' : `Frações no pH ${fmt(ph, 2)}: ${NOMES.map((n, j) => `${n} ${fmt(alfa[j] * 100, 0)}%`).join(', ')}`}>
    {#each NOMES as n, j}
      <rect x={20 + j * 64} y={50 - alfa[j] * 44} width="44" height={Math.max(1, alfa[j] * 44)} fill={COR[j]} rx="3" />
      <text class="marca" x={42 + j * 64} y="60" text-anchor="middle">{n}</text>
      <text class="marca" x={42 + j * 64} y="71" text-anchor="middle">{fmt(alfa[j] * 100, 0)}%</text>
    {/each}
    <g transform="translate(0 74)">
      <line class="eixo" x1={E} y1={CH - B} x2={CW - 6} y2={CH - B} />
      {#each caminhos as c, j}<path d={c} fill="none" stroke={COR[j]} stroke-width="1.5" />{/each}
      {#each [0, 4, 8, 12] as p}<text class="marca" x={cx(p)} y={CH - 4} text-anchor="middle">{p}</text>{/each}
      {#if ph !== null}<line class="guia" x1={cx(Math.min(14, Math.max(0, ph)))} y1={T} x2={cx(Math.min(14, Math.max(0, ph)))} y2={CH - B} />{/if}
    </g>
  </svg>
  <p class="legenda">Escala: 1 mL do béquer tem ≈ {exp10(porMl)} moléculas de fósforo; as barras mostram só a proporção entre as formas.</p>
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
  .guia {
    stroke: var(--texto);
    stroke-dasharray: 3 3;
  }
</style>

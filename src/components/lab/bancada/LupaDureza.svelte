<script lang="ts">
  // ============================================================
  // LupaDureza.svelte — lupa molecular do erlenmeyer, DIRIGIDA PELO MODELO:
  // com quem o EBT está ligado agora (vinho = MIn⁻/H₂In⁻, azul = HIn²⁻, alaranjado = In³⁻),
  // quanto Ca²⁺ e Mg²⁺ ainda estão livres e quanto do EDTA está como Y⁴⁻ (α4) no pH do frasco.
  // Constantes: Skoog-Fund8 p. 466–472 e 484–485. Escala: constante de Avogadro (SI 2019).
  // ============================================================
  import { coresEriocromo, alfa4Edta } from '../../../lib/analitica-volumetria-complexacao';
  import { livresNoVolume } from '../../../lab/modelos/dureza-edta';
  import { type BancadaDureza } from '../../../lab/motor/dureza-edta.svelte';
  import { SIM } from '../../../lab/motor/dureza-edta.svelte';

  let { b }: { b: BancadaDureza } = $props();
  const NA = 6.02214076e23; // mol⁻¹, valor exato (SI 2019)
  const fmt = (x: number, c: number) => x.toFixed(c).replace('.', ',').replace('-', '−');

  const f = $derived(b.frasco);
  const livres = $derived(f ? livresNoVolume(f, SIM.c_edta_real_mol_L, b.vBase) : null);
  const cores = $derived(f && livres && b.ebtAdic ? coresEriocromo(f.pH, livres.mg, livres.ca) : null);
  const NOMES = ['MIn⁻ / H₂In⁻ (vinho)', 'HIn²⁻ (azul)', 'In³⁻ (alaranjado)'];
  const COR = ['#9c1d47', '#3568d4', '#d9822b'];
  const fr = $derived(cores ? [cores.vermelho, cores.azul, cores.laranja] : [0, 0, 0]);
  const pM = (c: number) => (c > 0 ? -Math.log10(c) : Infinity);
  const caTotal = $derived(f ? (f.cCa * f.vAliquota_mL) / (f.v0_mL + b.vBase) : 0);
  const porMl = $derived(caTotal * 1e-3 * NA);
  const exp10 = (x: number) => {
    if (x <= 0) return '0';
    const e = Math.floor(Math.log10(x));
    return `${(x / 10 ** e).toFixed(1).replace('.', ',')} × 10^${e}`;
  };
</script>

<div class="lupa">
  <p class="legenda"><strong>Lupa: o EBT no erlenmeyer.</strong> {#if !cores}Pipete a alíquota e junte o EBT para ver com quem ele está ligado.{:else}pH {fmt(f!.pH, 1)} · α4 = {fmt(alfa4Edta(f!.pH), alfa4Edta(f!.pH) < 0.01 ? 7 : 2)}.{/if}</p>
  <svg viewBox="0 0 280 86" role="img" aria-label={cores ? `EBT: ${NOMES.map((n, j) => `${n} ${fmt(fr[j] * 100, 0)}%`).join(', ')}` : 'Sem indicador no erlenmeyer'}>
    {#each NOMES as _, j}
      <rect x={30 + j * 80} y={50 - fr[j] * 44} width="50" height={Math.max(1, fr[j] * 44)} fill={COR[j]} rx="3" />
      <text class="marca" x={55 + j * 80} y="62" text-anchor="middle">{['vinho', 'azul', 'alaranj.'][j]}</text>
      <text class="marca" x={55 + j * 80} y="74" text-anchor="middle">{fmt(fr[j] * 100, 0)}%</text>
    {/each}
  </svg>
  {#if livres}
    <p class="legenda mono">pCa livre {pM(livres.ca) === Infinity ? '—' : fmt(pM(livres.ca), 1)} · pMg livre {pM(livres.mg) === Infinity ? '—' : fmt(pM(livres.mg), 1)} (o EBT vira em pMg ≈ 5,4 e pCa ≈ 3,8).</p>
    <p class="legenda">Escala: 1 mL do erlenmeyer tem ≈ {exp10(porMl)} íons Ca²⁺ no total (livres ou ligados ao EDTA); as barras mostram só a proporção do indicador.</p>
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
  }
  .marca {
    fill: var(--texto-secundario);
    font-family: var(--fonte-mono);
    font-size: 9px;
  }
</style>

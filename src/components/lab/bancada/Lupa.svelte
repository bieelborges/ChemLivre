<script lang="ts">
  // ============================================================
  // Lupa.svelte — "lupa molecular" da cubeta, DIRIGIDA PELO MODELO.
  // Mostra os fótons que atravessam a cubeta e quantos são absorvidos
  // (fração 1 − T, da leitura de Beer–Lambert) e as moléculas de
  // [Co(acac)3] na proporção da concentração. Quantidade reduzida,
  // com o aviso de escala calculado (constante de Avogadro, SI 2019).
  // ============================================================
  interface Props {
    /** concentração (mmol/L) da solução na cubeta */
    cMmol: number;
    /** absorbância verdadeira no λ escolhido */
    a: number;
    /** cor da solução (calculada pelo espectro) */
    cor: string;
  }
  let { cMmol, a, cor }: Props = $props();

  const NA = 6.02214076e23; // mol⁻¹, valor exato (SI 2019)
  const FOTONS = 20;
  const T = $derived(10 ** -a);
  const absorvidos = $derived(Math.round(FOTONS * (1 - T)));
  // até 40 "moléculas" desenhadas, proporcionais à concentração (8 mmol/L → 40)
  const desenhadas = $derived(Math.min(40, Math.round(cMmol * 5)));
  // moléculas reais em 1 mL de solução
  const reais = $derived((cMmol / 1000) * 1e-3 * NA);
  const porPonto = $derived(desenhadas > 0 ? reais / desenhadas : 0);
  const exp10 = (x: number) => {
    if (x <= 0) return '0';
    const e = Math.floor(Math.log10(x));
    return `${(x / 10 ** e).toFixed(1).replace('.', ',')} × 10^${e}`;
  };
  // posições fixas (pseudoaleatórias) para as moléculas
  const pos = Array.from({ length: 40 }, (_, k) => ({ x: 60 + ((k * 37) % 180), y: 30 + ((k * 53) % 140) }));
</script>

<figure class="lupa">
  <svg viewBox="0 0 300 200" role="img" aria-label={`Lupa molecular: de ${FOTONS} fótons que entram na cubeta, ${absorvidos} são absorvidos (transmitância ${(T * 100).toFixed(0)}%).`}>
    <rect class="cubeta" x="50" y="20" width="200" height="160" rx="6" style={`fill: ${cor}`} />
    {#each pos.slice(0, desenhadas) as m}
      <g class="molecula"><circle cx={m.x} cy={m.y} r="5" /><circle cx={m.x} cy={m.y} r="2" class="metal" /></g>
    {/each}
    {#each Array(FOTONS) as _, k}
      {@const y = 26 + k * 8}
      {@const absorvido = k < absorvidos}
      <line class="foton" class:absorvido x1="4" y1={y} x2={absorvido ? 60 + ((k * 41) % 170) : 296} y2={y} />
      {#if absorvido}<circle class="fim" cx={60 + ((k * 41) % 170)} cy={y} r="2.5" />{/if}
    {/each}
  </svg>
  <figcaption class="legenda">
    {absorvidos} de {FOTONS} fótons absorvidos (1 − T = {((1 - T) * 100).toFixed(0)}%). Cada ponto representa ≈ {exp10(porPonto)}
    moléculas por mL; quantidade reduzida, proporções mantidas.
  </figcaption>
</figure>

<style>
  .lupa {
    margin: 0;
    display: grid;
    gap: var(--espaco-2);
  }
  svg {
    width: 100%;
    height: auto;
  }
  .cubeta {
    stroke: var(--texto-secundario);
    stroke-width: 2;
    opacity: 0.85;
  }
  .molecula circle {
    fill: var(--superficie);
    stroke: var(--texto);
    stroke-width: 1;
  }
  /* metal na cor do registro C (guia de ilustração: metais em --redox) */
  .molecula .metal {
    fill: var(--redox);
    stroke: none;
  }
  .foton {
    stroke: var(--destaque);
    stroke-width: 1.5;
    stroke-dasharray: 3 3;
  }
  .foton.absorvido {
    stroke: var(--aviso);
  }
  .fim {
    fill: var(--aviso);
  }
</style>

<script lang="ts">
  // LupaMed.svelte — do alumínio ao cobre em dois passos: primeiro o tamanho da célula, depois a massa dos átomos.
  import { fmt } from '../../../lab/formato';
  import dados from '../../../data/lab/medidas-e-densidade.json';
  import { densidadeCelula } from '../../../lab/modelos/medidas-densidade';
  import Regua from '../../visuais/Regua.svelte';
  let p = $state(0);
  const [al, cu] = dados.literatura.rede;
  const ar = $derived(p >= 1 ? cu.a_pm : al.a_pm), M = $derived(p >= 2 ? cu.M : al.M);
  const L = $derived((ar / al.a_pm) * 104), r = $derived((L * Math.SQRT2) / 4);
  const T = ['Alumínio: quatro átomos por cubo.', 'Só o tamanho do cobre: o cubo encolhe um pouco.', 'E a massa do cobre: cada átomo pesa 2,4 vezes mais.'];
</script>

<figure>
  <p><strong>Lupa: por que o cobre é mais denso?</strong></p>
  <svg viewBox="0 0 300 136" role="img" aria-label={`${T[p]} Densidade ${fmt(densidadeCelula(4, M, ar), 2)} gramas por centímetro cúbico`}>
    <g transform={`translate(${78 - L / 2} ${68 - L / 2})`} class:cobre={p === 2}>
      <clipPath id="celula-med"><rect width={L} height={L} /></clipPath>
      <g clip-path="url(#celula-med)">{#each [[0, 0], [1, 0], [0, 1], [1, 1], [0.5, 0.5]] as [i, j]}<circle cx={i * L} cy={j * L} {r} />{/each}</g>
      <rect class="aresta" width={L} height={L} />
    </g>
    <text x="150" y="38">aresta: {fmt(ar, 0)} pm</text>
    <text x="150" y="60">massa: 4 × {fmt(M, 2)} u</text>
    <text x="150" y="92" class="rho">{fmt(densidadeCelula(4, M, ar), 2)} g/cm³</text>
  </svg>
  <Regua valor={p} min={0} max={2} passo={1} marcas={[0, 1, 2]} rotulo="Do alumínio ao cobre" falado={(v) => T[v]} onmudou={(v) => (p = v)} />
  <figcaption class="legenda">{T[p]}</figcaption>
</figure>

<style>
  figure { margin: 0; display: grid; grid-template-columns: minmax(0, 1fr); gap: var(--espaco-1); } figure p { margin: 0; }
  svg { display: block; width: 100%; max-width: 24rem; height: auto; background: var(--fundo); border-radius: 8px; }
  circle { fill: #aeb8c2; stroke: #5d6873; } .cobre circle { fill: #c8703f; stroke: #7c3f1d; }
  .aresta { fill: none; stroke: var(--texto); stroke-width: 1.6; }
  text { font-family: var(--fonte-texto); font-size: 13px; fill: var(--texto); } .rho { font-size: 20px; font-weight: 700; }
</style>

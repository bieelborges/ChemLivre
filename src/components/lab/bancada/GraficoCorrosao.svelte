<script lang="ts">
  // GraficoCorrosao.svelte — potencial contra corrente (escala log): onde as retas de oxidação e de redução se cruzam em cada placa.
  import { E0, PLACAS, cruzamento, type Placa } from '../../../lab/modelos/corrosao-galvanica';
  import { SIM } from '../../../lab/motor/corrosao-galvanica.svelte';
  import { fmt } from '../../../lab/formato';
  let { placa }: { placa: Placa } = $props();
  const EV = SIM.evans, L0 = -6, L1 = -0.6, X = 40, W = 246, Y0 = 12, H = 118, EMAX = 0.1, EMIN = -0.85;
  const px = (l: number) => X + ((l - L0) / (L1 - L0)) * W, py = (e: number) => Y0 + ((EMAX - e) / (EMAX - EMIN)) * H;
  const c = $derived(cruzamento(placa)), L = $derived(Math.log10(c.I)), lC = $derived(Math.log10(EV.I0_O2[({ dobrado: 'Fe', cobre: 'Cu', zinco: 'Zn' } as const)[placa]]));
  const eC = (l: number) => E0.O2 - EV.b_c * (l - lC), eA = (l: number) => E0[c.cede] + EV.b_a * (l - L0);
  // a reta de redução só entra no quadro abaixo de EMAX
  const l0C = $derived(Math.max(L0, lC + (E0.O2 - EMAX) / EV.b_c));
  const frase = $derived(placa === 'dobrado' ? 'O ferro cede e recebe no próprio prego.' : placa === 'cobre' ? 'O cobre facilita a redução: a corrente cresce muito, e sai toda do ferro.' : 'O ponto caiu abaixo da linha do ferro: ele não sai mais. A corrente vem do zinco.');
</script>

<figure>
  <svg viewBox="0 0 300 162" role="img" aria-label={`${PLACAS.find((p) => p.id === placa)!.nome}: ${frase}`}>
    <rect class="seguro" x={X} y={py(E0.Fe)} width={W} height={Y0 + H - py(E0.Fe)} />
    <line class="fe" x1={X} x2={X + W} y1={py(E0.Fe)} y2={py(E0.Fe)} /><text class="num" x={X + W - 4} y={Y0 + H - 6} text-anchor="end">aqui o ferro fica inteiro</text>
    <path class="eixo" d={`M${X} ${Y0} V${Y0 + H} H${X + W}`} />
    {#each [0, -0.4, -0.8] as v}<text class="num" x={X - 5} y={py(v) + 4} text-anchor="end">{fmt(v, 1)}</text>{/each}
    <line class="red" x1={px(l0C)} y1={py(eC(l0C))} x2={px(Math.min(L1, L + 0.8))} y2={py(eC(Math.min(L1, L + 0.8)))} />
    <line class="oxi" x1={px(L0)} y1={py(E0[c.cede])} x2={px(Math.min(L1, L + 0.8))} y2={py(eA(Math.min(L1, L + 0.8)))} />
    <line class="desce" x1={px(L)} x2={px(L)} y1={py(c.E)} y2={Y0 + H} /><circle cx={px(L)} cy={py(c.E)} r="5.5" />
    <text class="oxi-t" x={px(L0) + 6} y={py(E0[c.cede]) - 8}>{c.cede === 'Zn' ? 'zinco sai' : 'ferro sai'}</text><text class="red-t" x={px(l0C) + 12} y={Y0 + 10}>O₂ vira OH⁻</text>
    <text class="num" x={X + W / 2} y={Y0 + H + 15} text-anchor="middle">corrente → (cada passo, dez vezes)</text><text class="num" x={X + 3} y="9">V</text>
  </svg>
  <figcaption class="legenda">{frase} Retas ilustrativas.</figcaption>
</figure>

<style>
  figure { margin: 0; display: grid; gap: 4px; } svg { display: block; width: 100%; max-width: 30rem; height: auto; }
  text { font-family: var(--fonte-texto); font-size: 11.5px; font-weight: 600; } .num { font-size: 10.5px; font-weight: 400; fill: var(--texto-secundario); }
  .eixo { fill: none; stroke: var(--texto-secundario); } .seguro { fill: var(--destaque-suave); } .fe { stroke: var(--texto-secundario); stroke-dasharray: 4 3; } .desce { stroke: var(--texto); stroke-dasharray: 2 3; }
  .oxi, .red { stroke-width: 2.6; } .oxi { stroke: #3d6fd6; } .red { stroke: #e0348c; } .oxi-t, .red-t { fill: var(--texto); }
  circle { fill: var(--destaque); stroke: var(--superficie); stroke-width: 2; }
</style>

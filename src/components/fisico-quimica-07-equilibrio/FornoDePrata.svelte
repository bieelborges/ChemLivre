<script lang="ts">
  // Cena 4: quatro fornos, um manômetro, uma régua. A inclinação de ln K contra 1/T é −ΔrH°/R.
  import '../figura-viva/estilo.css';
  import Peca from '../figura-viva/Peca.svelte';
  import Alca from '../figura-viva/Alca.svelte';
  import { lim } from '../figura-viva/gesto';
  import { dados, R } from '../../lib/fisico-quimica-07-equilibrio';
  let { descricao }: { descricao: string } = $props();

  const P = dados.ag2co3.pontos.map(([T, k]) => ({ T, k, x: 1000 / T, y: Math.log(k) }));
  let vistos = $state<number[]>([]), em = $state(-1), a = $state(-4), b = $state(-4); // régua: ln K nas bordas x = 1,9 e 3,0
  const ok4 = $derived(vistos.length === 4);
  const gx = (x: number) => 46 + ((x - 1.9) / 1.1) * 290, gy = (y: number) => 300 - ((y + 9) / 11) * 146, iy = (py: number) => ((300 - py) / 146) * 11 - 9;
  const inc = $derived((b - a) / 1.1), dH = $derived(-inc * 1000 * R), reta = (x: number) => a + inc * (x - 1.9);
  const bate = $derived(ok4 && P.every((p) => Math.abs(reta(p.x) - p.y) < 0.55));
  const F = [44, 130, 216, 302];
  const f = (k: number) => (k < 0.001 ? '0,0004' : k < 0.1 ? k.toFixed(3) : k.toFixed(2)).toString().replace('.', ',');
  function assar(id: string) { em = +id; if (!vistos.includes(em)) vistos = [...vistos, em]; }
</script>

<section role="group" class="bloco fv" data-area="solidos" aria-label="O forno de carbonato de prata">
  <svg viewBox="0 0 360 336" class="cena-svg" role="group" aria-label={descricao}>
    {#each P as p, i (p.T)}<rect x={F[i] - 34} y="34" width="68" height="52" rx="8" class="forno" class:on={em === i} /><rect x={F[i] - 24} y="44" width="48" height="34" rx="4" class="boca" style={`opacity:${0.25 + i * 0.25}`} /><text x={F[i]} y="26" text-anchor="middle" class="rot-b">{p.T} K</text>
      {#if vistos.includes(i)}<text x={F[i]} y="102" text-anchor="middle" class="rot-b">{f(p.k)}</text>{/if}{/each}
    <text x="180" y="122" text-anchor="middle" class="rot">pressão de CO₂, em bar, igual a K</text>
    <!-- gráfico -->
    <path d="M 46 150 V 300 H 340" class="eixo" /><text x="36" y="143" class="rot">ln K</text><text x="340" y="330" text-anchor="end" class="rot">1000/T, mais frio →</text>{#each [2, 2.5, 3] as t (t)}<text x={gx(t)} y="315" text-anchor="middle" class="rot">{String(t).replace('.', ',')}</text>{/each}
    {#each vistos as i (i)}<circle cx={gx(P[i].x)} cy={gy(P[i].y)} r="5.4" class="pto" />{/each}
    {#if ok4}<line x1={gx(1.9)} x2={gx(3)} y1={gy(a)} y2={gy(b)} class="regua" class:boa={bate} />{#each [[1.9, a], [3, b]] as [x, y] (x)}<circle cx={gx(x)} cy={gy(y)} r="8" class="alca" />{/each}
      <Alca x={gx(1.9)} y={gy(a)} rotulo="Ponta esquerda da régua" min={-9} max={2} valor={Math.round(a * 10) / 10} texto={`ln K ${a.toFixed(1)}`} cursor="ns-resize" aomover={(p) => (a = lim(iy(p.y), -9, 2))} aoseta={(d) => (a = lim(a + d * 0.4, -9, 2))} />
      <Alca x={gx(3)} y={gy(b)} rotulo="Ponta direita da régua" min={-9} max={2} valor={Math.round(b * 10) / 10} texto={`ln K ${b.toFixed(1)}`} cursor="ns-resize" aomover={(p) => (b = lim(iy(p.y), -9.5, 2))} aoseta={(d) => (b = lim(b + d * 0.4, -9.5, 2))} />{/if}
    {#if !ok4}<Peca casa={em < 0 ? { x: 180, y: 190 } : { x: F[em], y: 62 }} raio={46} alvos={P.map((p, i) => ({ id: String(i), x: F[i], y: 62, nome: `forno a ${p.T} kelvin` })).filter((t) => +t.id !== em)} rotulo="Cadinho com carbonato de prata" aoencaixar={assar}><path d="M -17 -9 H 17 L 11 13 H -11 Z" class="cad" /><path d="M -14 -9 Q 0 -19 14 -9 Z" class="po" /></Peca>{#if em < 0}<text x="180" y="222" text-anchor="middle" class="rot">Ag₂CO₃</text>{/if}{/if}
  </svg>
  <p class="msg" role="status" aria-live="polite">
    {#if em < 0}O carbonato de prata solta CO₂ até uma pressão de equilíbrio. Leve o cadinho a cada forno e leia essa pressão.
    {:else if !ok4}A {P[em].T} K, a pressão para em {f(P[em].k)} bar. Os sólidos não entram em K, só o CO₂. {vistos.length > 1 ? 'Mais quente, mais gás.' : ''} Próximo forno.
    {:else if bate}Os quatro pontos caem na régua. A inclinação dá Δ<sub>r</sub>H° ≈ {dH > 0 ? '+' : '−'}{Math.abs(Math.round(dH))} kJ/mol, sem calorímetro. O livro acha +80.
    {:else}Quatro pontos quase em linha. Mova as pontas da régua até ela passar por todos. Por ora: {Math.round(dH)} kJ/mol.{/if}
  </p>
  {#if vistos.length}<button type="button" class="recomecar" onclick={() => { vistos = []; em = -1; a = -4; b = -4; }}>Outra amostra</button>{/if}
</section>

<style>
  .forno { fill: var(--superficie); stroke: var(--texto); stroke-width: 2; } .on { stroke: var(--destaque); stroke-width: 3; } .boca { fill: var(--erro); } .cad { fill: var(--superficie); stroke: var(--texto); stroke-width: 2; } .po { fill: var(--solidos); } .pto { fill: var(--erro); stroke: var(--superficie); } .regua { stroke: var(--texto-secundario); stroke-width: 3; } .boa { stroke: var(--acidos); }
</style>

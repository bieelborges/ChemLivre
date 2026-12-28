<script lang="ts">
  // ============================================================
  // CurvaGlicina.svelte — a curva pH × V que o pHmetro anota, com as duas faixas de tampão, o meio do salto
  // e os pKa lidos; ao lado, a carga média da glicina (+1 a −1) no pH de agora.
  // ============================================================
  import { fmt } from '../../../lab/formato';
  import { V_PROTON, type BancadaGlicina } from '../../../lab/motor/titulacao-glicina.svelte';
  import { PK1, PK2 } from '../../../lab/modelos/titulacao-glicina';

  let { b }: { b: BancadaGlicina } = $props();
  const G = { L: 320, H: 206, e: 30, d: 66, t: 10, b: 32, vMax: 28, pMax: 13 };
  const x = (v: number) => G.e + (v / G.vMax) * (G.L - G.e - G.d);
  const y = (p: number) => G.H - G.b - (Math.max(0, p) / G.pMax) * (G.H - G.t - G.b);
  const caminho = $derived(b.pontos.map((p, k) => `${k ? 'L' : 'M'}${x(p.v).toFixed(1)},${y(p.pH).toFixed(1)}`).join(' '));
  const ult = $derived(b.pontos[b.pontos.length - 1]);
  const z = $derived(b.cargaMedia);
  const v0 = $derived(b.salto?.v ?? 0);
  // escala da carga
  const cx = G.L - 22;
  const cy = (c: number) => G.t + 16 + ((1 - c) / 2) * (G.H - G.t - G.b - 24);
  const sinal = (c: number) => (Math.abs(c) < 0.005 ? '0' : `${c > 0 ? '+' : '−'}${fmt(Math.abs(c), 2)}`);
  const resumo = $derived(ult ? `Curva de titulação com ${b.pontos.length} pontos: agora ${fmt(ult.v, 2)} mL e pH ${fmt(ult.pH, 2)}; carga média ${z === null ? 'sem valor' : sinal(z)}` : 'Curva de titulação ainda sem pontos');
</script>

<svg viewBox={`0 0 ${G.L} ${G.H}`} role="img" aria-label={resumo}>
  {#each [PK1, PK2] as pk}
    <rect class="faixa" x={G.e} y={y(pk + 1)} width={G.L - G.e - G.d} height={y(pk - 1) - y(pk + 1)} />
  {/each}
  <text class="marca" x={G.L - G.d - 4} y={y(PK1 - 0.75)} text-anchor="end">tampão</text>
  <text class="marca" x={G.e + 5} y={y(PK2 + 0.25)}>tampão</text>
  <line class="eixo" x1={G.e} y1={G.H - G.b} x2={G.L - G.d} y2={G.H - G.b} />
  <line class="eixo" x1={G.e} y1={G.t} x2={G.e} y2={G.H - G.b} />
  {#each [0, 5, 10, 15, 20, 25] as v}<text class="marca" x={x(v)} y={G.H - G.b + 13} text-anchor="middle">{v}</text>{/each}
  {#each [2, 4, 6, 8, 10, 12] as p}<text class="marca" x={G.e - 5} y={y(p) + 4} text-anchor="end">{p}</text>{/each}
  <text class="marca" x={(G.e + G.L - G.d) / 2} y={G.H - 5} text-anchor="middle">NaOH (mL)</text>
  <text class="marca" x={G.e + 4} y={G.t + 6}>pH</text>
  <path class="curva" d={caminho} />
  {#if ult}<circle class="agora" cx={x(ult.v)} cy={y(ult.pH)} r="4" />{/if}
  {#if b.salto && b.salto.pH !== null}
    <circle class="lido" cx={x(b.salto.v)} cy={y(b.salto.pH)} r="4.5" />
    <text class="nome" x={x(b.salto.v) + 8} y={y(b.salto.pH) + 4}>pI</text>
  {/if}
  {#if b.resultado}
    {#if b.resultado.lido1 !== null}
      <circle class="lido" cx={x(v0 - V_PROTON / 2)} cy={y(b.resultado.lido1)} r="4.5" />
      <text class="nome" x={x(v0 - V_PROTON / 2)} y={y(b.resultado.lido1) - 9} text-anchor="middle">pK₁</text>
    {/if}
    <circle class="lido" cx={x(v0 + V_PROTON / 2)} cy={y(b.resultado.pK2)} r="4.5" />
    <text class="nome" x={x(v0 + V_PROTON / 2)} y={y(b.resultado.pK2) + 17} text-anchor="middle">pK₂</text>
  {/if}
  <!-- carga média -->
  <text class="marca" x={cx} y={G.t + 4} text-anchor="middle">carga</text>
  <line class="eixo" x1={cx} y1={cy(1)} x2={cx} y2={cy(-1)} />
  {#each [1, 0, -1] as c}
    <line class="eixo" x1={cx - 4} y1={cy(c)} x2={cx + 4} y2={cy(c)} />
    <text class="marca" x={cx + 7} y={cy(c) + 4}>{c > 0 ? '+1' : c < 0 ? '−1' : '0'}</text>
  {/each}
  {#if z !== null}
    <path class="agora" d={`M${cx - 3},${cy(z)} l-9,-5 v10 z`} />
    <text class="nome" x={cx} y={G.H - 5} text-anchor="middle">{sinal(z)}</text>
  {/if}
</svg>

<style>
  svg { display: block; width: 100%; height: auto; }
  .faixa { fill: var(--destaque-suave); }
  .eixo { stroke: var(--texto-secundario); stroke-width: 1.2; }
  .marca { fill: var(--texto-secundario); font-family: var(--fonte-mono); font-size: 11px; }
  .nome { fill: var(--texto); font-family: var(--fonte-mono); font-size: 12px; font-weight: 600; }
  .curva { fill: none; stroke: var(--destaque); stroke-width: 2.2; stroke-linejoin: round; }
  .agora { fill: var(--destaque); }
  .lido { fill: var(--superficie); stroke: var(--texto); stroke-width: 2; }
</style>

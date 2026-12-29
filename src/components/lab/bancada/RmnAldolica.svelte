<script lang="ts">
  // RmnAldolica.svelte — ¹H-RMN a 250 MHz (deslocamentos e J da fonte; forma das linhas ilustrativa).
  // O aluno leva dois traços ao topo das linhas do dubleto e lê J em Hz.
  import { fmt } from '../../../lab/formato';
  import { MHZ, espectro, sinal } from '../../../lab/modelos/aldolica-cruzada';
  import type { BancadaAldolica } from '../../../lab/motor/aldolica-cruzada.svelte';
  let { b }: { b: BancadaAldolica } = $props();
  const [A, Z] = [8.1, 2.0], [z1, z2] = [7.17, 6.97];
  const X = (p: number) => 10 + ((A - p) / (A - Z)) * 284, XZ = (p: number) => 10 + ((z1 - p) / (z1 - z2)) * 284;
  const linhas = $derived(b.tubo ? espectro(b.fracBA) : []);
  const traco = (de: number, ate: number, f: (p: number) => number, base: number, h: number, max: number, w: number, n = 700) => Array.from({ length: n + 1 }, (_, i) => { const p = de + ((ate - de) * i) / n; return `${f(p).toFixed(1)},${(base - Math.min(1, sinal(linhas, p, w) / max) * h).toFixed(1)}`; }).join(' ');
  const geral = $derived(b.tubo ? traco(A, Z, X, 78, 62, 3, 0.012) : '');
  const zoom = $derived(b.tubo ? traco(z1, z2, XZ, 172, 58, 1.1, 0.006, 300) : '');
  let m = $state([7.15, 7.0]);
  let geracao = 0;
  $effect(() => { if (b.geracao !== geracao) { geracao = b.geracao; m = [7.15, 7.0]; } });
  const marcas = $derived(b.J !== null ? [7.07 + b.J / MHZ / 2, 7.07 - b.J / MHZ / 2] : m);
  const hz = $derived(Math.abs(marcas[0] - marcas[1]) * MHZ);
  /** os dois traços estão nas linhas, e não só à distância certa */
  const emCima = $derived(marcas.every((p) => linhas.some((l) => l.id === 'dba-alfa' && Math.abs(l.ppm - p) < 0.004)));
  let svg: SVGSVGElement;
  const mudar = (k: number, p: number) => { if (b.J === null) m[k] = Math.round(Math.max(z2, Math.min(z1, p)) * 1000) / 1000; };
  const doPonteiro = (k: number, e: PointerEvent) => { const r = svg.getBoundingClientRect(); mudar(k, z1 - ((((e.clientX - r.left) / r.width) * 304 - 10) / 284) * (z1 - z2)); };
  const tecla = (k: number, e: KeyboardEvent) => { const d = { ArrowLeft: 0.002, ArrowRight: -0.002 }[e.key]; if (d) { e.preventDefault(); mudar(k, m[k] + d); } };
</script>

<div class="rmn">
  <p><strong>¹H-RMN, 250 MHz</strong>{#if b.tubo} · distância: <span class="mono">{fmt(hz, 1)} Hz</span>{/if}</p>
  {#if !b.tubo}<p class="legenda">O espectro aparece quando o tubo voltar do espectrômetro.</p>
  {:else}
    <svg bind:this={svg} viewBox="0 0 304 192" role="group" aria-label={`Espectro: dubletos em 7,73 e 7,07 ppm, anéis entre 7,4 e 7,6${b.fracBA > 0.02 ? ' e um CH₃ em 2,37' : ', nada perto de 2 ppm'}. Embaixo, o dubleto de 7,07 ampliado.`}>
      <rect class="janela" x={X(7.17)} y="14" width={X(6.97) - X(7.17)} height="66" />
      <path class="liga" d={`M${X(7.17)} 80 L10 106 M${X(6.97)} 80 L294 106`} />
      <polyline class="linha" points={geral} />
      <line class="eixo" x1="10" x2="294" y1="80" y2="80" />
      {#each [8, 7, 6, 5, 4, 3] as p}<text class="t" x={X(p)} y="92" text-anchor="middle">{p}</text>{/each}
      <text class="t" x="296" y="92" text-anchor="end">ppm</text>
      <text class="t" x={X(5.9)} y="22">H das C=C e dos anéis</text>
      <text class="t" x={X(2.37)} y={b.fracBA > 0.02 ? 12 : 72} text-anchor="middle">{b.fracBA > 0.02 ? 'CH₃' : 'sem CH₃'}</text>
      <polyline class="linha forte" points={zoom} />
      <line class="eixo" x1="10" x2="294" y1="174" y2="174" />
      {#each [7.15, 7.1, 7.05, 7.0] as p}<text class="t" x={XZ(p)} y="187" text-anchor="middle">{fmt(p, 2)}</text>{/each}
      {#each marcas as p, k}
        <!-- svelte-ignore a11y_no_noninteractive_tabindex -->
        <g class="marca" class:solta={b.J === null} role="slider" tabindex={b.J === null ? 0 : -1} aria-label={`Traço ${k + 1}`} aria-valuemin={z2} aria-valuemax={z1} aria-valuenow={p} aria-valuetext={`${fmt(p, 3)} ppm`}
          onpointerdown={(e) => { if (b.J === null) { e.currentTarget.setPointerCapture(e.pointerId); doPonteiro(k, e); } }} onpointermove={(e) => { if (e.buttons) doPonteiro(k, e); }} onkeydown={(e) => tecla(k, e)}>
          <rect class="alvo" x={XZ(p) - 18} y="102" width="36" height="76" />
          <line x1={XZ(p)} x2={XZ(p)} y1="110" y2="174" /><circle cx={XZ(p)} cy="110" r="6" />
        </g>
      {/each}
    </svg>
    {#if b.J === null}<button type="button" class="botao botao-principal" onclick={() => (emCima ? b.medirJ(hz) : b.medirJ(0) )}>Ler J</button>{/if}
    <p class="legenda">{b.J === null ? 'Leve cada traço ao topo de uma linha. 1 ppm vale 250 Hz.' : 'Perto de 16 Hz: trans. Se fosse cis, perto de 10 Hz.'}{b.fracBA > 0.02 ? ' O CH₃ é da benzalacetona.' : ''} Forma das linhas ilustrativa.</p>
  {/if}
</div>

<style>
  .rmn { display: grid; gap: var(--espaco-1); justify-items: start; }
  .rmn p { margin: 0; }
  svg { display: block; width: 100%; max-width: 26rem; height: auto; }
  .t { fill: var(--texto); font-family: var(--fonte-texto); font-size: 11px; }
  .eixo { stroke: var(--texto-secundario); stroke-width: 1.2; }
  .linha { fill: none; stroke: var(--texto); stroke-width: 1.3; stroke-linejoin: round; }
  .forte { stroke-width: 2; }
  .janela { fill: var(--destaque-suave); }
  .liga { stroke: var(--borda); fill: none; }
  .marca line { stroke: var(--destaque); stroke-width: 2; }
  .marca circle { fill: var(--destaque); stroke: var(--superficie); stroke-width: 1.5; }
  .alvo { fill: transparent; }
  .solta { cursor: ew-resize; touch-action: none; }
  .marca:focus-visible { outline: none; }
  .marca:focus-visible circle { stroke: var(--texto); stroke-width: 3; }
</style>

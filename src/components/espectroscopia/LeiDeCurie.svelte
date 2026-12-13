<script lang="ts">
  // ============================================================
  // LeiDeCurie.svelte — cena "χ cai com T, μ não": paramagneto de Curie ideal.
  //
  // Gráfico de 1/χ contra T (retas pela origem, nota V do Miessler, p. 354), uma por número de elétrons
  // desemparelhados (μ só de spin). O aluno escolhe n e move a temperatura; a leitura mostra χ caindo e
  // μ = 2,828 √(χT) (p. 351) parado: é por isso que se mede χ e se informa μ.
  // Química: chiCurie, muDeChi, muSpinOnly em src/lib/espectroscopia-e-magnetismo.ts.
  // O modelo é o ideal do livro; desvios (Curie–Weiss, acoplamento entre centros) ficam fora (o livro diz que vão
  // além do escopo).
  //
  // Teclado: seletor de n com botões; a temperatura é um controle deslizante (← → passo 10 K; Shift = 50 K).
  // Props: descricao (obrigatório).
  // ============================================================
  import { chiCurie, muDeChi, muSpinOnly } from '../../lib/espectroscopia-e-magnetismo';

  interface Props {
    descricao: string;
  }
  let { descricao }: Props = $props();

  let n = $state(1);
  let T = $state(300);
  const TMIN = 10;
  const TMAX = 400;
  const mu = $derived(muSpinOnly(n));
  const chi = $derived(chiCurie(mu, T));

  let largura = $state(0);
  const W = $derived(Math.max(300, largura));
  const H = 260;
  const ESQ = 52;
  const DIR = 46;
  const TOPO = 14;
  const BASE = 40;
  // eixo vertical: 1/χ (mol cm⁻³) até o valor de n = 1 em TMAX
  const YMAX = $derived(Math.ceil(1 / chiCurie(muSpinOnly(1), TMAX) / 100) * 100);
  const px = (t: number) => ESQ + (t / TMAX) * (W - ESQ - DIR);
  const py = (v: number) => H - BASE - (Math.min(v, YMAX) / YMAX) * (H - BASE - TOPO);
  const fmt = (v: number, c = 2) => v.toLocaleString('pt-BR', { minimumFractionDigits: c, maximumFractionDigits: c });

  function tecla(ev: KeyboardEvent) {
    const p = ev.shiftKey ? 50 : 10;
    if (ev.key === 'ArrowRight' || ev.key === 'ArrowUp') T = Math.min(TMAX, T + p);
    else if (ev.key === 'ArrowLeft' || ev.key === 'ArrowDown') T = Math.max(TMIN, T - p);
    else if (ev.key === 'Home') T = TMIN;
    else if (ev.key === 'End') T = TMAX;
    else return;
    ev.preventDefault();
  }
  let svgEl: SVGSVGElement | undefined = $state();
  let arr = false;
  function pos(ev: PointerEvent) {
    if (!svgEl) return;
    const r = svgEl.getBoundingClientRect();
    const t = ((ev.clientX - r.left - ESQ) / (W - ESQ - DIR)) * TMAX;
    T = Math.round(Math.min(TMAX, Math.max(TMIN, t)) / 10) * 10;
  }
</script>

<section class="curie cartao" data-area="coordenacao" aria-label={descricao}>
  <div class="grupo" role="group" aria-label="Elétrons desemparelhados">
    {#each [1, 2, 3, 4, 5] as k}
      <button type="button" class="pilula" aria-pressed={n === k} onclick={() => (n = k)}>n = {k}</button>
    {/each}
  </div>

  <div class="desenho" bind:clientWidth={largura}>
    {#if largura > 0}
      <svg bind:this={svgEl} width={W} height={H} viewBox={`0 0 ${W} ${H}`} role="group" aria-label="1/χ contra a temperatura">
        <line class="eixo" x1={ESQ} x2={W - DIR} y1={H - BASE} y2={H - BASE} />
        <line class="eixo" x1={ESQ} x2={ESQ} y1={TOPO} y2={H - BASE} />
        {#each [0, 100, 200, 300, 400] as t}
          <text class="tique" x={px(t)} y={H - BASE + 16} text-anchor="middle">{t}</text>
        {/each}
        <text class="tique" x={(ESQ + W - DIR) / 2} y={H - 6} text-anchor="middle">T / K</text>
        <text class="tique" x={4} y={TOPO + 4}>1/χ</text>
        {#each [1, 2, 3, 4, 5] as k}
          {@const m = muSpinOnly(k)}
          <line class="reta" class:ativa={k === n} x1={px(0)} y1={py(0)} x2={px(TMAX)} y2={py(1 / chiCurie(m, TMAX))} />
          <text class="rot" class:ativa={k === n} x={W - DIR + 4} y={py(1 / chiCurie(m, TMAX)) + 4}>n={k}</text>
        {/each}
        <g
          class="cursor"
          role="slider"
          tabindex="0"
          aria-label="Temperatura"
          aria-valuemin={TMIN}
          aria-valuemax={TMAX}
          aria-valuenow={T}
          aria-valuetext={`${T} K`}
          onkeydown={tecla}
          onpointerdown={(ev) => {
            arr = true;
            (ev.currentTarget as Element).setPointerCapture(ev.pointerId);
            pos(ev);
          }}
          onpointermove={(ev) => arr && pos(ev)}
          onpointerup={() => (arr = false)}
          onpointercancel={() => (arr = false)}
        >
          <rect class="captura" x={ESQ} y={TOPO} width={W - ESQ - DIR} height={H - BASE - TOPO} />
          <line class="cursor-linha" x1={px(T)} x2={px(T)} y1={TOPO} y2={H - BASE} />
          <circle class="ponto" cx={px(T)} cy={py(1 / chi)} r="6" />
        </g>
      </svg>
    {/if}
  </div>

  <p class="leitura" aria-live="polite">
    T = <span class="mono">{T} K</span> · χ = <strong class="mono">{fmt(chi * 1000, 2)} × 10⁻³ cm³ mol⁻¹</strong> ·
    μ = 2,828 √(χT) = <strong class="mono">{fmt(muDeChi(chi, T))} μB</strong> (não muda com T)
  </p>
  <p class="sec">Paramagneto de Curie ideal, μ só de spin. Miessler, p. 351 (μ = 2,828 √(χT)) e nota V, p. 354.</p>
</section>

<style>
  .curie {
    display: grid;
    gap: var(--espaco-3);
    min-width: 0;
  }
  .grupo {
    display: flex;
    flex-wrap: wrap;
    gap: var(--espaco-1);
  }
  .pilula {
    min-height: var(--altura-toque);
    min-width: 4.5rem;
    padding: 0 var(--espaco-3);
    font: inherit;
    font-size: var(--tamanho-rotulo);
    color: var(--texto);
    background: var(--superficie);
    border: var(--borda-fina) solid var(--borda);
    border-radius: var(--raio-pilula);
    cursor: pointer;
  }
  .pilula[aria-pressed='true'] {
    background: var(--area-suave);
    border: 2px solid var(--area);
    font-weight: 700;
  }
  .pilula:focus-visible {
    outline: var(--contorno-foco) solid var(--destaque);
    outline-offset: 2px;
  }
  .desenho {
    min-width: 0;
  }
  svg {
    display: block;
    touch-action: none;
  }
  .eixo {
    stroke: var(--texto);
    stroke-width: 1.5;
  }
  .tique,
  .rot {
    fill: var(--texto-secundario);
    font-family: var(--fonte-texto);
    font-size: 13px;
  }
  .rot.ativa {
    fill: var(--texto);
    font-weight: 700;
  }
  .reta {
    stroke: var(--borda);
    stroke-width: 1.5;
  }
  .reta.ativa {
    stroke: var(--area);
    stroke-width: 3;
  }
  .cursor {
    cursor: ew-resize;
  }
  .cursor:focus-visible {
    outline: var(--contorno-foco) solid var(--destaque);
    outline-offset: 2px;
  }
  .captura {
    fill: transparent;
  }
  .cursor-linha {
    stroke: var(--destaque);
    stroke-width: 2;
    stroke-dasharray: 5 3;
  }
  .ponto {
    fill: var(--destaque);
  }
  .leitura,
  .sec {
    margin: 0;
  }
  .leitura {
    min-height: 3rem;
  }
  .sec {
    color: var(--texto-secundario);
    font-size: var(--tamanho-legenda);
  }
  .mono {
    font-family: var(--fonte-mono);
  }
</style>

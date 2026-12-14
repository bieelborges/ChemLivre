<script lang="ts">
  // ============================================================
  // FormulaOxalato.svelte — "fórmula a partir de dados": o plano
  // (fração de água × fração de oxalato) mostra as fórmulas candidatas
  // K(2n−3)[Al(C2O4)n]·xH2O (pontos) e o que o aluno MEDIU (cruz).
  // Ele arrasta o marcador até a fórmula que casa com os dois dados.
  // Teclado: ↑↓ muda n (oxalatos por Al), ←→ muda x (águas).
  // ============================================================
  import { fracaoAguaPrevista, fracaoOxalatoPrevista } from '../../../lab/modelos/formula-hidratacao';
  import type { BancadaOxalato } from '../../../lab/motor/oxalato.svelte';

  let { b }: { b: BancadaOxalato } = $props();
  const fmt = (x: number, c: number) => x.toFixed(c).replace('.', ',').replace('-', '−');
  const W = 320, H = 200, E = 44, Dr = 12, T = 12, B = 34;
  const N = [2, 3, 4], X = [0, 1, 2, 3, 4, 5, 6];
  const cand = N.flatMap((n) => X.map((x) => ({ n, x, f: 100 * fracaoAguaPrevista(n, x), w: 100 * fracaoOxalatoPrevista(n, x) })));
  const fMax = 24, wMin = 45, wMax = 85;
  const fx = (f: number) => E + (f / fMax) * (W - E - Dr);
  const fy = (w: number) => H - B - ((w - wMin) / (wMax - wMin)) * (H - T - B);
  const medido = $derived(b.wOxalatoMedida !== null && b.fAguaMedida !== null ? { w: 100 * b.wOxalatoMedida, f: 100 * b.fAguaMedida } : null);
  const atual = $derived({ n: b.nOx, x: b.xAgua, f: 100 * fracaoAguaPrevista(b.nOx, b.xAgua), w: 100 * fracaoOxalatoPrevista(b.nOx, b.xAgua) });

  function escolher(f: number, w: number) {
    let melhor = cand[0], d0 = Infinity;
    for (const c of cand) {
      const d = Math.hypot(((c.f - f) / fMax) * 3, (c.w - w) / (wMax - wMin));
      if (d < d0) { d0 = d; melhor = c; }
    }
    b.nOx = melhor.n;
    b.xAgua = melhor.x;
  }
  function arrastar(e: PointerEvent) {
    const svg = (e.currentTarget as Element).closest('svg') as SVGSVGElement;
    const mover = (ev: PointerEvent) => {
      const r = svg.getBoundingClientRect();
      const x = ((ev.clientX - r.left) / r.width) * W, y = ((ev.clientY - r.top) / r.height) * H;
      escolher(((x - E) / (W - E - Dr)) * fMax, wMin + ((H - B - y) / (H - T - B)) * (wMax - wMin));
    };
    (e.currentTarget as Element).setPointerCapture(e.pointerId);
    mover(e);
    const up = () => { window.removeEventListener('pointermove', mover); window.removeEventListener('pointerup', up); };
    window.addEventListener('pointermove', mover);
    window.addEventListener('pointerup', up);
  }
  function teclas(e: KeyboardEvent) {
    if (e.key === 'ArrowRight') b.xAgua = Math.min(6, b.xAgua + 1);
    else if (e.key === 'ArrowLeft') b.xAgua = Math.max(0, b.xAgua - 1);
    else if (e.key === 'ArrowUp') b.nOx = Math.min(4, b.nOx + 1);
    else if (e.key === 'ArrowDown') b.nOx = Math.max(2, b.nOx - 1);
    else return;
    e.preventDefault();
  }
</script>

<div class="formula">
  {#if !medido}
    <p class="legenda">Faltam dados: titule o produto (oxalato) e meça a perda de massa na estufa (água). Depois a cruz dos seus dados aparece aqui.</p>
  {:else}
    <p class="legenda">Cada ponto é uma fórmula possível (n oxalatos por Al, x águas). A cruz é o que você mediu. Arraste o marcador até a fórmula que cai na cruz.</p>
    <svg viewBox={`0 0 ${W} ${H}`} role="group" aria-label="Plano fração de água por fração de oxalato, com fórmulas candidatas, a cruz dos seus dados e um marcador">
      <line class="eixo" x1={E} y1={H - B} x2={W - Dr} y2={H - B} /><line class="eixo" x1={E} y1={T} x2={E} y2={H - B} />
      <text class="marca" x={(W + E) / 2} y={H - 6} text-anchor="middle">água (% da massa)</text>
      <text class="marca" x={4} y={T + 8}>C₂O₄²⁻ (%)</text>
      {#each [0, 8, 16, 24] as t}<text class="marca" x={fx(t)} y={H - B + 12} text-anchor="middle">{t}</text>{/each}
      {#each [50, 60, 70, 80] as t}<text class="marca" x={E - 4} y={fy(t) + 3} text-anchor="end">{t}</text>{/each}
      {#each cand as c}<circle class="cand" cx={fx(c.f)} cy={fy(c.w)} r="3" /><text class="rot" x={fx(c.f) + 4} y={fy(c.w) - 3}>{c.n}·{c.x}</text>{/each}
      <circle class="tol" cx={fx(medido.f)} cy={fy(medido.w)} r="11" />
      <path class="cruz" d={`M${fx(medido.f) - 6},${fy(medido.w) - 6} L${fx(medido.f) + 6},${fy(medido.w) + 6} M${fx(medido.f) - 6},${fy(medido.w) + 6} L${fx(medido.f) + 6},${fy(medido.w) - 6}`} />
      <circle
        class="alca" cx={fx(atual.f)} cy={fy(atual.w)} r="9" tabindex="0" role="slider"
        aria-label={`Fórmula proposta: ${b.nOx} oxalatos por alumínio e ${b.xAgua} águas (setas: cima e baixo mudam n, esquerda e direita mudam x)`}
        aria-valuenow={b.nOx * 10 + b.xAgua} aria-valuemin={20} aria-valuemax={46} onpointerdown={arrastar} onkeydown={teclas}
      />
    </svg>
    <p class="mono">K<sub>{2 * b.nOx - 3}</sub>[Al(C₂O₄)<sub>{b.nOx}</sub>]·{b.xAgua}H₂O · M = {fmt(b.massaMolarProposta, 2)} g/mol</p>
    <p class="mono">previsto: água {fmt(atual.f, 1)}%, oxalato {fmt(atual.w, 1)}% · medido: água {fmt(medido.f, 1)}%, oxalato {fmt(medido.w, 1)}%</p>
    <button type="button" class="botao botao-principal" disabled={b.formulaOk} onclick={() => b.conferirFormula()}>{b.formulaOk ? 'Fórmula conferida ✓' : 'Conferir a fórmula'}</button>
  {/if}
</div>

<style>
  .formula { display: grid; gap: var(--espaco-2); justify-items: start; }
  .formula p { margin: 0; }
  svg { width: 100%; max-width: 440px; height: auto; touch-action: none; background: var(--fundo); border-radius: var(--raio-sm); }
  .eixo { stroke: var(--texto-secundario); stroke-width: 1.5; }
  .marca { fill: var(--texto-secundario); font-family: var(--fonte-mono); font-size: 10px; }
  .rot { fill: var(--texto-secundario); font-family: var(--fonte-mono); font-size: 8px; }
  .cand { fill: var(--superficie); stroke: var(--texto); stroke-width: 1.5; }
  .cruz { stroke: var(--aviso); stroke-width: 3; fill: none; }
  .tol { fill: none; stroke: var(--aviso); stroke-dasharray: 3 3; }
  .alca { fill: var(--destaque); fill-opacity: 0.8; stroke: var(--superficie); stroke-width: 3; cursor: grab; }
  .alca:focus-visible { outline: none; stroke: var(--texto); }
</style>

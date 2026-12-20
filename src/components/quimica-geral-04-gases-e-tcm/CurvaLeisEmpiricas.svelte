<script lang="ts">
  // Cena 2: Boyle (p × V a T fixa) e Charles (V × T a p fixa, extrapolando a 0 K). 1,00 mol.
  import { leiGasIdeal, ZERO_C } from '../../lib/quimica-geral-04-gases-e-tcm';

  let { descricao }: { descricao: string } = $props();
  let lei = $state<'boyle' | 'charles'>('boyle');
  let i = $state(3);
  const VOLS = [5, 7.5, 10, 15, 20, 30, 40, 50];
  const TS = [-100, -50, 0, 25, 50, 100, 150, 200];
  const W = 300, H = 180, ml = 36, mb = 24;
  const fmt = (x: number, c = 1) => x.toFixed(c).replace('.', ',');
  const pB = (v: number) => leiGasIdeal({ v_L: v, n_mol: 1, t_K: 300 }).p_atm;
  const vC = (tc: number) => leiGasIdeal({ p_atm: 1, n_mol: 1, t_K: tc + ZERO_C }).v_L;
  const eixo = $derived(lei === 'boyle'
    ? { x0: 0, x1: 55, y1: 5, xr: 'V (L)', yr: 'p (atm)' }
    : { x0: -280, x1: 210, y1: 45, xr: 't (°C)', yr: 'V (L)' });
  const px = (x: number) => ml + ((x - eixo.x0) / (eixo.x1 - eixo.x0)) * (W - ml - 8);
  const py = (y: number) => H - mb - (y / eixo.y1) * (H - mb - 8);
  const curva = $derived(lei === 'boyle'
    ? Array.from({ length: 60 }, (_, k) => 4 + k * 0.85).map((x) => `${px(x)},${py(pB(x))}`).join(' ')
    : [-ZERO_C, 210].map((x) => `${px(x)},${py(vC(x))}`).join(' '));
  const ponto = $derived(lei === 'boyle' ? { x: VOLS[i], y: pB(VOLS[i]) } : { x: TS[i], y: vC(TS[i]) });
  const mover = (d: number) => (i = Math.max(0, Math.min(7, i + d)));
</script>

<section class="lei" data-area="solidos" aria-label="Leis empíricas dos gases">
  <div class="grupo" role="group" aria-label="Lei">
    <button type="button" class="botao botao-secundario" aria-pressed={lei === 'boyle'} onclick={() => (lei = 'boyle')}>Boyle (T fixa, 300 K)</button>
    <button type="button" class="botao botao-secundario" aria-pressed={lei === 'charles'} onclick={() => (lei = 'charles')}>Charles (p fixa, 1 atm)</button>
  </div>
  <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label={lei === 'boyle' ? 'Gráfico de pressão contra volume: hipérbole decrescente' : 'Gráfico de volume contra temperatura em Celsius: reta que chega a volume zero em menos 273,15 graus'}>
    <line x1={ml} y1={H - mb} x2={W - 8} y2={H - mb} stroke="var(--texto-secundario)" />
    <line x1={ml} y1={8} x2={ml} y2={H - mb} stroke="var(--texto-secundario)" />
    {#if lei === 'charles'}<line x1={px(-ZERO_C)} y1={8} x2={px(-ZERO_C)} y2={H - mb} stroke="var(--area)" stroke-dasharray="4 3" /><text x={px(-ZERO_C) + 3} y="20" font-size="9" fill="var(--texto)">−273,15 °C = 0 K</text>{/if}
    <polyline points={curva} fill="none" stroke="var(--area)" stroke-width="2.5" stroke-dasharray={lei === 'charles' ? '5 3' : 'none'} />
    <circle cx={px(ponto.x)} cy={py(ponto.y)} r="5" fill="var(--area)" />
    <text x={W - 8} y={H - 6} font-size="10" text-anchor="end" fill="var(--texto)">{eixo.xr}</text>
    <text x="4" y="12" font-size="10" fill="var(--texto)">{eixo.yr}</text>
  </svg>
  <div class="grupo" role="group" aria-label="Mover o ponto">
    <button type="button" class="botao botao-secundario" onclick={() => mover(-1)} disabled={i === 0}>←</button>
    <button type="button" class="botao botao-secundario" onclick={() => mover(1)} disabled={i === 7}>→</button>
  </div>
  <div class="resultado" role="status" aria-live="polite">
    {#if lei === 'boyle'}
      <strong>V = {fmt(ponto.x)} L → p = {fmt(ponto.y, 2)} atm · pV = {fmt(ponto.x * ponto.y, 1)} atm L</strong>
      <span>O produto pV não muda: dobrar o volume reduz a pressão à metade (1 mol, 300 K).</span>
    {:else}
      <strong>t = {ponto.x} °C ({fmt(ponto.x + ZERO_C, 2)} K) → V = {fmt(ponto.y, 1)} L · V/T = {fmt(ponto.y / (ponto.x + ZERO_C), 4)} L K⁻¹</strong>
      <span>V é proporcional a T em kelvin. A linha tracejada é extrapolação: o gás real liquefaz antes de chegar a 0 K.</span>
    {/if}
  </div>
</section>

<style>
  .lei { display: grid; gap: var(--espaco-3); min-width: 0; }
  .grupo { display: flex; flex-wrap: wrap; gap: var(--espaco-2); align-items: center; }
  .botao[aria-pressed='true'] { background: var(--area-suave); color: var(--area); outline: 2px solid var(--area); outline-offset: 1px; }
  .botao:focus-visible { outline: var(--contorno-foco, 2px) solid var(--destaque); outline-offset: 2px; }
  svg { width: 100%; max-width: 32rem; height: auto; border: 2px solid var(--area); border-radius: var(--raio-md); }
  .resultado { display: grid; gap: 4px; padding: var(--espaco-3); border: 2px solid var(--area); background: var(--area-suave); border-radius: var(--raio-md); font-size: var(--tamanho-rotulo); line-height: var(--linha-rotulo); }
</style>

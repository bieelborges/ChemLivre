<script lang="ts">
  // Cena 1 (âncora): câmara de partículas. Velocidade desenhada ∝ √(T/M); pressão pelo modelo puro (n = 1,00 mol).
  import { onMount } from 'svelte';
  import { gas, massaMolar, leiGasIdeal, velocidadeRms, energiaCineticaMolar, velocidadeRelativa } from '../../lib/quimica-geral-04-gases-e-tcm';

  let { descricao }: { descricao: string } = $props();
  const GASES = ['He', 'N2', 'Xe'];
  const TEMPS = [200, 300, 600];
  const VOLS = [10, 20, 40];
  let g = $state('He');
  let t = $state(300);
  let v = $state(20);
  const M = $derived(massaMolar(gas(g).formula));
  const pressao = $derived(leiGasIdeal({ v_L: v, n_mol: 1, t_K: t }).p_atm);
  const urms = $derived(velocidadeRms(M / 1000, t));
  const ec = $derived(energiaCineticaMolar(t));
  const fmt = (x: number, c = 1) => x.toFixed(c).replace('.', ',');
  const W = 300, H = 160, N = 22;
  const larguraCaixa = $derived((v / 40) * (W - 20));
  const parts = $state(Array.from({ length: N }, (_, i) => ({ x: 20 + ((i * 37) % 120), y: 15 + ((i * 53) % 130), ang: (i * 2.399) % (2 * Math.PI) })));
  let reduzido = $state(false);

  onMount(() => {
    reduzido = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduzido) return;
    let raf = 0;
    const passo = () => {
      const vel = 1.1 * velocidadeRelativa(M, t) * 2.2; // px por quadro; He a 300 K ≈ 2,4
      for (const p of parts) {
        p.x += Math.cos(p.ang) * vel; p.y += Math.sin(p.ang) * vel;
        const lim = 10 + larguraCaixa;
        if (p.x < 10) { p.x = 10; p.ang = Math.PI - p.ang; }
        if (p.x > lim) { p.x = lim; p.ang = Math.PI - p.ang; }
        if (p.y < 8) { p.y = 8; p.ang = -p.ang; }
        if (p.y > H - 8) { p.y = H - 8; p.ang = -p.ang; }
      }
      raf = requestAnimationFrame(passo);
    };
    raf = requestAnimationFrame(passo);
    return () => cancelAnimationFrame(raf);
  });
</script>

<section class="cam" data-area="solidos" aria-label="Câmara cinética de um gás">
  <div class="grupo" role="group" aria-label="Gás">
    {#each GASES as x (x)}<button type="button" class="botao botao-secundario" aria-pressed={g === x} onclick={() => (g = x)}>{gas(x).texto}</button>{/each}
  </div>
  <div class="grupo" role="group" aria-label="Temperatura">
    {#each TEMPS as x (x)}<button type="button" class="botao botao-secundario" aria-pressed={t === x} onclick={() => (t = x)}>{x} K</button>{/each}
  </div>
  <div class="grupo" role="group" aria-label="Volume da câmara, 1,00 mol de gás">
    {#each VOLS as x (x)}<button type="button" class="botao botao-secundario" aria-pressed={v === x} onclick={() => (v = x)}>{x} L</button>{/each}
  </div>
  <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label={`Câmara com ${N} partículas de ${gas(g).texto} a ${t} kelvins em ${v} litros`}>
    <rect x="10" y="4" width={larguraCaixa} height={H - 8} fill="none" stroke="var(--area)" stroke-width="3" />
    <rect x={10 + larguraCaixa} y="4" width="6" height={H - 8} fill="var(--area)" />
    {#each parts as p, i (i)}
      <circle cx={Math.min(p.x, 10 + larguraCaixa)} cy={p.y} r={g === 'Xe' ? 6 : g === 'N2' ? 4.5 : 3.2} fill="var(--area-suave)" stroke="var(--area)" stroke-width="1.5" />
    {/each}
  </svg>
  <div class="resultado" role="status" aria-live="polite">
    <strong>p = {fmt(pressao, 2)} atm · u<sub>rms</sub> = {fmt(urms, 0)} m s⁻¹ · energia cinética média = {fmt(ec / 1000, 2)} kJ mol⁻¹</strong>
    <span>{gas(g).texto} (M = {fmt(M, 2)} g mol⁻¹). Mais calor, mais rápido; menor volume, mais batidas na parede e mais pressão. A energia cinética média só depende de T, então muda com a temperatura e não com o gás.{reduzido ? ' (Animação desligada pelo seu sistema; as posições são fixas.)' : ''}</span>
  </div>
</section>

<style>
  .cam { display: grid; gap: var(--espaco-3); min-width: 0; }
  .grupo { display: flex; flex-wrap: wrap; gap: var(--espaco-2); align-items: center; }
  .botao[aria-pressed='true'] { background: var(--area-suave); color: var(--area); outline: 2px solid var(--area); outline-offset: 1px; }
  .botao:focus-visible { outline: var(--contorno-foco, 2px) solid var(--destaque); outline-offset: 2px; }
  svg { width: 100%; max-width: 32rem; height: auto; border: 2px solid var(--area); border-radius: var(--raio-md); }
  .resultado { display: grid; gap: 4px; padding: var(--espaco-3); border: 2px solid var(--area); background: var(--area-suave); border-radius: var(--raio-md); font-size: var(--tamanho-rotulo); line-height: var(--linha-rotulo); }
</style>

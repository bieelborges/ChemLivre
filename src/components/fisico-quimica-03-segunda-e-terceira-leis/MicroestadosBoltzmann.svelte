<script lang="ts">
  // Cena 2: duas caixas, N partículas, W e S = kB ln W.
  import './estilo.css';
  import FichaSvg from '../visuais/FichaSvg.svelte';
  import { entropiaBoltzmann } from '../../lib/fisico-quimica-03-segunda-e-terceira-leis';
  import { fmt } from '../fisico-quimica-01-gases-reais/grafico';
  let { descricao }: { descricao: string } = $props();
  const N = 20;
  let nA = $state(N); let palpite = $state<string | null>(null);
  const e = $derived(entropiaBoltzmann(N, nA));
  const barras = Array.from({ length: N + 1 }, (_, k) => entropiaBoltzmann(N, k));
  const W = 320, H = 110, base = 96, topo = 8;
  const bw = (W - 20) / (N + 1);
  const mover = (d: number) => { nA = Math.min(N, Math.max(0, nA + d)); };
  const fmtW = (w: number) => (w < 1e6 ? fmt(Math.round(w), 0) : w.toExponential(2).replace('.', ',').replace('e+', ' × 10^'));
  const ativar = (ev: KeyboardEvent, f: () => void) => { if (ev.key === 'Enter' || ev.key === ' ') { ev.preventDefault(); f(); } };
  const pos = (i: number, lado: number) => ({ x: 20 + lado * 160 + (i % 5) * 26 + 12, y: 22 + Math.floor(i / 5) * 24 });
  function teclaBarra(ev: KeyboardEvent) {
    const d = ev.key === 'ArrowRight' || ev.key === 'ArrowUp' ? 1 : ev.key === 'ArrowLeft' || ev.key === 'ArrowDown' ? -1 : 0;
    if (ev.key === 'Home') { ev.preventDefault(); nA = 0; } else if (ev.key === 'End') { ev.preventDefault(); nA = N; } else if (d) { ev.preventDefault(); mover(d); }
  }
  const esquerda = $derived(Array.from({ length: nA }, (_, i) => i));
  const direita = $derived(Array.from({ length: N - nA }, (_, i) => i));
</script>

<!-- ai-design-check-ignore-next-line sentence-case -- Carnot e Boltzmann são nomes próprios -->
<section role="group" class="bloco fq3" data-area="redox" aria-label="Microestados de Boltzmann">
  <svg viewBox="0 0 {W} {H + 132}" width="100%" role="group" aria-label={descricao} class="fig">
    <text x="10" y="12" class="rot">toque numa partícula para passá-la à outra metade</text>
    <rect x="16" y="16" width="140" height="104" rx="6" class="cx" /><rect x="176" y="16" width="140" height="104" rx="6" class="cx" />
    <text x="86" y="132" text-anchor="middle" class="rot">esquerda: {nA}</text><text x="246" y="132" text-anchor="middle" class="rot">direita: {N - nA}</text>
    {#each esquerda as i (i)}{@const q = pos(i, 0)}
      <circle cx={q.x} cy={q.y} r="8" class="bola" />
      <circle cx={q.x} cy={q.y} r="12" class="toque" role="button" tabindex={i === 0 ? 0 : -1} aria-label="Passar uma partícula para a direita" onclick={() => mover(-1)} onkeydown={(ev) => ativar(ev, () => mover(-1))} />
    {/each}
    {#each direita as i (i)}{@const q = pos(i, 1)}
      <circle cx={q.x} cy={q.y} r="8" class="bola" />
      <circle cx={q.x} cy={q.y} r="12" class="toque" role="button" tabindex={i === 0 ? 0 : -1} aria-label="Passar uma partícula para a esquerda" onclick={() => mover(1)} onkeydown={(ev) => ativar(ev, () => mover(1))} />
    {/each}
    <g transform="translate(0 140)">
    <line x1="10" y1={base} x2={W - 10} y2={base} class="eixo" />
    {#each barras as b, k}
      <rect x={10 + k * bw + 1} y={base - b.S_normalizado * (base - topo)} width={bw - 2} height={b.S_normalizado * (base - topo)} class="barra" class:atual={k === nA} />
      <rect x={10 + k * bw} y={topo} width={bw} height={base - topo} class="toque" tabindex="-1" aria-hidden="true" onclick={() => (nA = k)} />
    {/each}
    <rect x="10" y={topo} width={W - 20} height={base - topo} class="foco" role="slider" tabindex="0" aria-label="Partículas na metade esquerda (toque numa barra)" aria-valuemin={0} aria-valuemax={N} aria-valuenow={nA} onkeydown={teclaBarra} />
    <text x={W / 2} y={H - 2} text-anchor="middle" class="rot">toque numa barra: partículas na esquerda (0 a {N}) · altura = S/Smáx</text>
    </g>
  </svg>
  {#if palpite === null}
    <svg viewBox="0 0 {W} 70" width="100%" role="group" aria-label="Prever a distribuição" class="fig">
      <text x="4" y="16" class="rot">Se as {N} partículas se espalham ao acaso, o arranjo mais provável é…</text>
      {#each ['todas na esquerda', 'metade e metade', 'todas na direita'] as o, k (o)}
        <FichaSvg x={4 + k * 106} y={28} w={100} h={30} rotulo={o} fonte={9.5} aria={`Prever: ${o}`} onescolher={() => (palpite = o)} />
      {/each}
    </svg>
  {:else}
    <div class="resultado" role="status" aria-live="polite">
      <strong>{palpite === 'metade e metade' ? 'Acertou. ' : 'Não era isso. '}Há mais maneiras de chegar a 10 + 10 (184 756) do que a 20 + 0 (uma só).</strong>
      <span>Agora: n<sub>A</sub> = {nA} · W = {fmtW(e.W)} · S = k<sub>B</sub> ln W = {e.S_JK.toExponential(2).replace('.', ',').replace('e-', ' × 10^−')} J/K. Dividir o espaço em metades iguais maximiza W, e por isso a expansão ao vácuo é espontânea.</span>
    </div>
  {/if}
</section>

<style>
  .fig { max-width: 38rem; user-select: none; }
  .cx { fill: var(--superficie); stroke: var(--area); stroke-width: 2; }
  .fig .bola { fill: var(--area); }
  .foco { fill: transparent; pointer-events: none; }
  .foco:focus-visible { outline: var(--contorno-foco, 2px) solid var(--destaque); }
  .toque-linha { fill: none; stroke: transparent; stroke-width: 28; cursor: pointer; pointer-events: stroke; }
  .toque-linha:focus-visible { stroke: var(--destaque); stroke-opacity: 0.35; }
  .toque { fill: transparent; cursor: pointer; }
  .toque:focus-visible { outline: var(--contorno-foco, 2px) solid var(--destaque); }
  .barra { fill: var(--texto-secundario); opacity: 0.45; }
  .barra.atual { fill: var(--area); opacity: 1; }
</style>

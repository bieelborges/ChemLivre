<script lang="ts">
  // Cena 2: duas caixas, N partículas, W e S = kB ln W.
  import './estilo.css';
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
  const esquerda = $derived(Array.from({ length: nA }, (_, i) => i));
  const direita = $derived(Array.from({ length: N - nA }, (_, i) => i));
</script>

<section class="bloco fq3" data-area="redox" aria-label="Microestados de Boltzmann">
  <div class="grupo" role="group" aria-label="Partículas na caixa da esquerda">
    <button type="button" class="botao botao-secundario" onclick={() => mover(-1)} disabled={nA === 0}>− 1 na esquerda</button>
    <button type="button" class="botao botao-secundario" onclick={() => mover(1)} disabled={nA === N}>+ 1 na esquerda</button>
    <button type="button" class="botao botao-secundario" onclick={() => (nA = N)}>Todas à esquerda</button>
    <button type="button" class="botao botao-secundario" onclick={() => (nA = N / 2)}>Metade e metade</button>
  </div>
  <div class="caixas" aria-hidden="true">
    <div class="caixa">{#each esquerda as _}<span class="bola"></span>{/each}</div>
    <div class="caixa">{#each direita as _}<span class="bola"></span>{/each}</div>
  </div>
  <svg viewBox="0 0 {W} {H}" role="img" aria-label={descricao}>
    <line x1="10" y1={base} x2={W - 10} y2={base} class="eixo" />
    {#each barras as b, k}
      <rect x={10 + k * bw + 1} y={base - b.S_normalizado * (base - topo)} width={bw - 2} height={b.S_normalizado * (base - topo)} class="barra" class:atual={k === nA} />
    {/each}
    <text x={W / 2} y={H - 2} text-anchor="middle" class="rot">partículas na esquerda (0 a {N}) · altura = S/Smáx</text>
  </svg>
  {#if palpite === null}
    <div class="grupo" role="group" aria-label="Prever a distribuição"><span class="et">Antes de ver: se as {N} partículas se espalham ao acaso, o arranjo mais provável é…</span>
      {#each ['todas na esquerda', 'metade e metade', 'todas na direita'] as o}<button type="button" class="botao botao-secundario" onclick={() => (palpite = o)}>{o}</button>{/each}</div>
  {:else}
    <div class="resultado" role="status" aria-live="polite">
      <strong>{palpite === 'metade e metade' ? 'Acertou. ' : 'Não era isso. '}Há mais maneiras de chegar a 10 + 10 (184 756) do que a 20 + 0 (uma só).</strong>
      <span>Agora: n<sub>A</sub> = {nA} · W = {fmtW(e.W)} · S = k<sub>B</sub> ln W = {e.S_JK.toExponential(2).replace('.', ',').replace('e-', ' × 10^−')} J/K. Dividir o espaço em metades iguais maximiza W, e por isso a expansão ao vácuo é espontânea.</span>
    </div>
  {/if}
</section>

<style>
  .caixas { display: grid; grid-template-columns: 1fr 1fr; gap: var(--espaco-2); }
  .caixa { display: flex; flex-wrap: wrap; gap: 5px; min-height: 76px; padding: var(--espaco-2); border: 2px solid var(--texto-secundario); border-radius: var(--raio-md); align-content: flex-start; }
  .bola { width: 14px; height: 14px; border-radius: 50%; background: var(--area); }
  .barra { fill: var(--texto-secundario); opacity: 0.45; }
  .barra.atual { fill: var(--area); opacity: 1; }
</style>

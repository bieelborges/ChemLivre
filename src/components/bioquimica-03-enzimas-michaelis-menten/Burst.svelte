<script lang="ts">
  // Cena 4: explosão pré-estacionária (burst) da quimotripsina com substrato em excesso.
  import './estilo.css';
  import { preEstacionarioBurst } from '../../lib/bioquimica-03-enzimas-michaelis-menten';
  import { linear, polilinha, fmt } from '../fisico-quimica-01-gases-reais/grafico';
  let { descricao }: { descricao: string } = $props();
  let k3 = $state(1); let palpite = $state<string | null>(null);
  const E = 10, K2 = 100;
  const pts = $derived(Array.from({ length: 121 }, (_, k) => { const t = k * 0.05; return { x: t, y: preEstacionarioBurst(t, E, K2, k3).produto }; }));
  const r = $derived(preEstacionarioBurst(0, E, K2, k3));
  const W = 320, H = 170, fx = linear(0, 6, 36, W - 8), fy = linear(0, 25, H - 26, 10);
</script>

<section role="group" class="bloco bq3" data-area="acidos" aria-label="Explosão pré-estacionária">
  {#if palpite === null}
    <div class="grupo" role="group" aria-label="Prever"><span class="et">Antes de ver: o primeiro ciclo libera de produto, por enzima…</span>
      {#each [['menos', 'menos de 1'], ['um', 'cerca de 1'], ['muito', 'muito mais que 1']] as o}<button type="button" class="botao botao-secundario" onclick={() => (palpite = o[0])}>{o[1]}</button>{/each}</div>
  {:else}
    <div class="grupo" role="group" aria-label="Desacilação"><span class="et">Desacilação k3 (s⁻¹), com acilação k2 = {K2} s⁻¹</span>{#each [0.5, 1, 5] as v}<button type="button" class="botao botao-secundario" aria-pressed={k3 === v} onclick={() => (k3 = v)}>{fmt(v, 1)}</button>{/each}</div>
    <svg viewBox="0 0 {W} {H}" role="img" aria-label={descricao}>
      <line x1="36" y1={H - 26} x2={W - 8} y2={H - 26} class="eixo" /><line x1="36" y1="10" x2="36" y2={H - 26} class="eixo" />
      <line x1="36" y1={fy(E)} x2={W - 8} y2={fy(E)} class="ref" /><text x={W - 8} y={fy(E) - 4} text-anchor="end" class="rot">[E]total = {E} µM</text>
      <polyline points={polilinha(pts, fx, fy)} class="curva" />
      {#each [0, 2, 4, 6] as t}<text x={fx(t)} y={H - 12} text-anchor="middle" class="rot">{t}</text>{/each}
      <text x={(36 + W) / 2} y={H - 2} text-anchor="middle" class="rot">tempo (s)</text><text x="4" y="14" class="rot">p-nitrofenol (µM)</text>
    </svg>
    <div class="resultado" role="status" aria-live="polite">
      <strong>{palpite === 'um' ? 'Acertou. ' : 'Não era isso. '}A explosão tem {fmt(r.amplitude, 1)} µM, quase {fmt(r.amplitude / E, 2)} por enzima; depois a reta sobe só {fmt(r.velocidadeEstacionaria, 1)} µM/s.</strong>
      <span>Cada sítio acila rápido e libera um p-nitrofenol; a desacilação lenta limita os ciclos seguintes (Lehninger, p. 216). Modelo de dois passos com substrato em excesso; k2 e k3 são valores meus.</span>
    </div>
  {/if}
</section>

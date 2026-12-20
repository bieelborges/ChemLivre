<script lang="ts">
  // Cena 3: efeito hidrofóbico. Cadeias apolares dispersas ficam cercadas por água ordenada; ao se agruparem, parte dessa água é liberada (ΔS da água > 0).
  import './estilo.css';
  let { descricao }: { descricao: string } = $props();
  let junto = $state(false); let palpite = $state<string | null>(null);
  // posições das moléculas de água ordenadas (aneis em torno de cada cadeia) e livres
  const aneis = (cx: number, cy: number, n: number, r: number) => Array.from({ length: n }, (_, k) => ({ x: cx + r * Math.cos((2 * Math.PI * k) / n), y: cy + r * Math.sin((2 * Math.PI * k) / n) }));
  const A = $derived(junto ? [{ cx: 130, cy: 50 }, { cx: 170, cy: 50 }] : [{ cx: 70, cy: 50 }, { cx: 230, cy: 50 }]);
  const ordenadas = $derived(junto ? aneis(150, 50, 14, 36) : [...aneis(70, 50, 10, 24), ...aneis(230, 50, 10, 24)]);
  const nOrd = $derived(ordenadas.length);
  function alternar(v: boolean) { junto = v; }
</script>

<section class="bloco bq1" data-area="acidos" aria-label="Efeito hidrofóbico">
  <div class="grupo" role="group" aria-label="Estado das cadeias"><span class="et">Duas cadeias apolares</span>
    <button type="button" class="botao botao-secundario" aria-pressed={!junto} onclick={() => alternar(false)}>Separadas</button>
    <button type="button" class="botao botao-secundario" aria-pressed={junto} onclick={() => alternar(true)}>Agrupadas</button></div>
  {#if palpite === null}
    <div class="grupo" role="group" aria-label="Prever"><span class="et">Antes de ver: ao agrupar as cadeias, a entropia da água…</span>
      {#each [['sobe', 'aumenta'], ['desce', 'diminui']] as o}<button type="button" class="botao botao-secundario" onclick={() => (palpite = o[0])}>{o[1]}</button>{/each}</div>
  {:else}
    <svg viewBox="0 0 300 100" role="img" aria-label={descricao}>
      {#each A as c}<rect x={c.cx - 12} y={c.cy - 8} width="24" height="16" rx="8" class="cadeia" />{/each}
      {#each ordenadas as p}<circle cx={p.x} cy={p.y} r="3" class="agua-ord" />{/each}
      <text x="150" y="96" text-anchor="middle" class="rot">{nOrd} moléculas de água em gaiola ordenada (esquema)</text>
    </svg>
    <div class="resultado" role="status" aria-live="polite">
      <strong>{palpite === 'sobe' ? 'Acertou: ' : 'Não era isso: '}agrupar libera água ordenada, e a entropia da água aumenta (ΔS &gt; 0).</strong>
      <span>As cadeias não se "repelem" da água por uma força: o ganho é de entropia do solvente. Por isso −TΔS fica negativo e o agrupamento é espontâneo, mesmo sem atração forte entre as cadeias. Desenho esquemático; sem números de ΔH ou ΔS.</span>
    </div>
  {/if}
</section>
<style>
  .cadeia { fill: var(--texto-secundario); opacity: 0.7; }
  .agua-ord { fill: var(--area); opacity: 0.8; }
</style>

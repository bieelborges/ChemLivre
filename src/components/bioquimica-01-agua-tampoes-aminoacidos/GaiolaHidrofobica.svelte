<script lang="ts">
  // Cena 3: efeito hidrofóbico. Cadeias apolares dispersas ficam cercadas por água ordenada; ao se agruparem, parte dessa água é liberada (ΔS da água > 0).
  import './estilo.css';
  import FichaSvg from '../visuais/FichaSvg.svelte';
  let { descricao }: { descricao: string } = $props();
  let junto = $state(false); let palpite = $state<string | null>(null);
  // posições das moléculas de água ordenadas (aneis em torno de cada cadeia) e livres
  const aneis = (cx: number, cy: number, n: number, r: number) => Array.from({ length: n }, (_, k) => ({ x: cx + r * Math.cos((2 * Math.PI * k) / n), y: cy + r * Math.sin((2 * Math.PI * k) / n) }));
  const A = $derived(junto ? [{ cx: 130, cy: 50 }, { cx: 170, cy: 50 }] : [{ cx: 70, cy: 50 }, { cx: 230, cy: 50 }]);
  const ordenadas = $derived(junto ? aneis(150, 50, 14, 36) : [...aneis(70, 50, 10, 24), ...aneis(230, 50, 10, 24)]);
  const nOrd = $derived(ordenadas.length);
  function alternar(v: boolean) { junto = v; }
</script>

<section role="group" class="bloco bq1" data-area="acidos" aria-label="Efeito hidrofóbico">
  <svg viewBox="0 0 400 {palpite === null ? 102 : 44}" width="100%" role="group" aria-label="Escolhas e previsão" class="palco">
    <FichaSvg x={4} y={4} w={120} h={30} rotulo="Separadas" ativa={!junto} onescolher={() => alternar(false)} />
    <FichaSvg x={130} y={4} w={120} h={30} rotulo="Agrupadas" ativa={junto} onescolher={() => alternar(true)} />
    {#if palpite === null}
      <text x="4" y="58" class="rot">Ao agrupar as duas cadeias apolares, a entropia da água…</text>
      <FichaSvg x={4} y={66} w={120} h={30} rotulo="aumenta" fonte={9.5} onescolher={() => (palpite = 'sobe')} />
      <FichaSvg x={130} y={66} w={120} h={30} rotulo="diminui" fonte={9.5} onescolher={() => (palpite = 'desce')} />
    {/if}
  </svg>
  {#if palpite !== null}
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

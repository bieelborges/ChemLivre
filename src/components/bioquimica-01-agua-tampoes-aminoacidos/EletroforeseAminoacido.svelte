<script lang="ts">
  // Cena 5: migração em campo elétrico. Z > 0 vai ao cátodo (−); Z < 0 vai ao ânodo (+); em pH = pI não migra.
  import './estilo.css';
  import { aminoacidoPorTres, gruposDoAminoacido, gruposDoPeptideo, cargaLiquida, pontoIsoeletrico, migracao, type Grupo } from '../../lib/bioquimica-01-agua-tampoes-aminoacidos';
  import { fmt } from '../fisico-quimica-01-gases-reais/grafico';
  let { descricao }: { descricao: string } = $props();
  const ESPECIES: { id: string; n: string; g: Grupo[] }[] = [
    ...['Gly', 'Asp', 'Lys', 'His'].map((t) => ({ id: t, n: aminoacidoPorTres(t).nome, g: gruposDoAminoacido(aminoacidoPorTres(t)) })),
    { id: 'DHK', n: 'Asp-His-Lys', g: gruposDoPeptideo(['Asp', 'His', 'Lys']) },
  ];
  const PHS = [3, 7, 11];
  let ei = $state(1); let pi = $state(1); let palpite = $state<string | null>(null);
  const esp = $derived(ESPECIES[ei]);
  const pH = $derived(PHS[pi]);
  const Z = $derived(cargaLiquida(pH, esp.g));
  const pI = $derived(pontoIsoeletrico(esp.g));
  const mig = $derived(migracao(Z));
  const NOME = { catodo: 'cátodo (−)', anodo: 'ânodo (+)', parado: 'fica parado' } as const;
  function mudar(f: () => void) { f(); palpite = null; }
  const dx = $derived(mig === 'catodo' ? -1 : mig === 'anodo' ? 1 : 0);
</script>

<section class="bloco bq1" data-area="acidos" aria-label="Eletroforese">
  <div class="grupo" role="group" aria-label="Molécula"><span class="et">Molécula</span>{#each ESPECIES as o, i}<button type="button" class="botao botao-secundario" aria-pressed={ei === i} onclick={() => mudar(() => (ei = i))}>{o.n}</button>{/each}</div>
  <div class="grupo" role="group" aria-label="pH do tampão"><span class="et">pH do tampão</span>{#each PHS as v, i}<button type="button" class="botao botao-secundario" aria-pressed={pi === i} onclick={() => mudar(() => (pi = i))}>{v}</button>{/each}</div>
  {#if palpite === null}
    <div class="grupo" role="group" aria-label="Prever"><span class="et">Antes de ver: com o campo ligado, {esp.n} vai para…</span>
      {#each [['catodo', 'o cátodo (−)'], ['anodo', 'o ânodo (+)'], ['parado', 'fica parado']] as o}<button type="button" class="botao botao-secundario" onclick={() => (palpite = o[0])}>{o[1]}</button>{/each}</div>
  {:else}
    <svg viewBox="0 0 300 70" role="img" aria-label={descricao}>
      <rect x="20" y="22" width="260" height="26" rx="4" class="faixa" />
      <text x="10" y="39" text-anchor="middle" class="rot">−</text><text x="290" y="39" text-anchor="middle" class="rot">+</text>
      <text x="26" y="16" class="rot">cátodo</text><text x="274" y="16" text-anchor="end" class="rot">ânodo</text>
      <circle cx="150" cy="35" r="4" class="agua-ord" opacity="0.4" />
      <circle cx={150 + dx * 70} cy="35" r="6" class="ponto" />
      {#if dx !== 0}<line x1="150" y1="35" x2={150 + dx * 58} y2="35" class="curva" />{/if}
      <text x="150" y="64" text-anchor="middle" class="rot">posição inicial no centro</text>
    </svg>
    <div class="resultado" role="status" aria-live="polite">
      <strong>{palpite === mig ? 'Acertou. ' : 'Não era isso. '}Em pH {pH}, Z = {fmt(Z, 2)} e {esp.n} vai para: {NOME[mig]}.</strong>
      <span>pI = {fmt(pI, 2)}. pH &lt; pI deixa a molécula positiva (cátodo); pH &gt; pI, negativa (ânodo). É isso que separa proteínas na focalização isoelétrica. Para o tripeptídeo, os pKa terminais são os do aminoácido livre (aproximação).</span>
    </div>
  {/if}
</section>
<style>
  .agua-ord { fill: var(--texto-secundario); }
</style>

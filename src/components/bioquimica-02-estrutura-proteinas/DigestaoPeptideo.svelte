<script lang="ts">
  // Cena 1: Edman e digestão específica. Cada reagente corta no lado C-terminal de certos resíduos (Pro seguinte bloqueia).
  import './estilo.css';
  import { digerirPeptideo, sitiosDeClivagem, edmanCiclo, type Reagente } from '../../lib/bioquimica-02-estrutura-proteinas';
  let { descricao }: { descricao: string } = $props();
  const PEPTIDEOS = [
    ['Ala', 'Phe', 'Gly', 'Lys', 'Val', 'Tyr'],
    ['Gly', 'Arg', 'Met', 'Lys', 'Pro', 'Trp', 'Ser'],
    ['Ser', 'Met', 'Tyr', 'Lys', 'Leu', 'Phe', 'Arg'],
  ];
  const REAGENTES: [Reagente, string][] = [['tripsina', 'tripsina (após Lys, Arg)'], ['quimotripsina', 'quimotripsina (após Phe, Trp, Tyr)'], ['cnbr', 'CNBr (após Met)']];
  let ip = $state(0); let ir = $state(0); let palpite = $state<number | null>(null);
  const seq = $derived(PEPTIDEOS[ip]);
  const reag = $derived(REAGENTES[ir][0]);
  const cortes = $derived(sitiosDeClivagem(seq, reag));
  const frag = $derived(digerirPeptideo(seq, reag));
  const faixa = (n: number) => (n >= 4 ? 4 : n);
  function mudar(f: () => void) { f(); palpite = null; }
  const W = 340, dx = 44;
</script>

<section class="bloco bq2" data-area="acidos" aria-label="Edman e digestão de peptídeos">
  <div class="grupo" role="group" aria-label="peptídeo"><span class="et">Peptídeo</span>{#each PEPTIDEOS as p, i}<button type="button" class="botao botao-secundario" aria-pressed={ip === i} onclick={() => mudar(() => (ip = i))}>{p.length} resíduos</button>{/each}</div>
  <div class="grupo" role="group" aria-label="reagente"><span class="et">Reagente</span>{#each REAGENTES as r, i}<button type="button" class="botao botao-secundario" aria-pressed={ir === i} onclick={() => mudar(() => (ir = i))}>{r[1]}</button>{/each}</div>
  {#if palpite === null}
    <div class="grupo" role="group" aria-label="Prever"><span class="et">Antes de ver: quantos fragmentos saem?</span>
      {#each [1, 2, 3, 4] as n}<button type="button" class="botao botao-secundario" onclick={() => (palpite = n)}>{n === 4 ? '4 ou mais' : n}</button>{/each}</div>
  {:else}
    <svg viewBox="0 0 {W} 70" role="img" aria-label={descricao}>
      {#each seq as r, i}
        <circle cx={26 + i * dx} cy="30" r="15" class="no" />
        <text x={26 + i * dx} y="34" text-anchor="middle" class="rot">{r}</text>
        {#if cortes.includes(i)}<line x1={26 + i * dx + dx / 2} y1="8" x2={26 + i * dx + dx / 2} y2="52" class="ss" />{/if}
      {/each}
      <text x="4" y="66" class="regiao">N</text><text x={W - 12} y="66" class="regiao">C</text>
    </svg>
    <div class="resultado" role="status" aria-live="polite">
      <strong>{palpite === faixa(frag.length) ? 'Acertou. ' : 'Não era isso. '}{frag.length} fragmento{frag.length > 1 ? 's' : ''}{cortes.length === 0 ? ' (este reagente não corta aqui)' : ''}.</strong>
      <span>{#each frag as f}<span class="frag">{f.join('–')}</span>{/each}</span>
      <span>Edman (um ciclo remove o resíduo do N-terminal como PTH): ciclo 1 → {edmanCiclo(seq, 1)}, ciclo 2 → {edmanCiclo(seq, 2)}, ciclo 3 → {edmanCiclo(seq, 3)}. Com os fragmentos de dois reagentes, as sobreposições dão a ordem.</span>
    </div>
  {/if}
</section>

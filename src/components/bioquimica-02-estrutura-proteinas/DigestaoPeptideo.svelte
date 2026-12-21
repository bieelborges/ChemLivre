<script lang="ts">
  // Cena 1: Edman e digestão específica. Cada reagente corta no lado C-terminal de certos resíduos (Pro seguinte bloqueia).
  import './estilo.css';
  import FichaSvg from '../visuais/FichaSvg.svelte';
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

<section role="group" class="bloco bq2" data-area="acidos" aria-label="Edman e digestão de peptídeos">
  <svg viewBox="0 0 400 {palpite === null ? 146 : 94}" width="100%" role="group" aria-label="Peptídeo, reagente e previsão" class="palco">
    <text x="4" y="22" class="rot">peptídeo</text>
    {#each PEPTIDEOS as p, i (i)}
      <FichaSvg x={70 + i * 108} y={4} w={102} h={30} rotulo={`${p.length} resíduos`} aria={p.join('-')} fonte={9.5} ativa={ip === i} onescolher={() => mudar(() => (ip = i))} />
    {/each}
    {#each REAGENTES as r, i (r[0])}
      <FichaSvg x={4 + i * 132} y={44} w={126} h={30} rotulo={r[1].split(' (')[0]} aria={r[1]} fonte={9.5} ativa={ir === i} onescolher={() => mudar(() => (ir = i))} />
    {/each}
    <text x="4" y="88" class="rot">corta {REAGENTES[ir][1].split(' (')[1].replace(')', '')}</text>
    {#if palpite === null}
      <text x="4" y="106" class="rot">Quantos fragmentos saem?</text>
      {#each [1, 2, 3, 4] as n (n)}
        <FichaSvg x={4 + (n - 1) * 76} y={112} w={70} h={30} rotulo={n === 4 ? '4 ou mais' : String(n)} fonte={9.5} onescolher={() => (palpite = n)} />
      {/each}
    {/if}
  </svg>
  {#if palpite !== null}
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

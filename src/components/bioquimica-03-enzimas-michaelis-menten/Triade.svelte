<script lang="ts">
  // Cena 4: mecanismo da quimotripsina em 7 passos (acilação e desacilação), por botões e setas do teclado.
  import './estilo.css';
  import { PASSOS_QUIMOTRIPSINA as P } from '../../lib/bioquimica-03-enzimas-michaelis-menten';
  let { descricao }: { descricao: string } = $props();
  let i = $state(0); let palpite = $state<string | null>(null);
  const x = (k: number) => 24 + k * 46;
  const ATOR: Record<string, string> = { livre: 'His57', ataque: 'Ser195', tetraedrico1: 'buraco do oxiânion', acilenzima: 'grupo de saída', agua: 'água', tetraedrico2: 'buraco do oxiânion', produto: 'Ser195' };
</script>

<section class="bloco bq3" data-area="acidos" aria-label="Mecanismo da quimotripsina">
  {#if palpite === null}
    <div class="grupo" role="group" aria-label="Prever"><span class="et">Antes de ver: quem ataca o carbono do C=O do substrato?</span>
      {#each ['Asp102', 'His57', 'Ser195'] as o}<button type="button" class="botao botao-secundario" onclick={() => (palpite = o)}>{o}</button>{/each}</div>
  {:else}
    <svg viewBox="0 0 {x(P.length - 1) + 30} 70" role="img" aria-label={descricao}>
      <line x1={x(0)} y1="30" x2={x(P.length - 1)} y2="30" class="eixo" />
      {#each P as p, k}
        <circle cx={x(k)} cy="30" r="14" class="passo" class:sel={k === i} />
        <text x={x(k)} y="34" text-anchor="middle" class="rot">{k + 1}</text>
      {/each}
      <text x={x(0)} y="62" class="rot">acilação</text><text x={x(4)} y="62" class="rot">desacilação</text>
    </svg>
    <div class="grupo" role="group" aria-label="Passos">{#each P as p, k}<button type="button" class="botao botao-secundario" aria-pressed={i === k} onclick={() => (i = k)}>{k + 1}</button>{/each}</div>
    <div class="resultado" role="status" aria-live="polite">
      <strong>{i === 0 ? (palpite === 'Ser195' ? 'Acertou. ' : 'Não era isso. ') : ''}Passo {i + 1}: {P[i].titulo}.</strong>
      <span>{P[i].texto} (em foco: {ATOR[P[i].id]})</span>
      <span>A Asp102 não ataca: ela orienta e estabiliza a His57. O nucleófilo covalente é a Ser195, que forma a acil-enzima.</span>
    </div>
  {/if}
</section>

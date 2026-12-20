<script lang="ts">
  // Cena 2: a água (ε ≈ 80) enfraquece a atração entre cargas; no interior da proteína (ε ≈ 4) ela é cerca de 20 vezes maior.
  import './estilo.css';
  import dados from '../../data/bioquimica-01-agua-tampoes-aminoacidos.json';
  import { fmt } from '../fisico-quimica-01-gases-reais/grafico';
  let { descricao }: { descricao: string } = $props();
  const MEIOS = [
    { id: 'agua', n: 'Em água', eps: dados.agua.epsilon_agua_aprox },
    { id: 'proteina', n: 'No interior da proteína', eps: dados.agua.epsilon_interior_proteina_aprox },
  ];
  let mi = $state(0); let palpite = $state<string | null>(null);
  const F = (eps: number) => 1 / eps; // força relativa ∝ 1/ε (mesma distância e mesmas cargas)
  const maior = $derived(F(MEIOS[0].eps) > F(MEIOS[1].eps) ? 'agua' : 'proteina');
  const W = 320, ML = 70, MR = 40;
  const x = (v: number) => ML + (v / F(MEIOS[1].eps)) * (W - ML - MR);
</script>

<section class="bloco bq1" data-area="acidos" aria-label="Água e blindagem eletrostática">
  <div class="grupo" role="group" aria-label="Meio"><span class="et">Par de cargas opostas</span>{#each MEIOS as m, i}<button type="button" class="botao botao-secundario" aria-pressed={mi === i} onclick={() => (mi = i)}>{m.n}</button>{/each}</div>
  {#if palpite === null}
    <div class="grupo" role="group" aria-label="Prever"><span class="et">Antes de ver: a mesma distância atrai mais…</span>
      {#each [['agua', 'em água'], ['proteina', 'no interior da proteína']] as o}<button type="button" class="botao botao-secundario" onclick={() => (palpite = o[0])}>{o[1]}</button>{/each}</div>
  {:else}
    <svg viewBox="0 0 {W} 70" role="img" aria-label={descricao}>
      {#each MEIOS as m, i}
        <text x={ML - 6} y={24 + i * 30} text-anchor="end" class="rot">{i === 0 ? 'Água' : 'Proteína'}</text>
        <rect x={ML} y={10 + i * 30} width={Math.max(2, x(F(m.eps)) - ML)} height="18" class="barra" class:forte={i === mi} />
        <text x={x(F(m.eps)) + 3} y={24 + i * 30} class="rot">ε ≈ {m.eps}</text>
      {/each}
    </svg>
    <div class="resultado" role="status" aria-live="polite">
      <strong>{palpite === maior ? 'Acertou. ' : 'Não era isso. '}Na proteína a força é ≈ {fmt(F(MEIOS[1].eps) / F(MEIOS[0].eps), 0)} vezes a da água.</strong>
      <span>Força ∝ 1/ε. A água blinda cargas porque tem muitos dipolos; por isso pontes salinas valem mais no interior apolar da proteína. Já a ligação de H da água é fraca ({dados.agua.E_ligacao_H_kJ_mol} kJ/mol, contra {dados.agua.E_OH_covalente_kJ_mol} kJ/mol da O–H covalente).</span>
    </div>
  {/if}
</section>

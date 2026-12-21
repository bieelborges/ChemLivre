<script lang="ts">
  // Cena 2: a água (ε ≈ 80) enfraquece a atração entre cargas; no interior da proteína (ε ≈ 4) ela é cerca de 20 vezes maior.
  import './estilo.css';
  import FichaSvg from '../visuais/FichaSvg.svelte';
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

<section role="group" class="bloco bq1" data-area="acidos" aria-label="Água e blindagem eletrostática">
  <svg viewBox="0 0 400 {palpite === null ? 102 : 44}" width="100%" role="group" aria-label="Escolhas e previsão" class="palco">
    {#each MEIOS as o, i (o.id)}
      <FichaSvg x={4 + (i % 99) * 196} y={4 + Math.floor(i / 99) * 36} w={190} h={30} rotulo={o.n} fonte={9.5} ativa={mi === i} onescolher={() => (mi = i)} />
    {/each}
    {#if palpite === null}
      <text x="4" y="58" class="rot">A mesma distância atrai mais…</text>
      <FichaSvg x={4} y={66} w={120} h={30} rotulo="em água" fonte={9.5} onescolher={() => (palpite = 'agua')} />
      <FichaSvg x={130} y={66} w={190} h={30} rotulo="no interior da proteína" fonte={9.5} onescolher={() => (palpite = 'proteina')} />
    {/if}
  </svg>
  {#if palpite !== null}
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

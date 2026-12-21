<script lang="ts">
  // Cena 3: Δμ = V_m Δp para sólido e líquido (Exemplo 4.1 da água; Self-test 4.1 do CO₂).
  import './estilo.css';
  import FichaSvg from '../visuais/FichaSvg.svelte';
  import PistaoSvg from '../visuais/PistaoSvg.svelte';
  import { SUBSTANCIAS, variacaoMuPressao } from '../../lib/fisico-quimica-04-potencial-quimico-e-fases';
  import { fmt } from '../fisico-quimica-01-gases-reais/grafico';
  let { descricao }: { descricao: string } = $props();
  const SUBS = [{ id: 'agua', n: 'Água (gelo e líquida)' }, { id: 'co2', n: 'CO₂ (sólido e líquido)' }] as const;
  const DP = [1, 10, 100];
  let si = $state(0); let di = $state(0); let palpite = $state<string | null>(null);
  const s = $derived(SUBSTANCIAS[SUBS[si].id] as { M_kg_mol: number; rho_solido_kg_m3: number; rho_liquido_kg_m3: number });
  const dmuS = $derived(variacaoMuPressao(s.M_kg_mol, s.rho_solido_kg_m3, DP[di] * 1e5));
  const dmuL = $derived(variacaoMuPressao(s.M_kg_mol, s.rho_liquido_kg_m3, DP[di] * 1e5));
  const maior = $derived(dmuS > dmuL ? 'solido' : 'liquido');
  const W = 320, ML = 70, MR = 50;
  const max = $derived(Math.max(dmuS, dmuL));
  const x = (v: number) => ML + (v / max) * (W - ML - MR);
  function mudar(f: () => void) { f(); palpite = null; }
</script>

<section class="bloco fq4" data-area="redox" aria-label="Pressão e potencial químico">
  <svg viewBox="0 0 400 {palpite === null ? 172 : 116}" width="100%" role="group" aria-label="Escolhas e previsão" class="palco">
    {#each SUBS as o, i (o.id)}
      <FichaSvg x={4 + i * 196} y={4} w={190} h={30} rotulo={o.n} ativa={si === i} onescolher={() => mudar(() => (si = i))} />
    {/each}
    <text x="4" y="52" class="rot">aumento de pressão: arraste o pistão ↔ (comprimir = mais pressão)</text>
    <PistaoSvg x={4} y={60} w={260} h={36} valores={[2, 1, 0]} atual={di} rotulo={(i) => `+${DP[i]} bar`} aria="Pistão: aumento de pressão" onescolher={(i) => (di = i)} />
    {#if palpite === null}
      <text x="4" y="130" class="rot">Sob pressão, μ sobe mais no…</text>
      <FichaSvg x={4} y={138} w={110} h={30} rotulo="sólido" onescolher={() => (palpite = 'solido')} />
      <FichaSvg x={120} y={138} w={110} h={30} rotulo="líquido" onescolher={() => (palpite = 'liquido')} />
    {/if}
  </svg>
  {#if palpite !== null}
    <svg viewBox="0 0 {W} 70" role="img" aria-label={descricao}>
      <text x={ML - 6} y="24" text-anchor="end" class="rot">Sólido</text><rect x={ML} y="10" width={Math.max(1, x(dmuS) - ML)} height="18" class="barra" class:forte={maior === 'solido'} /><text x={x(dmuS) + 3} y="24" class="rot">{fmt(dmuS, 2)}</text>
      <text x={ML - 6} y="54" text-anchor="end" class="rot">Líquido</text><rect x={ML} y="40" width={Math.max(1, x(dmuL) - ML)} height="18" class="barra" class:forte={maior === 'liquido'} /><text x={x(dmuL) + 3} y="54" class="rot">{fmt(dmuL, 2)}</text>
    </svg>
    <div class="resultado" role="status" aria-live="polite">
      <strong>{palpite === maior ? 'Acertou. ' : 'Não era isso. '}Δμ (J/mol): sólido {fmt(dmuS, 2)} · líquido {fmt(dmuL, 2)}.</strong>
      <span>Δμ = V<sub>m</sub>Δp, com V<sub>m</sub> = M/ρ. {SUBS[si].id === 'agua' ? 'O gelo (917 kg/m³) é menos denso que a água (999): seu V_m é maior, μ sobe mais e o gelo tende a derreter sob pressão.' : 'O CO₂ sólido (2,50 g/cm³) é mais denso que o líquido (2,35): μ sobe menos no sólido e o sólido se forma.'} Livro: água de 1 a 2 bar, +1,97 e +1,80 J/mol (Ex. 4.1); CO₂ +1,87 e +1,76 (Self-test 4.1).</span>
    </div>
  {/if}
</section>
<style>
  .palco { width: 100%; max-width: 38rem; height: auto; user-select: none; }
  .palco .rot { font-size: 9.5px; fill: var(--texto-secundario); }
  .barra { fill: var(--texto-secundario); opacity: 0.5; }
  .barra.forte { fill: var(--area); opacity: 1; }
</style>

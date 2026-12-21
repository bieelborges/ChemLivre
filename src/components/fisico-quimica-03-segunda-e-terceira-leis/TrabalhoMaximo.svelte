<script lang="ts">
  // Cena 4: ΔrH, ΔrU, ΔrA e ΔrG de combustões (Exemplos 3.4 e 3.5).
  import './estilo.css';
  import FichaSvg from '../visuais/FichaSvg.svelte';
  import TermometroSvg from '../visuais/TermometroSvg.svelte';
  import PistaoSvg from '../visuais/PistaoSvg.svelte';
  import { REACOES, energiaGibbsReacao, energiaHelmholtzReacao } from '../../lib/fisico-quimica-03-segunda-e-terceira-leis';
  import { fmt } from '../fisico-quimica-01-gases-reais/grafico';
  let { descricao }: { descricao: string } = $props();
  const OPC = [{ id: 'glicose', rot: 'Glicose (ΔrS > 0)' }, { id: 'metano', rot: 'Metano (ΔrS < 0)' }] as const;
  const TEMPS = [298, 310];
  let oi = $state(0); let ti = $state(0); let palpite = $state<string | null>(null);
  const r = $derived(REACOES[OPC[oi].id]); const T = $derived(TEMPS[ti]);
  const dH = $derived(r.dH_kJ * 1000);
  const A = $derived(energiaHelmholtzReacao(dH, r.dS_J_K, r.deltaNuGas, T));
  const G = $derived(energiaGibbsReacao(dH, r.dS_J_K, T));
  const linhas = $derived([
    { rot: 'ΔrH (calor a p constante)', v: dH / 1000 }, { rot: 'ΔrU', v: A.dU_J / 1000 },
    { rot: 'ΔrA (trabalho máx.)', v: A.dA_J / 1000 }, { rot: 'ΔrG (trabalho extra máx.)', v: G.dG_J / 1000 },
  ]);
  const W = 320, ML = 140, MR = 40;
  const x = (v: number) => ML + (Math.abs(v) / 3000) * (W - ML - MR);
  const maiorQueQ = $derived(Math.abs(A.dA_J) > Math.abs(A.dU_J) ? 'maior' : 'menor');
  function mudar(f: () => void) { f(); palpite = null; }
</script>

<section class="bloco fq3" data-area="redox" aria-label="Trabalho máximo de uma reação">
  <svg viewBox="0 0 400 {palpite === null ? 170 : 110}" width="100%" role="group" aria-label="Reação e temperatura" class="palco">
    {#each OPC as o, i (o.id)}
      <FichaSvg x={4} y={8 + i * 40} w={180} h={32} rotulo={o.rot} ativa={oi === i} onescolher={() => mudar(() => (oi = i))} />
    {/each}
    <TermometroSvg x={230} y={6} h={80} valores={TEMPS} atual={TEMPS[ti]} aria="Temperatura (310 K: sangue)" onescolher={(v) => mudar(() => (ti = TEMPS.indexOf(v)))} />
    {#if palpite === null}
      <text x="4" y="124" class="rot">O trabalho máximo |ΔrA| comparado ao calor a volume constante |ΔrU| é…</text>
      {#each ['menor', 'igual', 'maior'] as o, k (o)}
        <FichaSvg x={4 + k * 96} y={134} w={90} h={30} rotulo={o} aria={`Prever: ${o}`} onescolher={() => (palpite = o)} />
      {/each}
    {/if}
  </svg>
  <p class="et">{r.equacao}</p>
  {#if palpite !== null}
    <svg viewBox="0 0 {W} 112" role="img" aria-label={descricao}>
      {#each linhas as l, i}
        <text x={ML - 6} y={20 + i * 26} text-anchor="end" class="rot">{l.rot}</text>
        <rect x={ML} y={8 + i * 26} width={x(l.v) - ML} height="16" class="barra" class:forte={i >= 2} />
        <text x={x(l.v) + 3} y={20 + i * 26} class="rot">{fmt(l.v, 0)}</text>
      {/each}
    </svg>
    <div class="resultado" role="status" aria-live="polite">
      <strong>{palpite === maiorQueQ ? 'Acertou. ' : 'Não era isso. '}|ΔrA| é {maiorQueQ} que |ΔrU| (ΔrA = ΔrU − TΔrS; TΔrS = {fmt((T * r.dS_J_K) / 1000, 0)} kJ).</strong>
      <span>Valores em kJ/mol. ΔrS &gt; 0: o sistema puxa energia da vizinhança e rende mais que o calor; ΔrS &lt; 0: parte do calor tem de ser entregue como entropia. Valor do livro: glicose a 310 K, ΔrG = −2865 kJ/mol; metano a 298 K, |w<sub>máx</sub>| ≈ 813 kJ (A) e 818 kJ (G).</span>
    </div>
  {/if}
</section>

<style>
  .palco { width: 100%; max-width: 38rem; height: auto; user-select: none; }
  .palco .rot { font-size: 9.5px; fill: var(--texto-secundario); }
  .palco .forte { font-weight: 600; fill: var(--texto); }
  .barra { fill: var(--texto-secundario); opacity: 0.5; }
  .barra.forte { fill: var(--area); opacity: 1; }
</style>

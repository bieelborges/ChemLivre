<script lang="ts">
  // Cena 3: regra de Trouton (Tab. 3.2) e degraus da entropia do N₂ (Terceira Lei).
  import './estilo.css';
  import FichaSvg from '../visuais/FichaSvg.svelte';
  import TermometroSvg from '../visuais/TermometroSvg.svelte';
  import PistaoSvg from '../visuais/PistaoSvg.svelte';
  import { LIQUIDOS, ETAPAS_N2 } from '../../lib/fisico-quimica-03-segunda-e-terceira-leis';
  import { fmt } from '../fisico-quimica-01-gases-reais/grafico';
  let { descricao }: { descricao: string } = $props();
  const lista = Object.entries(LIQUIDOS).map(([id, l]) => ({ id, ...l }));
  let aba = $state<'trouton' | 'n2'>('trouton'); let palpite = $state<string | null>(null);
  const W = 320, ML = 112, MR = 30;
  const x = (v: number, max: number) => ML + (v / max) * (W - ML - MR);
  const HB = 24 * lista.length + 26, HN = 22 * ETAPAS_N2.length + 26;
  let acum = 0; const barrasN2 = ETAPAS_N2.map((e) => { const ini = acum; acum += e.S; return { ...e, ini }; });
</script>

<section role="group" class="bloco fq3" data-area="redox" aria-label="Trouton e terceira lei">
  <svg viewBox="0 0 400 {aba === 'trouton' && palpite === null ? 120 : 44}" width="100%" role="group" aria-label="Escolher figura" class="palco">
    <FichaSvg x={4} y={6} w={190} h={32} rotulo="Vaporização: Trouton" ativa={aba === 'trouton'} onescolher={() => (aba = 'trouton')} />
    <FichaSvg x={200} y={6} w={196} h={32} rotulo="N₂ a 298 K, degrau a degrau" ativa={aba === 'n2'} onescolher={() => (aba = 'n2')} />
    {#if aba === 'trouton' && palpite === null}
      <text x="4" y="62" class="rot">ΔvapS da água (100 °C), comparada à do benzeno (≈ 87), é…</text>
      {#each ['menor', 'quase igual', 'maior'] as o, k (o)}
        <FichaSvg x={4 + k * 106} y={74} w={100} h={30} rotulo={o} aria={`Prever: ${o}`} onescolher={() => (palpite = o)} />
      {/each}
    {/if}
  </svg>
  {#if aba === 'trouton'}
    {#if palpite !== null}
      <svg viewBox="0 0 {W} {HB}" role="img" aria-label={descricao}>
        <line x1={x(85, 120)} y1="4" x2={x(85, 120)} y2={HB - 20} class="ref" /><text x={x(85, 120)} y={HB - 8} text-anchor="middle" class="rot">85 (Trouton)</text>
        {#each lista as l, i}
          <text x={ML - 6} y={18 + i * 24} text-anchor="end" class="rot">{l.nome}</text>
          <rect x={ML} y={6 + i * 24} width={x(l.dS, 120) - ML} height="16" class="barra" class:assoc={l.associado} />
          <text x={x(l.dS, 120) + 3} y={18 + i * 24} class="rot">{fmt(l.dS, 1)}</text>
        {/each}
      </svg>
      <div class="resultado" role="status" aria-live="polite">
        <strong>{palpite === 'maior' ? 'Acertou. ' : 'Não era isso. '}Água: 109,1 J K⁻¹ mol⁻¹, contra ≈ 85 dos líquidos pouco associados.</strong>
        <span>As ligações de hidrogênio ordenam o líquido, então há mais dispersão ao evaporar. O metano (73,2) fica abaixo: o gás já tem entropia baixa. Com T<sub>b</sub> = 332,4 K, o bromo dá ≈ 28 kJ/mol (experimental: 29,45).</span>
      </div>
    {/if}
  {:else}
    <svg viewBox="0 0 {W} {HN}" role="img" aria-label="Degraus cumulativos da entropia molar do nitrogênio, de zero a 192,06 joules por kelvin por mol">
      {#each barrasN2 as b, i}
        <text x={ML - 6} y={16 + i * 22} text-anchor="end" class="rot">{b.rotulo.length > 24 ? b.rotulo.slice(0, 23) + '…' : b.rotulo}</text>
        <rect x={x(b.ini, 200)} y={4 + i * 22} width={Math.max(2, x(b.S, 200) - ML)} height="16" class="barra" class:assoc={b.rotulo.startsWith('Vaporização') || b.rotulo.startsWith('Fusão')} />
        <text x={x(b.ini + b.S, 200) + 3} y={16 + i * 22} class="rot">{fmt(b.S, 2)}</text>
      {/each}
    </svg>
    <div class="resultado"><strong>S<sub>m</sub>(298 K) = 192,06 J K⁻¹ mol⁻¹</strong>
      <span>Cada trecho é ∫C<sub>p</sub>/T dT; cada transição soma Δ<sub>trs</sub>H/T<sub>trs</sub>. A Terceira Lei fixa S = 0 em 0 K para o cristal perfeito; a parte de 0 a 10 K vem da extrapolação de Debye (C<sub>p</sub> = aT³).</span></div>
  {/if}
</section>

<style>
  .palco { width: 100%; max-width: 38rem; height: auto; user-select: none; }
  .palco .rot { font-size: 9.5px; fill: var(--texto-secundario); }
  .palco .forte { font-weight: 600; fill: var(--texto); }
  .barra { fill: var(--texto-secundario); opacity: 0.55; }
  .barra.assoc { fill: var(--area); opacity: 1; }
  .ref { stroke: var(--destaque); stroke-width: 1.5; stroke-dasharray: 4 3; }
</style>

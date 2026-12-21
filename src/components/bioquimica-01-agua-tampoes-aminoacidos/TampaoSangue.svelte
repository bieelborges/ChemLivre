<script lang="ts">
  // Cena 1 (âncora): sangue como tampão aberto. pH = 6,1 + log([HCO₃⁻]/[CO₂(d)]), com [CO₂(d)] proporcional à pCO₂.
  import './estilo.css';
  import FichaSvg from '../visuais/FichaSvg.svelte';
  import { bicarbonatoAberto, BICARBONATO } from '../../lib/bioquimica-01-agua-tampoes-aminoacidos';
  import { linear, fmt } from '../fisico-quimica-01-gases-reais/grafico';
  let { descricao }: { descricao: string } = $props();
  const PCO2 = [2.4, 3.6, 4.8, 7.2];
  const HCO3 = [12, 18, 24, 30];
  let ip = $state(2); let ih = $state(2); let palpite = $state<string | null>(null);
  const r = $derived(bicarbonatoAberto(PCO2[ip], HCO3[ih]));
  const [fMin, fMax] = BICARBONATO.faixa_plasma_pH;
  const pos = $derived(r.pH < fMin - 0.005 ? 'abaixo' : r.pH > fMax + 0.005 ? 'acima' : 'dentro');
  const W = 320, x = linear(6.8, 7.8, 20, W - 20);
  const nome = { abaixo: 'abaixo da faixa (acidose)', dentro: 'dentro da faixa', acima: 'acima da faixa (alcalose)' } as const;
  function mudar(f: () => void) { f(); palpite = null; }
</script>

<section role="group" class="bloco bq1" data-area="acidos" aria-label="Sangue como tampão aberto">
  <svg viewBox="0 0 400 {palpite === null ? 140 : 82}" width="100%" role="group" aria-label="Escolhas e previsão" class="palco">
    <text x="4" y="16" class="rot">pCO₂ nos pulmões (kPa)</text>
    {#each PCO2 as o, i (o)}
      <FichaSvg x={130 + (i % 99) * 64} y={2 + Math.floor(i / 99) * 36} w={58} h={30} rotulo={fmt(o, 1)} fonte={9.5} ativa={ip === i} onescolher={() => mudar(() => (ip = i))} />
    {/each}
    <text x="4" y="56" class="rot">[HCO₃⁻] no plasma (mM)</text>
    {#each HCO3 as o, i (o)}
      <FichaSvg x={130 + (i % 99) * 64} y={40 + Math.floor(i / 99) * 36} w={58} h={30} rotulo={String(o)} fonte={9.5} ativa={ih === i} onescolher={() => mudar(() => (ih = i))} />
    {/each}
    {#if palpite === null}
      <text x="4" y="96" class="rot">Com esses valores, o pH do sangue fica…</text>
      <FichaSvg x={4} y={104} w={120} h={30} rotulo="abaixo da faixa" fonte={9.5} onescolher={() => (palpite = 'abaixo')} />
      <FichaSvg x={130} y={104} w={120} h={30} rotulo="dentro da faixa" fonte={9.5} onescolher={() => (palpite = 'dentro')} />
      <FichaSvg x={256} y={104} w={120} h={30} rotulo="acima da faixa" fonte={9.5} onescolher={() => (palpite = 'acima')} />
    {/if}
  </svg>
  {#if palpite !== null}
    <svg viewBox="0 0 {W} 64" role="img" aria-label={descricao}>
      <rect x={x(fMin)} y="14" width={x(fMax) - x(fMin)} height="22" class="faixa" />
      <line x1="20" y1="25" x2={W - 20} y2="25" class="eixo" />
      {#each [6.8, 7.0, 7.2, 7.4, 7.6, 7.8] as t}<line x1={x(t)} y1="21" x2={x(t)} y2="29" class="eixo" /><text x={x(t)} y="52" text-anchor="middle" class="rot">{fmt(t, 1)}</text>{/each}
      <circle cx={x(Math.min(7.8, Math.max(6.8, r.pH)))} cy="25" r="6" class="ponto" />
      <text x={(x(fMin) + x(fMax)) / 2} y="10" text-anchor="middle" class="rot">faixa do plasma</text>
    </svg>
    <div class="resultado" role="status" aria-live="polite">
      <strong>{palpite === pos ? 'Acertou. ' : 'Não era isso. '}pH = {fmt(r.pH, 2)}: {nome[pos]}.</strong>
      <span>[CO₂(d)] = 0,25 × pCO₂ = {fmt(r.co2Dissolvido_mM, 2)} mM; razão [HCO₃⁻]/[CO₂(d)] = {fmt(r.razao, 1)}; pH = 6,1 + log {fmt(r.razao, 1)}. O pulmão ajusta o CO₂ (rápido) e o rim ajusta o bicarbonato (lento). Normal no livro: 4,8 kPa, 24 mM, razão 20, pH 7,4.</span>
    </div>
  {/if}
</section>

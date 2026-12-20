<script lang="ts">
  // Cena 1 (âncora): sangue como tampão aberto. pH = 6,1 + log([HCO₃⁻]/[CO₂(d)]), com [CO₂(d)] proporcional à pCO₂.
  import './estilo.css';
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

<section class="bloco bq1" data-area="acidos" aria-label="Sangue como tampão aberto">
  <div class="grupo" role="group" aria-label="pressão de CO₂ nos pulmões"><span class="et">pCO₂ (kPa)</span>{#each PCO2 as v, i}<button type="button" class="botao botao-secundario" aria-pressed={ip === i} onclick={() => mudar(() => (ip = i))}>{fmt(v, 1)}</button>{/each}</div>
  <div class="grupo" role="group" aria-label="bicarbonato no plasma"><span class="et">[HCO₃⁻] (mM)</span>{#each HCO3 as v, i}<button type="button" class="botao botao-secundario" aria-pressed={ih === i} onclick={() => mudar(() => (ih = i))}>{v}</button>{/each}</div>
  {#if palpite === null}
    <div class="grupo" role="group" aria-label="Prever"><span class="et">Antes de ver: com esses valores, o pH do sangue fica…</span>
      {#each [['abaixo', 'abaixo da faixa'], ['dentro', 'dentro da faixa'], ['acima', 'acima da faixa']] as o}<button type="button" class="botao botao-secundario" onclick={() => (palpite = o[0])}>{o[1]}</button>{/each}</div>
  {:else}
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

<script lang="ts">
  // ============================================================
  // MapaPhMinimoSeletividade.svelte — cena 4 do módulo 8: pH mínimo para K' ≥ kMin de cada cátion da Tab. 17.3 (Skoog et al., 8ª ed., p. 470) × log K.
  // É a ideia da Fig. 17.9 (p. 479), recalculada por nós; o critério exato do livro é sem fonte conferida. Padrão 10⁸ (bate com a p. 478: Ca²⁺ pede pH ≈ 8); 10⁶ é o do contrato.
  // Ponto cheio = reage no pH escolhido; quadrado vazado = não reage. Sem movimento. Props: descricao (obrigatório)
  // ============================================================
  import { CATIONS, kmy, constanteCondicional, phMinimoSatisfatorio, K_MIN, K_MIN_ALTERNATIVO, fmt, cientifico } from '../../lib/analitica-volumetria-complexacao';
  import Passo from '../analitica-estatistica/Passo.svelte';

  interface Props { descricao: string }
  let { descricao }: Props = $props();

  const PHS = Array.from({ length: 27 }, (_, i) => i * 0.5);
  let iPh = $state(4); // pH 2
  let alt = $state(false);
  let sel = $state('Ca');
  const kMin = $derived(alt ? K_MIN_ALTERNATIVO : K_MIN);
  const ph = $derived(PHS[iPh]);
  const pts = $derived(CATIONS.map((c) => ({ ...c, phMin: phMinimoSatisfatorio(kmy(c.id), kMin) ?? 14, reage: constanteCondicional(kmy(c.id), ph) >= kMin })).sort((a, b) => a.phMin - b.phMin));
  const atual = $derived(pts.find((p) => p.id === sel) ?? pts[0]);
  const reagem = $derived(pts.filter((p) => p.reage));

  const W = 560, H = 270, ML = 44, MR = 14, MT = 12, MB = 36;
  const X = (p: number) => ML + (p / 14) * (W - ML - MR);
  const Y = (l: number) => H - MB - ((l - 6) / (27 - 6)) * (H - MB - MT);
  const curva = $derived(Array.from({ length: 57 }, (_, i) => { const l = 6 + (i * 21) / 56; return `${X(phMinimoSatisfatorio(10 ** l, kMin) ?? 14).toFixed(1)},${Y(l).toFixed(1)}`; }).join(' '));
</script>

<section class="mapa" data-area="coordenacao" aria-label="Mapa do pH mínimo por cátion">
  <div class="faixa">
    <Passo rotulo="pH do tampão" valor={fmt(ph, 1)} indice={iPh} total={PHS.length} aoMudar={(i) => (iPh = i)} />
    <div class="botoes" role="group" aria-label="Critério de K condicional">
      <button type="button" class="botao botao-secundario" aria-pressed={!alt} onclick={() => (alt = false)}>K' ≥ 10⁸</button>
      <button type="button" class="botao botao-secundario" aria-pressed={alt} onclick={() => (alt = true)}>K' ≥ 10⁶</button>
    </div>
  </div>

  <svg viewBox={`0 0 ${W} ${H}`} width="100%" role="img" aria-label={descricao}>
    {#each [0, 2, 4, 6, 8, 10, 12, 14] as t (t)}
      <line x1={X(t)} x2={X(t)} y1={MT} y2={H - MB} class="grade" />
      <text x={X(t)} y={H - MB + 16} text-anchor="middle" class="eixo">{t}</text>
    {/each}
    {#each [10, 15, 20, 25] as t (t)}
      <line x1={ML} x2={W - MR} y1={Y(t)} y2={Y(t)} class="grade" />
      <text x={ML - 6} y={Y(t) + 4} text-anchor="end" class="eixo">{t}</text>
    {/each}
    <polyline points={curva} class="limite" />
    <line x1={X(ph)} x2={X(ph)} y1={MT} y2={H - MB} class="ph" />
    <text x={X(ph) + 4} y={MT + 10} class="rot">pH {fmt(ph, 1)}</text>
    {#each pts as p (p.id)}
      {#if p.reage}
        <circle cx={X(p.phMin)} cy={Y(p.logK)} r={sel === p.id ? 8 : 5} class="cheio" />
      {:else}
        <rect x={X(p.phMin) - (sel === p.id ? 7 : 4.5)} y={Y(p.logK) - (sel === p.id ? 7 : 4.5)} width={sel === p.id ? 14 : 9} height={sel === p.id ? 14 : 9} class="vazio" />
      {/if}
    {/each}
    <text x={X(atual.phMin) + 10} y={Y(atual.logK) - 8} class="rot" font-weight="700">{atual.simbolo}</text>
    <text x={W - MR} y={H - 4} text-anchor="end" class="rotulo-eixo">pH mínimo para K' ≥ {cientifico(kMin, 0)}</text>
    <text x="4" y="11" class="rotulo-eixo">log K(MY)</text>
  </svg>

  <div class="chips" role="group" aria-label="Escolha um cátion">
    {#each pts as p (p.id)}
      <button type="button" class="botao botao-secundario chip" aria-pressed={sel === p.id} aria-label={`${p.simbolo}: ${p.reage ? 'reage' : 'não reage'} neste pH`} onclick={() => (sel = p.id)}>
        <span aria-hidden="true">{p.reage ? '●' : '○'}</span> {p.simbolo}
      </button>
    {/each}
  </div>

  <p class="leitura" aria-live="polite">
    {atual.simbolo}: log K = {fmt(atual.logK, 2)}; pH mínimo ≈ {fmt(atual.phMin, 1)}. Em pH {fmt(ph, 1)}: K' = {cientifico(constanteCondicional(kmy(atual.id), ph), 2)} ({atual.reage ? 'reage' : 'não reage'}). Reagem: {reagem.length ? reagem.map((p) => p.simbolo).join(', ') : 'nenhum'}.
  </p>
</section>

<style>
  .mapa { display: grid; gap: var(--espaco-3); min-width: 0; }
  .faixa { display: flex; flex-wrap: wrap; gap: var(--espaco-3); align-items: center; }
  .botoes { display: flex; gap: var(--espaco-2); }
  .botao[aria-pressed='true'] { background: var(--area-suave); color: var(--area); outline: 2px solid var(--area); outline-offset: 1px; }
  .botao:focus-visible { outline: var(--contorno-foco, 2px) solid var(--destaque); outline-offset: 2px; }
  .grade { stroke: var(--borda); stroke-width: 1; stroke-dasharray: 2 4; }
  .eixo, .rot, .rotulo-eixo { font-size: 12px; fill: var(--texto); }
  .eixo { font-family: var(--fonte-mono); }
  .rotulo-eixo { fill: var(--texto-secundario); }
  .limite { fill: none; stroke: var(--texto-secundario); stroke-width: 1.5; stroke-dasharray: 5 3; }
  .ph { stroke: var(--texto); stroke-width: 2; }
  .cheio { fill: var(--area); stroke: var(--texto); stroke-width: 1; }
  .vazio { fill: var(--superficie); stroke: var(--texto); stroke-width: 1.5; }
  .chips { display: grid; grid-template-columns: repeat(auto-fill, minmax(5.2rem, 1fr)); gap: var(--espaco-2); }
  .chip { justify-content: center; position: relative; }
  .leitura, .rodape { margin: 0; font-size: var(--tamanho-rotulo); line-height: var(--linha-rotulo); }
  .leitura { min-height: 4.5em; }
  .rodape { color: var(--texto-secundario); }
</style>

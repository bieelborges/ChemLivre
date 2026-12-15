<script lang="ts">
  // ============================================================
  // MichelsonFFTVivo.svelte — âncora do M16: espelho móvel do interferômetro de Michelson → interferograma → FFT → espectro em cm⁻¹.
  // Fontes: Inst5 p. 177–180 (δ = 2(M−F), Eq. 7-24 e 7-33, Ex. 7-4) e p. 355 (Fig. 16-6 e 16-8). Percursos, linhas e bandas são exemplo NOSSO
  // (escala reduzida para caber na tela; ver "michelson" no JSON). Eixo do IV de 4000 a 400 cm⁻¹ (Fig. 16-1, p. 344).
  // Interação: botões de fonte, dois passos (percurso máximo e posição do espelho) e "Percorrer" (parado com prefers-reduced-motion).
  // Props: descricao.
  // ============================================================
  import { onMount } from 'svelte';
  import Passo from '../analitica-estatistica/Passo.svelte';
  import {
    DADOS, DELTAS_MAX_CM, JANELA_CM1, fmt, escala, marcas, cenarioMichelson, espectroDoCenario, envelopeInterferograma,
    transmitanciaAmostra, resolucaoEspectral, linhasDaFonte, type FonteMichelson,
  } from '../../lib/instrumental-iv-raman';

  interface Props { descricao: string }
  let { descricao }: Props = $props();
  const uid = $props.id();
  const NPOS = 20;
  const FONTES: { id: FonteMichelson; rotulo: string }[] = [
    { id: 'uma', rotulo: 'Uma linha' },
    { id: 'duas', rotulo: 'Duas linhas' },
    { id: 'globar', rotulo: 'Globar + amostra' },
  ];

  let fonte = $state<FonteMichelson>('uma');
  let idD = $state(3);
  let pos = $state(NPOS);
  let tocando = $state(false);
  let reduzido = $state(false);
  onMount(() => { reduzido = window.matchMedia('(prefers-reduced-motion: reduce)').matches; });
  $effect(() => {
    if (!tocando) return;
    const id = setInterval(() => { if (pos >= NPOS) { tocando = false; return; } pos += 1; }, 140);
    return () => clearInterval(id);
  });

  const dMax = $derived(DELTAS_MAX_CM[idD]);
  const cen = $derived(cenarioMichelson(fonte, dMax));
  const n = $derived(cen.interferograma.length);
  const ate = $derived(Math.max(3, Math.round((pos / NPOS) * n)));
  const dAtual = $derived(((ate - 1) / (n - 1)) * dMax);
  const esp = $derived(espectroDoCenario(cen, ate));
  const env = $derived(envelopeInterferograma(cen.interferograma, 80));
  const escalaI = $derived(Math.max(...cen.interferograma.map(Math.abs)) || 1);

  // geometria
  const W = 330;
  const xe = escala(0, 1, 14, W - 12);
  // interferômetro
  const mov = $derived(8 + (pos / NPOS) * 34);
  // envelope
  const yE = (v: number) => 50 - (v / escalaI) * 36;
  const faixas = 80;
  const ateF = $derived(Math.max(1, Math.round((pos / NPOS) * faixas)));
  const poligono = (k: number) => {
    const sup = env.max.slice(0, k).map((v, i) => `${xe(i / (faixas - 1)).toFixed(1)},${yE(v).toFixed(1)}`);
    const inf = env.min.slice(0, k).map((v, i) => `${xe(i / (faixas - 1)).toFixed(1)},${yE(v).toFixed(1)}`).reverse();
    return [...sup, ...inf].join(' ');
  };
  // janela de zoom (amostras reais do interferograma, simétricas em torno de δ = 0)
  const J = 16;
  const zoom = $derived.by(() => {
    const pts: number[] = [];
    for (let j = ate - 1 - J; j <= ate - 1 + J; j++) pts.push(cen.interferograma[Math.abs(j)] ?? 0);
    const m = Math.max(...pts.map(Math.abs)) || 1;
    return pts.map((v) => v / m);
  });
  const yZ = (v: number) => 41 - v * 30;
  // espectro
  const xs = escala(JANELA_CM1[1], JANELA_CM1[0], 40, W - 12);
  const ymax = $derived(esp.tipo === 'transmitancia' ? 1 : Math.max(...esp.y) * 1.08 || 1);
  const ys = (v: number) => 138 - (v / ymax) * 110;
  const caminho = $derived(esp.nu.map((v, i) => `${i ? 'L' : 'M'}${xs(v).toFixed(1)},${ys(Math.max(0, esp.y[i])).toFixed(1)}`).join(''));
  const verdade = $derived(
    fonte === 'globar'
      ? esp.nu.map((v, i) => `${i ? 'L' : 'M'}${xs(v).toFixed(1)},${ys(transmitanciaAmostra(v)).toFixed(1)}`).join('')
      : '',
  );
  const linhas = $derived(fonte === 'globar' ? [] : linhasDaFonte(fonte));
  const separadas = $derived.by(() => {
    if (fonte !== 'duas') return null;
    const pico = Math.max(...esp.y);
    const j = esp.nu.reduce((m, v, i) => (Math.abs(v - 1720) < Math.abs(esp.nu[m] - 1720) ? i : m), 0);
    return esp.y[j] / pico < 0.8;
  });
  const res = $derived(resolucaoEspectral(dAtual));
  const leitura = $derived(
    `Atraso δ = ${fmt(dAtual, 4)} cm (espelho a ${fmt(dAtual / 2, 4)} cm do ponto zero); resolução 1/δ ≈ ${fmt(res, 0)} cm⁻¹. ` +
      (fonte === 'uma' ? 'Uma linha monocromática dá um cosseno puro, e a transformada devolve um pico cuja largura é da ordem de 1/δ. ' : '') +
      (fonte === 'duas' ? `Duas linhas (1700 e 1740 cm⁻¹) dão batimento no interferograma; no espectro elas aparecem ${separadas ? 'separadas' : 'fundidas'}. ` : '') +
      (fonte === 'globar' ? 'A fonte policromática soma todas as ondas em fase em δ = 0 (pico central) e o sinal morre depressa; a razão amostra/fundo dá a transmitância, e bandas mais estreitas que 1/δ ficam rasas. ' : ''),
  );
  const mudaD = (k: number) => { idD = k; pos = NPOS; tocando = false; };
  const mudaFonte = (f: FonteMichelson) => { fonte = f; pos = NPOS; tocando = false; };
  const percorrer = () => { if (tocando) { tocando = false; return; } if (pos >= NPOS) pos = 1; tocando = true; };
</script>

<section class="painel" data-area="elementos" aria-label="Interferômetro de Michelson e transformada de Fourier" aria-describedby={`${uid}-d`}>
  <div class="grupo" role="group" aria-label="Fonte de radiação">
    {#each FONTES as f (f.id)}
      <button type="button" class="botao botao-secundario opcao" aria-pressed={fonte === f.id} onclick={() => mudaFonte(f.id)}>{f.rotulo}</button>
    {/each}
  </div>
  <div class="controles">
    <Passo rotulo="Percurso máximo δ" valor={`${fmt(dMax, 3)} cm`} indice={idD} total={DELTAS_MAX_CM.length} aoMudar={mudaD} />
    <Passo rotulo="Posição do espelho" valor={`${pos} de ${NPOS}`} indice={pos - 1} total={NPOS} aoMudar={(k) => { pos = k + 1; tocando = false; }} />
    {#if !reduzido}
      <button type="button" class="botao botao-secundario opcao" aria-pressed={tocando} onclick={percorrer}>{tocando ? 'Parar' : 'Percorrer'}</button>
    {/if}
  </div>
  <div class="figuras">
    <figure>
      <svg viewBox={`0 0 ${W} 112`} role="img" aria-label={`Esquema do interferômetro: a fonte envia o feixe ao divisor de feixe, que o reparte entre o espelho fixo, em cima, e o espelho móvel, à direita, hoje ${fmt(dAtual / 2, 4)} centímetros afastado do ponto zero; os dois feixes voltam, interferem e vão ao detector, embaixo${fonte === 'globar' ? ', depois de atravessar a amostra' : ''}.`}>
        <line x1="40" x2={120} y1="55" y2="55" class="feixe" /><rect x="8" y="46" width="32" height="18" class="caixa" /><text x="24" y="58" text-anchor="middle" class="t">fonte</text>
        <line x1="130" x2="130" y1="55" y2="20" class="feixe" /><line x1="140" x2={186 + mov} y1="55" y2="55" class="feixe" />
        <rect x="118" y="8" width="24" height="5" class="espelho" /><text x="150" y="14" class="t">espelho fixo</text>
        <rect x={190 + mov} y="42" width="5" height="26" class="espelho forte" /><text x={196 + mov} y="38" text-anchor="end" class="t">espelho móvel</text>
        <line x1="120" y1="65" x2="140" y2="45" class="divisor" /><text x="104" y="76" text-anchor="end" class="t">divisor</text>
        <line x1="130" x2="130" y1="62" y2={fonte === 'globar' ? 80 : 96} class="feixe" />
        {#if fonte === 'globar'}<rect x="116" y="80" width="28" height="9" class="caixa" /><text x="150" y="88" class="t">amostra</text><line x1="130" x2="130" y1="89" y2="98" class="feixe" />{/if}
        <rect x="116" y="98" width="28" height="9" class="caixa" /><text x="150" y="106" class="t">detector</text>
        <text x={W - 12} y="92" text-anchor="end" class="t">δ = 2(M − F)</text>
      </svg>
    </figure>
    <figure>
      <svg viewBox={`0 0 ${W} 100`} role="img" aria-label="Duas figuras do interferograma. Em cima, o percurso inteiro como faixa entre o mínimo e o máximo do sinal, desenhada até a posição do espelho, com a marca de δ máximo à direita. Embaixo, um zoom nas amostras em torno da posição atual do espelho.">
        <line x1="14" x2={W - 12} y1="50" y2="50" class="eixo" />
        <polygon points={poligono(faixas)} class="faixa fraca" />
        <polygon points={poligono(ateF)} class="faixa" />
        <line x1={xe(pos / NPOS)} x2={xe(pos / NPOS)} y1="8" y2="92" class="marca" />
        <text x="14" y="9" class="t">interferograma (percurso 0 → {fmt(dMax, 3)} cm)</text>
        <rect x="14" y="62" width={W - 26} height="34" class="moldura" />
        <polyline points={zoom.map((v, i) => `${(14 + (i / (2 * J)) * (W - 26)).toFixed(1)},${(yZ(v) + 28).toFixed(1)}`).join(' ')} class="curva" />
        {#each zoom as v, i (i)}<circle cx={14 + (i / (2 * J)) * (W - 26)} cy={yZ(v) + 28} r="1.8" class="ponto" />{/each}
        <text x="18" y="73" class="t">zoom nas amostras (escala própria)</text>
      </svg>
    </figure>
  </div>
  <figure>
    <svg viewBox={`0 0 ${W} 170`} role="img" aria-label={`Espectro obtido pela transformada de Fourier do interferograma até a posição atual do espelho, de 4000 a 400 centímetros recíprocos, da esquerda para a direita. ${fonte === 'globar' ? 'Linha cheia: transmitância calculada; tracejada: a transmitância verdadeira da amostra.' : 'Linha cheia: o espectro calculado; traços verticais tracejados: onde estão de fato as linhas.'}`}>
      <line x1="40" x2={W - 12} y1="138" y2="138" class="eixo" /><line x1="40" x2="40" y1="20" y2="138" class="eixo" />
      {#each marcas(JANELA_CM1[0], JANELA_CM1[1], 4) as v (v)}<line x1={xs(v)} x2={xs(v)} y1="138" y2="143" class="eixo" /><text x={xs(v)} y="156" text-anchor="middle" class="t">{v}</text>{/each}
      {#each linhas as l (l.nuBar)}<line x1={xs(l.nuBar)} x2={xs(l.nuBar)} y1="138" y2="24" class="real" />{/each}
      {#if verdade}<path d={verdade} class="real-curva" />{/if}
      <path d={caminho} class="espectro" />
      <text x={W - 12} y="168" text-anchor="end" class="t">número de onda (cm⁻¹) ←</text>
      <text x="44" y="16" class="t">{esp.tipo === 'transmitancia' ? 'T (0 a 1) ↑' : 'intensidade ↑'}</text>
    </svg>
  </figure>
  <p class="leitura" aria-live="polite">{leitura}</p>
  <p class="rodape">Linhas, bandas e percursos são exemplo nosso, em escala reduzida (Inst5, Ex. 7-4, p. 180: 0,1 cm⁻¹ exige δ = 10 cm). {reduzido ? 'Movimento reduzido: use o passo de posição.' : ''}</p>
  <p class="oculto" id={`${uid}-d`}>{descricao}</p>
</section>

<style>
  .painel { display: grid; grid-template-columns: minmax(0, 1fr); gap: var(--espaco-3); min-width: 0; max-width: 46rem; }
  .grupo { display: flex; flex-wrap: wrap; gap: var(--espaco-2); }
  .controles { display: grid; grid-template-columns: minmax(0, 1fr); gap: var(--espaco-2); }
  .figuras { display: grid; grid-template-columns: minmax(0, 1fr); gap: var(--espaco-3); }
  @media (min-width: 640px) { .figuras { grid-template-columns: minmax(0, 1fr) minmax(0, 1fr); } }
  .opcao { min-height: var(--altura-toque); }
  .opcao[aria-pressed='true'] { background: var(--area-suave); border-color: var(--area); outline: 2px solid var(--area); outline-offset: -2px; font-weight: 600; }
  figure { margin: 0; min-width: 0; }
  svg { display: block; width: 100%; height: auto; }
  .eixo { stroke: var(--texto-secundario); stroke-width: 1; }
  .t { font-size: 11.5px; fill: var(--texto); }
  .feixe { stroke: var(--texto); stroke-width: 2; }
  .caixa { fill: var(--area-suave); stroke: var(--texto); stroke-width: 1.5; }
  .espelho { fill: var(--texto-secundario); stroke: var(--texto); stroke-width: 1.5; }
  .espelho.forte { fill: var(--area); stroke-width: 2.5; }
  .divisor { stroke: var(--texto); stroke-width: 3; stroke-dasharray: 5 3; }
  .faixa { fill: var(--area); stroke: var(--texto); stroke-width: 1; }
  .faixa.fraca { fill: var(--area-suave); stroke: var(--texto-secundario); stroke-width: 0.8; }
  .marca { stroke: var(--destaque); stroke-width: 2; }
  .moldura { fill: none; stroke: var(--texto-secundario); stroke-width: 1; }
  .curva { fill: none; stroke: var(--texto); stroke-width: 1.5; }
  .ponto { fill: var(--area); stroke: var(--texto); stroke-width: 0.8; }
  .espectro { fill: none; stroke: var(--texto); stroke-width: 2.2; }
  .real { stroke: var(--texto-secundario); stroke-width: 1.5; stroke-dasharray: 4 3; }
  .real-curva { fill: none; stroke: var(--texto-secundario); stroke-width: 1.5; stroke-dasharray: 4 3; }
  .leitura { margin: 0; min-height: 7em; font-size: var(--tamanho-rotulo); line-height: var(--linha-rotulo); color: var(--texto); }
  .rodape { margin: 0; font-size: var(--tamanho-rotulo); line-height: var(--linha-rotulo); color: var(--texto-secundario); }
  .oculto { position: absolute; width: 1px; height: 1px; overflow: hidden; clip-path: inset(50%); }
</style>

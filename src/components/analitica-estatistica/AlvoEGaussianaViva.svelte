<script lang="ts">
  // ============================================================
  // AlvoEGaussianaViva.svelte — âncora do módulo 1 (Analítica): erro sistemático × erro aleatório.
  //
  // Uma pipeta de 10 mL é usada N vezes. O aluno ajusta o VIÉS (erro sistemático, desloca a média), a DISPERSÃO s
  // (erro aleatório, alarga a curva) e o número de réplicas N. A mesma figura mostra (de cima para baixo):
  // o histograma convergindo para a curva normal da população; os impactos (um ponto por medida, na linha do volume);
  // e a barra do intervalo de confiança x̄ ± t·s/√N. O valor de referência (10,000 mL) é a linha cheia; a média, a tracejada.
  // Botão "Carregar as 50 pipetagens do livro" troca a simulação pelas 9 faixas impressas (Skoog, Tab. 6.3, p. 110).
  // Modo prever: "dobrando N, a margem cai pela metade ou por √2?" — a resposta vem do modelo (tCritico).
  //
  // Química: src/lib/analitica-estatistica.ts (intervaloDeResumo, estatisticasBasicas, normaisPadrao, densidadeNormal).
  // A simulação é determinística (semente): os primeiros pontos não mudam quando N cresce.
  //
  // Props: descricao (obrigatório, frase para leitor de tela)
  // ============================================================
  import {
    REFERENCIA_PIPETA,
    RESUMO_PIPETAGENS,
    densidadeNormal,
    estatisticasBasicas,
    faixasDoLivro,
    fmt,
    histograma,
    intervaloDeResumo,
    normaisPadrao,
  } from '../../lib/analitica-estatistica';
  import Regua from '../visuais/Regua.svelte';
  import FichaSvg from '../visuais/FichaSvg.svelte';

  interface Props {
    descricao: string;
  }
  let { descricao }: Props = $props();

  const VIESES = [-0.02, -0.015, -0.01, -0.005, 0, 0.005, 0.01, 0.015, 0.02];
  const DISPERSOES = [0.002, 0.004, 0.006, 0.008, 0.01, 0.012];
  const REPLICATAS = [3, 4, 5, 6, 8, 10, 12, 16, 20, 25, 32, 40, 50];
  const X0 = 9.95;
  const X1 = 10.05;
  const LARG_FAIXA = 0.003;
  const N_FAIXAS = 33;

  let iVies = $state(6);
  let iDisp = $state(1);
  let iN = $state(5);
  let semente = $state(7);
  let doLivro = $state(false);
  let palpite = $state<'metade' | 'raiz2' | null>(null);

  const vies = $derived(VIESES[iVies]);
  const sPop = $derived(DISPERSOES[iDisp]);
  const nSim = $derived(REPLICATAS[iN]);

  // ---------- dados (simulados ou do livro) ----------
  const normais = $derived(normaisPadrao(semente, 50));
  const xs = $derived(normais.slice(0, nSim).map((z) => REFERENCIA_PIPETA + vies + sPop * z));
  const faixasLivro = faixasDoLivro();
  const media = $derived(doLivro ? RESUMO_PIPETAGENS.media : estatisticasBasicas(xs).media);
  const s = $derived(doLivro ? RESUMO_PIPETAGENS.desvio_padrao : estatisticasBasicas(xs).s);
  const n = $derived(doLivro ? 50 : nSim);
  const mediaPop = $derived(doLivro ? RESUMO_PIPETAGENS.media : REFERENCIA_PIPETA + vies);
  const sCurva = $derived(doLivro ? RESUMO_PIPETAGENS.desvio_padrao : sPop);
  const ic = $derived(intervaloDeResumo(media, s, n, 95));
  const contem = $derived(ic.inferior <= REFERENCIA_PIPETA && REFERENCIA_PIPETA <= ic.superior);

  // barras: { centro, dens }
  const barras = $derived.by(() => {
    if (doLivro) return faixasLivro.map((f) => ({ centro: f.centro, dens: f.frequencia / (50 * LARG_FAIXA) }));
    return histograma(xs, X0, LARG_FAIXA, N_FAIXAS).map((f) => ({ centro: (f.de + f.ate) / 2, dens: f.frequencia / (nSim * LARG_FAIXA) }));
  });
  const pontos = $derived.by(() => {
    // os pontos de uma faixa ficam espalhados DENTRO dela (o livro só dá a contagem por faixa)
    if (doLivro) return faixasLivro.flatMap((f) => Array.from({ length: f.frequencia }, (_, k) => f.centro + ((k - (f.frequencia - 1) / 2) * LARG_FAIXA * 0.8) / Math.max(1, f.frequencia)));
    return xs;
  });

  // ---------- geometria ----------
  let largura = $state(600);
  const W = $derived(Math.max(280, largura));
  const ML = 14;
  const MR = 14;
  const Y_TOPO = 22;
  const Y_EIXO = 190;
  const Y_PONTOS = 268;
  const Y_IC = 322;
  const Y_FICHAS = 346;
  const ALTURA = 384;
  const x = (v: number) => ML + ((Math.min(X1, Math.max(X0, v)) - X0) / (X1 - X0)) * (W - ML - MR);
  const dxFaixa = $derived(((W - ML - MR) * LARG_FAIXA) / (X1 - X0));
  const picoCurva = $derived(densidadeNormal(mediaPop, mediaPop, sCurva));
  const ymax = $derived(Math.max(picoCurva, ...barras.map((b) => b.dens)) * 1.12);
  const y = (d: number) => Y_EIXO - (d / ymax) * (Y_EIXO - Y_TOPO);
  const curva = $derived.by(() => {
    const passos = 120;
    let d = '';
    for (let i = 0; i <= passos; i++) {
      const v = X0 + ((X1 - X0) * i) / passos;
      d += `${i === 0 ? 'M' : 'L'} ${x(v).toFixed(1)} ${y(densidadeNormal(v, mediaPop, sCurva)).toFixed(1)} `;
    }
    return d;
  });
  const marcasX = [9.96, 9.98, 10.0, 10.02, 10.04];

  // ---------- alças arrastáveis no desenho ----------
  let svgEl: SVGSVGElement | undefined = $state();
  let arrastando = $state<'vies' | 'disp' | null>(null);
  const valorDoX = (clientX: number) => {
    const r = svgEl!.getBoundingClientRect();
    return X0 + ((clientX - r.left - ML) / (W - ML - MR)) * (X1 - X0);
  };
  const maisPerto = (lista: number[], v: number) => lista.reduce((melhor, c, i) => (Math.abs(c - v) < Math.abs(lista[melhor] - v) ? i : melhor), 0);
  function mover(ev: PointerEvent) {
    if (!arrastando) return;
    const v = valorDoX(ev.clientX);
    if (arrastando === 'vies') iVies = maisPerto(VIESES, v - REFERENCIA_PIPETA);
    else iDisp = maisPerto(DISPERSOES, Math.abs(v - mediaPop));
  }
  function pegar(qual: 'vies' | 'disp', ev: PointerEvent) {
    arrastando = qual;
    (ev.currentTarget as Element).setPointerCapture(ev.pointerId);
    mover(ev);
  }
  function teclaVies(ev: KeyboardEvent) {
    const d = ev.key === 'ArrowRight' || ev.key === 'ArrowUp' ? 1 : ev.key === 'ArrowLeft' || ev.key === 'ArrowDown' ? -1 : 0;
    if (!d) return;
    ev.preventDefault();
    iVies = Math.max(0, Math.min(VIESES.length - 1, iVies + d));
  }
  function teclaDisp(ev: KeyboardEvent) {
    const d = ev.key === 'ArrowRight' || ev.key === 'ArrowUp' ? 1 : ev.key === 'ArrowLeft' || ev.key === 'ArrowDown' ? -1 : 0;
    if (!d) return;
    ev.preventDefault();
    iDisp = Math.max(0, Math.min(DISPERSOES.length - 1, iDisp + d));
  }
  const xDisp = $derived(mediaPop + sPop);
  const yDisp = $derived(y(densidadeNormal(xDisp, mediaPop, sCurva)));

  // ---------- prever: dobrar N ----------
  const podeDobrar = $derived(!doLivro && nSim * 2 <= 50);
  const margemAtual = $derived(intervaloDeResumo(0, sPop, nSim, 95).margem);
  const margemDobro = $derived(nSim * 2 >= 3 ? intervaloDeResumo(0, sPop, nSim * 2, 95).margem : NaN);
  const razao = $derived(margemAtual / margemDobro);

  const leitura = $derived(
    `x̄ = ${fmt(media, 4)} mL · s = ${fmt(s, 4)} mL · N = ${n} · IC 95%: ${fmt(media, 4)} ± ${fmt(ic.margem, 4)} mL (t = ${fmt(ic.t, 2)}, ν = ${ic.gl})`,
  );
  const veredito = $derived(
    contem
      ? 'O intervalo contém o valor de referência: não há deslocamento detectável com esta amostra.'
      : `O intervalo NÃO contém ${fmt(REFERENCIA_PIPETA, 3)} mL: a média está deslocada além do que o acaso explica (viés sistemático).`,
  );
  const descricaoDesenho = $derived(
    `${descricao} Agora: ${doLivro ? 'as 50 pipetagens do livro' : `${nSim} réplicas simuladas`}, média ${fmt(media, 4)} mL, desvio-padrão ${fmt(s, 4)} mL; ${contem ? 'o intervalo de confiança contém' : 'o intervalo de confiança não contém'} o valor de referência de 10,000 mL.`,
  );

  function novaAmostra() {
    semente += 1;
    palpite = null;
  }
  function alternarLivro() {
    doLivro = !doLivro;
    palpite = null;
  }
  function dobrar() {
    const alvo = REPLICATAS.findIndex((v) => v >= nSim * 2);
    iN = alvo < 0 ? REPLICATAS.length - 1 : alvo;
    palpite = null;
  }
</script>

<section class="alvo" data-area="quimiometria" aria-label="Alvo e curva normal">
  <div class="quadro" bind:clientWidth={largura}>
    <svg bind:this={svgEl} width={W} height={ALTURA} viewBox={`0 0 ${W} ${ALTURA}`} role="group" aria-label={descricaoDesenho} onpointermove={mover} onpointerup={() => (arrastando = null)} onpointercancel={() => (arrastando = null)}>
      <!-- histograma -->
      {#each barras as b, i (i)}
        {#if b.dens > 0}
          <rect x={x(b.centro) - dxFaixa / 2} y={y(b.dens)} width={Math.max(1, dxFaixa - 1)} height={Y_EIXO - y(b.dens)} class="barra" />
        {/if}
      {/each}
      <!-- curva da população -->
      <path d={curva} class="curva" />
      <!-- eixo -->
      <line x1={ML} x2={W - MR} y1={Y_EIXO} y2={Y_EIXO} class="eixo-linha" />
      {#each marcasX as m (m)}
        <line x1={x(m)} x2={x(m)} y1={Y_EIXO} y2={Y_EIXO + 4} class="eixo-linha" />
        <text x={x(m)} y={Y_EIXO + 16} class="eixo" text-anchor="middle">{fmt(m, 2)}</text>
      {/each}
      <text x={W / 2} y={Y_EIXO + 33} class="rotulo-eixo" text-anchor="middle">volume medido (mL)</text>
      <!-- referência (cheia) e média (tracejada) -->
      <line x1={x(REFERENCIA_PIPETA)} x2={x(REFERENCIA_PIPETA)} y1={Y_TOPO - 8} y2={Y_IC + 14} class="referencia" />
      <text x={x(REFERENCIA_PIPETA) + (x(REFERENCIA_PIPETA) > W - 130 ? -4 : 4)} y={Y_TOPO - 10} class="rotulo" text-anchor={x(REFERENCIA_PIPETA) > W - 130 ? 'end' : 'start'}>referência</text>
      <line x1={x(media)} x2={x(media)} y1={Y_TOPO + 6} y2={Y_IC + 14} class="media" />
      <text x={x(media) + (x(media) > x(REFERENCIA_PIPETA) ? 4 : -4)} y={Y_TOPO + 4} class="rotulo" text-anchor={x(media) > x(REFERENCIA_PIPETA) ? 'start' : 'end'}>média x̄</text>
      <!-- impactos -->
      <text x={ML} y={Y_PONTOS - 16} class="rotulo-eixo">impactos: um ponto por medida</text>
      {#each pontos as p, i (i)}
        <circle cx={x(p)} cy={Y_PONTOS + (i % 3) * 9} r="3.2" class="impacto" />
      {/each}
      <!-- intervalo de confiança -->
      <text x={ML} y={Y_IC - 12} class="rotulo-eixo">intervalo de confiança de 95%</text>
      <line x1={x(ic.inferior)} x2={x(ic.superior)} y1={Y_IC} y2={Y_IC} class="ic" />
      <line x1={x(ic.inferior)} x2={x(ic.inferior)} y1={Y_IC - 6} y2={Y_IC + 6} class="ic" />
      <line x1={x(ic.superior)} x2={x(ic.superior)} y1={Y_IC - 6} y2={Y_IC + 6} class="ic" />
      <rect x={x(media) - 4} y={Y_IC - 4} width="8" height="8" class="ic-centro" />
      <!-- alças: viés (pico da curva, arrasta de lado) e dispersão (flanco, arrasta de lado) -->
      {#if !doLivro}
        <g class="alca" class:ativa={arrastando === 'vies'}>
          <circle cx={x(mediaPop)} cy={y(picoCurva)} r="9" class="alca-bola" />
          <text x={x(mediaPop)} y={y(picoCurva) - 14} text-anchor="middle" class="rotulo halo">viés: arraste</text>
          <circle cx={x(mediaPop)} cy={y(picoCurva)} r="27" class="toque" role="slider" tabindex="0" aria-label="Viés (erro sistemático)" aria-valuemin={VIESES[0]} aria-valuemax={VIESES[VIESES.length - 1]} aria-valuenow={vies} aria-valuetext={`${vies > 0 ? '+' : ''}${fmt(vies, 3)} mL`} onpointerdown={(e) => pegar('vies', e)} onkeydown={teclaVies} />
        </g>
        <g class="alca" class:ativa={arrastando === 'disp'}>
          <circle cx={x(xDisp)} cy={yDisp} r="9" class="alca-bola" />
          <text x={x(xDisp) + 14} y={yDisp - 6} text-anchor="start" class="rotulo halo">s = {fmt(sPop, 3)}</text>
          <circle cx={x(xDisp)} cy={yDisp} r="27" class="toque" role="slider" tabindex="0" aria-label="Dispersão s (erro aleatório)" aria-valuemin={DISPERSOES[0]} aria-valuemax={DISPERSOES[DISPERSOES.length - 1]} aria-valuenow={sPop} aria-valuetext={`${fmt(sPop, 3)} mL`} onpointerdown={(e) => pegar('disp', e)} onkeydown={teclaDisp} />
        </g>
      {/if}
      <!-- fichas -->
      <FichaSvg x={ML} y={Y_FICHAS} w={150} h={30} rotulo="Nova amostra" aria="Nova amostra: sortear outras pipetagens" onescolher={() => { if (!doLivro) novaAmostra(); }} ativa={false} />
      <FichaSvg x={ML + 162} y={Y_FICHAS} w={Math.min(210, W - ML - MR - 162)} h={30} rotulo="50 pipetagens do livro" aria="Carregar as 50 pipetagens do livro (Skoog, Tab. 6.3)" ativa={doLivro} onescolher={alternarLivro} />
    </svg>
    <ul class="chave" aria-hidden="true">
      <li><span class="amostra cheia"></span> valor de referência</li>
      <li><span class="amostra tracejada"></span> média das medidas</li>
      <li><span class="amostra pontilhada"></span> curva normal da população</li>
    </ul>
  </div>

  <p class="leitura">{leitura}</p>
  <p class="veredito" aria-live="polite">{veredito}</p>

  <div class="controles">
    <p class="nota">Arraste a bolinha do pico para deslocar a média (viés) e a do flanco para alargar a curva (dispersão); no teclado, use as setas.</p>
    <Regua bind:valor={iN} min={0} max={REPLICATAS.length - 1} rotulo="Réplicas N" falado={(v) => `N = ${REPLICATAS[v]}`} marcas={REPLICATAS.map((_, i) => i)} onmudou={() => (palpite = null)} desativado={doLivro} />
    <p class="nota">Réplicas N = {n}</p>
  </div>

  <div class="prever" role="group" aria-label="Prever antes de ver">
    <p class="pergunta">
      Prever: dobrando N{#if podeDobrar}{' '}de {nSim} para {nSim * 2}{/if}, a margem do intervalo cai...
    </p>
    <svg class="fichas-prever" viewBox="0 0 380 40" role="group" aria-label="Palpite">
      <FichaSvg x={2} y={4} w={180} h={30} rotulo="pela metade (÷ 2)" ativa={palpite === 'metade'} onescolher={() => podeDobrar && (palpite = 'metade')} />
      <FichaSvg x={196} y={4} w={180} h={30} rotulo="por √2 (÷ 1,41)" ativa={palpite === 'raiz2'} onescolher={() => podeDobrar && (palpite = 'raiz2')} />
    </svg>
    {#if !podeDobrar}
      <p class="nota">{doLivro ? 'Volte à simulação para prever.' : 'Escolha N até 25 para poder dobrar.'}</p>
    {:else if palpite}
      <p class="resposta" aria-live="polite">
        {palpite === 'raiz2' ? 'Isso.' : 'Não.'}
        A margem foi de ± {fmt(margemAtual, 4)} para ± {fmt(margemDobro, 4)} mL: dividida por {fmt(razao, 2)}, perto de √2 = 1,41 (com poucas réplicas passa um pouco disso, porque t também diminui).
        <svg class="fichas-prever" viewBox="0 0 380 40" role="group" aria-label="Ver com N dobrado">
          <FichaSvg x={2} y={4} w={200} h={30} rotulo={`Ver com N = ${nSim * 2}`} onescolher={dobrar} />
        </svg>
      </p>
    {/if}
  </div>
</section>

<style>
  .alvo {
    display: grid;
    gap: var(--espaco-3);
    min-width: 0;
  }
  .quadro {
    min-width: 0;
  }
  svg {
    display: block;
    overflow: visible;
  }
  .barra {
    fill: var(--area-suave);
    stroke: var(--area);
    stroke-width: 1;
  }
  .curva {
    fill: none;
    stroke: var(--texto);
    stroke-width: 2;
    stroke-dasharray: 2 4;
    stroke-linecap: round;
  }
  .eixo-linha {
    stroke: var(--texto-secundario);
    stroke-width: 1;
  }
  .eixo,
  .rotulo,
  .rotulo-eixo {
    font-size: 12px;
    fill: var(--texto);
  }
  .eixo {
    font-family: var(--fonte-mono);
  }
  .rotulo-eixo {
    fill: var(--texto-secundario);
  }
  .referencia {
    stroke: var(--texto);
    stroke-width: 2;
  }
  .media {
    stroke: var(--area);
    stroke-width: 2;
    stroke-dasharray: 6 4;
  }
  .impacto {
    fill: var(--area);
    stroke: var(--superficie);
    stroke-width: 1;
  }
  .ic {
    stroke: var(--area);
    stroke-width: 3;
  }
  .ic-centro {
    fill: var(--area);
  }
  .chave {
    display: flex;
    flex-wrap: wrap;
    gap: var(--espaco-1) var(--espaco-3);
    margin: var(--espaco-2) 0 0;
    padding: 0;
    list-style: none;
    font-size: var(--tamanho-legenda);
    line-height: var(--linha-legenda);
    color: var(--texto-secundario);
  }
  .amostra {
    display: inline-block;
    width: 22px;
    vertical-align: middle;
    border-top: 2px solid var(--texto);
  }
  .amostra.tracejada {
    border-top: 2px dashed var(--area);
  }
  .amostra.pontilhada {
    border-top: 2px dotted var(--texto);
  }
  .leitura {
    margin: 0;
    font-family: var(--fonte-mono);
    font-size: var(--tamanho-formula);
    line-height: var(--linha-formula);
    color: var(--texto);
    min-height: 3em;
    overflow-wrap: anywhere;
  }
  .veredito {
    margin: 0;
    min-height: 2.5em;
    font-size: var(--tamanho-rotulo);
    line-height: var(--linha-rotulo);
    color: var(--texto-corpo);
  }
  .controles {
    display: grid;
    gap: var(--espaco-2);
    max-width: 34rem;
  }
  .botoes {
    display: flex;
    flex-wrap: wrap;
    gap: var(--espaco-2);
    margin-top: var(--espaco-1);
  }
  .botao[disabled] {
    opacity: 0.45;
    cursor: not-allowed;
  }
  .botao[aria-pressed='true'] {
    outline: 2px solid var(--area);
    outline-offset: 1px;
  }
  .botao:focus-visible {
    outline: var(--contorno-foco, 2px) solid var(--destaque);
    outline-offset: 2px;
  }
  .prever {
    display: grid;
    gap: var(--espaco-2);
    padding: var(--espaco-3);
    border: var(--borda-fina) solid var(--borda);
    border-radius: var(--raio-sm);
    background: var(--superficie);
    max-width: 34rem;
  }
  .pergunta,
  .resposta,
  .nota {
    margin: 0;
    font-size: var(--tamanho-rotulo);
    line-height: var(--linha-rotulo);
    color: var(--texto);
  }
  .resposta {
    display: grid;
    gap: var(--espaco-2);
    justify-items: start;
  }
  .halo {
    paint-order: stroke;
    stroke: var(--superficie);
    stroke-width: 4px;
    stroke-linejoin: round;
  }
  .alca-bola {
    fill: var(--superficie);
    stroke: var(--area);
    stroke-width: 3;
  }
  .ativa .alca-bola {
    fill: var(--area-suave);
  }
  .toque {
    fill: transparent;
    cursor: grab;
    touch-action: none;
  }
  .toque:focus-visible {
    outline: var(--contorno-foco, 2px) solid var(--destaque);
    outline-offset: 2px;
  }
  .fichas-prever {
    width: 100%;
    max-width: 380px;
    height: auto;
  }
  @media (prefers-reduced-motion: no-preference) {
    .barra,
    .ic {
      transition: all 0.2s ease;
    }
  }
</style>

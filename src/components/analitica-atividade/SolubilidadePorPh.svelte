<script lang="ts">
  // ============================================================
  // SolubilidadePorPh.svelte — cenas 5 e 6 do módulo 3 da Analítica.
  //
  // modo "ph": log S × pH de um sal cujo ânion é base (CaC₂O₄, Recuadro 11.1 e Exemplo 11.7, Skoog et al., 8ª ed., p. 296–298)
  //   ou hidróxido (Fe(OH)₃, Mg(OH)₂). Para o oxalato, mostra também as frações α do ânion no pH escolhido.
  // modo "separacao": janela de pH em que um hidróxido precipita quase todo antes de o outro começar
  //   (Seção 11C.1 e Exemplo 11.10, p. 304–305). Só hidróxidos; sem marcha de cátions (tema do módulo seguinte).
  // Química: solubilidadeVsPh, janelaSeparacaoPrecipitacao (src/lib/analitica-atividade.ts). Atividade desprezada, como no livro.
  // Sem movimento. Props: descricao (obrigatório), modo, sistema
  // ============================================================
  import {
    CRITERIOS, PARES, SISTEMAS_PH, cientifico, fmt, hidroxidoPorId, janelaSeparacaoPrecipitacao, logConcentracaoRestante,
    solubilidadeVsPh, sistemaPh,
  } from '../../lib/analitica-atividade';
  import Passo from '../analitica-estatistica/Passo.svelte';
  import { escala } from '../analitica-calibracao/escala';

  interface Props {
    descricao: string;
    modo?: 'ph' | 'separacao';
    sistema?: string;
  }
  let { descricao, modo = 'ph', sistema = 'CaC2O4' }: Props = $props();

  const PHS = Array.from({ length: 29 }, (_, i) => i * 0.5);
  let larg = $state(560);
  const W = $derived(Math.max(280, larg));
  const ML = 46;
  const MR = 14;
  const MT = 12;
  const H = 230;
  const MB = 40;
  const X = $derived(escala(0, 14, ML, W - MR));

  // ---------------- modo ph ----------------
  let idSis = $state(sistema);
  let iPh = $state(8);
  const sis = $derived(sistemaPh(idSis));
  const ph = $derived(PHS[iPh]);
  const curva = $derived(PHS.concat(Array.from({ length: 28 }, (_, i) => i * 0.5 + 0.25)).sort((a, b) => a - b).map((p) => ({ p, ...solubilidadeVsPh(sis, p) })));
  const yMin = $derived(Math.floor(Math.min(...curva.map((c) => c.logS))));
  const yMax = $derived(Math.min(0, Math.ceil(Math.max(...curva.map((c) => c.logS)))));
  const Y = $derived(escala(yMin, yMax, H - MB, MT));
  const logS = (c: { logS: number }) => Math.min(c.logS, 0);
  const atual = $derived(solubilidadeVsPh(sis, ph));
  const trecho = $derived(curva.map((c) => `${X(c.p).toFixed(1)},${Y(logS(c)).toFixed(1)}`).join(' '));
  const passoY = $derived(Math.max(1, Math.ceil((yMax - yMin) / 6)));
  const ticksY = $derived(Array.from({ length: Math.floor((yMax - yMin) / passoY) + 1 }, (_, i) => yMin + i * passoY));
  const saturada = $derived(atual.logS > 0);
  const alfas = $derived(atual.alfas);
  const NOMES_ALFA = ['C₂O₄²⁻', 'HC₂O₄⁻', 'H₂C₂O₄'];
  const leituraPh = $derived(
    saturada
      ? `${sis.rotulo} em pH ${fmt(ph, 1)}: a conta dá solubilidade acima de 1 M, ou seja, o sólido se dissolve por inteiro; a equação deixa de descrever um equilíbrio com sólido.`
      : `${sis.rotulo} em pH ${fmt(ph, 1)}: S = ${cientifico(atual.s, 2)} M (log S = ${fmt(atual.logS, 2)}).` +
        (alfas ? ` Frações do oxalato: ${NOMES_ALFA.map((n, k) => `${n} ${fmt(alfas[k] * 100, alfas[k] < 0.01 ? 2 : 1)}%`).join(', ')}.` : '')
  );

  // ---------------- modo separacao ----------------
  let idPar = $state(PARES[0].id);
  let iCrit = $state(1);
  let iPhS = $state(10);
  const par = $derived(PARES.find((p) => p.id === idPar) ?? PARES[0]);
  const h1 = $derived(hidroxidoPorId(par.primeiro));
  const h2 = $derived(hidroxidoPorId(par.segundo));
  const crit = $derived(CRITERIOS[iCrit]);
  const janela = $derived(janelaSeparacaoPrecipitacao(h1, h2, par.c0, crit));
  const phS = $derived(PHS[iPhS]);
  const YS_MIN = -9;
  const YS = escala(YS_MIN, 0, H - MB, MT);
  const pontosS = (h: { ksp: number; n: number }) =>
    Array.from({ length: 141 }, (_, i) => {
      const p = i / 10;
      const y = Math.max(YS_MIN, logConcentracaoRestante(h, par.c0, p));
      return `${X(p).toFixed(1)},${YS(y).toFixed(1)}`;
    }).join(' ');
  const fracPrecip = (h: { ksp: number; n: number }, p: number) => 1 - 10 ** (logConcentracaoRestante(h, par.c0, p) - Math.log10(par.c0));
  const pct = (f: number) => fmt(Math.max(0, Math.min(1, f)) * 100, f > 0.9999 ? 3 : 1) + '%';
  const textoPct = (c: number) => fmt((1 - c) * 100, c < 0.01 ? 2 : 1) + '%';
  const leituraSep = $derived(
    `${h1.rotulo} e ${h2.rotulo} a ${fmt(par.c0, 2)} M cada, critério de ${textoPct(crit)} precipitado. ` +
      `${h1.cation} termina de precipitar em pH ${fmt(janela.phCompleto1, 2)} e ${h2.cation} começa em pH ${fmt(janela.phInicio2, 2)}. ` +
      (janela.separacaoViavel ? `Há janela de ${fmt(janela.largura, 2)} unidades de pH, de ${fmt(janela.phCompleto1, 2)} a ${fmt(janela.phInicio2, 2)}. ` : 'Não há janela: o segundo começa antes de o primeiro terminar. ') +
      `Em pH ${fmt(phS, 1)}: ${h1.cation} ${pct(fracPrecip(h1, phS))} precipitado, ${h2.cation} ${pct(fracPrecip(h2, phS))}.`
  );
  const noJanela = $derived(janela.separacaoViavel && phS >= janela.phCompleto1 && phS <= janela.phInicio2);
  const xj0 = $derived(X(Math.max(0, janela.phCompleto1)));
  const xj1 = $derived(X(Math.min(14, janela.phInicio2)));
  const ySc = $derived(YS(Math.log10(par.c0 * crit)));
  const descCompleta = $derived(`${descricao} Agora: ${modo === 'ph' ? leituraPh : leituraSep}`);
</script>

<section class="sol" data-area="acidos" aria-label={modo === 'ph' ? 'Solubilidade contra o pH' : 'Janela de pH para separar dois hidróxidos'}>
  {#if modo === 'ph'}
    <div class="botoes" role="group" aria-label="Sal">
      {#each SISTEMAS_PH as x (x.id)}
        <button type="button" class="botao botao-secundario" aria-pressed={idSis === x.id} onclick={() => (idSis = x.id)}>{x.rotulo}</button>
      {/each}
    </div>
    <div class="controles"><Passo rotulo="pH do tampão" valor={fmt(ph, 1)} indice={iPh} total={PHS.length} aoMudar={(i) => (iPh = i)} /></div>
    <div class="figura" bind:clientWidth={larg}>
      <svg width={W} height={H + 8} viewBox={`0 0 ${W} ${H + 8}`} role="img" aria-label={descCompleta}>
        <line x1={ML} x2={W - MR} y1={Y(yMin)} y2={Y(yMin)} class="eixo-linha" />
        <line x1={ML} x2={ML} y1={Y(yMin)} y2={Y(yMax)} class="eixo-linha" />
        {#each ticksY as t (t)}
          <line x1={ML - 4} x2={ML} y1={Y(t)} y2={Y(t)} class="eixo-linha" />
          <line x1={ML} x2={W - MR} y1={Y(t)} y2={Y(t)} class="grade" />
          <text x={ML - 7} y={Y(t) + 4} text-anchor="end" class="eixo">{fmt(t, 0)}</text>
        {/each}
        {#each [0, 2, 4, 6, 8, 10, 12, 14] as t (t)}
          <line x1={X(t)} x2={X(t)} y1={Y(yMin)} y2={Y(yMin) + 4} class="eixo-linha" />
          <text x={X(t)} y={Y(yMin) + 17} text-anchor="middle" class="eixo">{t}</text>
        {/each}
        <text x={W - MR} y={H + 4} text-anchor="end" class="rotulo-eixo">pH (tampão que fixa [H⁺])</text>
        <text x="4" y="10" class="rotulo-eixo">log S (S em mol/L)</text>
        <polyline points={trecho} class="curva" />
        {#if yMax === 0}<text x={W - MR - 2} y={Y(0) + 13} text-anchor="end" class="rotulo-eixo">acima de 0 (1 M) a conta perde o sentido</text>{/if}
        <line x1={X(ph)} x2={X(ph)} y1={Y(yMin)} y2={Y(yMax)} class="atual" />
        <path d={`M ${X(ph) - 6} ${Y(Math.min(0, atual.logS)) - 15} L ${X(ph) + 6} ${Y(Math.min(0, atual.logS)) - 15} L ${X(ph)} ${Y(Math.min(0, atual.logS)) - 4} Z`} class="marca" />
      </svg>
      {#if alfas}
        <svg width={W} height="62" viewBox={`0 0 ${W} 62`} role="img" aria-label={`Frações do oxalato em pH ${fmt(ph, 1)}: ${NOMES_ALFA.map((n, k) => `${n} ${fmt(alfas[k] * 100, 1)}%`).join(', ')}`} class="alfas">
          {#each alfas as a, k (k)}
            {@const x0 = ML + alfas.slice(0, k).reduce((s, v) => s + v, 0) * (W - ML - MR)}
            {@const w = a * (W - ML - MR)}
            <rect x={x0} y="6" width={w} height="22" class={`alfa a${k}`} />
            {#if w > 46}<text x={x0 + w / 2} y="21" text-anchor="middle" class={`alfa-txt a${k}`}>{NOMES_ALFA[k]}</text>{/if}
          {/each}
          <text x={ML} y="48" class="rotulo-eixo">frações do oxalato (α₀, α₁, α₂) em pH {fmt(ph, 1)}; α₀ é a única que forma o sólido</text>
        </svg>
      {/if}
    </div>
    <p class="leitura" aria-live="polite">{leituraPh}</p>
    <p class="rodape">Atividade desprezada, como nos exemplos do livro. Kps e Ka do Apêndice 2 e 3 (Skoog et al., p. A-7 a A-9). Hidróxidos: S = Kps ÷ [OH⁻]^n, sem complexos de hidroxo.</p>
  {:else}
    <div class="botoes" role="group" aria-label="Par de cátions">
      {#each PARES as p (p.id)}
        <button type="button" class="botao botao-secundario" aria-pressed={idPar === p.id} onclick={() => (idPar = p.id)}>{hidroxidoPorId(p.primeiro).cation} e {hidroxidoPorId(p.segundo).cation}</button>
      {/each}
    </div>
    <div class="controles">
      <Passo rotulo="Precipitado do 1º" valor={textoPct(crit)} indice={iCrit} total={CRITERIOS.length} aoMudar={(i) => (iCrit = i)} />
      <Passo rotulo="pH da solução" valor={fmt(phS, 1)} indice={iPhS} total={PHS.length} aoMudar={(i) => (iPhS = i)} />
    </div>
    <div class="figura" bind:clientWidth={larg}>
      <svg width={W} height={H + 8} viewBox={`0 0 ${W} ${H + 8}`} role="img" aria-label={descCompleta}>
        <defs>
          <pattern id="hach-j" width="7" height="7" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width="7" height="7" class="fundo-j" /><line x1="0" y1="0" x2="0" y2="7" class="traco-j" /></pattern>
        </defs>
        {#if janela.separacaoViavel}
          <rect x={xj0} y={MT} width={Math.max(0, xj1 - xj0)} height={YS(YS_MIN) - MT} class="janela" />
          <text x={(xj0 + xj1) / 2} y={MT + 14} text-anchor="middle" class="janela-txt">janela</text>
        {/if}
        <line x1={ML} x2={W - MR} y1={YS(YS_MIN)} y2={YS(YS_MIN)} class="eixo-linha" />
        <line x1={ML} x2={ML} y1={YS(YS_MIN)} y2={YS(0)} class="eixo-linha" />
        {#each [-8, -6, -4, -2, 0] as t (t)}
          <line x1={ML - 4} x2={ML} y1={YS(t)} y2={YS(t)} class="eixo-linha" />
          <line x1={ML} x2={W - MR} y1={YS(t)} y2={YS(t)} class="grade" />
          <text x={ML - 7} y={YS(t) + 4} text-anchor="end" class="eixo">{fmt(t, 0)}</text>
        {/each}
        {#each [0, 2, 4, 6, 8, 10, 12, 14] as t (t)}
          <line x1={X(t)} x2={X(t)} y1={YS(YS_MIN)} y2={YS(YS_MIN) + 4} class="eixo-linha" />
          <text x={X(t)} y={YS(YS_MIN) + 17} text-anchor="middle" class="eixo">{t}</text>
        {/each}
        <text x={W - MR} y={H + 4} text-anchor="end" class="rotulo-eixo">pH</text>
        <text x="4" y="10" class="rotulo-eixo">log [cátion que sobra] (mol/L)</text>
        <line x1={ML} x2={W - MR} y1={ySc} y2={ySc} class="criterio" />
        <text x={W - MR - 2} y={ySc - 4} text-anchor="end" class="rotulo-eixo">sobra {fmt(crit * 100, crit < 0.01 ? 2 : 1)}% do 1º</text>
        <polyline points={pontosS(h1)} class="curva" />
        <polyline points={pontosS(h2)} class="curva segundo" />
        <text x={X(janela.phInicio1) + 6} y={YS(Math.log10(par.c0)) - 6} class="rotulo">{h1.cation}</text>
        <text x={Math.min(W - MR - 14, X(janela.phInicio2) + 6)} y={YS(Math.log10(par.c0)) - 6} class="rotulo">{h2.cation}</text>
        <line x1={X(phS)} x2={X(phS)} y1={YS(YS_MIN)} y2={YS(0)} class="atual" />
        <circle cx={X(phS)} cy={YS(Math.max(YS_MIN, logConcentracaoRestante(h1, par.c0, phS)))} r="5" class="marca-c" />
        <rect x={X(phS) - 4.5} y={YS(Math.max(YS_MIN, logConcentracaoRestante(h2, par.c0, phS))) - 4.5} width="9" height="9" class="marca-c" />
      </svg>
    </div>
    <p class="leitura" aria-live="polite">{leituraSep}</p>
    <p class="estado" role="status">{janela.separacaoViavel ? (noJanela ? 'Neste pH a separação funciona: o primeiro foi quase todo e o segundo nem começou.' : 'Mova o pH para dentro da janela hachurada.') : 'Sem janela: não dá para separar assim, só com o pH.'}</p>
    <p class="rodape">Círculo = 1º cátion, quadrado = 2º. Atividade desprezada, como no Exemplo 11.10 (Skoog et al., p. 304–305). Quanto mais exigente o critério, mais estreita a janela. Sem complexos de hidroxo.</p>
  {/if}
</section>

<style>
  .sol {
    display: grid;
    gap: var(--espaco-3);
    min-width: 0;
  }
  .botoes {
    display: flex;
    flex-wrap: wrap;
    gap: var(--espaco-2);
  }
  .botao[aria-pressed='true'] {
    background: var(--area-suave);
    color: var(--area);
    outline: 2px solid var(--area);
    outline-offset: 1px;
  }
  .botao:focus-visible {
    outline: var(--contorno-foco, 2px) solid var(--destaque);
    outline-offset: 2px;
  }
  .controles {
    display: grid;
    gap: var(--espaco-2);
    max-width: 34rem;
  }
  .figura {
    display: grid;
    gap: var(--espaco-2);
    min-width: 0;
  }
  svg {
    display: block;
    overflow: visible;
    max-width: 100%;
  }
  .eixo-linha {
    stroke: var(--texto-secundario);
    stroke-width: 1;
  }
  .grade {
    stroke: var(--borda);
    stroke-width: 1;
    stroke-dasharray: 2 4;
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
  .curva {
    fill: none;
    stroke: var(--area);
    stroke-width: 2.5;
  }
  .curva.segundo {
    stroke: var(--texto);
    stroke-width: 2;
    stroke-dasharray: 7 4;
  }
  .atual {
    stroke: var(--texto);
    stroke-width: 1;
    stroke-dasharray: 2 3;
  }
  .marca {
    fill: var(--superficie);
    stroke: var(--texto);
    stroke-width: 2;
  }
  .marca-c {
    fill: var(--superficie);
    stroke: var(--texto);
    stroke-width: 2;
  }
  .criterio {
    stroke: var(--texto-secundario);
    stroke-width: 1.2;
    stroke-dasharray: 1 4;
  }
  .janela {
    fill: url(#hach-j);
    stroke: var(--area);
    stroke-width: 1.5;
  }
  .fundo-j {
    fill: var(--area-suave);
  }
  .traco-j {
    stroke: var(--area);
    stroke-width: 1.5;
  }
  .janela-txt {
    font-size: 12px;
    font-weight: 700;
    fill: var(--texto);
  }
  .alfa.a0 {
    fill: var(--area);
  }
  .alfa.a1 {
    fill: var(--area-suave);
    stroke: var(--texto);
    stroke-width: 1;
  }
  .alfa.a2 {
    fill: var(--texto-secundario);
  }
  .alfa-txt {
    font-size: 11px;
    font-weight: 700;
  }
  .alfa-txt.a0 {
    fill: var(--superficie);
  }
  .alfa-txt.a1 {
    fill: var(--texto);
  }
  .alfa-txt.a2 {
    fill: var(--superficie);
  }
  .leitura,
  .estado,
  .rodape {
    margin: 0;
    font-size: var(--tamanho-rotulo);
    line-height: var(--linha-rotulo);
  }
  .leitura {
    min-height: 4.5em;
    color: var(--texto);
  }
  .estado {
    font-weight: 600;
  }
  .rodape {
    color: var(--texto-secundario);
  }
</style>

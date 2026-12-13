<script lang="ts">
  // ============================================================
  // HemeECurva.svelte — ÂNCORA do módulo 16 (Bioinorgânica).
  //
  // Esquerda: o sítio heme visto de lado (SVG). Botões "desoxi" e "oxi": sem O₂, o Fe(II) de spin alto fica
  // 40 pm fora do plano dos 4 N, puxado para a His proximal (Housecroft 2ª ed., p. 837); com O₂ (trans à His), o
  // Fe entra no plano e arrasta a His junto. O desenho NÃO está em escala (o texto da cota dá o número).
  // Na forma oxi mostramos o modelo do Housecroft (Fe(III) spin baixo + O₂⁻), com a nota de que o Cotton (1972)
  // não atribui estado de oxidação: o modelo varia entre livros.
  //
  // Direita: curvas de saturação de Hill, Mb (n = 1) × Hb (n ≈ 2,8) (Cotton 3ª ed., p. 870–871). O acervo NÃO dá
  // P₅₀ medido: as curvas são ILUSTRATIVAS (eixo x relativo, P₅₀ da Hb = 1) e a figura diz isso.
  // Antes de ver as curvas, o aluno PREVÊ qual proteína fica mais saturada em pO₂ baixa.
  // Ler no gráfico: um cursor (arrastar, tocar, ou setas do teclado) dá S da Mb e da Hb na mesma pO₂.
  //
  // Props: descricao (obrigatório).
  // ============================================================
  import { Tween, prefersReducedMotion } from 'svelte/motion';
  import CartaoItem from '../visuais/CartaoItem.svelte';
  import {
    AFINIDADE_4O_SOBRE_1O,
    ETIQUETA_ILUSTRATIVA,
    FERRO,
    FORMAS_O2,
    NU_PROTEINAS,
    N_HEMOGLOBINA,
    N_MIOGLOBINA,
    P50_ILUSTRATIVO,
    PO2_MAX_ILUSTRATIVO,
    curva,
    saturacao,
    type FormaHeme,
  } from '../../lib/bioinorganica';

  interface Props {
    descricao: string;
  }
  let { descricao }: Props = $props();

  const num = (v: number, c = 0) => v.toFixed(c).replace('.', ',');

  // ---------------- heme ----------------
  let forma = $state<FormaHeme>('desoxi');
  const ferro = $derived(FERRO[forma]);
  // deslocamento DESENHADO (fora de escala): 40 pm viram 30 unidades do SVG; 0 pm, no plano
  const PX_POR_PM = 30 / FERRO.desoxi.foraDoPlanoPm;
  const dyAlvo = $derived(ferro.foraDoPlanoPm * PX_POR_PM);
  // o Fe (e a His) deslizam até a nova posição; com "reduzir movimento" o salto é instantâneo
  const anim = new Tween(FERRO.desoxi.foraDoPlanoPm * PX_POR_PM, { duration: 600 });
  $effect(() => {
    anim.set(dyAlvo, { duration: prefersReducedMotion.current ? 0 : 600 });
  });
  const dy = $derived(anim.current);
  const PLANO_Y = 120;
  // os 4 N do porfirínico num plano visto em perspectiva (frente embaixo, fundo em cima)
  const NS = [
    { x: 78, y: 132 },
    { x: 196, y: 132 },
    { x: 242, y: 108 },
    { x: 124, y: 108 },
  ];
  const CX = 160;

  // ---------------- curvas ----------------
  const W = 360;
  const H = 250;
  const M = { esq: 44, dir: 14, topo: 26, baixo: 42 };
  const px = (p: number) => M.esq + (p / PO2_MAX_ILUSTRATIVO) * (W - M.esq - M.dir);
  const py = (s: number) => H - M.baixo - s * (H - M.topo - M.baixo);
  const caminho = (pts: { p: number; s: number }[]) => pts.map((q, i) => `${i ? 'L' : 'M'}${px(q.p).toFixed(1)} ${py(q.s).toFixed(1)}`).join(' ');
  const CURVAS = [
    { id: 'mb', rotulo: `Mb (n = ${N_MIOGLOBINA})`, P50: P50_ILUSTRATIVO.mioglobina, n: N_MIOGLOBINA },
    { id: 'hb', rotulo: `Hb (n ≈ ${num(N_HEMOGLOBINA, 1)})`, P50: P50_ILUSTRATIVO.hemoglobina, n: N_HEMOGLOBINA },
  ].map((c) => ({ ...c, d: caminho(curva(c.P50, c.n)) }));

  let previsao = $state<'mb' | 'hb' | null>(null);
  let revelado = $state(false);
  function prever(q: 'mb' | 'hb') {
    previsao = q;
    revelado = true;
  }

  let p = $state(0.4); // posição do cursor (pO₂ relativa)
  const sMb = $derived(saturacao(p, P50_ILUSTRATIVO.mioglobina, N_MIOGLOBINA));
  const sHb = $derived(saturacao(p, P50_ILUSTRATIVO.hemoglobina, N_HEMOGLOBINA));
  const textoCursor = $derived(`pO₂ relativa ${num(p, 2)}: mioglobina ${num(sMb * 100)}% saturada, hemoglobina ${num(sHb * 100)}%`);
  const PASSO = 0.05;

  let svgCurva: SVGSVGElement | undefined = $state();
  let arrastando = false;
  function deEvento(ev: PointerEvent) {
    if (!svgCurva) return;
    const r = svgCurva.getBoundingClientRect();
    const xSvg = ((ev.clientX - r.left) / r.width) * W;
    const v = ((xSvg - M.esq) / (W - M.esq - M.dir)) * PO2_MAX_ILUSTRATIVO;
    p = Math.min(PO2_MAX_ILUSTRATIVO, Math.max(0, v));
  }
  function teclaCursor(ev: KeyboardEvent) {
    const mapa: Record<string, number> = { ArrowRight: PASSO, ArrowUp: PASSO, ArrowLeft: -PASSO, ArrowDown: -PASSO, PageUp: 0.5, PageDown: -0.5 };
    if (ev.key in mapa) p = Math.min(PO2_MAX_ILUSTRATIVO, Math.max(0, Math.round((p + mapa[ev.key]) * 100) / 100));
    else if (ev.key === 'Home') p = 0;
    else if (ev.key === 'End') p = PO2_MAX_ILUSTRATIVO;
    else return;
    ev.preventDefault();
  }

  // ---------------- cartão ----------------
  type Ficha = 'fe' | 'o2' | 'his' | 'coop';
  let ficha = $state<Ficha>('fe');
  let cartao: CartaoItem | undefined = $state();
  function abrir(f: Ficha, alvo: EventTarget | null) {
    ficha = f;
    if (alvo) cartao?.abrir(alvo as HTMLElement);
  }
  function teclaItem(f: Ficha, ev: KeyboardEvent) {
    if (ev.key === 'Enter' || ev.key === ' ') {
      ev.preventDefault();
      abrir(f, ev.currentTarget);
    }
  }
  const tituloFicha = $derived(
    { fe: `Fe na forma ${forma}`, o2: 'O₂ ligado: que espécie é?', his: 'His proximal', coop: 'Por que a curva da Hb é em S?' }[ficha],
  );
  // escala de ν(O–O) no cartão do O₂
  const NU_MIN = 700;
  const NU_MAX = 1650;
  const nuPos = (nu: number) => `${((nu - NU_MIN) / (NU_MAX - NU_MIN)) * 100}%`;
</script>

<section class="heme cartao" data-area="coordenacao" aria-label={descricao}>
  <div class="paineis">
    <!-- ======== sítio heme ======== -->
    <figure class="painel">
      <div class="grupo" role="group" aria-label="Forma do sítio heme">
        <button type="button" class="botao chip" aria-pressed={forma === 'desoxi'} onclick={() => (forma = 'desoxi')}>Desoxi (sem O₂)</button>
        <button type="button" class="botao chip" aria-pressed={forma === 'oxi'} onclick={() => (forma = 'oxi')}>Oxi (com O₂)</button>
      </div>
      <svg
        viewBox="0 0 320 262"
        class="desenho"
        role="group"
        aria-label={forma === 'desoxi'
          ? 'Forma desoxi: o Fe, pentacoordenado, fica 40 picômetros abaixo do plano dos 4 nitrogênios do porfirínico, puxado para a histidina.'
          : 'Forma oxi: o O₂ entra por cima, do lado oposto à histidina; o Fe entra no plano dos 4 nitrogênios e puxa a histidina para cima.'}
      >
        <!-- plano do porfirínico, em perspectiva -->
        <polygon class="plano" points="40,140 200,140 280,100 120,100" />
        <text class="rot sec" x="270" y="94" text-anchor="end">plano dos 4 N</text>

        <!-- ligações Fe–N (mudam com o Fe) e o Fe -->
        {#each NS as n}
          <line class="lig" x1={CX} y1={PLANO_Y + dy} x2={n.x} y2={n.y} />
        {/each}
        {#each NS as n}
          <g>
            <circle class="atomo-n" cx={n.x} cy={n.y} r="9" />
            <text class="simb" x={n.x} y={n.y + 4} text-anchor="middle">N</text>
          </g>
        {/each}

        <!-- His proximal: sobe junto com o Fe -->
        <g transform={`translate(0 ${dy})`}>
          <line class="lig" x1={CX} y1={PLANO_Y} x2={CX} y2={PLANO_Y + 52} />
          <line class="cadeia" x1={CX} y1={PLANO_Y + 84} x2={CX - 40} y2={PLANO_Y + 100} />
          <g
            class="item"
            tabindex="0"
            role="button"
            aria-label="His proximal: abrir ficha"
            onclick={(e) => abrir('his', e.currentTarget)}
            onkeydown={(e) => teclaItem('his', e)}
          >
            <polygon class="anel" points={`${CX},${PLANO_Y + 52} ${CX + 17},${PLANO_Y + 64} ${CX + 11},${PLANO_Y + 84} ${CX - 11},${PLANO_Y + 84} ${CX - 17},${PLANO_Y + 64}`} />
            <text class="rot" x={CX + 26} y={PLANO_Y + 76}>His</text>
          </g>
        </g>

        <!-- Fe -->
        <g
          class="item"
          transform={`translate(0 ${dy})`}
          tabindex="0"
          role="button"
          aria-label={`Fe, forma ${forma}: abrir ficha`}
          onclick={(e) => abrir('fe', e.currentTarget)}
          onkeydown={(e) => teclaItem('fe', e)}
        >
          <circle class="atomo-fe" cx={CX} cy={PLANO_Y} r="14" />
          <text class="simb fe" x={CX} y={PLANO_Y + 5} text-anchor="middle">Fe</text>
        </g>

        <!-- cota do deslocamento (só no desoxi) -->
        {#if forma === 'desoxi'}
          <g class="cota" aria-hidden="true">
            <line x1="292" y1={PLANO_Y} x2="292" y2={PLANO_Y + dy} />
            <line x1="286" y1={PLANO_Y} x2="298" y2={PLANO_Y} />
            <line x1="286" y1={PLANO_Y + dy} x2="298" y2={PLANO_Y + dy} />
            <line class="guia" x1={CX + 16} y1={PLANO_Y + dy} x2="286" y2={PLANO_Y + dy} />
            <text class="rot mono" x="286" y={PLANO_Y + dy + 18} text-anchor="end">{ferro.foraDoPlanoPm} pm</text>
          </g>
        {/if}

        <!-- O₂ (só no oxi): ligado pela ponta, angulado, trans à His -->
        {#if forma === 'oxi'}
          <g
            class="item"
            tabindex="0"
            role="button"
            aria-label="O₂ ligado: abrir ficha"
            onclick={(e) => abrir('o2', e.currentTarget)}
            onkeydown={(e) => teclaItem('o2', e)}
          >
            <line class="lig" x1={CX} y1={PLANO_Y - 14} x2={CX} y2={PLANO_Y - 50} />
            <line class="lig" x1={CX} y1={PLANO_Y - 60} x2={CX + 26} y2={PLANO_Y - 80} />
            <circle class="atomo-o" cx={CX} cy={PLANO_Y - 60} r="10" />
            <circle class="atomo-o" cx={CX + 30} cy={PLANO_Y - 84} r="10" />
            <text class="simb" x={CX} y={PLANO_Y - 56} text-anchor="middle">O</text>
            <text class="simb" x={CX + 30} y={PLANO_Y - 80} text-anchor="middle">O</text>
          </g>
        {/if}

        <text class="rot sec" x="10" y="256">esquema fora de escala</text>
      </svg>
      <p class="estado" aria-live="polite">
        <strong>{forma === 'desoxi' ? 'Fe(II) spin alto, 5 ligantes' : 'Fe(III) spin baixo + O₂⁻, 6 ligantes'}</strong>
        <span class="sec">{forma === 'desoxi' ? `${ferro.foraDoPlanoPm} pm fora do plano` : 'no plano; o modelo varia entre livros'}</span>
      </p>
    </figure>

    <!-- ======== curvas ======== -->
    <figure class="painel">
      <div class="prever" role="group" aria-label="Prever antes de ver">
        <span class="pergunta">Em pO₂ baixa, quem fica mais cheia de O₂?</span>
        <div class="grupo">
          <button type="button" class="botao chip" aria-pressed={previsao === 'mb'} onclick={() => prever('mb')}>Mioglobina</button>
          <button type="button" class="botao chip" aria-pressed={previsao === 'hb'} onclick={() => prever('hb')}>Hemoglobina</button>
          <button type="button" class="botao botao-secundario" onclick={(e) => abrir('coop', e.currentTarget)}>Por que em S?</button>
        </div>
      </div>

      <svg
        bind:this={svgCurva}
        viewBox={`0 0 ${W} ${H}`}
        class="desenho grafico"
        role="slider"
        tabindex="0"
        aria-label="Cursor de pO₂ no gráfico de saturação (setas movem)"
        aria-valuemin={0}
        aria-valuemax={PO2_MAX_ILUSTRATIVO}
        aria-valuenow={p}
        aria-valuetext={revelado ? textoCursor : 'curvas escondidas: faça a previsão primeiro'}
        onpointerdown={(e) => {
          arrastando = true;
          (e.currentTarget as Element).setPointerCapture?.(e.pointerId);
          deEvento(e);
        }}
        onpointermove={(e) => arrastando && deEvento(e)}
        onpointerup={() => (arrastando = false)}
        onpointercancel={() => (arrastando = false)}
        onkeydown={teclaCursor}
      >
        <!-- eixos e grade leve -->
        {#each [0, 0.5, 1] as s}
          <line class="grade" x1={M.esq} x2={W - M.dir} y1={py(s)} y2={py(s)} />
          <text class="rot mono" x={M.esq - 6} y={py(s) + 4} text-anchor="end">{num(s * 100)}%</text>
        {/each}
        {#each [0, 1, 2, 3] as v}
          <text class="rot mono" x={px(v)} y={H - M.baixo + 16} text-anchor="middle">{v}</text>
        {/each}
        <line class="eixo" x1={M.esq} x2={W - M.dir} y1={py(0)} y2={py(0)} />
        <line class="eixo" x1={M.esq} x2={M.esq} y1={py(0)} y2={py(1)} />
        <text class="rot sec" x={(M.esq + W - M.dir) / 2} y={H - 6} text-anchor="middle">pO₂ relativa (P₅₀ da Hb = 1)</text>
        <text class="rot sec" x={M.esq} y="14">saturação S</text>
        <text class="rot aviso" x={W - M.dir} y="14" text-anchor="end">{ETIQUETA_ILUSTRATIVA}</text>

        {#if revelado}
          {#each CURVAS as c (c.id)}
            <path class={`curva ${c.id}`} d={c.d} />
            <!-- P₅₀ de cada curva: S = 0,5 -->
            <line class="p50" x1={px(c.P50)} x2={px(c.P50)} y1={py(0)} y2={py(0.5)} />
          {/each}
          <text class="rot forte" x={px(0.5)} y={py(0.93)}>Mb</text>
          <text class="rot forte" x={px(1.45)} y={py(0.6)}>Hb</text>
          <!-- cursor -->
          <line class="cursor" x1={px(p)} x2={px(p)} y1={py(0)} y2={py(1)} />
          <circle class="ponto mb" cx={px(p)} cy={py(sMb)} r="5" />
          <rect class="ponto hb" x={px(p) - 4.5} y={py(sHb) - 4.5} width="9" height="9" />
        {:else}
          <text class="rot sec" x={(M.esq + W - M.dir) / 2} y={py(0.5)} text-anchor="middle">faça sua previsão para ver as curvas</text>
        {/if}
      </svg>

      <div class="leitura" aria-live="polite">
        {#if revelado}
          <p>
            <span class="mono">Mb {num(sMb * 100)}%</span> · <span class="mono">Hb {num(sHb * 100)}%</span>
            <span class="sec">em pO₂ {num(p, 2)}</span>
          </p>
          {#if previsao}
            <p class={previsao === 'mb' ? 'certo' : 'errado'}>
              {previsao === 'mb'
                ? 'Isso: a Mb (hipérbole) já está cheia onde a Hb mal começou. Ela guarda o O₂ que a Hb solta.'
                : 'Não: em pO₂ baixa a Hb quase não segura O₂ (curva em S); a Mb, hiperbólica, já está cheia.'}
            </p>
          {/if}
        {:else}
          <p class="sec">Toque numa resposta. Depois, arraste no gráfico (ou use as setas) para ler as duas curvas.</p>
        {/if}
      </div>
    </figure>
  </div>

  <CartaoItem bind:this={cartao} rotulo={tituloFicha} titulo={tituloFicha}>
    {#if ficha === 'fe'}
      <p><strong>{ferro.coordenacao}</strong></p>
      <p>{ferro.spin}.</p>
      <p>{forma === 'desoxi' ? `Fica ${ferro.foraDoPlanoPm} pm fora do plano dos 4 N, do lado da His.` : 'Entra no plano dos 4 N e puxa a His: a proteína muda de forma e as outras subunidades passam a ligar O₂ com mais facilidade.'}</p>
      <p class="sec">{ferro.nota}</p>
      <p class="sec fonte">{ferro.fonte}</p>
    {:else if ficha === 'o2'}
      <p>O O₂ liga-se pela ponta, angulado. A vibração O–O medida na proteína cai perto da do superóxido:</p>
      <div class="regua" role="img" aria-label={`ν(O–O): peróxido ${FORMAS_O2[2].nu}, oxi-hemoglobina ${NU_PROTEINAS.oxihemoglobina}, superóxido ${FORMAS_O2[1].nu}, O₂ livre ${FORMAS_O2[0].nu} cm⁻¹`}>
        <span class="linha"></span>
        {#each FORMAS_O2 as f (f.id)}
          <span class="marca" style:left={nuPos(f.nu)}><span class="mono">{f.nu}</span><span class="sec">{f.rotulo}</span></span>
        {/each}
        <span class="marca proteina" style:left={nuPos(NU_PROTEINAS.oxihemoglobina)}><span class="mono">{NU_PROTEINAS.oxihemoglobina}</span><span>oxi-Hb</span></span>
      </div>
      <p class="sec">ν(O–O) em cm⁻¹; oxi-Mb: {NU_PROTEINAS.oximioglobina}.</p>
      <p class="sec fonte">Housecroft 2ª ed., p. 838–839</p>
    {:else if ficha === 'his'}
      <p>Histidina presa à cadeia da proteína; seu N é o 5º ligante do Fe. Ao entrar no plano, o Fe a arrasta, e a cadeia inteira se mexe.</p>
      <p class="sec fonte">Housecroft 2ª ed., p. 837</p>
    {:else}
      <p>A Hb tem 4 hemes que "conversam" pela proteína: cada O₂ ligado facilita o seguinte. A afinidade do 4º sítio é cerca de <strong class="mono">{AFINIDADE_4O_SOBRE_1O} ×</strong> a do 1º.</p>
      <p class="sec fonte">Housecroft 2ª ed., p. 837</p>
      <p>Hill: S = pⁿ / (P₅₀ⁿ + pⁿ). Mb, monômero: n = {N_MIOGLOBINA}. Hb: n ≈ {num(N_HEMOGLOBINA, 1)} (depende do pH). pH mais baixo desloca a curva da Hb para a direita (efeito Bohr; aqui só qualitativo).</p>
      <p class="sec fonte">Cotton & Wilkinson 3ª ed., p. 870–871</p>
      <p class="sec">Os P₅₀ do desenho são ilustrativos: o acervo não traz P₅₀ medido.</p>
    {/if}
  </CartaoItem>
</section>

<style>
  .heme {
    display: grid;
    gap: var(--espaco-3);
    min-width: 0;
  }
  .paineis {
    display: grid;
    gap: var(--espaco-4);
    grid-template-columns: minmax(0, 1fr);
  }
  @media (min-width: 760px) {
    .paineis {
      grid-template-columns: minmax(0, 1fr) minmax(0, 1.15fr);
    }
  }
  .painel {
    margin: 0;
    display: grid;
    gap: var(--espaco-2);
    align-content: start;
    min-width: 0;
  }
  .grupo {
    display: flex;
    flex-wrap: wrap;
    gap: var(--espaco-1);
  }
  .chip {
    min-width: 9.5rem;
    padding: var(--espaco-1) var(--espaco-3);
    background: var(--superficie);
    color: var(--texto);
    border: var(--borda-fina) solid var(--borda);
  }
  .chip[aria-pressed='true'] {
    background: var(--area-suave);
    color: var(--area);
    border-color: var(--area);
    font-weight: 600;
  }
  .prever {
    display: grid;
    gap: var(--espaco-1);
  }
  .pergunta {
    font-size: var(--tamanho-rotulo);
    color: var(--texto);
  }
  .desenho {
    width: 100%;
    height: auto;
    display: block;
    touch-action: none;
  }
  .grafico {
    cursor: ew-resize;
    border-radius: var(--raio-sm);
  }
  .desenho:focus-visible,
  .item:focus-visible {
    outline: var(--contorno-foco) solid var(--destaque);
    outline-offset: 2px;
  }
  .item {
    cursor: pointer;
  }
  .plano {
    fill: var(--area-suave);
    stroke: var(--area);
    stroke-width: 1.5;
  }
  .lig {
    stroke: var(--texto-secundario);
    stroke-width: 2.5;
  }
  .cadeia {
    stroke: var(--texto-secundario);
    stroke-width: 2;
    stroke-dasharray: 4 4;
  }
  .atomo-n {
    fill: var(--superficie);
    stroke: var(--texto);
    stroke-width: 1.5;
  }
  .atomo-o {
    fill: var(--superficie);
    stroke: var(--erro);
    stroke-width: 2;
  }
  .atomo-fe {
    fill: var(--area);
    stroke: var(--texto);
    stroke-width: 1.5;
  }
  .anel {
    fill: var(--superficie);
    stroke: var(--texto);
    stroke-width: 1.5;
  }
  .simb {
    font-family: var(--fonte-mono);
    font-size: 11px;
    fill: var(--texto);
    pointer-events: none;
  }
  .simb.fe {
    fill: var(--superficie);
    font-weight: 700;
    font-size: 12px;
  }
  .rot {
    font-size: 12px;
    fill: var(--texto);
  }
  .rot.sec,
  text.sec {
    fill: var(--texto-secundario);
  }
  .rot.mono,
  .mono {
    font-family: var(--fonte-mono);
  }
  .rot.forte {
    font-weight: 700;
  }
  .rot.aviso {
    fill: var(--texto-secundario);
    font-style: italic;
  }
  .cota line {
    stroke: var(--texto);
    stroke-width: 1.2;
  }
  .cota .guia {
    stroke-dasharray: 2 3;
    stroke: var(--texto-secundario);
  }
  .grade {
    stroke: var(--borda);
  }
  .eixo {
    stroke: var(--texto-secundario);
    stroke-width: 1.2;
  }
  .curva {
    fill: none;
    stroke-width: 2.5;
  }
  .curva.mb {
    stroke: var(--area);
  }
  .curva.hb {
    stroke: var(--texto);
    stroke-dasharray: 7 4;
  }
  .p50 {
    stroke: var(--texto-secundario);
    stroke-dasharray: 2 3;
  }
  .cursor {
    stroke: var(--destaque);
    stroke-width: 1.5;
  }
  .ponto.mb {
    fill: var(--area);
    stroke: var(--superficie);
    stroke-width: 1.5;
  }
  .ponto.hb {
    fill: var(--texto);
    stroke: var(--superficie);
    stroke-width: 1.5;
  }
  .estado,
  .leitura p {
    margin: 0;
    display: flex;
    flex-wrap: wrap;
    gap: var(--espaco-2);
    font-size: var(--tamanho-rotulo);
  }
  .leitura {
    display: grid;
    gap: var(--espaco-1);
    min-height: 4.5rem; /* reserva: os controles acima não pulam quando o texto muda */
  }
  .certo {
    color: var(--texto);
    border-left: 3px solid var(--area);
    padding-left: var(--espaco-2);
  }
  .errado {
    color: var(--texto);
    border-left: 3px dashed var(--erro);
    padding-left: var(--espaco-2);
  }
  .sec {
    color: var(--texto-secundario);
    font-size: var(--tamanho-rotulo);
  }
  /* régua de ν(O–O) dentro do cartão */
  .regua {
    position: relative;
    height: 5.5rem;
    margin: var(--espaco-1) var(--espaco-4);
  }
  .regua .linha {
    position: absolute;
    left: 0;
    right: 0;
    top: 2.6rem;
    border-top: 2px solid var(--borda);
  }
  .regua .marca {
    position: absolute;
    top: 0;
    transform: translateX(-50%);
    display: grid;
    justify-items: center;
    font-size: var(--tamanho-legenda);
    line-height: 1.15;
    text-align: center;
    width: 4.5rem;
  }
  .regua .marca::after {
    content: '';
    order: -1;
    width: 2px;
    height: 0.6rem;
    background: var(--texto-secundario);
  }
  .regua .marca {
    top: 2.2rem;
  }
  .regua .marca.proteina {
    top: auto;
    bottom: 3.4rem;
    color: var(--area);
    font-weight: 600;
  }
  .regua .marca.proteina::after {
    order: 1;
    background: var(--area);
  }
</style>

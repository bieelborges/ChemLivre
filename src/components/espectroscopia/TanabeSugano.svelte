<script lang="ts">
  // ============================================================
  // TanabeSugano.svelte — RECURSO ÂNCORA do módulo 11: diagrama de Tanabe–Sugano CALCULADO (d² e d⁸).
  //
  // O que o aluno faz: escolhe d² ou d⁸ e um espectro real do livro; move o cursor vertical (arrastar, setas ou
  // botões) até onde acha que a razão entre as setas ν₂ e ν₁ bate com a do espectro (PREVER); toca em "Conferir"
  // e a figura revela a razão no cursor, o ponto de ajuste, Δo/B, B, Δo e o ν₃ previsto contra o medido.
  //
  // Química: src/lib/espectroscopia-e-magnetismo.ts (estadosTS, transicoes, ajustarEspectro). As linhas são
  // calculadas (matriz 2 × 2 dos dois 3T1g), nunca copiadas da figura; os testes conferem a Fig. 11.14 do Miessler.
  // Só os estados de MESMO spin que o fundamental aparecem: os de outro spin (singletos) e as configurações d³–d⁷
  // precisam das matrizes completas de Tanabe e Sugano (1954), que não estão no acervo (a tela avisa).
  //
  // Teclado: o cursor é um controle deslizante (← → passo 0,5; Shift = 5; Home/End); os rótulos das linhas são
  // botões (Enter abre o cartão colado). Props: descricao (obrigatório).
  // ============================================================
  import CartaoItem from '../visuais/CartaoItem.svelte';
  import {
    DADOS,
    ajustarEspectro,
    estadosTS,
    nmParaCm,
    transicoes,
    type ConfigTS,
    type EstadoTS,
  } from '../../lib/espectroscopia-e-magnetismo';

  interface Props {
    descricao: string;
  }
  let { descricao }: Props = $props();

  // ---------- espectros do livro (do JSON, cada um com a sua fonte) ----------
  interface Espectro {
    id: string;
    config: ConfigTS;
    nome: string;
    /** ν₁, ν₂ e (se houver) ν₃ medidos, em cm⁻¹ */
    nu: [number, number, number | null];
    origem: string;
    fonte: string;
  }
  const itens = DADOS.espectros.itens;
  const vM = itens.find((e) => e.id === 'V_H2O_6')!;
  const vH = itens.find((e) => e.id === 'V_H2O_6_housecroft')!;
  const ni = itens.find((e) => e.id === 'Ni_en_3')!;
  const ESPECTROS: Espectro[] = [
    { id: vM.id, config: 'd2', nome: '[V(H₂O)₆]³⁺', nu: [vM.bandas_cm![0], vM.bandas_cm![1], vM.banda_solido_cm!], origem: 'Miessler', fonte: 'Miessler, p. 410 e 418–419 (ν₃ medido no sólido)' },
    { id: vH.id, config: 'd2', nome: '[V(H₂O)₆]³⁺', nu: [vH.bandas_cm![0], vH.bandas_cm![1], null], origem: 'Housecroft', fonte: 'Housecroft, p. 577–578' },
    { id: ni.id, config: 'd8', nome: '[Ni(en)₃]²⁺', nu: [nmParaCm(ni.bandas_nm![0]), nmParaCm(ni.bandas_nm![1]), nmParaCm(ni.bandas_nm![2])], origem: 'Housecroft', fonte: 'Housecroft, p. 576 (900, 550 e 325 nm)' },
  ];

  let config = $state<ConfigTS>('d2');
  let espId = $state(ESPECTROS[0].id);
  const esp = $derived(ESPECTROS.find((e) => e.id === espId)!);
  let x = $state(15); // Δo/B no cursor
  let conferido = $state(false);

  function escolherConfig(c: ConfigTS) {
    if (c === config) return;
    config = c;
    espId = ESPECTROS.find((e) => e.config === c)!.id;
    conferido = false;
  }
  function escolherEspectro(id: string) {
    espId = id;
    conferido = false;
  }

  // ---------- geometria do gráfico ----------
  const XMAX = 40;
  const YMAX = 90;
  let largura = $state(0);
  const W = $derived(Math.max(300, largura));
  const H = 380;
  const ESQ = 46;
  const DIR = $derived(W < 520 ? 74 : 96); // margem direita: rótulos das linhas
  const TOPO = 14;
  const BASE = 44;
  const px = (v: number) => ESQ + (v / XMAX) * (W - ESQ - DIR);
  const py = (e: number) => H - BASE - (Math.min(e, YMAX) / YMAX) * (H - BASE - TOPO);

  // linhas calculadas: E/B de cada estado de 0 a XMAX
  const AMOSTRAS = Array.from({ length: 161 }, (_, i) => (i * XMAX) / 160);
  const linhas = $derived.by(() => {
    const porId = new Map<string, { rotulo: string; pts: [number, number][] }>();
    for (const xi of AMOSTRAS)
      for (const s of estadosTS(config, xi)) {
        if (!porId.has(s.id)) porId.set(s.id, { rotulo: s.rotulo, pts: [] });
        porId.get(s.id)!.pts.push([xi, s.E]);
      }
    return [...porId.entries()].map(([id, l]) => ({ id, ...l }));
  });
  const caminho = (pts: [number, number][]) =>
    pts.filter(([, e]) => e <= YMAX * 1.02).map(([a, e], i) => `${i ? 'L' : 'M'}${px(a).toFixed(1)},${py(e).toFixed(1)}`).join('');

  // rótulos à direita, afastados para não se sobreporem
  const rotulos = $derived.by(() => {
    const fim = estadosTS(config, XMAX);
    const lista = fim
      .map((s) => ({ s, y: py(s.E) }))
      .sort((a, b) => a.y - b.y);
    for (let i = 1; i < lista.length; i++) if (lista[i].y - lista[i - 1].y < 22) lista[i].y = lista[i - 1].y + 22;
    return lista;
  });

  const estadosNoCursor = $derived(estadosTS(config, x));
  const nu = $derived(transicoes(config, x));
  const ajuste = $derived(ajustarEspectro(config, esp.nu[0], esp.nu[1]));
  const razaoMedida = $derived(esp.nu[1] / esp.nu[0]);
  const razaoCursor = $derived(nu.nu2 / nu.nu1);
  const fmt = (v: number, casas = 1) => v.toLocaleString('pt-BR', { minimumFractionDigits: casas, maximumFractionDigits: casas });
  const fmt0 = (v: number) => (Math.round(v / 10) * 10).toLocaleString('pt-BR');

  // setas das transições no cursor (ν₁, ν₂, ν₃ lado a lado, para não se cobrirem)
  const setas = $derived([
    { nome: 'ν₁', E: nu.nu1, dx: -14 },
    { nome: 'ν₂', E: nu.nu2, dx: 0 },
    { nome: 'ν₃', E: nu.nu3, dx: 14 },
  ]);

  // ---------- cursor: arrastar e teclado ----------
  let svgEl: SVGSVGElement | undefined = $state();
  let arrastando = false;
  const limitar = (v: number) => Math.round(Math.min(XMAX, Math.max(0, v)) * 2) / 2;
  function xDoPonteiro(ev: PointerEvent) {
    if (!svgEl) return;
    const r = svgEl.getBoundingClientRect();
    x = limitar(((ev.clientX - r.left - ESQ) / (W - ESQ - DIR)) * XMAX);
  }
  function inicio(ev: PointerEvent) {
    arrastando = true;
    (ev.currentTarget as Element).setPointerCapture(ev.pointerId);
    xDoPonteiro(ev);
  }
  function mover(ev: PointerEvent) {
    if (arrastando) xDoPonteiro(ev);
  }
  function fim() {
    arrastando = false;
  }
  function tecla(ev: KeyboardEvent) {
    const passo = ev.shiftKey ? 5 : 0.5;
    if (ev.key === 'ArrowRight' || ev.key === 'ArrowUp') x = limitar(x + passo);
    else if (ev.key === 'ArrowLeft' || ev.key === 'ArrowDown') x = limitar(x - passo);
    else if (ev.key === 'Home') x = 0;
    else if (ev.key === 'End') x = XMAX;
    else return;
    ev.preventDefault();
  }

  // ---------- cartão colado ao rótulo de uma linha ----------
  let cartao: CartaoItem | undefined = $state();
  let sel = $state<EstadoTS | null>(null);
  function abrir(el: Element, s: EstadoTS) {
    sel = s;
    cartao?.abrir(el as HTMLElement);
  }
  function teclaRotulo(ev: KeyboardEvent, s: EstadoTS) {
    if (ev.key === 'Enter' || ev.key === ' ') {
      ev.preventDefault();
      abrir(ev.currentTarget as Element, s);
    }
  }
  const estadoSel = $derived(sel ? estadosNoCursor.find((s) => s.id === sel!.id) : null);
  const origem = (r: string) => (r.includes('(P)') ? '³P' : '³F');
  /** "3T1g(P)" → "³T₁g(P)" (multiplicidade sobrescrita, índice subscrito) */
  const SOBRE: Record<string, string> = { '1': '¹', '2': '²', '3': '³', '4': '⁴', '5': '⁵', '6': '⁶' };
  const SUB: Record<string, string> = { '1': '₁', '2': '₂' };
  const bonito = (r: string) => r.replace(/^(\d)/, (d) => SOBRE[d] ?? d).replace(/([AET])(\d)/, (_, l, d) => l + (SUB[d] ?? d));

  const ticksX = [0, 10, 20, 30, 40];
  const ticksY = [0, 20, 40, 60, 80];
</script>

<section class="ts cartao" data-area="coordenacao" aria-label={descricao}>
  <div class="controles">
    <div class="grupo" role="group" aria-label="Configuração">
      {#each ['d2', 'd8'] as c}
        <button type="button" class="pilula" aria-pressed={config === c} onclick={() => escolherConfig(c as ConfigTS)}>
          {c === 'd2' ? 'd²' : 'd⁸'}
        </button>
      {/each}
    </div>
    <div class="grupo" role="group" aria-label="Espectro do livro">
      {#each ESPECTROS.filter((e) => e.config === config) as e}
        <button type="button" class="pilula larga" aria-pressed={espId === e.id} onclick={() => escolherEspectro(e.id)}>
          {e.nome} · {e.origem}
        </button>
      {/each}
    </div>
  </div>

  <p class="espectro">
    Bandas medidas: <span class="mono">{fmt0(esp.nu[0])}</span> e <span class="mono">{fmt0(esp.nu[1])} cm⁻¹</span>
    {#if esp.nu[2]}(e <span class="mono">{fmt0(esp.nu[2])}</span>){/if}: razão ν₂/ν₁ = <strong class="mono">{fmt(razaoMedida, 2)}</strong>.
    <span class="sec">{esp.fonte}.</span>
  </p>

  <div class="desenho" bind:clientWidth={largura}>
    {#if largura > 0}
      <svg bind:this={svgEl} width={W} height={H} viewBox={`0 0 ${W} ${H}`} role="group" aria-label={`Diagrama de Tanabe–Sugano de ${config === 'd2' ? 'd²' : 'd⁸'} octaédrico, estados de spin permitido`}>
        <!-- eixos e grade leve -->
        {#each ticksY as t}
          <line class="grade" x1={ESQ} x2={W - DIR} y1={py(t)} y2={py(t)} />
          <text class="tique" x={ESQ - 6} y={py(t) + 4} text-anchor="end">{t}</text>
        {/each}
        {#each ticksX as t}
          <text class="tique" x={px(t)} y={H - BASE + 16} text-anchor="middle">{t}</text>
        {/each}
        <text class="eixo-txt" x={(ESQ + W - DIR) / 2} y={H - 8} text-anchor="middle">Δo/B (campo mais forte →)</text>
        <text class="eixo-txt" x={12} y={TOPO + 4} text-anchor="start">E/B</text>
        <line class="eixo" x1={ESQ} x2={ESQ} y1={TOPO} y2={H - BASE} />

        <!-- termos do íon livre à esquerda -->
        <text class="livre" x={ESQ + 4} y={py(0) - 6}>³F</text>
        <text class="livre" x={ESQ + 4} y={py(15) - 6}>³P</text>

        <!-- ponto de ajuste (só depois de conferir) -->
        {#if conferido && ajuste && ajuste.x <= XMAX}
          <line class="ajuste" x1={px(ajuste.x)} x2={px(ajuste.x)} y1={TOPO} y2={H - BASE} />
          <text class="ajuste-txt" x={px(ajuste.x) + 4} y={TOPO + 12}>ajuste {fmt(ajuste.x)}</text>
        {/if}

        <!-- linhas calculadas -->
        {#each linhas as l}
          <path class="linha" class:chao={l.id === estadosNoCursor[0].id} d={caminho(l.pts)} />
        {/each}

        <!-- área de arraste do cursor (controle deslizante) -->
        <g
          class="cursor"
          role="slider"
          tabindex="0"
          aria-label="Cursor de Δo/B"
          aria-valuemin={0}
          aria-valuemax={XMAX}
          aria-valuenow={x}
          aria-valuetext={`Δo/B = ${fmt(x)}`}
          onkeydown={tecla}
          onpointerdown={inicio}
          onpointermove={mover}
          onpointerup={fim}
          onpointercancel={fim}
        >
          <rect class="captura" x={ESQ} y={TOPO} width={W - ESQ - DIR} height={H - BASE - TOPO} />
          <line class="cursor-linha" x1={px(x)} x2={px(x)} y1={TOPO} y2={H - BASE} />
          <rect class="alca" x={px(x) - 9} y={H - BASE - 9} width="18" height="18" rx="4" />
          {#each setas as s}
            {#if s.E <= YMAX}
              <line class="seta" x1={px(x) + s.dx} x2={px(x) + s.dx} y1={py(0)} y2={py(s.E) + 6} marker-end="url(#ponta-ts)" />
              <text class="seta-txt" x={px(x) + s.dx} y={py(s.E) - 4} text-anchor="middle">{s.nome}</text>
            {/if}
          {/each}
        </g>

        <!-- rótulos das linhas (botões, fora da área do cursor) -->
        {#each rotulos as r}
          <g class="rotulo" role="button" tabindex="0" aria-label={`Estado ${bonito(r.s.rotulo)}`} onclick={(ev) => abrir(ev.currentTarget, r.s)} onkeydown={(ev) => teclaRotulo(ev, r.s)}>
            <rect class="alvo" x={W - DIR + 2} y={r.y - 12} width={DIR - 4} height="24" rx="4" />
            <text class="rot-txt" x={W - DIR + 8} y={r.y + 4}>{bonito(r.s.rotulo)}</text>
          </g>
        {/each}

        <defs>
          <marker id="ponta-ts" viewBox="0 0 10 10" refX="5" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
            <path d="M0,0 L10,5 L0,10 z" class="ponta" />
          </marker>
        </defs>
      </svg>
    {/if}
  </div>

  <div class="acoes">
    <button type="button" class="pilula" aria-label="Diminuir Δo/B" onclick={() => (x = limitar(x - 0.5))}>◀</button>
    <span class="mono leitura-x">Δo/B = {fmt(x)}</span>
    <button type="button" class="pilula" aria-label="Aumentar Δo/B" onclick={() => (x = limitar(x + 0.5))}>▶</button>
    {#if !conferido}
      <button type="button" class="principal" onclick={() => (conferido = true)}>Conferir</button>
    {:else}
      <button type="button" class="pilula" onclick={() => (conferido = false)}>Tentar de novo</button>
    {/if}
  </div>

  <div class="painel" aria-live="polite">
    {#if !conferido}
      <p>Preveja: em que Δo/B a seta ν₂ fica {fmt(razaoMedida, 2)} vez a altura da ν₁? Ponha o cursor lá e confira.</p>
    {:else if ajuste}
      <p>
        No cursor, ν₂/ν₁ = <strong class="mono">{fmt(razaoCursor, 2)}</strong>
        {Math.abs(x - ajuste.x) <= 1.5 ? '(bateu)' : x < ajuste.x ? '(campo fraco demais: ande para a direita)' : '(campo forte demais: ande para a esquerda)'}.
        Ajuste em Δo/B = <strong class="mono">{fmt(ajuste.x)}</strong>: B ≈ <strong class="mono">{fmt0(ajuste.B)} cm⁻¹</strong>, Δo ≈ <strong class="mono">{fmt0(ajuste.delta)} cm⁻¹</strong>.
        ν₃ previsto ≈ <span class="mono">{fmt0(ajuste.nu3)}</span>{#if esp.nu[2]}; medido <span class="mono">{fmt0(esp.nu[2])} cm⁻¹</span>{/if}.
      </p>
      {#if esp.id === vM.id}
        <p class="sec">O livro chega a Δo/B ≈ {vM.resultado_do_livro!.delta_sobre_B}, B ≈ {vM.resultado_do_livro!.B_cm} e Δo ≈ {fmt0(vM.resultado_do_livro!.delta_cm)} cm⁻¹ (p. 419).</p>
      {:else if esp.id === vH.id}
        <p class="sec">O livro chega a Δo/B ≈ {vH.resultado_do_livro!.delta_sobre_B}, B ≈ {vH.resultado_do_livro!.B_cm} e Δo ≈ {fmt0(vH.resultado_do_livro!.delta_cm)} cm⁻¹ (p. 578).</p>
      {:else}
        <p class="sec">Em d⁸, ν₁ já é o próprio Δo (Miessler, p. 417); a razão serve para achar B e prever ν₃.</p>
      {/if}
    {/if}
  </div>

  <p class="sec aviso">
    Linhas calculadas aqui (matriz dos dois ³T₁g), só para d² e d⁸ e só os estados de mesmo spin que o fundamental.
    d³ a d⁷ e os estados de outro spin precisam das matrizes completas de Tanabe e Sugano (1954), que não estão nas fontes do site.
  </p>

  <CartaoItem bind:this={cartao} rotulo={sel ? `Estado ${bonito(sel.rotulo)}` : 'Estado'} titulo={sel ? bonito(sel.rotulo) : ''}>
    {#if estadoSel}
      <p>Vem do termo {origem(estadoSel.rotulo)} do íon livre; em campo muito forte, da configuração <span class="mono">{estadoSel.campoForte}</span>.</p>
      {#if estadoSel.fundamental}
        <p class="sec">É o estado fundamental: o diagrama o desenha sempre no chão (E = 0).</p>
      {:else}
        <p>No cursor: E/B = <strong class="mono">{fmt(estadoSel.E)}</strong>.</p>
      {/if}
      {#if estadoSel.rotulo.startsWith('3T1g')}
        <p class="sec">Os dois ³T₁g têm a mesma simetria: misturam-se e se afastam (curvam), sem nunca se cruzar.</p>
      {/if}
    {/if}
  </CartaoItem>
</section>

<style>
  .ts {
    display: grid;
    gap: var(--espaco-3);
    min-width: 0;
  }
  .controles {
    display: flex;
    flex-wrap: wrap;
    gap: var(--espaco-3);
  }
  .grupo {
    display: flex;
    flex-wrap: wrap;
    gap: var(--espaco-1);
  }
  .pilula,
  .principal {
    min-height: var(--altura-toque);
    min-width: var(--altura-toque);
    padding: 0 var(--espaco-3);
    font: inherit;
    font-size: var(--tamanho-rotulo);
    color: var(--texto);
    background: var(--superficie);
    border: var(--borda-fina) solid var(--borda);
    border-radius: var(--raio-pilula);
    cursor: pointer;
  }
  .pilula.larga {
    min-width: 12rem;
  }
  .pilula[aria-pressed='true'] {
    background: var(--area-suave);
    border: 2px solid var(--area);
    font-weight: 700;
  }
  .principal {
    min-width: 8rem;
    background: var(--destaque);
    color: var(--destaque-contraste);
    border-color: var(--destaque);
    font-weight: 700;
  }
  .pilula:focus-visible,
  .principal:focus-visible {
    outline: var(--contorno-foco) solid var(--destaque);
    outline-offset: 2px;
  }
  .espectro,
  .painel p {
    margin: 0;
  }
  .painel {
    min-height: 4.5rem;
    display: grid;
    gap: var(--espaco-1);
  }
  .acoes {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: var(--espaco-2);
  }
  .leitura-x {
    min-width: 7.5rem;
    text-align: center;
  }
  .desenho {
    min-width: 0;
  }
  svg {
    display: block;
    touch-action: none;
  }
  .grade {
    stroke: var(--borda);
  }
  .eixo {
    stroke: var(--texto);
    stroke-width: 1.5;
  }
  .tique,
  .eixo-txt {
    fill: var(--texto-secundario);
    font-family: var(--fonte-texto);
    font-size: 13px;
  }
  .livre {
    fill: var(--texto);
    font-family: var(--fonte-mono);
    font-size: 13px;
  }
  .linha {
    fill: none;
    stroke: var(--area);
    stroke-width: 2.5;
  }
  .linha.chao {
    stroke: var(--texto);
    stroke-width: 3;
  }
  .ajuste {
    stroke: var(--texto-secundario);
    stroke-width: 1.5;
    stroke-dasharray: 6 4;
  }
  .ajuste-txt {
    fill: var(--texto-secundario);
    font-family: var(--fonte-mono);
    font-size: 13px;
  }
  .cursor {
    cursor: ew-resize;
  }
  .cursor:focus-visible {
    outline: var(--contorno-foco) solid var(--destaque);
    outline-offset: 2px;
  }
  .captura {
    fill: transparent;
  }
  .cursor-linha {
    stroke: var(--destaque);
    stroke-width: 2;
  }
  .alca {
    fill: var(--destaque);
  }
  .seta {
    stroke: var(--destaque);
    stroke-width: 2;
  }
  .ponta {
    fill: var(--destaque);
  }
  .seta-txt {
    fill: var(--texto);
    font-family: var(--fonte-texto);
    font-size: 13px;
    font-weight: 700;
    paint-order: stroke;
    stroke: var(--superficie);
    stroke-width: 3px;
  }
  .rotulo {
    cursor: pointer;
  }
  .rotulo:focus-visible {
    outline: var(--contorno-foco) solid var(--destaque);
    outline-offset: 1px;
  }
  .alvo {
    fill: var(--superficie);
    stroke: var(--borda);
  }
  .rot-txt {
    fill: var(--texto);
    font-family: var(--fonte-mono);
    font-size: 13px;
  }
  .sec {
    color: var(--texto-secundario);
    font-size: var(--tamanho-legenda);
  }
  .aviso {
    margin: 0;
  }
  .mono {
    font-family: var(--fonte-mono);
  }
</style>

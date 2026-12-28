<script lang="ts">
  // Cena 1 (âncora): o aluno leva o cilindro entre o reservatório quente, a base isolante e o reservatório frio
  // e move o pistão. Sobre um reservatório a expansão é isotérmica (troca calor q = nRT ln V2/V1);
  // na base isolante é adiabática (T·V^(γ−1) constante). O ponto no diagrama p–V segue o pistão e deixa rastro.
  import './estilo.css';
  import FichaSvg from '../visuais/FichaSvg.svelte';
  import { fmt } from '../fisico-quimica-01-gases-reais/grafico';
  let { descricao }: { descricao: string } = $props();

  const R = 8.314, n = 1, g = 5 / 3, TH = 600, TC = 300, V0 = 10, VMIN = 10, VMAX = 90, VQMAX = 30; // V em dm³ → p = nRT/V em kPa
  const LUGAR = [
    { x: 46, nome: 'reservatório quente (600 K)', curto: '600 K', cls: 'quente' },
    { x: 112, nome: 'base isolante', curto: 'isolante', cls: 'isol' },
    { x: 178, nome: 'reservatório frio (300 K)', curto: '300 K', cls: 'frio' },
  ];
  const BASE = 214, K = 1.9; // fundo do cilindro e escala (unidades de desenho por dm³)
  const yPistao = (v: number) => BASE - v * K;

  let pos = $state(0), V = $state(V0), T = $state(TH);
  let rastro = $state<{ V: number; p: number }[]>([{ V: V0, p: (n * R * TH) / V0 }]);
  let qQuente = $state(0), qFrio = $state(0), passouFrio = $state(false);
  let fluxo = $state(0); // +1 calor entrando, −1 saindo (seta some sozinha)
  let aviso = $state('');
  let chute = $state<number | null>(null);
  let cxArraste = $state<number | null>(null);
  const p = $derived((n * R * T) / V);
  const fechou = $derived(passouFrio && pos === 0 && Math.abs(V - V0) < 0.8 && qQuente > 0);
  const W = $derived(qQuente + qFrio), eta = $derived(qQuente > 0 ? W / qQuente : 0);
  const lim = (v: number, a: number, b: number) => Math.min(b, Math.max(a, v));
  let tFluxo: ReturnType<typeof setTimeout> | undefined;

  function moverV(nv: number) {
    nv = lim(nv, VMIN, VMAX);
    if (pos === 0 && nv > VQMAX) { nv = VQMAX; aviso = 'Até aqui no quente: se expandir mais, a adiabática não chega a 300 K antes de o pistão sair do cilindro.'; }
    else if (aviso) aviso = '';
    if (Math.abs(nv - V) < 0.05) return;
    if (pos === 1) {
      const k = T * V ** (g - 1);
      let nT = k / nv ** (g - 1);
      if (nT > TH) { nT = TH; nv = (k / TH) ** (1 / (g - 1)); }
      if (nT < TC) { nT = TC; nv = (k / TC) ** (1 / (g - 1)); }
      T = nT;
    } else {
      const q = (n * R * T * Math.log(nv / V)) / 1000; // kJ
      if (pos === 0) qQuente += q; else qFrio += q;
      fluxo = q > 0 ? 1 : -1;
      clearTimeout(tFluxo); tFluxo = setTimeout(() => (fluxo = 0), 700);
    }
    V = nv;
    const ult = rastro[rastro.length - 1];
    if (Math.abs(ult.V - V) > 0.15) rastro = [...rastro, { V, p: (n * R * T) / V }];
  }

  function irPara(k: number) {
    k = lim(k, 0, 2);
    if (k === pos) return;
    const alvo = k === 0 ? TH : k === 2 ? TC : null;
    if (alvo !== null && Math.abs(T - alvo) > 2) {
      aviso = `O gás está a ${fmt(T, 0)} K. Encostar agora no reservatório de ${alvo} K faria o calor passar com diferença de temperatura (processo irreversível). Na base isolante, ${T > alvo ? 'expanda' : 'comprima'} o gás até ${alvo} K.`;
      return;
    }
    if (alvo !== null) T = alvo;
    if (k === 2) passouFrio = true;
    pos = k; aviso = '';
  }

  function recomecar() {
    pos = 0; V = V0; T = TH; qQuente = 0; qFrio = 0; passouFrio = false; aviso = '';
    rastro = [{ V: V0, p: (n * R * TH) / V0 }];
  }

  // arrastar: pistão (vertical), cilindro (horizontal) e marcador da previsão
  let svg: SVGSVGElement | undefined = $state();
  let modo: 'pistao' | 'cil' | 'chute' | null = null;
  function ponto(e: PointerEvent) {
    const m = svg!.getScreenCTM()!.inverse();
    return new DOMPoint(e.clientX, e.clientY).matrixTransform(m);
  }
  function pegar(m: typeof modo, e: PointerEvent) {
    modo = m; svg?.setPointerCapture(e.pointerId); e.preventDefault(); mover(e);
  }
  function mover(e: PointerEvent) {
    if (!modo || !svg) return;
    const q = ponto(e);
    if (modo === 'pistao') moverV((BASE - q.y) / K);
    else if (modo === 'cil') cxArraste = lim(q.x, LUGAR[0].x, LUGAR[2].x);
    else chute = Math.round(lim((q.x - GX0) / (GX1 - GX0), 0, 1) * 20) / 20;
  }
  function soltar() {
    if (modo === 'cil' && cxArraste !== null) {
      const k = LUGAR.reduce((b, l, i) => (Math.abs(l.x - cxArraste!) < Math.abs(LUGAR[b].x - cxArraste!) ? i : b), 0);
      irPara(k);
    }
    modo = null; cxArraste = null;
  }
  const cx = $derived(cxArraste ?? LUGAR[pos].x);

  function teclaPistao(e: KeyboardEvent) {
    const d = e.key === 'ArrowUp' ? 1 : e.key === 'ArrowDown' ? -1 : e.key === 'PageUp' ? 5 : e.key === 'PageDown' ? -5 : 0;
    if (d) { e.preventDefault(); moverV(V + d); }
  }
  function teclaCil(e: KeyboardEvent) {
    const d = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0;
    if (d) { e.preventDefault(); irPara(pos + d); }
  }
  function teclaChute(e: KeyboardEvent) {
    const d = e.key === 'ArrowRight' || e.key === 'ArrowUp' ? 0.05 : e.key === 'ArrowLeft' || e.key === 'ArrowDown' ? -0.05 : 0;
    if (d) { e.preventDefault(); chute = Math.round(lim((chute ?? 0.5) + d, 0, 1) * 20) / 20; }
  }

  // partículas: rapidez ∝ √T (energia cinética média ∝ T)
  const N = 18;
  let part = $state(Array.from({ length: N }, (_, i) => ({ u: ((i * 37) % 100) / 100, v: ((i * 61) % 100) / 100, du: Math.cos(i * 2.4), dv: Math.sin(i * 2.4) })));
  $effect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    let id = 0, t0 = performance.now();
    const passo = (t: number) => {
      const dt = Math.min(0.05, (t - t0) / 1000); t0 = t;
      const s = 0.9 * Math.sqrt(T / TH);
      for (const a of part) {
        a.u += a.du * s * dt; a.v += a.dv * s * dt * (12 / V);
        if (a.u < 0 || a.u > 1) { a.du *= -1; a.u = lim(a.u, 0, 1); }
        if (a.v < 0 || a.v > 1) { a.dv *= -1; a.v = lim(a.v, 0, 1); }
      }
      id = requestAnimationFrame(passo);
    };
    id = requestAnimationFrame(passo);
    return () => cancelAnimationFrame(id);
  });

  // gráfico p–V à direita
  const GX0 = 236, GX1 = 392, GY0 = 214, GY1 = 24, PMAX = 560;
  const gx = (v: number) => GX0 + (v / 92) * (GX1 - GX0), gy = (pp: number) => GY0 - (pp / PMAX) * (GY0 - GY1);
  // ai-design-check-ignore-next-line locale-number-format -- coordenadas SVG, não texto
  const iso = (Tk: number) => Array.from({ length: 40 }, (_, i) => VMIN + ((VMAX - VMIN) * i) / 39).map((v) => `${gx(v).toFixed(1)},${gy((n * R * Tk) / v).toFixed(1)}`).join(' ');
  // ai-design-check-ignore-next-line locale-number-format -- coordenadas SVG, não texto
  const trilha = $derived(rastro.map((r) => `${gx(r.V).toFixed(1)},${gy(r.p).toFixed(1)}`).join(' '));
  const etapaNome = $derived(pos === 1 ? 'adiabática (sem troca de calor)' : `isotérmica a ${pos === 0 ? TH : TC} K`);
</script>

<!-- ai-design-check-ignore-next-line sentence-case -- Carnot é nome próprio -->
<section role="group" class="bloco fq3" data-area="redox" aria-label="Máquina de Carnot">
  <svg bind:this={svg} viewBox="0 0 400 286" class="carnot" role="group" aria-label={descricao} onpointermove={mover} onpointerup={soltar} onpointercancel={soltar}>
    <!-- reservatórios e base isolante -->
    {#each LUGAR as l, i (l.cls)}
      <rect x={l.x - 32} y={BASE} width="64" height="26" rx="4" class="bloco-{l.cls}" class:alvo={cxArraste !== null && Math.abs(cxArraste - l.x) < 33} />
      <text x={l.x} y={BASE + 17} text-anchor="middle" class="rot-b">{l.curto}</text>
      {#if i !== 1}<text x={l.x} y={BASE + 38} text-anchor="middle" class="rot-p">{i === 0 ? 'quente' : 'frio'}</text>{/if}
    {/each}

    <!-- cilindro com gás -->
    <g class:levantado={cxArraste !== null}>
      <rect x={cx - 26} y="34" width="52" height={BASE - 34} class="parede" />
      <rect x={cx - 24} y={yPistao(V)} width="48" height={BASE - yPistao(V)} class="gas" style={`fill-opacity:${0.12 + 0.3 * ((T - TC) / (TH - TC))}`} />
      {#each part as a, i (i)}
        <circle cx={cx - 21 + a.u * 42} cy={yPistao(V) + 4 + a.v * (BASE - yPistao(V) - 8)} r="2.2" class="molecula" />
      {/each}
      <rect x={cx - 25} y={yPistao(V) - 7} width="50" height="7" rx="1.5" class="pistao" />
      <line x1={cx} y1={yPistao(V) - 7} x2={cx} y2={yPistao(V) - 22} class="haste" />
      <rect x={cx - 12} y={yPistao(V) - 28} width="24" height="8" rx="4" class="pegador" />
      {#if fluxo !== 0 && pos !== 1}
        <path d={fluxo > 0 ? `M ${cx} ${BASE + 2} l 0 -16 m -5 5 l 5 -5 l 5 5` : `M ${cx} ${BASE - 16} l 0 16 m -5 -5 l 5 5 l 5 -5`} class="calor" />
        <text x={cx + 30} y={BASE - 6} class="rot-p">{fluxo > 0 ? 'q entra' : 'q sai'}</text>
      {/if}
      <text x={cx} y="28" text-anchor="middle" class="rot-b">{fmt(T, 0)} K</text>
    </g>
    <!-- áreas de toque (depois do desenho) -->
    <rect x={cx - 28} y={yPistao(V)} width="56" height={Math.max(55, BASE - yPistao(V))} class="toque arrasta-h" role="slider" tabindex="0"
      aria-label="Cilindro: mover entre reservatório quente, base isolante e reservatório frio (setas ← →)" aria-valuemin={0} aria-valuemax={2} aria-valuenow={pos} aria-valuetext={LUGAR[pos].nome}
      onpointerdown={(e) => pegar('cil', e)} onkeydown={teclaCil} />
    <rect x={cx - 28} y={yPistao(V) - 55} width="56" height="55" class="toque arrasta-v" role="slider" tabindex="0"
      aria-label="Pistão: volume do gás (setas ↑ ↓)" aria-valuemin={VMIN} aria-valuemax={VMAX} aria-valuenow={Math.round(V)} aria-valuetext={`${fmt(V, 1)} dm³, ${fmt(p, 0)} kPa`}
      onpointerdown={(e) => pegar('pistao', e)} onkeydown={teclaPistao} />

    <!-- diagrama p–V que segue o pistão -->
    <line x1={GX0} y1={GY0} x2={GX1} y2={GY0} class="eixo" /><line x1={GX0} y1={GY1} x2={GX0} y2={GY0} class="eixo" />
    <text x={GX0 - 4} y={GY1 - 8} class="rot-p">p / kPa</text>
    <text x={GX1} y={GY0 + 14} text-anchor="end" class="rot-p">V / dm³</text>
    <polyline points={iso(TH)} class="guia quente" /><polyline points={iso(TC)} class="guia frio" />
    <text x={gx(VMAX)} y={gy((n * R * TH) / VMAX) - 4} text-anchor="end" class="rot-p">600 K</text>
    <text x={gx(VMAX)} y={gy((n * R * TC) / VMAX) + 11} text-anchor="end" class="rot-p">300 K</text>
    {#if fechou}<polygon points={trilha} class="area" /><text x={rastro.reduce((s, r) => s + gx(r.V), 0) / rastro.length} y={rastro.reduce((s, r) => s + gy(r.p), 0) / rastro.length + 4} text-anchor="middle" class="rot-b">W</text>{/if}
    <polyline points={trilha} class="trilha" />
    <circle cx={gx(V)} cy={gy(p)} r="5" class="atual" />

    <!-- previsão: arrastar o marcador -->
    <text x={GX0} y="248" class="rot-p">Preveja η: arraste o marcador</text>
    <line x1={GX0} y1="266" x2={GX1} y2="266" class="eixo" />
    {#each [0, 0.5, 1] as t (t)}<text x={GX0 + t * (GX1 - GX0)} y="282" text-anchor={t === 1 ? 'end' : t === 0 ? 'start' : 'middle'} class="rot-p">{fmt(t * 100, 0)} %</text>{/each}
    {#if fechou && chute !== null}<line x1={GX0 + eta * (GX1 - GX0)} y1="258" x2={GX0 + eta * (GX1 - GX0)} y2="274" class="real" />{/if}
    <circle cx={GX0 + (chute ?? 0) * (GX1 - GX0)} cy="266" r="6" class="marcador" class:vazio={chute === null} />
    <rect x={GX0 - 8} y="233" width={GX1 - GX0 + 16} height="55" class="toque arrasta-h" role="slider" tabindex="0" aria-label="Previsão do rendimento (setas)" aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.round((chute ?? 0) * 100)}
      onpointerdown={(e) => pegar('chute', e)} onkeydown={teclaChute} />
    <text x="4" y="276" class="rot-p">arraste o cilindro ↔ · puxe o pistão ↕</text>
  </svg>

  <p class="msg" role="status" aria-live="polite">
    {#if aviso}{aviso}
    {:else if fechou && chute !== null}
      Ciclo fechado. Calor recebido a 600 K: {fmt(qQuente, 2)} kJ; devolvido a 300 K: {fmt(-qFrio, 2)} kJ. W = {fmt(W, 2)} kJ, η = {fmt(eta * 100, 0)} %
      (você previu {fmt(chute * 100, 0)} %). Carnot: η = 1 − T<sub>frio</sub>/T<sub>quente</sub> = 50 %, qualquer que seja o tamanho do ciclo: parte do calor sempre volta ao frio.
    {:else if fechou}
      O ciclo fechou. Antes de ver o resultado, arraste o marcador na barra e preveja o rendimento.
    {:else}
      Sobre {LUGAR[pos].nome}: {etapaNome}. V = {fmt(V, 1)} dm³, p = {fmt(p, 0)} kPa.
      {pos === 0 && !passouFrio ? 'Expanda o gás, leve-o à base isolante e continue expandindo até 300 K.' : pos === 2 ? 'Comprima no frio; depois volte à base isolante e comprima até 600 K.' : pos === 1 ? 'Sem troca de calor, o gás esfria ao expandir e esquenta ao ser comprimido.' : 'Volte ao volume inicial (10 dm³) para fechar o ciclo.'}
    {/if}
  </p>
  {#if fechou || rastro.length > 3}
    <svg viewBox="0 0 400 34" class="palco" role="group" aria-label="Recomeçar"><FichaSvg x={4} y={2} w={110} h={30} rotulo="recomeçar" onescolher={recomecar} /></svg>
  {/if}
</section>

<style>
  .carnot { overflow: visible; max-width: 40rem; user-select: none; touch-action: none; }
  .bloco-quente { fill: var(--erro); opacity: 0.85; }
  .bloco-frio { fill: var(--quimiometria); opacity: 0.85; }
  .bloco-isol { fill: var(--superficie); stroke: var(--texto-secundario); stroke-dasharray: 3 2; }
  .alvo { stroke: var(--destaque); stroke-width: 3; }
  .rot-b { font-size: 11px; font-weight: 600; fill: var(--texto); pointer-events: none; }
  .bloco-quente + .rot-b, .bloco-frio + .rot-b { fill: var(--fundo); }
  .rot-p { font-size: 10px; fill: var(--texto-secundario); pointer-events: none; }
  .parede { fill: none; stroke: var(--texto); stroke-width: 2; }
  .gas { fill: var(--area); }
  .molecula { fill: var(--texto); }
  .pistao { fill: var(--texto-secundario); }
  .haste { stroke: var(--texto-secundario); stroke-width: 3; }
  .pegador { fill: var(--destaque); }
  .levantado { transform: translateY(-6px); }
  .calor { fill: none; stroke: var(--aviso); stroke-width: 2.5; }
  .guia { fill: none; stroke-width: 1; stroke-dasharray: 3 3; }
  .guia.quente { stroke: var(--erro); }
  .guia.frio { stroke: var(--quimiometria); }
  .trilha { fill: none; stroke: var(--area); stroke-width: 2.5; stroke-linejoin: round; }
  .area { fill: var(--area-suave); stroke: none; }
  .atual { fill: var(--destaque); }
  .marcador { fill: var(--destaque); }
  .marcador.vazio { fill: var(--superficie); stroke: var(--destaque); stroke-width: 2; }
  .real { stroke: var(--texto); stroke-width: 3; }
  .toque { fill: transparent; }
  .arrasta-h { cursor: ew-resize; }
  .arrasta-v { cursor: ns-resize; }
  .toque:focus-visible { outline: var(--contorno-foco, 2px) solid var(--destaque); }
  .msg { margin: 0; font-size: var(--tamanho-rotulo); }
  @media (prefers-reduced-motion: reduce) { .levantado { transform: none; } }
</style>

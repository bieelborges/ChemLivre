<script lang="ts">
  // Cena 1 (âncora): partículas α contra um átomo de ouro. O aluno prevê até onde elas desviam, dispara e
  // aperta ou espalha a carga positiva. Os rastros vêm do modelo; o tamanho do núcleo é exagerado no desenho.
  import './estilo.css';
  import { trajetoria } from '../../lib/quimica-geral-05-modelos-atomicos';
  import { lim, noSvg, seta } from './gesto';
  let { descricao }: { descricao: string } = $props();

  const CX = 226, CY = 158, ANEL = 132, D = 6, RMIN = 4, RMAX = 80, NT = 46, AMAX = 132;
  let R = $state(RMAX), yf = $state(18), chute = $state<number | null>(null);
  let leva = $state(0); // conta as rajadas: reinicia a animação
  let avulsas = $state<number[]>([]);
  let aberto = $state(false), aviso = $state('');
  let svg: SVGSVGElement | undefined = $state();
  let modo: 'fonte' | 'carga' | 'chute' | null = null;

  // alturas da rajada: espalhadas por todo o átomo, simétricas
  const alturas = Array.from({ length: NT }, (_, i) => (i - (NT - 1) / 2) * 4);
  // ai-design-check-ignore-next-line locale-number-format -- coordenadas SVG, não texto
  const traco = (pts: [number, number][]) => pts.map(([x, y], i) => `${i ? 'L' : 'M'}${(CX + x).toFixed(1)} ${(CY + y).toFixed(1)}`).join('');
  const calcula = (b: number) => { const t = trajetoria(b, R, D, 50 - CX); const [x, y] = t.pontos[t.pontos.length - 1]; const f = ANEL / Math.hypot(x, y); return { b, d: traco(t.pontos), ang: t.anguloGraus, fx: CX + x * f, fy: CY + y * f }; };
  const raios = $derived(aberto ? alturas.map(calcula) : avulsas.map(calcula));
  const maior = $derived(raios.reduce((m, r) => Math.max(m, r.ang), 0));
  const voltam = $derived(raios.filter((r) => r.ang > 90).length);
  const desviam = $derived(raios.filter((r) => r.ang > 30 && r.ang <= 90).length);
  const nucleo = $derived(R < 12);
  const eletrons = Array.from({ length: 26 }, (_, i) => { const r = 88 * Math.sqrt((i + 0.5) / 26), a = i * 2.39996; return { x: Math.cos(a) * r, y: Math.sin(a) * r }; });

  function disparar() {
    if (chute === null) { aviso = 'Antes de abrir a fonte, leve o marcador pelo anteparo até o maior desvio que você espera.'; return; }
    aviso = ''; aberto = true; avulsas = []; leva++;
  }
  function pegar(m: typeof modo, e: PointerEvent) { modo = m; svg?.setPointerCapture(e.pointerId); e.preventDefault(); mover(e); }
  function mover(e: PointerEvent) {
    if (!modo || !svg) return;
    const q = noSvg(svg, e);
    if (modo === 'fonte') yf = lim(q.y - CY, -90, 90);
    else if (modo === 'carga') R = lim(Math.hypot(q.x - CX, q.y - CY), RMIN, RMAX);
    else { chute = Math.round(lim((Math.atan2(Math.abs(q.y - CY), q.x - CX) * 180) / Math.PI, 0, AMAX)); aviso = ''; }
  }
  function soltar() { if (modo === 'fonte') umaSo(); modo = null; }
  function umaSo() {
    if (chute === null) return disparar();
    if (aberto) { aberto = false; avulsas = []; }
    avulsas = [...avulsas.slice(-11), yf];
  }
  const ponto = (g: number, r = ANEL) => ({ x: CX + Math.cos((-g * Math.PI) / 180) * r, y: CY + Math.sin((-g * Math.PI) / 180) * r });
  const pc = $derived(ponto(chute ?? 0));
  const pm = $derived(ponto(Math.min(AMAX, maior), ANEL + 9));
  const enter = (e: KeyboardEvent) => e.key === 'Enter' || e.key === ' ';
</script>

<section role="group" class="bloco qg5" aria-label="Folha de ouro">
  <svg bind:this={svg} viewBox="0 0 400 316" class="cena-svg" role="group" aria-label={descricao} onpointermove={mover} onpointerup={soltar} onpointercancel={() => (modo = null)}>
    <!-- anteparo de ZnS, aberto do lado da fonte -->
    <path d={`M ${ponto(AMAX + 3).x} ${ponto(AMAX + 3).y} A ${ANEL} ${ANEL} 0 1 1 ${ponto(-AMAX - 3).x} ${ponto(-AMAX - 3).y}`} class="anteparo" />
    <text x="396" y="306" text-anchor="end" class="rot">anteparo de ZnS</text>

    <!-- átomo de ouro: contorno, carga positiva e elétrons -->
    <circle cx={CX} cy={CY} r="92" class="atomo" />
    <circle cx={CX} cy={CY} r={R} class="carga" style={`fill-opacity:${0.16 + 0.84 * ((RMAX - R) / (RMAX - RMIN)) ** 3}`} />
    {#each eletrons as e, i (i)}<circle cx={CX + e.x * (0.86 + 0.14 * ((RMAX - R) / RMAX))} cy={CY + e.y * (0.86 + 0.14 * ((RMAX - R) / RMAX))} r="1.7" class="eletron" />{/each}
    <text x="396" y="14" text-anchor="end" class="rot">um átomo de ouro, ampliado</text>

    <!-- rastros e cintilações -->
    {#key leva}
      {#each raios as r (r.b)}
        <path d={r.d} pathLength="1" class="rastro" class:volta={r.ang > 90} />
        {#if r.ang < AMAX}<circle cx={r.fx} cy={r.fy} r="3" class="clarao" />{/if}
      {/each}
    {/key}

    <!-- fonte: bloco de chumbo com amostra, furo que desliza e tampa -->
    <g pointer-events="none">
      <rect x="6" y={CY - 102} width="36" height="204" rx="4" class="chumbo" />
      <rect x="13" y={CY - 94} width="7" height="188" rx="3" class="radio" />
      <rect x="20" y={CY + yf - 3} width="22" height="6" class="canal" />
      <circle cx="33" cy={CY + yf} r="8" class="alca" />
      <g class="tampa" class:aberta={aberto}><rect x="44" y={CY - 102} width="7" height="204" rx="2" class="janela" /></g>
      <text x="6" y={CY + 120} class="rot">fonte de α</text>
    </g>

    <!-- marcador da previsão e maior desvio observado -->
    {#if raios.length && chute !== null}
      <line x1={ponto(Math.min(AMAX, maior), ANEL - 6).x} y1={ponto(Math.min(AMAX, maior), ANEL - 6).y} x2={pm.x} y2={pm.y} class="medido" />
    {/if}
    <circle cx={pc.x} cy={pc.y} r="8" class="alca" class:vazia={chute === null} />
    <text x={Math.min(396, pc.x + 13)} y={pc.y + (chute === null ? -12 : 4)} text-anchor={pc.x > 330 ? 'end' : 'start'} class="rot-b">{chute === null ? 'preveja' : ''}</text>
    <circle cx={CX + R * 0.707} cy={CY + R * 0.707} r="7" class="alca" />

    <!-- áreas de toque: depois do desenho -->
    <rect x="44" y={CY - 104} width="50" height="208" class="toque janela-toque" role="button" tabindex="0" aria-label="Tampa da fonte: abrir e lançar um feixe" onclick={disparar} onkeydown={(e) => { if (enter(e)) { e.preventDefault(); disparar(); } }} />
    <rect x="-6" y={CY + yf - 25} width="50" height="50" class="toque" role="slider" tabindex="0" aria-label="Fonte: altura do furo (setas movem, Enter lança uma partícula)" aria-valuemin={-90} aria-valuemax={90} aria-valuenow={Math.round(-yf)} aria-valuetext={`${Math.round(Math.abs(yf))} unidades ${yf < 0 ? 'acima' : 'abaixo'} do centro`}
      onpointerdown={(e) => pegar('fonte', e)} onkeydown={(e) => { const d = seta(e); if (d) { e.preventDefault(); yf = lim(yf - d * 3, -90, 90); } else if (enter(e)) { e.preventDefault(); umaSo(); } }} />
    <circle cx={CX + R * 0.707} cy={CY + R * 0.707} r="26" class="toque" role="slider" tabindex="0" aria-label="Borda da carga positiva: apertar ou espalhar (setas)" aria-valuemin={RMIN} aria-valuemax={RMAX} aria-valuenow={Math.round(R)} aria-valuetext={nucleo ? 'apertada no centro' : R > 65 ? 'espalhada pelo átomo' : 'no meio do caminho'}
      onpointerdown={(e) => pegar('carga', e)} onkeydown={(e) => { const d = seta(e); if (d) { e.preventDefault(); R = lim(R + d * 4, RMIN, RMAX); } }} />
    <circle cx={pc.x} cy={pc.y} r="26" class="toque" role="slider" tabindex="0" aria-label="Previsão: maior desvio das partículas (setas)" aria-valuemin={0} aria-valuemax={AMAX} aria-valuenow={chute ?? 0} aria-valuetext={chute === null ? 'sem previsão' : `${chute} graus`}
      onpointerdown={(e) => pegar('chute', e)} onkeydown={(e) => { const d = seta(e); if (d) { e.preventDefault(); chute = lim((chute ?? 0) + d * 5, 0, AMAX); aviso = ''; } }} />
  </svg>

  <p class="msg" role="status" aria-live="polite">
    {#if aviso}{aviso}
    {:else if chute === null}Leve o marcador azul pelo anteparo: qual é o maior desvio que você espera? Depois toque na tampa azul da fonte.
    {:else if !raios.length}Previsão: até {chute}°. Toque na tampa azul para lançar o feixe, ou arraste o furo da fonte para lançar uma partícula de cada vez.
    {:else if aberto && nucleo}De {NT} partículas, {NT - desviam - voltam} seguiram quase em frente, {desviam} desviaram mais de 30° e {voltam} voltaram (você previu até {chute}°). Só quem passa rente ao centro é empurrado com força.
    {:else if aberto && R > 65}Com a carga espalhada, nenhuma das {NT} partículas passou de {Math.ceil(maior)}°. Agora puxe a borda da carga para o centro.
    {:else if aberto}A carga está mais apertada: o maior desvio subiu para {Math.round(maior)}°. Continue puxando até o centro.
    {:else}Maior desvio até agora: {Math.round(maior)}°. Leve o furo até a altura do centro e solte de novo.{/if}
  </p>
</section>

<style>
  .anteparo { fill: none; stroke: var(--texto-secundario); stroke-width: 7; opacity: 0.45; }
  .atomo { fill: var(--solidos-suave); stroke: var(--solidos); stroke-width: 1; stroke-dasharray: 3 4; }
  .carga { fill: var(--erro); stroke: var(--erro); stroke-width: 1.2; }
  .eletron { fill: var(--quimiometria); }
  .chumbo { fill: var(--texto-secundario); }
  .radio { fill: var(--aviso); }
  .janela { fill: var(--destaque); }
  .tampa { transition: transform 0.25s, opacity 0.25s; }
  .tampa.aberta { transform: translateY(-26px); opacity: 0.25; }
  .canal { fill: var(--superficie); }
  .janela-toque { cursor: pointer; }
  .rastro { fill: none; stroke: var(--texto); stroke-width: 1.1; opacity: 0.55; stroke-dasharray: 1; animation: correr 0.9s ease-out both; }
  .rastro.volta { stroke: var(--erro); stroke-width: 2; opacity: 1; }
  .clarao { fill: var(--aviso); stroke: var(--superficie); stroke-width: 0.8; animation: brilhar 0.35s 0.8s ease-out both; }
  .medido { stroke: var(--texto); stroke-width: 3; }
  @keyframes correr { from { stroke-dashoffset: 1; } to { stroke-dashoffset: 0; } }
  @keyframes brilhar { from { opacity: 0; r: 9px; } to { opacity: 1; r: 3px; } }
  @media (prefers-reduced-motion: reduce) { .rastro, .clarao { animation: none; } .tampa { transition: none; } }
</style>

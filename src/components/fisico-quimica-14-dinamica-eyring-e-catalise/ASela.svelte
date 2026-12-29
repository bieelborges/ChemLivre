<script lang="ts">
  // Cena 3: mapa de energia de H + H₂ em linha. Levar o sistema de um vale ao outro pelo ponto mais baixo possível.
  import '../figura-viva/estilo.css';
  import { lim, noSvg } from '../figura-viva/gesto';
  import { SELA, superficie } from '../../lib/fisico-quimica-14-dinamica-eyring-e-catalise';
  let { descricao }: { descricao: string } = $props();
  const A = 0.55, B = 2.45, L = 232, X0 = 46, YB = 300, NC = 48, X = (r: number) => X0 + ((r - A) / (B - A)) * L, Y = (r: number) => YB - ((r - A) / (B - A)) * L;
  const CORTE = [0.2, 0.6, 1.05, 1.7, 3, 6], faixa = (r: number, s: number) => { const h = superficie(r, s) / SELA; return CORTE.findIndex((c) => h < c); };
  const celulas = (() => { const o: { x: number; y: number; w: number; f: number }[] = [], u = L / NC; for (let j = 0; j < NC; j++) { let i0 = 0, f0 = -9; for (let i = 0; i <= NC; i++) { const f = i < NC ? faixa(A + ((i + 0.5) / NC) * (B - A), A + ((j + 0.5) / NC) * (B - A)) : -8; if (f !== f0) { if (i > i0) o.push({ x: X0 + i0 * u, y: YB - (j + 1) * u, w: (i - i0) * u, f: f0 < 0 ? 6 : f0 }); i0 = i; f0 = f; } } } return o; })();
  let p = $state({ r: 2.4, s: 0.75 }), rastro = $state([{ r: 2.4, s: 0.75 }]), mx = $state(0), fim = $state(false), preso = false;
  const h = $derived(superficie(p.r, p.s) / SELA);
  // anda em passinhos, para o ponto não pular por cima de uma montanha
  function vai(r: number, s: number) { if (fim) return; r = lim(r, A, B); s = lim(s, A, B); const n = Math.max(1, Math.ceil(Math.hypot(r - p.r, s - p.s) / 0.03)), o = { ...p }; for (let i = 1; i <= n; i++) mx = Math.max(mx, superficie(o.r + ((r - o.r) * i) / n, o.s + ((s - o.s) * i) / n) / SELA); p = { r, s }; rastro = [...rastro.slice(-400), p]; if (r < 0.9 && s > 2) fim = true; }
  const ponto = (e: PointerEvent) => { const q = noSvg((e.currentTarget as SVGElement).ownerSVGElement!, e); vai(A + ((q.x - X0) / L) * (B - A), A + ((YB - q.y) / L) * (B - A)); };
  const TEC: Record<string, [number, number]> = { ArrowLeft: [-0.08, 0], ArrowRight: [0.08, 0], ArrowUp: [0, 0.08], ArrowDown: [0, -0.08] };
  const f1 = (n: number) => n.toFixed(1).replace('.', ','), alt = (n: number) => 300 - lim(n, 0, 4) * 50;
</script>

<section role="group" class="bloco fv" data-area="estrutura" aria-label="A sela">
  <svg viewBox="0 0 360 330" class="cena-svg" role="group" aria-label={descricao}>
    <path d={`M 60 30 H ${60 + (p.r + p.s) * 52}`} class="fio" />{#each [{ n: 'A', x: 60 }, { n: 'B', x: 60 + p.r * 52 }, { n: 'C', x: 60 + (p.r + p.s) * 52 }] as a (a.n)}<circle cx={a.x} cy="30" r="18" class={'at ' + a.n} /><text x={a.x} y="35" text-anchor="middle" class="rot-b">H</text>{/each}
    {#each celulas as c, i (i)}<rect x={c.x} y={c.y} width={c.w + 0.4} height={L / NC + 0.4} class="cel" style={`fill-opacity:${[0.04, 0.16, 0.3, 0.46, 0.62, 0.78, 0.92][c.f]}`} />{/each}<rect x={X0} y={YB - L} width={L} height={L} class="mold" />
    <path d={`M ${X(0.93) - 6} ${Y(0.93) - 6} l 12 12 m 0 -12 l -12 12`} class="selx" /><rect x={X(0.6)} y={Y(2.42)} width={X(0.9) - X(0.6)} height={Y(2) - Y(2.42)} rx="6" class="lugar" /><polyline points={rastro.map((q) => `${X(q.r)},${Y(q.s)}`).join(' ')} class="ras" />
    <text x={X0 + L} y="318" text-anchor="end" class="rot">distância A–B</text><text transform="translate(36 180) rotate(-90)" text-anchor="middle" class="rot">distância B–C</text>
    <path d="M 318 100 V 300" class="eixo" /><rect x="311" y={alt(mx)} width="14" height={300 - alt(mx)} class="col" /><path d="M 304 250 H 332" class="selx" /><text x="318" y="92" text-anchor="middle" class="rot">altura</text><text x="336" y="254" class="rot">✕</text><circle cx="318" cy={alt(h)} r="6" class="ponto" />
    <circle cx={X(p.r)} cy={Y(p.s)} r="10" class="bol" />
    <!-- svelte-ignore a11y_no_noninteractive_element_interactions -->
    <rect x={X(p.r) - 25} y={Y(p.s) - 25} width="50" height="50" class="toque" style="cursor:grab" role="slider" tabindex="0" aria-label="Posição no mapa" aria-valuemin={0} aria-valuemax={10} aria-valuenow={Math.round(h * 10) / 10} aria-valuetext={`A–B ${Math.round(p.r * 100)}, B–C ${Math.round(p.s * 100)} picômetros; altura ${f1(h)}`} onpointerdown={(e) => { (e.currentTarget as Element).setPointerCapture(e.pointerId); preso = true; e.preventDefault(); (e.currentTarget as SVGElement).focus({ preventScroll: true }); }} onpointermove={(e) => { if (preso) ponto(e); }} onpointerup={() => (preso = false)} onpointercancel={() => (preso = false)} onkeydown={(e) => { const t = TEC[e.key]; if (t) { e.preventDefault(); vai(p.r + t[0], p.s + t[1]); } }} />
  </svg>
  <p class="msg" role="status" aria-live="polite">
    {#if fim && mx < 1.25}Passou pela sela! É o ponto mais alto do caminho mais baixo: B no meio, preso pela metade a cada vizinho. É o estado de transição.
    {:else if fim}Chegou, mas subiu {f1(mx)} vezes a altura da sela. Há caminho mais barato: deixe B–C esticar um pouco enquanto A se aproxima.
    {:else if rastro.length > 1}Você está a {f1(h)} da altura da sela; o máximo até aqui foi {f1(mx)}. {p.r > 1.4 ? 'A ainda está longe.' : 'Agora C precisa ir embora.'}
    {:else}Cada ponto do mapa é um arranjo dos três átomos; quanto mais forte o roxo, mais energia. Leve o ponto ao outro vale, subindo o mínimo.{/if}
  </p>
  {#if rastro.length > 1}<button type="button" class="recomecar" onclick={() => { p = { r: 2.4, s: 0.75 }; rastro = [p]; mx = 0; fim = false; }}>Recomeçar</button>{/if}
</section>

<style>
  .cel { fill: var(--redox); } .mold { fill: none; stroke: var(--borda); stroke-width: 1.6; } .fio { stroke: var(--texto-secundario); stroke-width: 2; stroke-dasharray: 3 4; } .at { stroke-width: 2.4; fill: var(--superficie); stroke: var(--texto); } .at.B { fill: var(--aviso-suave); stroke: var(--aviso); } .at.A { fill: var(--destaque-suave); stroke: var(--destaque); } .ras { fill: none; stroke: var(--destaque); stroke-width: 3.4; stroke-linejoin: round; } .bol { fill: var(--destaque); stroke: var(--superficie); stroke-width: 2.6; } .selx { stroke: var(--texto); stroke-width: 2.8; } .col { fill: var(--aviso); }
</style>

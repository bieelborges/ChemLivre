<script lang="ts">
  // Cena 5: diagrama E–pH do ferro. Tirar o prego da região em que ele se dissolve, por três caminhos.
  import '../figura-viva/estilo.css';
  import { lim, noSvg } from '../figura-viva/gesto';
  import { LN, destino, estavel, type Forma } from '../../lib/fisico-quimica-15-eletroquimica-e-corrosao';
  let { descricao }: { descricao: string } = $props();
  const E1 = -1, E2 = 1.3, W = 300, H = 196, X0 = 44, Y0 = 92, X = (p: number) => X0 + (p / 14) * W, Y = (e: number) => Y0 + ((E2 - e) / (E2 - E1)) * H, NX = 60, NY = 46, INI = { p: 5, e: -0.3 };
  const cel = (() => { const o: { x: number; y: number; w: number; f: Forma }[] = [], u = W / NX, v = H / NY; for (let j = 0; j < NY; j++) { let i0 = 0, f0: Forma | null = null; for (let i = 0; i <= NX; i++) { const f = i < NX ? estavel(E2 - ((j + 0.5) / NY) * (E2 - E1), ((i + 0.5) / NX) * 14) : null; if (f !== f0) { if (f0) o.push({ x: X0 + i0 * u, y: Y0 + j * v, w: (i - i0) * u, f: f0 }); i0 = i; f0 = f; } } } return o; })();
  let q = $state({ ...INI }), viu = $state<string[]>([]), mexeu = $state(false), preso = false;
  const fo = $derived(estavel(q.e, q.p)), de = $derived(destino(fo)), via = $derived(de === 'imune' ? 'baixo' : de === 'coberto' ? (Math.abs(q.p - INI.p) / 14 > Math.abs(q.e - INI.e) / 2.3 ? 'pH' : 'cima') : '');
  const vai = (p: number, e: number) => { q = { p: lim(p, 0, 14), e: lim(e, E1, E2) }; mexeu = true; };
  const larga = () => { preso = false; if (via && !viu.includes(via)) viu = [...viu, via]; };
  const TEC: Record<string, [number, number]> = { ArrowLeft: [-0.5, 0], ArrowRight: [0.5, 0], ArrowUp: [0, 0.1], ArrowDown: [0, -0.1] };
</script>

<section role="group" class="bloco fv" data-area="estrutura" aria-label="O mapa do ferro">
  <svg viewBox="0 0 360 330" class="cena-svg" role="group" aria-label={descricao}>
    <g transform="translate(20 12)"><path d={de === 'corrói' ? 'M 0 6 H 10 V 14 H 34 L 46 20 L 58 15 L 80 22 L 104 17 L 126 24 L 150 26 L 126 30 L 104 28 L 80 34 L 58 30 L 46 34 L 34 30 H 10 V 40 H 0 Z' : 'M 0 2 H 10 V 14 H 130 L 158 23 L 130 32 H 10 V 44 H 0 Z'} class="pre" class:cob={de === 'coberto'} />{#if de === 'corrói'}{#each [0, 1, 2, 3, 4] as i (i)}<circle cx={40 + i * 22} cy={i % 2 ? 2 : 48} r="5" class="ion" />{/each}{/if}</g><text x="352" y="30" text-anchor="end" class="rot-b">{fo}</text><text x="352" y="50" text-anchor="end" class="rot">{de === 'coberto' ? 'coberto de óxido' : de === 'imune' ? 'metal imune' : 'dissolve'}</text>
    {#each cel as c, i (i)}<rect x={c.x} y={c.y} width={c.w + 0.4} height={H / NY + 0.4} class={'c ' + destino(c.f)} class:esc={c.f === 'Fe³⁺' || c.f === 'Fe₃O₄'} />{/each}<rect x={X0} y={Y0} width={W} height={H} class="mold" /><path d={`M ${X(0)} ${Y(1.23)} L ${X(14)} ${Y(1.23 - LN * 14)} M ${X(0)} ${Y(0)} L ${X(14)} ${Y(-LN * 14)}`} class="agua" />
    <text x={X(3)} y={Y(0.42)} text-anchor="middle" class="rot-b">Fe²⁺</text><text x={X(0.95)} y={Y(0.98)} text-anchor="middle" class="rot-b">Fe³⁺</text><text x={X(9)} y={Y(0.35)} text-anchor="middle" class="rot-b">Fe₂O₃</text><text x={X(12)} y={Y(-0.62)} text-anchor="middle" class="rot-b">Fe₃O₄</text><text x={X(5)} y={Y(-0.85)} text-anchor="middle" class="rot-b">Fe</text>
    <text x={X0 + W} y="306" text-anchor="end" class="rot">pH 14</text><text x={X0} y="306" class="rot">pH 0</text><text transform={`translate(30 ${Y0 + H / 2}) rotate(-90)`} text-anchor="middle" class="rot">potencial</text><circle cx={X(q.p)} cy={Y(q.e)} r="11" class="bol" />{#each ['baixo', 'cima', 'pH'] as v, i (v)}<circle cx={176 + i * 20} cy="318" r="6" class="feito" class:sim={viu.includes(v)} />{/each}
    <!-- svelte-ignore a11y_no_noninteractive_element_interactions -->
    <rect x={X(q.p) - 25} y={Y(q.e) - 25} width="50" height="50" class="toque" style="cursor:grab" role="slider" tabindex="0" aria-label="Situação do prego" aria-valuemin={0} aria-valuemax={14} aria-valuenow={Math.round(q.p * 10) / 10} aria-valuetext={`pH ${q.p.toFixed(1)}, ${q.e.toFixed(2)} volts: ${fo}, ${de}`} onpointerdown={(e) => { (e.currentTarget as Element).setPointerCapture(e.pointerId); preso = true; e.preventDefault(); (e.currentTarget as SVGElement).focus({ preventScroll: true }); }} onpointermove={(e) => { if (preso) { const p = noSvg((e.currentTarget as SVGElement).ownerSVGElement!, e); vai(((p.x - X0) / W) * 14, E2 - ((p.y - Y0) / H) * (E2 - E1)); } }} onpointerup={larga} onpointercancel={larga} onkeydown={(e) => { const t = TEC[e.key]; if (t) { e.preventDefault(); vai(q.p + t[0], q.e + t[1]); larga(); } }} />
  </svg>
  <p class="msg" role="status" aria-live="polite">
    {#if viu.length === 3}Três saídas: dar elétrons, tirar elétrons até formar a casca, ou deixar o meio básico. O mapa diz para onde a reação tende, e não em quanto tempo.
    {:else if via === 'baixo'}Potencial baixo: o ferro nem pensa em perder elétrons. É a proteção catódica. Ache outra saída.
    {:else if via === 'pH'}Meio básico: nasce uma casca de óxido que tampa o metal. É por isso que o aço dura dentro do concreto. Ache outra saída.
    {:else if via === 'cima'}Curioso: tirar elétrons também salva, porque a casca se forma. Mas basta um risco ou pH menor para perdê-la. Ache outra saída.
    {:else if mexeu}Ainda dissolve, como {fo}. Procure uma região de outra cor.
    {:else}O prego está em água levemente ácida e se dissolve. Mova o ponto e salve o ferro por três caminhos diferentes.{/if}
  </p>
  {#if mexeu}<button type="button" class="recomecar" onclick={() => { q = { ...INI }; mexeu = false; }}>Voltar ao começo</button>{/if}
</section>

<style>
  .c.corrói { fill: var(--erro-suave); } .c.imune { fill: var(--destaque-suave); } .c.coberto { fill: var(--acidos-suave); } .c.esc { filter: brightness(0.92); } .mold { fill: none; stroke: var(--borda); stroke-width: 1.8; } .agua { stroke: var(--texto-secundario); stroke-width: 1.8; stroke-dasharray: 5 4; } .bol { fill: var(--destaque); stroke: var(--superficie); stroke-width: 3; } .pre { fill: var(--superficie); stroke: var(--texto); stroke-width: 2.4; stroke-linejoin: round; } .pre.cob { stroke: var(--acidos); stroke-width: 5; } .ion { fill: var(--aviso); } .feito { fill: none; stroke: var(--texto-secundario); stroke-width: 1.8; } .feito.sim { fill: var(--acidos); stroke: var(--acidos); }
</style>

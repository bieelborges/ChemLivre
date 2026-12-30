<script lang="ts">
  // Bureta com torneira e erlenmeyer. Segure e puxe a torneira: quanto mais aberta, mais rápido escoa; ao soltar, fecha. Teclado: → 1 mL, ↑ uma gota.
  import type { Snippet } from 'svelte';
  import { correr } from './animar';
  import { noSvg } from './gesto';
  import { num } from './num';
  let { x = 90, v, vMax, cor = 'var(--destaque-suave)', corTit = 'var(--destaque-suave)', opaco = 0.75, nome, dose = 1, para = false, solido = 0, corSol = 'var(--superficie)', aogotejar, dentro }: {
    x?: number; v: number; vMax: number; cor?: string; corTit?: string; opaco?: number; nome: string; dose?: number; para?: boolean; solido?: number; corSol?: string; aogotejar: (dv: number) => void; dentro?: Snippet;
  } = $props();
  const T = 34, B = 172, bx = $derived(x), nv = $derived(T + ((B - T) * v) / vMax);
  let ab = $state(0), preso = $state(false), t = $state(0);
  let x0 = 0, y0 = 0;
  const cheio = $derived(v >= vMax - 1e-9);
  $effect(() => { if (preso && ab > 0.04 && !cheio && !para) return correr((dt) => { t += dt; aogotejar(Math.min(vMax - v, vMax * (0.012 + 0.26 * ab ** 2) * dt)); }); });
  const mv = (e: PointerEvent) => { const q = noSvg((e.currentTarget as SVGElement).ownerSVGElement!, e); ab = Math.min(1, Math.hypot(q.x - x0, q.y - y0) / 34); };
  const solta = () => { preso = false; ab = 0; };
  const nivel = $derived(292 - 18 - (v / vMax) * 14); // líquido no erlenmeyer sobe um pouco
</script>

<g>
  <path d={`M ${bx - 72} 300 H ${bx + 46} M ${bx - 62} 300 V 22 M ${bx - 62} 76 H ${bx - 10}`} class="sup" />
  <path d={`M ${bx - 9} ${nv} V ${B} H ${bx + 9} V ${nv} Z`} fill={corTit} opacity="0.9" />
  <path d={`M ${bx - 9} 20 V ${B} L ${bx - 3} ${B + 8} V 206 M ${bx + 9} 20 V ${B} L ${bx + 3} ${B + 8} V 206`} class="vd" />
  {#each Array(6) as _, i (i)}<path d={`M ${bx - 9} ${T + ((B - T) * i) / 5} h 7`} class="gr" />{#if i % 5 === 0 || vMax <= 50}<text x={bx - 13} y={T + 4 + ((B - T) * i) / 5} text-anchor="end" class="rot">{num((vMax * i) / 5, vMax < 5 ? 1 : 0)}</text>{/if}{/each}
  <!-- torneira -->
  <g transform={`rotate(${ab * 90} ${bx} 188)`}><rect x={bx - 15} y="184" width="30" height="8" rx="3" class="tor" /></g><circle cx={bx} cy="188" r="4" class="pino" />
  {#if preso && ab > 0.04 && !cheio && !para}{#if ab > 0.55}<path d={`M ${bx} 208 V ${nivel}`} class="jato" stroke={corTit} />{:else}<circle cx={bx} cy={210 + ((t * 2.4) % 1) * (nivel - 214)} r="3" class="gota" />{/if}{/if}
  <!-- erlenmeyer -->
  <path d={`M ${bx - 14 - (nivel - 236) * 0.52} ${nivel} H ${bx + 14 + (nivel - 236) * 0.52} L ${bx + 41} 290 Q ${bx + 43} 297 ${bx + 35} 297 H ${bx - 35} Q ${bx - 43} 297 ${bx - 41} 290 Z`} fill={cor} opacity={opaco} />
  {#if solido > 0}<path d={`M ${bx - 40 + solido * 9} ${294 - solido * 16} Q ${bx} ${290 - solido * 20} ${bx + 40 - solido * 9} ${294 - solido * 16} L ${bx + 40} 291 Q ${bx + 42} 296 ${bx + 35} 296 H ${bx - 35} Q ${bx - 42} 296 ${bx - 40} 291 Z`} fill={corSol} class="sol" />{/if}
  {@render dentro?.()}
  <path d={`M ${bx - 13} 216 V 236 L ${bx - 42} 288 Q ${bx - 45} 298 ${bx - 34} 298 H ${bx + 34} Q ${bx + 45} 298 ${bx + 42} 288 L ${bx + 13} 236 V 216 M ${bx - 16} 216 h 32`} class="vd" />
  <text x={bx + 18} y="168" class="rot-b">{num(v, vMax < 5 ? 3 : 2)} mL</text>
  <rect x={bx - 24} y="170" width="48" height="38" class="toque" role="slider" tabindex="0" aria-label={`Torneira da bureta: ${nome}`} aria-valuemin={0} aria-valuemax={vMax} aria-valuenow={Math.round(v * 100) / 100} aria-valuetext={`${num(v)} mililitros`}
    onpointerdown={(e) => { const el = e.currentTarget as SVGElement; el.setPointerCapture(e.pointerId); const q = noSvg(el.ownerSVGElement!, e); x0 = q.x; y0 = q.y; preso = true; ab = 0.2; e.preventDefault(); el.focus({ preventScroll: true }); }}
    onpointermove={(e) => { if (preso) mv(e); }} onpointerup={solta} onpointercancel={solta}
    onkeydown={(e) => { const d = e.key === 'ArrowRight' ? dose : e.key === 'ArrowUp' ? dose / 20 : 0; if (d && !para) { e.preventDefault(); aogotejar(Math.min(vMax - v, d)); } }} />
</g>

<style>
  .vd { fill: none; stroke: var(--texto); stroke-width: 1.8; stroke-linejoin: round; } .gr { stroke: var(--texto-secundario); stroke-width: 1.2; } .sup { fill: none; stroke: var(--texto-secundario); stroke-width: 4; stroke-linecap: round; } .tor { fill: var(--destaque); stroke: var(--superficie); stroke-width: 1; } .pino { fill: var(--superficie); stroke: var(--texto); stroke-width: 1.4; } .jato { stroke-width: 3; } .gota { fill: var(--destaque); } .sol { stroke: var(--texto-secundario); stroke-width: 1; }
</style>

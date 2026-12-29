<script lang="ts" module>
  export interface Alvo { id: string; x: number; y: number; nome: string }
</script>
<script lang="ts">
  // Peça que se arrasta até um lugar. Teclado: setas escolhem o lugar, Enter solta. Fora de um lugar, ela volta para casa.
  // Desenhe a peça centrada em (0, 0) dentro da tag; ponha este componente por último no SVG.
  import type { Snippet } from 'svelte';
  import { noSvg, seta } from './gesto';
  let { casa, alvos, raio = 38, rotulo, w = 50, h = 50, mostrarLugares = true, children, aoencaixar, aomover }: {
    casa: { x: number; y: number }; alvos: Alvo[]; raio?: number; rotulo: string; w?: number; h?: number; mostrarLugares?: boolean;
    children: Snippet; aoencaixar: (id: string) => void; aomover?: (p: { x: number; y: number } | null, perto: string | null) => void;
  } = $props();
  let pos = $state<{ x: number; y: number } | null>(null);
  let ida = $state(-1);
  let andou = false, ini = { x: 0, y: 0 }, base = { x: 0, y: 0 };
  const p = $derived(pos ?? (alvos[ida] ? { x: alvos[ida].x, y: alvos[ida].y } : casa));
  const vizinho = (q: { x: number; y: number }) => {
    let m = -1, d = raio;
    alvos.forEach((a, i) => { const r = Math.hypot(a.x - q.x, a.y - q.y); if (r < d) { d = r; m = i; } });
    return m;
  };
  const viva = $derived(pos ? vizinho(pos) : ida);
  const pt = (e: PointerEvent) => noSvg((e.currentTarget as SVGElement).ownerSVGElement!, e);
  function pegar(e: PointerEvent) {
    (e.currentTarget as Element).setPointerCapture(e.pointerId);
    ini = pt(e); andou = false; ida = -1; pos = base = { ...casa }; e.preventDefault(); (e.currentTarget as SVGElement).focus({ preventScroll: true });
  }
  function mover(e: PointerEvent) {
    if (!pos) return;
    const q = pt(e);
    if (Math.hypot(q.x - ini.x, q.y - ini.y) > 4) andou = true;
    pos = { x: base.x + q.x - ini.x, y: base.y + q.y - ini.y };
    const k = vizinho(pos); aomover?.(pos, alvos[k]?.id ?? null);
  }
  function largar() {
    if (!pos) return;
    const k = vizinho(pos); pos = null; aomover?.(null, null);
    if (k >= 0) aoencaixar(alvos[k].id);
  }
  const escolher = (k: number) => { ida = k; const a = alvos[k]; aomover?.(a ? { x: a.x, y: a.y } : null, a?.id ?? null); };
  function confirmar() {
    if (!alvos.length) return;
    if (!alvos[ida]) return escolher(0);
    const id = alvos[ida].id; escolher(-1); aoencaixar(id);
  }
  function tecla(e: KeyboardEvent) {
    const d = seta(e);
    if (d) { e.preventDefault(); const n = alvos.length + 1; escolher(((ida + 1 + d + n) % n) - 1); }
    else if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); confirmar(); }
    else if (e.key === 'Escape') escolher(-1);
  }
</script>

{#if mostrarLugares && (pos || ida >= 0)}{#each alvos as a, i (a.id)}<circle cx={a.x} cy={a.y} r="17" class="lugar" class:vivo={viva === i} />{/each}{/if}
<g class="peca" class:solta={!pos} style={`transform: translate(${p.x}px, ${p.y}px)`}>{@render children()}</g>
<rect x={p.x - w / 2} y={p.y - h / 2} width={w} height={h} class="toque" role="button" tabindex="0"
  aria-label={`${rotulo}. ${alvos[ida] ? `Sobre: ${alvos[ida].nome}. Enter solta.` : 'Arraste, ou use as setas para escolher o lugar e Enter para soltar.'}`}
  onpointerdown={pegar} onpointermove={mover} onpointerup={largar} onpointercancel={() => { pos = null; aomover?.(null, null); }}
  onclick={() => { if (!andou) confirmar(); andou = false; }} onkeydown={tecla} onblur={() => { if (ida >= 0) escolher(-1); }} />

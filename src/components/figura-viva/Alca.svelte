<script lang="ts">
  // Alça que desliza (role="slider"): o componente só avisa a posição do dedo e o passo das setas; quem guarda o valor é a figura.
  import { noSvg, seta } from './gesto';
  let { x, y, w = 52, h = 52, rotulo, min, max, valor, texto, cursor = 'grab', aomover, aoseta, aosoltar }: {
    x: number; y: number; w?: number; h?: number; rotulo: string; min: number; max: number; valor: number; texto: string; cursor?: string;
    aomover: (p: { x: number; y: number }) => void; aoseta: (d: number) => void; aosoltar?: () => void;
  } = $props();
  let preso = false, dx = 0, dy = 0;
  const pt = (e: PointerEvent) => noSvg((e.currentTarget as SVGElement).ownerSVGElement!, e);
  function pegar(e: PointerEvent) {
    (e.currentTarget as Element).setPointerCapture(e.pointerId); preso = true;
    const q = pt(e); dx = x - q.x; dy = y - q.y; e.preventDefault(); (e.currentTarget as SVGElement).focus({ preventScroll: true });
  }
  const solta = () => { if (preso) { preso = false; aosoltar?.(); } };
</script>

<rect x={x - w / 2} y={y - h / 2} width={w} height={h} class="toque" style={`cursor:${cursor}`} role="slider" tabindex="0" aria-label={rotulo}
  aria-valuemin={min} aria-valuemax={max} aria-valuenow={valor} aria-valuetext={texto}
  onpointerdown={pegar} onpointermove={(e) => { if (preso) { const q = pt(e); aomover({ x: q.x + dx, y: q.y + dy }); } }} onpointerup={solta} onpointercancel={solta}
  onkeydown={(e) => { const d = seta(e); if (d) { e.preventDefault(); aoseta(d); aosoltar?.(); } }} />

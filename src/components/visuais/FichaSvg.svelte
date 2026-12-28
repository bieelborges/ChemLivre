<svelte:options namespace="svg" />

<script lang="ts">
  // Ficha tocável dentro de um <svg> (molde: escolhas ficam no desenho, não numa linha de botões).
  // Enter/Espaço ativam; a área de toque vem depois do desenho para não ser coberta.
  let {
    x, y, w, h = 28, rotulo, sub = '', ativa = false, aria = '', fonte = 10, onescolher,
  }: { x: number; y: number; w: number; h?: number; rotulo: string; sub?: string; ativa?: boolean; aria?: string; fonte?: number; onescolher: () => void } = $props();
  // No celular o svg encolhe (~0,83×); a letra cresce e, se não couber, é comprimida para a largura da ficha.
  let celular = $state(false);
  $effect(() => {
    const m = window.matchMedia('(max-width: 520px)');
    celular = m.matches;
    const f = () => (celular = m.matches);
    m.addEventListener('change', f);
    return () => m.removeEventListener('change', f);
  });
  const tam = $derived(celular ? Math.round(fonte * 1.3 * 10) / 10 : fonte);
  let el: SVGTextElement | undefined = $state();
  let ajuste = $state(0);
  $effect(() => {
    void rotulo; void tam; ajuste = 0;
    if (el && el.getComputedTextLength() > w - 6) ajuste = w - 6;
  });
  // área de toque: 36 no computador; no celular o svg encolhe (~0,83×), então 60 unidades chegam a 44 px
  const ah = $derived(celular ? 60 : 36);
  const aw = $derived(celular ? 60 : 0);
  // As áreas ampliadas de fichas próximas se sobrepõem: o toque vale para a ficha desenhada mais perto do dedo.
  let toque: SVGRectElement | undefined = $state();
  function tocar(e: MouseEvent) {
    if (e.detail === 0) return onescolher(); // teclado, leitor de tela ou repasse de outra ficha
    const dist = (r: Element) => {
      const c = r.getBoundingClientRect();
      return Math.hypot(Math.max(c.left - e.clientX, 0, e.clientX - c.right), Math.max(c.top - e.clientY, 0, e.clientY - c.bottom));
    };
    let [alvo, menor] = [toque, dist(toque!.parentElement!.querySelector('.fundo')!)];
    for (const g of toque!.ownerSVGElement?.querySelectorAll('.ficha-svg') ?? []) {
      const d = dist(g.querySelector('.fundo')!);
      if (d < menor) [alvo, menor] = [g.querySelector<SVGRectElement>('.toque')!, d];
    }
    if (alvo === toque) onescolher();
    else alvo!.dispatchEvent(new MouseEvent('click', { bubbles: true }));
  }
  const tecla = (e: KeyboardEvent) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); onescolher(); } };
</script>

<g class="ficha-svg" class:ativa>
  <rect {x} {y} width={w} height={h} rx="6" class="fundo" />
  <text bind:this={el} x={x + w / 2} y={y + (sub ? h / 2 - 1 : h / 2 + tam * 0.36)} text-anchor="middle" class="rot" style={`font-size:${tam}px`} textLength={ajuste || undefined} lengthAdjust={ajuste ? 'spacingAndGlyphs' : undefined}>{rotulo}</text>
  {#if sub}<text x={x + w / 2} y={y + h / 2 + fonte} text-anchor="middle" class="sub" style={`font-size:${fonte - 1}px`}>{sub}</text>{/if}
  <rect bind:this={toque} x={x - Math.max(2, (aw - w) / 2)} y={y - Math.max(0, (ah - h) / 2)} width={Math.max(w + 4, aw)} height={Math.max(h, ah)} class="toque" role="button" tabindex="0" aria-label={aria || rotulo} aria-pressed={ativa} onclick={tocar} onkeydown={tecla} />
</g>

<style>
  .fundo { fill: var(--superficie); stroke: var(--texto-secundario); stroke-width: 1.5; }
  .ativa .fundo { fill: var(--area-suave); stroke: var(--area); stroke-width: 3; }
  .rot { font-weight: 600; fill: var(--texto); pointer-events: none; }
  .sub { fill: var(--texto-secundario); pointer-events: none; }
  .toque { fill: transparent; cursor: pointer; }
  .toque:focus-visible { outline: var(--contorno-foco, 2px) solid var(--destaque); outline-offset: -2px; }
</style>

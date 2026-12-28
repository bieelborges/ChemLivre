<!-- EstanteLivros.svelte — prateleira 3D rolante: setas, roda do mouse, arraste e teclado. -->
<script lang="ts">
  import Capa from './Capa.svelte';
  import type { Item } from '../../lib/biblioteca-estante';

  let { itens, separar, abrir, descrever }: {
    itens: Item[]; separar: boolean; abrir: (chave: string) => void; descrever: (i: Item) => string;
  } = $props();

  let estante: HTMLDivElement;
  let noInicio = $state(true);
  let noFim = $state(false);
  let arrastando = $state(false);
  let arraste: { x: number; s: number } | null = null;
  let arrastou = false;

  const comporta = (): ScrollBehavior => (matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth');
  const atualizar = () => {
    noInicio = estante.scrollLeft < 4;
    noFim = estante.scrollLeft > estante.scrollWidth - estante.clientWidth - 4;
  };
  const rolar = (dir: number) => estante.scrollBy({ left: dir * estante.clientWidth * 0.8, behavior: comporta() });

  // Lista nova (outra aba ou filtro): volta ao começo.
  $effect(() => {
    void itens;
    estante.scrollLeft = 0;
    atualizar();
  });

  $effect(() => {
    // Roda do mouse rola na horizontal, até chegar à ponta (aí devolve a rolagem à página).
    const roda = (e: WheelEvent) => {
      if (Math.abs(e.deltaX) > Math.abs(e.deltaY)) return;
      const max = estante.scrollWidth - estante.clientWidth;
      if (!(e.deltaY > 0 ? estante.scrollLeft < max - 1 : estante.scrollLeft > 1)) return;
      e.preventDefault();
      estante.scrollLeft += e.deltaY;
    };
    const descer = (e: PointerEvent) => { if (e.pointerType === 'mouse') { arraste = { x: e.clientX, s: estante.scrollLeft }; arrastou = false; } };
    const mover = (e: PointerEvent) => {
      if (!arraste) return;
      const dx = e.clientX - arraste.x;
      if (Math.abs(dx) > 5) arrastou = arrastando = true;
      if (arrastou) estante.scrollLeft = arraste.s - dx;
    };
    const soltar = () => { arraste = null; setTimeout(() => { arrastou = arrastando = false; }, 0); };
    // Teclado: setas passam de livro em livro.
    const tecla = (e: KeyboardEvent) => {
      const livros = [...estante.querySelectorAll<HTMLButtonElement>('.livro')];
      const i = livros.indexOf(document.activeElement as HTMLButtonElement);
      if (i < 0 || !['ArrowLeft', 'ArrowRight', 'Home', 'End'].includes(e.key)) return;
      e.preventDefault();
      const j = e.key === 'Home' ? 0 : e.key === 'End' ? livros.length - 1 : Math.max(0, Math.min(livros.length - 1, i + (e.key === 'ArrowRight' ? 1 : -1)));
      livros[j].focus({ preventScroll: true });
      livros[j].scrollIntoView({ behavior: comporta(), inline: 'center', block: 'nearest' });
    };
    estante.addEventListener('wheel', roda, { passive: false });
    estante.addEventListener('pointerdown', descer);
    estante.addEventListener('keydown', tecla);
    addEventListener('pointermove', mover);
    addEventListener('pointerup', soltar);
    addEventListener('resize', atualizar);
    return () => {
      estante.removeEventListener('wheel', roda);
      estante.removeEventListener('pointerdown', descer);
      estante.removeEventListener('keydown', tecla);
      removeEventListener('pointermove', mover);
      removeEventListener('pointerup', soltar);
      removeEventListener('resize', atualizar);
    };
  });
</script>

<div class="estante-caixa">
  <button type="button" class="seta esq" aria-label="Rolar a estante para a esquerda" disabled={noInicio} onclick={() => rolar(-1)}>←</button>
  <div class="estante" class:arrastando bind:this={estante} onscroll={atualizar}>
    <ul class="fileira">
      {#each itens as item, i (item.chave)}
        {#if separar && item.grupo !== itens[i - 1]?.grupo}
          <li class="separador" aria-hidden="true">{item.grupo}</li>
        {/if}
        <li class="vaga" style={`--ordem:${Math.min(i, 24)}`}>
          <button type="button" class="livro" style={`--w:${item.dim[0]}px;--h:${item.dim[1]}px;--d:${item.dim[2]}px`} data-ficha={item.chave}
            aria-label={descrever(item)} onclick={() => { if (!arrastou) abrir(item.chave); }}>
            <span class="corpo">
              <span class="face frente"><Capa titulo={item.titulo} autor={item.autorCurto} rotulo={item.rotulo} tecido={item.tecido} /></span>
              <span class="face lombada"><span>{item.titulo}</span></span>
              <span class="face corte"></span>
              <span class="face cabeca"></span>
            </span>
            <span class="sombra"></span>
            {#if item.tipo === 'classico' && item.temTexto}<span class="marcador" title="Para ler"></span>{/if}
          </button>
        </li>
      {/each}
    </ul>
  </div>
  <button type="button" class="seta dir" aria-label="Rolar a estante para a direita" disabled={noFim} onclick={() => rolar(1)}>→</button>
  <p class="dica" aria-hidden="true">← deslize a estante →</p>
</div>

<style>
  .estante-caixa { position: relative; }
  .estante { overflow-x: auto; overflow-y: hidden; scrollbar-width: thin; scrollbar-color: var(--borda) transparent; cursor: grab; }
  .estante.arrastando { cursor: grabbing; }
  .estante.arrastando .livro { pointer-events: none; }
  .fileira { list-style: none; margin: 0; position: relative; display: flex; align-items: flex-end; gap: 22px; padding: 72px 80px 40px; width: max-content; min-width: 100%; min-height: 340px; }
  .fileira::before { content: ''; position: absolute; inset: auto 0 40px; height: 120px; background: linear-gradient(to top, color-mix(in srgb, var(--borda) 70%, transparent), transparent); pointer-events: none; }
  .fileira::after { content: ''; position: absolute; inset: auto 0 16px; height: 24px; background: linear-gradient(var(--borda), color-mix(in srgb, var(--borda) 60%, var(--texto-secundario))); box-shadow: 0 10px 24px -12px color-mix(in srgb, var(--texto) 45%, transparent); }
  .vaga { flex: none; position: relative; z-index: 1; animation: cair 0.7s cubic-bezier(0.34, 1.4, 0.64, 1) both; animation-delay: calc(var(--ordem, 0) * 45ms); }
  .vaga:has(.livro:hover, .livro:focus-visible) { z-index: 2; }
  @keyframes cair { from { opacity: 0; transform: translateY(-36px); } }
  .seta { position: absolute; top: 50%; z-index: 3; width: var(--altura-toque, 44px); height: var(--altura-toque, 44px); border-radius: 50%; border: 1px solid var(--borda); background: var(--superficie); color: var(--texto); cursor: pointer; font-size: 1.1rem; transform: translateY(-50%); box-shadow: 0 6px 18px -8px color-mix(in srgb, var(--texto) 40%, transparent); transition: opacity 0.2s; }
  .seta.esq { left: var(--espaco-3); } .seta.dir { right: var(--espaco-3); }
  .seta:disabled { opacity: 0; pointer-events: none; }
  .dica { display: none; text-align: center; font-size: var(--tamanho-legenda); color: var(--texto-secundario); margin: 0; }

  /* Livro em 3D: cada um com sua perspectiva, para parecerem iguais em qualquer ponto da estante. */
  .livro { position: relative; display: block; width: var(--w); height: var(--h); border: 0; padding: 0; background: none; cursor: pointer; perspective: 900px; text-align: left; }
  .corpo { position: absolute; inset: 0; transform-style: preserve-3d; transform: rotateY(24deg); transition: transform 0.45s cubic-bezier(0.2, 0.7, 0.2, 1); }
  .livro:hover .corpo, .livro:focus-visible .corpo { transform: rotateY(6deg) translateZ(34px) translateY(-14px); }
  .livro:focus-visible { outline: none; }
  .livro:focus-visible .frente { outline: 3px solid var(--destaque); outline-offset: 3px; }
  .face { position: absolute; display: block; backface-visibility: hidden; }
  .frente { inset: 0; transform: translateZ(calc(var(--d) / 2)); }
  .frente :global(.capa) { width: 100%; height: 100%; aspect-ratio: auto; box-shadow: none; }
  .lombada { top: 0; height: 100%; width: var(--d); left: calc((var(--w) - var(--d)) / 2); transform: rotateY(-90deg) translateZ(calc(var(--w) / 2)); background: color-mix(in srgb, var(--texto) 78%, var(--fundo)); color: var(--fundo); display: flex; align-items: center; justify-content: center; overflow: hidden; }
  .lombada span { writing-mode: vertical-rl; transform: rotate(180deg); font-family: var(--fonte-titulo); font-size: 10.5px; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; max-height: 90%; font-weight: 600; }
  .corte { top: 3px; height: calc(100% - 6px); width: calc(var(--d) - 3px); left: calc((var(--w) - var(--d)) / 2); transform: rotateY(90deg) translateZ(calc(var(--w) / 2 - 3px)); background: repeating-linear-gradient(90deg, #F4EFE4 0 2px, #D9D2C3 2px 3px); }
  .cabeca { left: 2px; width: calc(var(--w) - 5px); height: var(--d); top: calc((var(--h) - var(--d)) / 2); transform: rotateX(90deg) translateZ(calc(var(--h) / 2)); background: repeating-linear-gradient(0deg, #F4EFE4 0 2px, #D9D2C3 2px 3px); }
  .sombra { position: absolute; left: -6%; right: -14%; bottom: -10px; height: 16px; border-radius: 50%; background: radial-gradient(closest-side, color-mix(in srgb, var(--texto) 38%, transparent), transparent); z-index: -1; transition: transform 0.45s, opacity 0.45s; }
  .livro:hover .sombra { transform: scale(0.85); opacity: 0.6; }
  .marcador { position: absolute; top: -10px; right: 18%; width: 10px; height: 26px; background: var(--destaque); clip-path: polygon(0 0, 100% 0, 100% 100%, 50% 78%, 0 100%); }
  .separador { flex: none; align-self: flex-end; height: 200px; min-width: 34px; line-height: 1.3; text-align: center; margin: 0 6px 0 14px; display: flex; align-items: center; justify-content: center; writing-mode: vertical-rl; transform: rotate(180deg); border-right: 2px solid var(--borda); color: var(--texto-secundario); font-size: var(--tamanho-legenda); text-transform: uppercase; letter-spacing: 0.1em; font-weight: 600; }

  @media (max-width: 40rem) {
    .estante { scroll-snap-type: x mandatory; }
    .vaga { scroll-snap-align: center; }
    .fileira { padding: 48px 24px 36px; gap: 14px; min-height: 280px; }
    .livro { zoom: 0.8; }
    .seta { display: none; }
    .dica { display: block; }
  }
  @media (prefers-reduced-motion: reduce) {
    .vaga { animation: none; }
    .corpo, .sombra { transition: none; }
  }
</style>

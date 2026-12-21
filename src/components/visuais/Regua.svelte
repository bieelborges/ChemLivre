<script lang="ts">
  // Regua.svelte — controle arrastável desenhado (trilha + alça), no lugar de <input type="range">.
  // Teclado: setas, Home/End, PageUp/PageDown. Toque e mouse: arrastar a alça ou tocar na trilha.
  interface Props {
    valor: number;
    min: number;
    max: number;
    passo?: number;
    rotulo: string;
    falado?: (v: number) => string;
    marcas?: number[];
    onmudou?: (v: number) => void;
    desativado?: boolean;
  }
  let { valor = $bindable(), min, max, passo = 1, rotulo, falado, marcas = [], onmudou, desativado = false }: Props = $props();

  let trilha: HTMLDivElement;
  const limitar = (v: number) => Math.min(max, Math.max(min, Math.round(v / passo) * passo));
  const pct = (v: number) => ((v - min) / (max - min)) * 100;
  const definir = (v: number) => {
    const n = limitar(v);
    if (n !== valor) { valor = n; onmudou?.(n); }
  };
  const doPonteiro = (e: PointerEvent) => {
    const r = trilha.getBoundingClientRect();
    definir(min + ((e.clientX - r.left) / r.width) * (max - min));
  };
  let ativo = false;
  const tecla = (e: KeyboardEvent) => {
    const g = passo * 4;
    const d = e.key === 'ArrowRight' || e.key === 'ArrowUp' ? passo : e.key === 'ArrowLeft' || e.key === 'ArrowDown' ? -passo : e.key === 'PageUp' ? g : e.key === 'PageDown' ? -g : 0;
    if (e.key === 'Home') { e.preventDefault(); definir(min); }
    else if (e.key === 'End') { e.preventDefault(); definir(max); }
    else if (d) { e.preventDefault(); definir(valor + d); }
  };
</script>

<div class="regua" class:off={desativado} aria-disabled={desativado || undefined} bind:this={trilha}
  onpointerdown={(e) => { ativo = true; (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId); doPonteiro(e); }}
  onpointermove={(e) => ativo && doPonteiro(e)}
  onpointerup={() => (ativo = false)} onpointercancel={() => (ativo = false)}>
  <div class="trilha"><div class="cheia" style:width="{pct(valor)}%"></div></div>
  {#each marcas as m}<span class="marca" style:left="{pct(m)}%" aria-hidden="true"></span>{/each}
  <div class="alca" role="slider" tabindex={desativado ? -1 : 0} aria-label={rotulo} aria-valuemin={min} aria-valuemax={max} aria-valuenow={valor}
    aria-valuetext={falado ? falado(valor) : undefined} style:left="{pct(valor)}%" onkeydown={tecla}></div>
</div>

<style>
  .regua { position: relative; height: 44px; touch-action: none; cursor: pointer; margin-inline: 14px; }
  .trilha { position: absolute; inset: 20px 0 auto 0; height: 4px; background: var(--borda); border-radius: 2px; }
  .cheia { height: 100%; background: var(--area, var(--destaque)); border-radius: 2px; }
  .marca { position: absolute; top: 15px; width: 2px; height: 14px; background: var(--texto-secundario); transform: translateX(-1px); }
  .alca { position: absolute; top: 0; width: 44px; height: 44px; margin-left: -22px; background: none; cursor: grab; box-sizing: border-box; }
  .alca::after { content: ''; position: absolute; inset: 10px; border-radius: 50%; background: var(--superficie); border: 3px solid var(--area, var(--destaque)); box-sizing: border-box; }
  .off { opacity: 0.4; pointer-events: none; }
  .alca:active { cursor: grabbing; }
  .alca:focus-visible { outline: none; }
  .alca:focus-visible::after { outline: var(--contorno-foco, 2px) solid var(--destaque); outline-offset: 3px; }
</style>

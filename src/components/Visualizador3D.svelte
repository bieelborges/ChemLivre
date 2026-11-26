<script lang="ts">
  // ============================================================
  // Visualizador3D.svelte — a "ilha" interativa do Molecula3D.
  // Ela é pequena: só mostra o botão "Ativar 3D". A biblioteca
  // 3Dmol.js (pesada) é baixada APENAS quando o aluno clica,
  // para a página continuar leve (regra de desempenho do projeto).
  // ============================================================
  import { onDestroy, tick } from 'svelte';
  import elementos from '../data/elementos-desenho.json';

  interface Atomo3D { el: string; x: number; y: number; z: number }
  interface Props {
    atomos: Atomo3D[];
    formula: string;
  }
  let { atomos, formula }: Props = $props();

  let ativo = $state(false);
  let carregando = $state(false);
  let erro = $state('');
  let caixa: HTMLDivElement;
  let raiz: HTMLDivElement;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  let visor: any = null;
  // vista inicial (posição, rotação e zoom), para o botão Reiniciar
  let vistaInicial: number[] | null = null;
  let observador: MutationObserver | null = null;
  const temaSistema = typeof window !== 'undefined' ? window.matchMedia('(prefers-color-scheme: dark)') : null;

  // Lê o valor atual de um token CSS (ex.: '--coordenacao' -> '#A82A5A').
  // Assim o 3D usa as cores da marca e acompanha o tema claro/escuro.
  const token = (nome: string) => getComputedStyle(document.documentElement).getPropertyValue(nome).trim();

  // Converte para o formato XYZ, que o 3Dmol entende.
  const xyz = () => `${atomos.length}\n${formula}\n` + atomos.map((a) => `${a.el} ${a.x} ${a.y} ${a.z}`).join('\n');

  function pintar() {
    if (!visor) return;
    visor.setStyle({}, { stick: { radius: 0.12, color: token('--texto-secundario') } });
    for (const [el, e] of Object.entries(elementos.elementos)) {
      // raio da esfera = 0,6 × raio covalente (Cordero, 2008), em Å (100 pm = 1 Å)
      visor.addStyle({ elem: el }, { sphere: { radius: (e.raio_pm / 100) * 0.6, color: token(e.cor) } });
    }
    visor.render();
  }

  async function ativar() {
    carregando = true;
    erro = '';
    try {
      // (no Svelte 5, nomes começando com "$" são reservados; por isso "biblioteca3D")
      const biblioteca3D = await import('3dmol');
      ativo = true;
      // espera o Svelte MOSTRAR a caixa: se o visor nascer com a caixa
      // ainda escondida, ele mede tamanho zero e a molécula fica minúscula
      await tick();
      visor = biblioteca3D.createViewer(caixa, { backgroundAlpha: 0, antialias: true });
      visor.addModel(xyz(), 'xyz');
      pintar();
      visor.resize();
      // começa na mesma vista de três quartos da imagem estática
      // (os mesmos ângulos de src/lib/projecao.ts)
      visor.rotate(20, 'y');
      visor.rotate(25, 'x');
      enquadrar();
      vistaInicial = visor.getView();
      // esconde a imagem estática que está ao lado (no mesmo <figure>)
      const estatica = raiz.closest('figure')?.querySelector<HTMLElement>('[data-estatica]');
      if (estatica) estatica.hidden = true;
      // repinta quando o tema muda (botão ou sistema)
      observador = new MutationObserver(pintar);
      observador.observe(document.documentElement, { attributes: true, attributeFilter: ['data-tema'] });
      temaSistema?.addEventListener('change', pintar);
    } catch (e) {
      erro = 'Não foi possível carregar o 3D neste aparelho. A imagem continua disponível.';
      ativo = false;
    } finally {
      carregando = false;
    }
  }

  function desativar() {
    visor?.clear();
    visor = null;
    ativo = false;
    observador?.disconnect();
    temaSistema?.removeEventListener('change', pintar);
    const estatica = raiz.closest('figure')?.querySelector<HTMLElement>('[data-estatica]');
    if (estatica) estatica.hidden = false;
  }

  // Enquadra a molécula: o zoomTo do 3Dmol deixa margem grande demais
  // para moléculas pequenas (~3 Å); aproximamos depois de enquadrar.
  function enquadrar() {
    visor.zoomTo();
    visor.zoom(1.8);
    visor.render();
  }

  // Controles pelo teclado/botões: girar 15° de cada vez.
  function girar(eixo: 'x' | 'y', graus: number) {
    visor?.rotate(graus, eixo);
  }
  function reiniciar() {
    if (!visor || !vistaInicial) return;
    visor.setView(vistaInicial);
    visor.render();
  }

  onDestroy(() => {
    observador?.disconnect();
    temaSistema?.removeEventListener('change', pintar);
  });
</script>

<div class="visualizador" bind:this={raiz}>
  <div class="caixa" class:visivel={ativo} bind:this={caixa} aria-hidden="true"></div>

  {#if ativo}
    <div class="controles" role="group" aria-label="Girar a molécula">
      <button type="button" class="botao botao-secundario" onclick={() => girar('y', -15)} aria-label="Girar para a esquerda">←</button>
      <button type="button" class="botao botao-secundario" onclick={() => girar('y', 15)} aria-label="Girar para a direita">→</button>
      <button type="button" class="botao botao-secundario" onclick={() => girar('x', -15)} aria-label="Girar para cima">↑</button>
      <button type="button" class="botao botao-secundario" onclick={() => girar('x', 15)} aria-label="Girar para baixo">↓</button>
      <button type="button" class="botao botao-secundario" onclick={reiniciar}>Reiniciar</button>
      <button type="button" class="botao botao-secundario" onclick={desativar}>Voltar à imagem</button>
    </div>
    <p class="legenda dica">Arraste para girar; use dois dedos ou a roda do mouse para aproximar.</p>
  {:else}
    <button type="button" class="botao botao-secundario" onclick={ativar} disabled={carregando}>
      {carregando ? 'Carregando o 3D…' : 'Ativar 3D'}
    </button>
  {/if}
  {#if erro}<p class="legenda" role="status">{erro}</p>{/if}
</div>

<style>
  .visualizador {
    display: grid;
    gap: var(--espaco-3);
    justify-items: start;
  }
  .caixa {
    display: none;
    position: relative;
    width: 100%;
    /* proporção do quadro igual à da imagem estática (320 × 220) */
    aspect-ratio: 320 / 220;
    border-radius: var(--raio-sm);
    touch-action: none;
  }
  .caixa.visivel {
    display: block;
  }
  .controles {
    display: flex;
    flex-wrap: wrap;
    gap: var(--espaco-2);
  }
  .controles .botao {
    min-width: var(--altura-toque);
    padding-inline: var(--espaco-3);
  }
  .dica {
    margin: 0;
  }
</style>

<script lang="ts">
  // ============================================================
  // QuadroAmpliado.svelte — o quadro da parede da bancada, ampliado.
  // Janela modal nativa (<dialog>): foco preso, Esc fecha, foco volta a quem abriu.
  // `texto`: parágrafos separados por "\n"; aceita $...$ e \ce{...} (KaTeX/mhchem).
  // ============================================================
  import 'katex/dist/katex.min.css';
  import { comFormulas } from '../../../lib/formulas';

  interface Props {
    titulo: string;
    texto: string;
    aberto: boolean;
    aoFechar?: () => void;
  }
  let { titulo, texto, aberto = $bindable(), aoFechar }: Props = $props();
  let dlg: HTMLDialogElement | undefined = $state();
  let voltar: Element | null = null;
  const paragrafos = $derived(texto.split('\n').filter((p) => p.trim()));

  $effect(() => {
    if (!dlg) return;
    if (aberto && !dlg.open) {
      voltar = document.activeElement;
      dlg.showModal();
    } else if (!aberto && dlg.open) dlg.close();
  });
  function aoFecharNativo() {
    aberto = false;
    (voltar as HTMLElement | null)?.focus?.({ preventScroll: true });
    aoFechar?.();
  }
  function cliqueFora(e: MouseEvent) {
    if (e.target === dlg) dlg?.close();
  }
</script>

<!-- svelte-ignore a11y_click_events_have_key_events, a11y_no_noninteractive_element_interactions -->
<dialog bind:this={dlg} class="quadro-ampliado" aria-labelledby="qa-titulo" onclose={aoFecharNativo} onclick={cliqueFora}>
  <div class="giz">
    <header>
      <h2 id="qa-titulo">{titulo}</h2>
      <button type="button" class="fechar" aria-label="Fechar o quadro" onclick={() => dlg?.close()}>✕</button>
    </header>
    <div class="texto">
      {#each paragrafos as p}<p>{@html comFormulas(p)}</p>{/each}
    </div>
  </div>
</dialog>

<style>
  .quadro-ampliado {
    width: min(640px, calc(100vw - var(--espaco-4)));
    max-height: min(80vh, 36rem);
    padding: 0;
    border: 6px solid #8a6a45;
    border-radius: var(--raio-sm);
    background: #2f4a3f;
    color: #f3f1e8;
    box-shadow: 0 18px 60px rgb(0 0 0 / 0.45);
  }
  .quadro-ampliado::backdrop { background: rgb(14 17 22 / 0.55); }
  .giz { padding: var(--espaco-3) var(--espaco-4) var(--espaco-4); display: grid; gap: var(--espaco-3); }
  header { display: flex; align-items: center; gap: var(--espaco-2); border-bottom: 2px solid rgb(243 241 232 / 0.55); padding-bottom: var(--espaco-2); }
  h2 { flex: 1; margin: 0; font-family: "Bradley Hand", "Segoe Print", "Comic Sans MS", "Chalkboard SE", cursive; font-size: 1.7rem; line-height: 2rem; color: #f3f1e8; }
  .fechar { min-width: var(--altura-toque); min-height: var(--altura-toque); border: 0; border-radius: var(--raio-pilula); background: rgb(243 241 232 / 0.12); color: #f3f1e8; font: inherit; cursor: pointer; }
  .fechar:hover { background: rgb(243 241 232 / 0.25); }
  .fechar:focus-visible { outline: var(--contorno-foco) solid #f3f1e8; outline-offset: 2px; }
  .texto { display: grid; gap: var(--espaco-3); font-family: "Bradley Hand", "Segoe Print", "Comic Sans MS", "Chalkboard SE", cursive; font-size: 1.3rem; line-height: 1.9rem; overflow: auto; }
  .texto p { margin: 0; }
  .texto :global(.katex) { font-size: 1.05em; }
</style>

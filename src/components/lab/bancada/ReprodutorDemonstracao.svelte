<script lang="ts">
  // ============================================================
  // ReprodutorDemonstracao.svelte — controle da demonstração: a LEGENDA do passo atual em destaque,
  // ▶/⏸, passo a passo (◀ ▶), velocidade 0,5× / 1× / 2× (1× = no mínimo 6 s por passo) e a câmera
  // acompanhando (aoCamera). Com prefers-reduced-motion não há avanço automático: só manual.
  // Uso: <ReprodutorDemonstracao bind:this={rep} {passos} aoCamera={(n) => cena.focar(n)} />  ·  rep.parar()
  // ============================================================
  import { onDestroy, onMount } from 'svelte';
  import { VELOCIDADES, msPorPasso } from '../../../lab/cena/ux3d';

  export interface PassoDemo {
    legenda: string;
    camera?: string;
    executar(): void;
  }
  interface Props {
    passos: PassoDemo[];
    aoCamera?: (nome: string) => void;
    aoMudar?: (indice: number, tocando: boolean) => void;
    aoFim?: () => void;
  }
  let { passos, aoCamera, aoMudar, aoFim }: Props = $props();

  let indice = $state(-1); // -1 = ainda não começou
  let tocando = $state(false);
  let velocidade = $state<number>(1);
  let reduzido = $state(false);
  let timer: ReturnType<typeof setTimeout> | null = null;
  let tick = 0;
  let inicioPasso = $state(0);
  let agora = $state(0);
  let raf = 0;

  const fmt = (v: number) => String(v).replace('.', ',') + '×';
  const passo = $derived(indice >= 0 ? passos[indice] : null);
  const progresso = $derived(tocando && indice >= 0 ? Math.min(1, (agora - inicioPasso) / msPorPasso(velocidade)) : 0);

  function limpar() {
    if (timer) clearTimeout(timer);
    timer = null;
    cancelAnimationFrame(raf);
  }
  function mostrar(i: number) {
    indice = Math.max(0, Math.min(passos.length - 1, i));
    const p = passos[indice];
    if (p.camera) aoCamera?.(p.camera);
    p.executar();
    aoMudar?.(indice, tocando);
  }
  function agendar() {
    limpar();
    if (!tocando) return;
    inicioPasso = agora = performance.now();
    const meu = ++tick;
    const anima = () => {
      agora = performance.now();
      if (meu === tick && tocando) raf = requestAnimationFrame(anima);
    };
    if (!reduzido) raf = requestAnimationFrame(anima);
    timer = setTimeout(() => {
      if (meu !== tick) return;
      if (indice >= passos.length - 1) {
        parar(false);
        aoFim?.();
      } else {
        mostrar(indice + 1);
        agendar();
      }
    }, msPorPasso(velocidade));
  }
  function alternar() {
    if (tocando) return pausar();
    if (reduzido) return; // sem avanço automático
    tocando = true;
    if (indice < 0 || indice >= passos.length - 1) mostrar(0);
    agendar();
    aoMudar?.(indice, true);
  }
  export function pausar() {
    tocando = false;
    limpar();
    aoMudar?.(indice, false);
  }
  /** para e volta ao início (a tela chama ao sair do modo demonstração) */
  export function parar(reiniciar = true) {
    tocando = false;
    tick++;
    limpar();
    if (reiniciar) indice = -1;
    aoMudar?.(indice, false);
  }
  function mover(d: number) {
    const era = tocando;
    mostrar(indice < 0 ? 0 : indice + d);
    if (era) agendar(); // reinicia a contagem do passo novo
  }
  function mudarVelocidade(v: number) {
    velocidade = v;
    if (tocando) agendar();
  }
  function tecla(e: KeyboardEvent) {
    if (e.target instanceof HTMLElement && e.target.closest('[data-vel]')) return;
    if (e.key === 'ArrowRight') { mover(1); e.preventDefault(); }
    else if (e.key === 'ArrowLeft') { mover(-1); e.preventDefault(); }
    else if (e.key === ' ' && e.target === e.currentTarget) { alternar(); e.preventDefault(); }
  }
  onMount(() => {
    const mq = matchMedia('(prefers-reduced-motion: reduce)');
    reduzido = mq.matches;
    const f = () => (reduzido = mq.matches);
    mq.addEventListener('change', f);
    return () => mq.removeEventListener('change', f);
  });
  onDestroy(() => {
    tick++;
    limpar();
  });
</script>

<!-- svelte-ignore a11y_no_noninteractive_tabindex, a11y_no_noninteractive_element_interactions -->
<section class="repro" aria-label="Demonstração guiada" onkeydown={tecla} tabindex="0">
  <div class="legenda-passo" aria-live="polite" aria-atomic="true">
    {#if passo}
      <span class="n">Passo {indice + 1} de {passos.length}</span>
      <p class="fala">{passo.legenda}</p>
    {:else}
      <p class="fala vazio">{reduzido ? 'Avance passo a passo com os botões.' : 'Toque em Reproduzir para ver o experimento com a legenda de cada passo.'}</p>
    {/if}
  </div>
  <div class="barra" role="progressbar" aria-label="Progresso do passo" aria-valuemin="0" aria-valuemax="100" aria-valuenow={Math.round(progresso * 100)}>
    <span style="transform: scaleX({progresso})"></span>
  </div>
  <div class="controles">
    <button type="button" class="botao botao-secundario" onclick={() => mover(-1)} disabled={indice <= 0} aria-label="Passo anterior">◀ Voltar</button>
    <button type="button" class="botao play" onclick={alternar} disabled={reduzido && !tocando} aria-pressed={tocando}>
      {tocando ? '⏸ Pausar' : indice >= passos.length - 1 && indice >= 0 ? '↺ Rever' : '▶ Reproduzir'}
    </button>
    <button type="button" class="botao botao-secundario" onclick={() => mover(1)} disabled={indice >= passos.length - 1} aria-label="Próximo passo">Avançar ▶</button>
    <div class="vel" role="group" aria-label="Velocidade" data-vel>
      {#each VELOCIDADES as v}
        <button type="button" class="v" class:on={velocidade === v} aria-pressed={velocidade === v} onclick={() => mudarVelocidade(v)}>{fmt(v)}</button>
      {/each}
    </div>
  </div>
</section>

<style>
  .repro { display: grid; gap: var(--espaco-2); padding: var(--espaco-3); background: var(--superficie); border: var(--borda-fina) solid var(--borda); border-radius: var(--raio-md); }
  .repro:focus-visible { outline: var(--contorno-foco) solid var(--destaque); outline-offset: 2px; }
  .legenda-passo { min-height: 4.5rem; display: grid; align-content: center; gap: var(--espaco-1); }
  .n { font-family: var(--fonte-mono); font-size: var(--tamanho-legenda); color: var(--destaque-texto); font-weight: 600; }
  .fala { margin: 0; font-family: var(--fonte-titulo); font-size: var(--tamanho-h3); line-height: var(--linha-h3); color: var(--texto); }
  .fala.vazio { font-family: var(--fonte-texto); font-size: var(--tamanho-corpo); color: var(--texto-secundario); }
  .barra { height: 4px; background: var(--borda); border-radius: var(--raio-pilula); overflow: hidden; }
  .barra span { display: block; height: 100%; background: var(--destaque); transform-origin: left; }
  .controles { display: flex; gap: var(--espaco-2); flex-wrap: wrap; align-items: center; }
  .play { min-width: 8.5rem; }
  .vel { margin-left: auto; display: inline-flex; border: var(--borda-fina) solid var(--borda); border-radius: var(--raio-pilula); overflow: hidden; }
  .v { min-height: var(--altura-toque); min-width: 3.2rem; padding: 0 var(--espaco-2); font: inherit; font-family: var(--fonte-mono); font-size: var(--tamanho-rotulo); color: var(--texto); background: var(--superficie); border: 0; cursor: pointer; }
  .v.on { background: var(--destaque); color: var(--destaque-contraste); }
  .v:focus-visible { outline: var(--contorno-foco) solid var(--destaque); outline-offset: -3px; }
  @media (max-width: 640px) { .vel { margin-left: 0; width: 100%; } .v { flex: 1; } .controles .botao { flex: 1; } }
</style>

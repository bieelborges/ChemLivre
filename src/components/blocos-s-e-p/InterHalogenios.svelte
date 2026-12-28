<script lang="ts">
  // ============================================================
  // InterHalogenios.svelte — cena "halogênios e inter-halogênios": a Tabela 8.15 do Miessler (p. 294) só com as
  // moléculas NEUTRAS, em grade larga (linhas = estado do central +7 … +1, colunas = Cl, Br, I).
  //
  // O que a figura mostra sem texto: a coluna do I é a única cheia até +7 (IF₇), e a linha +7 é a única com casas
  // vazias (Cl e Br param em cinco F): o TAMANHO do átomo central decide (p. 293). Escolher uma molécula desenha o
  // arranjo AXₙEₘ calculado (VSEPR do módulo 2) e confere a contagem com a coluna "pares isolados" do livro.
  // Casa vazia = a tabela não traz a espécie (tracejada), nunca "impossível".
  // 3D: só o ClF₃ tem coordenadas em src/data/moleculas3d.json (baixa no clique).
  //
  // Teclado: radiogroup (setas andam, um só ponto de Tab).
  // Props: descricao (obrigatório).
  // ============================================================
  import Visualizador3D from '../Visualizador3D.svelte';
  import GeometriaAXE from './GeometriaAXE.svelte';
  import moleculas from '../../data/moleculas3d.json';
  import { url } from '../../lib/caminhos';
  import { CENTRAIS_HALOGENIO, bateComLivro, formulaNaTela, gradeInterHalogenios, ligantesDe, textoEstado, type Especie } from '../../lib/blocos-s-e-p-b';

  interface Props {
    descricao: string;
  }
  let { descricao }: Props = $props();

  const GRADE = gradeInterHalogenios();
  const TODAS = GRADE.flatMap((l) => l.celulas.flatMap((c) => c.especies));
  let sel = $state.raw<Especie>(TODAS.find((e) => e.formula === 'ClF3')!);
  const ligs = $derived(ligantesDe(sel));
  const tres = $derived((moleculas.moleculas as Record<string, { atomos: { el: string; x: number; y: number; z: number }[] }>)[sel.formula] ?? null);

  function tecla(ev: KeyboardEvent) {
    const k = TODAS.indexOf(sel);
    let n = k;
    if (ev.key === 'ArrowRight' || ev.key === 'ArrowDown') n = Math.min(TODAS.length - 1, k + 1);
    else if (ev.key === 'ArrowLeft' || ev.key === 'ArrowUp') n = Math.max(0, k - 1);
    else if (ev.key === 'Home') n = 0;
    else if (ev.key === 'End') n = TODAS.length - 1;
    else return;
    ev.preventDefault();
    sel = TODAS[n];
    (ev.currentTarget as HTMLElement).closest('.grade')?.querySelector<HTMLElement>(`[data-f="${sel.formula}"]`)?.focus();
  }
</script>

<section class="inter cartao" data-area="elementos" aria-label={descricao}>
  <div class="corpo">
    <div class="grade" role="radiogroup" aria-label="Inter-halogênios neutros por estado do átomo central (Tabela 8.15)">
      <span class="cab canto">estado · pares</span>
      {#each CENTRAIS_HALOGENIO as c (c)}<span class="cab">central {c}</span>{/each}
      {#each GRADE as linha (linha.estado)}
        <span class="lin"><strong class="mono">{textoEstado(linha.estado)}</strong> <span class="sec">{linha.pares} E</span></span>
        {#each linha.celulas as cel (cel.central)}
          <div class="celula" class:vazia={!cel.especies.length}>
            {#each cel.especies as e (e.formula)}
              <button
                type="button"
                role="radio"
                class="esp"
                data-f={e.formula}
                aria-checked={sel === e}
                tabindex={sel === e ? 0 : -1}
                onclick={() => (sel = e)}
                onkeydown={tecla}>{formulaNaTela(e.formula)}</button
              >
            {/each}
            {#if !cel.especies.length}<span class="sec vaz">não está na tabela</span>{/if}
          </div>
        {/each}
      {/each}
    </div>

    <div class="painel" aria-live="polite">
      <p class="titulo"><strong>{formulaNaTela(sel.formula)}</strong> <span class="mono">{sel.contagem?.axe ?? ''}</span></p>
      {#if sel.desenhavel && sel.contagem && ligs.length === 1}
        <GeometriaAXE
          n={sel.contagem.n}
          E={sel.contagem.E}
          central={sel.central}
          ligante={ligs[0]}
          descricao={`${formulaNaTela(sel.formula)}: ${sel.contagem.n} ligantes e ${sel.contagem.E} pares isolados no ${sel.central}, ${sel.geometriaVSEPR ?? ''}`}
        />
      {:else}
        <p class="sec semdes">Sete ligantes: fora das figuras do VSEPR do módulo 2 (o livro não descreve a forma na p. 294).</p>
      {/if}
      <dl>
        <dt>Contagem</dt>
        <dd>
          {sel.contagem ? `${sel.contagem.n} ${sel.contagem.n === 1 ? 'ligante' : 'ligantes'} + ${sel.contagem.E} pares isolados no ${sel.central}` : '—'}
          {#if bateComLivro(sel)}<span class="sec"> (igual à coluna do livro)</span>{/if}
        </dd>
        <dt>VSEPR</dt>
        <dd>{sel.geometriaVSEPR ?? 'sem figura no modelo simples'}</dd>
      </dl>
      {#if tres}
        <Visualizador3D atomos={tres.atomos} formula={sel.formula} />
      {/if}
    </div>
  </div>
  <p class="sec rodape">
    Fonte: {sel.fonte}. O F conta sempre −1. <a href={url('/inorganica/vsepr')}>VSEPR (módulo 2)</a>.
  </p>
</section>

<style>
  .inter {
    display: grid;
    gap: var(--espaco-3);
    min-width: 0;
  }
  .corpo {
    display: grid;
    grid-template-columns: minmax(0, 3fr) minmax(0, 2fr);
    gap: var(--espaco-3);
    min-width: 0;
  }
  @media (max-width: 760px) {
    .corpo {
      grid-template-columns: minmax(0, 1fr);
    }
  }
  .grade {
    display: grid;
    grid-template-columns: auto repeat(3, minmax(0, 1fr));
    gap: var(--espaco-1);
    align-content: start;
    min-width: 0;
  }
  .cab {
    font-size: var(--tamanho-rotulo);
    color: var(--texto-secundario);
    text-align: center;
  }
  .canto {
    text-align: left;
  }
  .lin {
    align-self: center;
    font-size: var(--tamanho-rotulo);
    white-space: nowrap;
  }
  .celula {
    display: flex;
    flex-wrap: wrap;
    gap: 4px;
    align-content: start;
    align-items: center;
    min-width: 0;
    min-height: var(--altura-toque);
    padding: 4px;
    background: var(--fundo);
    border-radius: var(--raio-sm);
  }
  .celula.vazia {
    border: var(--borda-fina) dashed var(--borda);
    background: none;
    justify-content: center;
  }
  .vaz {
    font-size: var(--tamanho-legenda);
  }
  .esp {
    min-height: var(--altura-toque);
    padding: 0 var(--espaco-2);
    font: inherit;
    font-family: var(--fonte-mono);
    font-size: var(--tamanho-rotulo);
    color: var(--texto);
    background: var(--superficie);
    border: var(--borda-fina) solid var(--borda);
    border-radius: var(--raio-sm);
    cursor: pointer;
    min-width: 44px;
  }
  .esp:hover {
    border-color: var(--area);
  }
  .esp[aria-checked='true'] {
    background: var(--area-suave);
    color: var(--area);
    font-weight: 700;
    box-shadow: inset 0 0 0 2px var(--area);
  }
  .esp:focus-visible {
    outline: var(--contorno-foco) solid var(--destaque);
    outline-offset: 2px;
  }
  .painel {
    display: grid;
    gap: var(--espaco-2);
    align-content: start;
    min-width: 0;
    min-height: 22rem;
    padding: var(--espaco-3);
    border: var(--borda-fina) solid var(--borda);
    border-radius: var(--raio-sm);
  }
  .titulo {
    margin: 0;
    font-size: var(--tamanho-h3);
  }
  .semdes {
    min-height: 8rem;
    display: grid;
    align-content: center;
    text-align: center;
  }
  dl {
    margin: 0;
    display: grid;
    grid-template-columns: auto minmax(0, 1fr);
    gap: 2px var(--espaco-2);
    font-size: var(--tamanho-rotulo);
  }
  dt {
    color: var(--texto-secundario);
  }
  dd {
    margin: 0;
  }
  .sec {
    color: var(--texto-secundario);
    font-size: var(--tamanho-rotulo);
  }
  .rodape {
    margin: 0;
  }
  .mono {
    font-family: var(--fonte-mono);
  }
</style>

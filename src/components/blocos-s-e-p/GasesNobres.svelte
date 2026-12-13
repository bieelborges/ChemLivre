<script lang="ts">
  // ============================================================
  // GasesNobres.svelte — cena "gases nobres e fluoretos de xenônio": a Tabela 8.17 do Miessler (p. 297) como
  // grade LARGA (linhas = estado de oxidação +2 … +8, colunas = Kr, Xe neutro, Xe íon).
  //
  // Escolher uma espécie desenha o arranjo AXₙEₘ calculado (mesma contagem do VSEPR do módulo 2) e põe ao lado o
  // que o LIVRO diz da estrutura real. A figura ensina duas coisas: (1) o número de pares isolados cai de 3 para 0
  // quando o estado sobe de +2 para +8 (a coluna da direita da tabela); (2) o VSEPR acerta o XeF₂ e o XeF₄, mas o
  // XeF₆ e o XeF₈²⁻ fogem do modelo simples (p. 298).
  // 3D: só o XeF₄ tem coordenadas em src/data/moleculas3d.json; o 3Dmol só baixa no clique (Visualizador3D).
  //
  // Teclado: as espécies formam um radiogroup (setas andam, um só ponto de Tab).
  // Props: descricao (obrigatório).
  // ============================================================
  import Visualizador3D from '../Visualizador3D.svelte';
  import GeometriaAXE from './GeometriaAXE.svelte';
  import moleculas from '../../data/moleculas3d.json';
  import { url } from '../../lib/caminhos';
  import { COLUNAS_NOBRES, bateComLivro, formulaNaTela, gradeGasesNobres, ligantesDe, textoEstado, type Especie } from '../../lib/blocos-s-e-p-b';

  interface Props {
    descricao: string;
  }
  let { descricao }: Props = $props();

  const GRADE = gradeGasesNobres();
  const TODAS = GRADE.flatMap((l) => l.celulas.flatMap((c) => c.especies));
  const NOME_COL: Record<(typeof COLUNAS_NOBRES)[number], string> = { Kr: 'Kr', Xe: 'Xe (neutros)', 'Xe-ions': 'Xe (íons)' };

  let sel = $state.raw<Especie>(TODAS.find((e) => e.formula === 'XeF2')!);
  const ligs = $derived(ligantesDe(sel));
  const desenho = $derived(sel.desenhavel && ligs.length === 1 && sel.contagem);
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
  const veredito = (e: Especie) => {
    if (!e.geometriaLivro) return 'O livro não descreve a estrutura desta espécie; vale a previsão do VSEPR.';
    if (!e.geometriaVSEPR) return 'O VSEPR simples não tem figura para este número de domínios; veja o que o livro observa.';
    return null;
  };
</script>

<section class="nobres cartao" data-area="elementos" aria-label={descricao}>
  <div class="corpo">
    <div class="grade" role="radiogroup" aria-label="Compostos e íons de gases nobres, por estado de oxidação (Tabela 8.17)">
      <span class="cab canto">estado · pares</span>
      {#each COLUNAS_NOBRES as c (c)}<span class="cab">{NOME_COL[c]}</span>{/each}
      {#each GRADE as linha (linha.estado)}
        <span class="lin"><strong class="mono">{textoEstado(linha.estado)}</strong> <span class="sec">{linha.pares} E</span></span>
        {#each linha.celulas as cel (cel.coluna)}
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
          </div>
        {/each}
      {/each}
    </div>

    <!-- painel de tamanho fixo: troca o conteúdo, não a posição (regra 5) -->
    <div class="painel" aria-live="polite">
      <p class="titulo"><strong>{formulaNaTela(sel.formula)}</strong> <span class="mono">{sel.contagem?.axe ?? ''}</span></p>
      {#if desenho && sel.contagem}
        <GeometriaAXE
          n={sel.contagem.n}
          E={sel.contagem.E}
          central={sel.central}
          ligante={ligs[0]}
          descricao={`${formulaNaTela(sel.formula)}: ${sel.contagem.n} ligantes e ${sel.contagem.E} pares isolados no ${sel.central}, ${sel.geometriaVSEPR ?? ''}`}
        />
      {:else}
        <p class="sec semdes">
          {ligs.length > 1 ? 'Ligantes de dois tipos (O e F): o desenho simples não decide quem fica onde.' : 'Mais de 6 domínios: fora das figuras do VSEPR do módulo 2.'}
        </p>
      {/if}
      <dl>
        <dt>Contagem</dt>
        <dd>
          {sel.contagem ? `${sel.contagem.n} ligantes + ${sel.contagem.E} pares isolados; estado ${textoEstado(sel.contagem.estado)}` : '—'}
          {#if bateComLivro(sel)}<span class="sec"> (igual à linha da tabela)</span>{/if}
        </dd>
        <dt>VSEPR</dt>
        <dd>{sel.geometriaVSEPR ?? 'sem figura no modelo simples'}</dd>
        <dt>O livro</dt>
        <dd>{sel.geometriaLivro ?? '—'}{#if sel.fonteGeometria}<span class="sec"> ({sel.fonteGeometria})</span>{/if}</dd>
      </dl>
      {#if veredito(sel)}<p class="sec">{veredito(sel)}</p>{/if}
      {#if tres}
        <Visualizador3D atomos={tres.atomos} formula={sel.formula} />
      {/if}
    </div>
  </div>
  <p class="sec rodape">
    Fonte: {sel.fonte}. Contar pares isolados: <a href={url('/inorganica/vsepr')}>VSEPR (módulo 2)</a>.
  </p>
</section>

<style>
  .nobres {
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
    min-width: 0;
    min-height: var(--altura-toque);
    padding: 4px;
    background: var(--fundo);
    border-radius: var(--raio-sm);
  }
  .celula.vazia {
    border: var(--borda-fina) dashed var(--borda);
    background: none;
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
    min-height: 26rem;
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

<!-- EstanteBiblioteca.svelte — abas, busca, filtros, estante 3D ou grade e ficha; o estado fica no endereço. -->
<script lang="ts">
  import { onMount, tick } from 'svelte';
  import Capa from './Capa.svelte';
  import EstanteLivros from './EstanteLivros.svelte';
  import FichaObra, { type ModuloSite } from './FichaObra.svelte';
  import { AREAS_QMC, PRATELEIRAS_TRILHA, modulosTrilha, nomeDisciplina, periodos } from '../../lib/biblioteca';
  import {
    ABAS, IDIOMAS, ORDENS, chaveDe, escreverEndereco, estadoInicial, filtrar, itensClassicos, itensTrilhas, itensUfsc,
    lerEndereco, temFiltro, type Aba, type Item,
  } from '../../lib/biblioteca-estante';

  let { comTexto, modulos }: { comTexto: string[]; modulos: ModuloSite[] } = $props();

  // svelte-ignore state_referenced_locally (os textos publicados só mudam com um novo build)
  const listas: Record<Aba, Item[]> = { classicos: itensClassicos(new Set(comTexto)), trilhas: itensTrilhas(), ufsc: itensUfsc() };
  const nComTexto = listas.classicos.filter((i) => i.tipo === 'classico' && i.temTexto).length;

  let estado = $state(estadoInicial());
  let pronto = $state(false);
  let itens = $derived(filtrar(listas[estado.aba], estado));
  // Quando a aba atual não tem resultado, mostra onde a mesma busca tem.
  let emOutras = $derived(
    estado.q.trim() && itens.length === 0
      ? ABAS.filter((a) => a.id !== estado.aba).map((a) => ({ ...a, n: filtrar(listas[a.id], estadoInicial(a.id, estado.q)).length })).filter((a) => a.n > 0)
      : [],
  );

  onMount(async () => {
    estado = lerEndereco(location.search);
    // ?ficha=<chave> (busca do site, referências dos módulos, trilha por ementa): abre direto a ficha da obra.
    const ficha = new URLSearchParams(location.search).get('ficha');
    const aba = ABAS.find((a) => listas[a.id].some((i) => i.chave === ficha));
    if (ficha && aba) {
      estado = estadoInicial(aba.id);
      await tick();
      await abrir(ficha);
    }
    pronto = true;
  });
  $effect(() => {
    const p = new URLSearchParams(escreverEndereco(estado));
    if (aberta) p.set('ficha', aberta);
    const busca = p.size ? `?${p}` : '';
    if (pronto) history.replaceState(history.state, '', location.pathname + busca + location.hash);
  });

  function trocarAba(aba: Aba) {
    if (aba !== estado.aba) estado = estadoInicial(aba, estado.q);
  }
  function teclaAba(e: KeyboardEvent) {
    const i = ABAS.findIndex((a) => a.id === estado.aba);
    const j = e.key === 'ArrowRight' ? i + 1 : e.key === 'ArrowLeft' ? i - 1 : e.key === 'Home' ? 0 : e.key === 'End' ? ABAS.length - 1 : null;
    if (j === null) return;
    e.preventDefault();
    const nova = ABAS[(j + ABAS.length) % ABAS.length].id;
    trocarAba(nova);
    document.getElementById(`aba-${nova}`)?.focus();
  }
  function limpar() {
    estado = { ...estadoInicial(estado.aba), vista: estado.vista, ordem: estado.ordem };
  }

  const descrever = (i: Item) =>
    i.tipo === 'classico' ? `${i.titulo}, de ${i.autor}, ${i.obra.ano}. ${i.estado}. Abrir a ficha.`
      : i.tipo === 'trilha' ? `${i.titulo}, de ${i.autor}, ${i.obra.ano}. Abrir a ficha.`
        : `${i.titulo}, ${i.autorCurto}. Indicado em ${i.disciplinas.length} disciplina${i.disciplinas.length > 1 ? 's' : ''}. Abrir a ficha.`;

  // ---- ficha ----
  let janela: HTMLDialogElement;
  let raiz: HTMLElement;
  let aberta = $state('');
  let posicao = $derived(itens.findIndex((i) => i.chave === aberta));
  let atual = $derived(posicao >= 0 ? itens[posicao] : undefined);

  async function abrir(chave: string) {
    aberta = chave;
    await tick();
    janela.showModal();
    janela.scrollTop = 0;
  }
  function folhear(passo: number) {
    const proximo = itens[posicao + passo];
    if (!proximo) return;
    aberta = proximo.chave;
    janela.scrollTop = 0;
  }
  function teclaFicha(e: KeyboardEvent) {
    if (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight') return;
    e.preventDefault();
    folhear(e.key === 'ArrowRight' ? 1 : -1);
  }
  // Ao fechar, o foco volta ao último livro folheado.
  function aoFechar() {
    const alvo = raiz.querySelector<HTMLElement>(`[data-ficha="${aberta}"]`);
    alvo?.scrollIntoView({ inline: 'center', block: 'nearest' });
    alvo?.focus({ preventScroll: true });
    aberta = '';
  }
</script>

{#snippet chip(rotulo: string, ativo: boolean, alternar: () => void, desligado = false)}
  <button type="button" class="chip" aria-pressed={ativo} disabled={desligado} onclick={alternar}>{rotulo}</button>
{/snippet}

<div class="biblioteca" bind:this={raiz}>
  <div class="container">
    <div class="abas" role="tablist" aria-label="Acervo">
      {#each ABAS as a (a.id)}
        <button type="button" role="tab" id={`aba-${a.id}`} aria-selected={estado.aba === a.id} aria-controls="painel-estante"
          tabindex={estado.aba === a.id ? 0 : -1} onclick={() => trocarAba(a.id)} onkeydown={teclaAba}>{a.nome}</button>
      {/each}
    </div>

    <div class="barra">
      <input type="search" class="busca" bind:value={estado.q} autocomplete="off" spellcheck="false"
        aria-label="Buscar por título, autor, módulo ou código de disciplina"
        placeholder={estado.aba === 'classicos' ? 'Título ou autor' : estado.aba === 'trilhas' ? 'Título, autor ou módulo' : 'Título, autor ou QMC 5305'} />
      <div class="segmento" role="group" aria-label="Modo de exibição">
        {@render chip('Estante 3D', estado.vista === 'estante', () => (estado.vista = 'estante'))}
        {@render chip('Grade', estado.vista === 'grade', () => (estado.vista = 'grade'))}
      </div>
    </div>

    <div class="filtros">
      {#if estado.aba === 'classicos'}
        <div class="grupo" role="group" aria-label="Período">
          {#each periodos as p (p)}
            {@render chip(p, estado.periodo === chaveDe(p), () => (estado.periodo = estado.periodo === chaveDe(p) ? '' : chaveDe(p)))}
          {/each}
        </div>
        <div class="grupo" role="group" aria-label="Leitura">
          {@render chip(`Já tem texto para ler (${nComTexto})`, estado.texto, () => (estado.texto = !estado.texto), nComTexto === 0 && !estado.texto)}
        </div>
      {:else if estado.aba === 'trilhas'}
        <div class="grupo" role="group" aria-label="Trilha">
          {#each PRATELEIRAS_TRILHA as p (p.id)}
            {@render chip(p.nome, estado.prateleira === p.id, () => (estado.prateleira = estado.prateleira === p.id ? '' : p.id))}
          {/each}
        </div>
        <div class="grupo" role="group" aria-label="Idioma">
          {#each Object.entries(IDIOMAS) as [id, nome] (id)}
            {@render chip(`${id.toUpperCase()} · ${nome}`, estado.idioma === id, () => (estado.idioma = estado.idioma === id ? '' : id))}
          {/each}
          {#if estado.modulo}
            <button type="button" class="chip modulo" aria-label={`Remover o filtro do módulo ${modulosTrilha.get(estado.modulo)}`} onclick={() => (estado.modulo = 0)}>Módulo: {modulosTrilha.get(estado.modulo)} ×</button>
          {/if}
        </div>
      {:else}
        <div class="grupo" role="group" aria-label="Área">
          {#each AREAS_QMC as a (a)}
            {@render chip(a, estado.area === chaveDe(a), () => (estado.area = estado.area === chaveDe(a) ? '' : chaveDe(a)))}
          {/each}
        </div>
        <div class="grupo" role="group" aria-label="Tipo de bibliografia e ordem">
          {@render chip('Só bibliografia básica', estado.basica, () => (estado.basica = !estado.basica))}
          <span class="rotulo" aria-hidden="true">Ordem:</span>
          {#each ORDENS as o (o.id)}
            {@render chip(o.nome, estado.ordem === o.id, () => (estado.ordem = o.id))}
          {/each}
        </div>
      {/if}
    </div>

    <div class="resumo">
      <p role="status">Mostrando {itens.length} de {listas[estado.aba].length} obras</p>
      {#if temFiltro(estado)}<button type="button" class="chip" onclick={limpar}>Limpar filtros</button>{/if}
    </div>
  </div>

  <div id="painel-estante" role="tabpanel" aria-labelledby={`aba-${estado.aba}`}>
    {#if itens.length === 0}
      <div class="container vazio">
        <p>Nenhuma obra desta aba combina com a busca e os filtros.</p>
        {#each emOutras as a (a.id)}
          <button type="button" class="chip" onclick={() => trocarAba(a.id)}>Ver {a.n} em {a.nome}</button>
        {/each}
      </div>
    {:else if estado.vista === 'estante'}
      <EstanteLivros {itens} separar={estado.aba !== 'ufsc'} {abrir} {descrever} />
      {#if estado.aba === 'classicos'}
        <p class="container legenda">Altura e espessura = prioridade</p>
      {/if}
    {:else}
      <ul class="container grade">
        {#each itens as item (item.chave)}
          <li>
            <button type="button" class="cartao" data-ficha={item.chave} onclick={() => abrir(item.chave)}>
              <span class="miniatura"><Capa tecido={item.tecido} mini /></span>
              <span class="dados">
                <span class="titulo">{item.titulo}</span>
                <span class="autor">{item.autor}</span>
                <span class="selos">
                  {#if item.tipo === 'classico'}
                    <span class="selo">{item.obra.ano}</span> <span class="selo">{item.estado}</span>
                  {:else}
                    {#each item.disciplinas.slice(0, 3) as c (c)}<span class="selo" title={nomeDisciplina(c)}>{c}</span>{' '}{/each}
                    {#if item.disciplinas.length > 3}<span class="selo">+{item.disciplinas.length - 3}</span>{/if}
                  {/if}
                </span>
              </span>
            </button>
          </li>
        {/each}
      </ul>
    {/if}
  </div>

  <!-- svelte-ignore a11y_click_events_have_key_events, a11y_no_noninteractive_element_interactions -->
  <dialog bind:this={janela} aria-labelledby="titulo-ficha" onclose={aoFechar} onkeydown={teclaFicha}
    onclick={(e) => { if (e.target === janela) janela.close(); }}>
    {#if atual}
      <button type="button" class="fechar" aria-label="Fechar a ficha" onclick={() => janela.close()}>×</button>
      {#key atual.chave}<FichaObra item={atual} {modulos} />{/key}
      <nav class="folhear" aria-label="Folhear o resultado">
        <button type="button" class="chip" aria-disabled={posicao === 0} onclick={() => folhear(-1)}>← Anterior</button>
        <span aria-live="polite">{posicao + 1} de {itens.length}</span>
        <button type="button" class="chip" aria-disabled={posicao === itens.length - 1} onclick={() => folhear(1)}>Próximo →</button>
      </nav>
    {/if}
  </dialog>
</div>

<style>
  .biblioteca { padding-bottom: var(--espaco-6); }
  .abas { display: inline-grid; grid-template-columns: repeat(3, auto); gap: 4px; padding: 4px; background: var(--superficie); border: 1px solid var(--borda); border-radius: var(--raio-pilula); max-width: 100%; }
  .abas button { min-height: var(--altura-toque, 44px); padding: 4px 18px; font: inherit; font-size: var(--tamanho-rotulo); font-weight: 600; line-height: 1.25; border: 0; border-radius: var(--raio-pilula); background: transparent; color: var(--texto-secundario); cursor: pointer; }
  .abas button[aria-selected='true'] { background: var(--destaque); color: var(--destaque-contraste); }
  .barra { display: flex; flex-wrap: wrap; gap: var(--espaco-2); margin-block: var(--espaco-3); }
  .busca { flex: 1 1 16rem; min-width: 0; min-height: var(--altura-toque, 44px); padding: 0 18px; font: inherit; color: var(--texto); background: var(--superficie); border: 1px solid var(--texto-secundario); border-radius: var(--raio-pilula); }
  .busca::placeholder { color: var(--texto-secundario); }
  .segmento, .grupo { display: flex; flex-wrap: wrap; align-items: center; gap: var(--espaco-2); }
  .filtros { display: grid; grid-template-columns: minmax(0, 1fr); gap: var(--espaco-2); }
  .rotulo { font-size: var(--tamanho-rotulo); color: var(--texto-secundario); margin-left: var(--espaco-2); }
  .chip { flex: none; min-height: var(--altura-toque, 44px); padding: 0 14px; font: inherit; font-size: var(--tamanho-rotulo); cursor: pointer; background: var(--superficie); color: var(--texto-corpo); border: 1px solid var(--borda); border-radius: var(--raio-pilula); }
  .chip:hover { border-color: var(--texto-secundario); }
  .chip[aria-pressed='true'], .chip.modulo { background: var(--destaque-suave); color: var(--destaque-texto); border-color: var(--destaque); font-weight: 600; }
  .chip:disabled, .chip[aria-disabled='true'] { opacity: 0.55; cursor: default; }
  .resumo { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: var(--espaco-2); min-height: calc(var(--altura-toque, 44px) + 8px); }
  .resumo p { margin: 0; font-size: var(--tamanho-rotulo); color: var(--texto-secundario); }
  .vazio { display: flex; flex-wrap: wrap; align-items: center; gap: var(--espaco-2); padding-block: var(--espaco-5); }
  .vazio p { width: 100%; margin: 0; }
  .legenda { font-size: var(--tamanho-legenda); color: var(--texto-secundario); }

  .grade { list-style: none; margin-block: var(--espaco-2) 0; display: grid; grid-template-columns: repeat(auto-fill, minmax(min(19rem, 100%), 1fr)); gap: var(--espaco-3); }
  .grade li { min-width: 0; content-visibility: auto; contain-intrinsic-size: auto 9rem; display: grid; }
  .cartao { display: flex; gap: var(--espaco-3); align-items: flex-start; width: 100%; padding: var(--espaco-3); font: inherit; text-align: left; cursor: pointer; background: var(--superficie); color: var(--texto-corpo); border: 1px solid var(--borda); border-radius: var(--raio-md); }
  .cartao:hover { border-color: var(--destaque); }
  .cartao:focus-visible { outline: 3px solid var(--destaque); outline-offset: -3px; }
  .miniatura { flex: none; width: 52px; }
  .dados { display: grid; gap: 4px; min-width: 0; overflow-wrap: anywhere; }
  .titulo { font-family: var(--fonte-titulo); font-weight: 600; line-height: 1.25; color: var(--texto); display: -webkit-box; -webkit-line-clamp: 3; line-clamp: 3; -webkit-box-orient: vertical; overflow: hidden; }
  .autor { font-size: var(--tamanho-legenda); color: var(--texto-secundario); display: -webkit-box; -webkit-line-clamp: 2; line-clamp: 2; -webkit-box-orient: vertical; overflow: hidden; }
  .selos { display: flex; flex-wrap: wrap; gap: 4px; margin-top: 4px; }
  .selo { font-family: var(--fonte-mono); font-size: 0.75rem; padding: 0 8px; border: 1px solid var(--borda); border-radius: var(--raio-pilula); color: var(--texto-secundario); }

  dialog { width: min(52rem, calc(100vw - 32px)); max-height: calc(100dvh - 32px); padding: 0; border: 1px solid var(--borda); border-radius: var(--raio-md); background: var(--superficie); color: var(--texto-corpo); overflow: auto; }
  dialog::backdrop { background: rgb(0 0 0 / 0.5); backdrop-filter: blur(3px); }
  dialog[open] { animation: abrir 0.35s cubic-bezier(0.2, 0.7, 0.2, 1); }
  @keyframes abrir { from { opacity: 0; transform: translateY(16px) scale(0.97); } }
  .fechar { position: absolute; top: var(--espaco-2); right: var(--espaco-2); width: var(--altura-toque, 44px); height: var(--altura-toque, 44px); border: 0; border-radius: 50%; background: var(--superficie); color: var(--texto); font-size: 1.5rem; cursor: pointer; z-index: 1; }
  .fechar:hover { background: var(--fundo); }
  .folhear { position: sticky; bottom: 0; display: flex; align-items: center; justify-content: space-between; gap: var(--espaco-2); padding: var(--espaco-2) var(--espaco-3); background: var(--superficie); border-top: 1px solid var(--borda); }
  .folhear span { font-size: var(--tamanho-legenda); color: var(--texto-secundario); }

  @media (max-width: 40rem) {
    .abas { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); border-radius: var(--raio-md); }
    .abas button { padding-inline: 6px; border-radius: var(--raio-md); }
    .segmento { width: 100%; }
    .segmento .chip { flex: 1; }
    .busca { flex-basis: 100%; }
    /* Os filtros deslizam de lado, para não empurrar os livros para longe. */
    .grupo { flex-wrap: nowrap; overflow-x: auto; scrollbar-width: none; padding-block: 3px; }
  }
  @media (prefers-reduced-motion: reduce) {
    dialog[open] { animation: none; }
  }
</style>

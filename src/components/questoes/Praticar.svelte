<!-- Praticar.svelte — escolhe questões por trilha, tipo e situação e resolve ali mesmo, uma por vez. -->
<script lang="ts">
  import { onMount, tick } from 'svelte';
  import type { QuestaoEmHtml } from '../../lib/questao-html';
  import { filtrarQuestoes, lerRespostas, montarTreino, type Filtro, type ItemQuestao, type Respostas, type Situacao } from '../../lib/respostas';
  import { sincronizar } from '../../lib/sincronizacao';
  import { temSessaoGuardada } from '../../lib/supabase';
  import QuestaoInterativa from './QuestaoInterativa.svelte';

  interface Trilha { rota: string; nome: string; area: string }
  let { itens, trilhas, titulos, base }: { itens: ItemQuestao[]; trilhas: Trilha[]; titulos: Record<string, string>; base: string } = $props();

  const TIPOS = [['multipla', 'Múltipla escolha'], ['arrastar', 'Associar'], ['slider', 'Estimar valor'], ['diagrama', 'Completar']] as const;
  const SITUACOES: [Situacao, string][] = [['todas', 'Todas'], ['nao-vistas', 'Não vistas'], ['revisar', 'Revisar hoje'], ['erros', 'Erros'], ['salvas', 'Salvas']];
  const VAZIO: Record<Situacao, string> = {
    todas: 'Nenhuma questão com esses filtros.',
    'nao-vistas': 'Você já respondeu a todas estas questões.',
    erros: 'Nenhum erro por aqui. As questões erradas aparecem nesta lista até você acertar.',
    revisar: 'Nada para revisar hoje. Cada questão errada volta em 1 dia e, a cada acerto, em 3, 7 e 14 dias.',
    salvas: 'Nada salvo ainda. Use “Salvar” em uma questão para guardá-la aqui.',
  };
  const TAMANHO = 10;
  const PAGINA = 10;

  let filtro = $state<Filtro>({ trilha: null, tipo: null, modulo: null, situacao: 'todas' });
  let respostas = $state<Respostas>({ log: [], salvas: [] });
  let treino = $state<ItemQuestao[]>([]);
  let pos = $state(0);
  let resultados = $state<Record<string, boolean>>({});
  let dados = $state<Record<string, QuestaoEmHtml>>({});
  let estado = $state<'escolher' | 'carregando' | 'resolver' | 'fim' | 'falhou'>('escolher');
  let listaAberta = $state(false);
  let quantas = $state(PAGINA);
  let alvo: HTMLElement | undefined = $state();

  onMount(() => {
    respostas = lerRespostas();
    const p = new URLSearchParams(location.search);
    const modulo = p.get('modulo');
    const item = itens.find((i) => i.modulo === modulo);
    if (item) filtro = { ...filtro, trilha: item.trilha, modulo };
    const situacao = SITUACOES.find(([s]) => s === p.get('situacao'))?.[0];
    if (situacao) filtro = { ...filtro, situacao };
    // O que foi respondido em outro aparelho entra nos filtros assim que a conta responde.
    if (temSessaoGuardada()) void sincronizar().then(() => (respostas = lerRespostas()));
  });

  const lista = $derived(filtrarQuestoes(itens, filtro, respostas));
  const n = (s: Situacao) => filtrarQuestoes(itens, { ...filtro, situacao: s }, respostas).length;
  const atual = $derived(treino[pos]);
  const certas = $derived(treino.filter((i) => resultados[i.id]).length);
  const respondidas = $derived(treino.filter((i) => i.id in resultados).length);
  const erradas = $derived(treino.filter((i) => resultados[i.id] === false));
  const area = (rota: string) => trilhas.find((t) => t.rota === rota)?.area;
  const link = (i: ItemQuestao) => `${base}${i.trilha}/${i.modulo}/`;

  function mudar(f: Partial<Filtro>) {
    filtro = { ...filtro, ...f };
    quantas = PAGINA;
    if (listaAberta) void baixar(lista.slice(0, quantas));
  }

  const baixadas = new Map<string, Promise<void>>();
  function baixarTrilha(rota: string) {
    let p = baixadas.get(rota);
    if (!p) {
      p = fetch(`${base}questoes/${rota}.json`).then(async (r) => {
        if (!r.ok) throw new Error(String(r.status));
        const novas = await r.json(); // antes de ler `dados`: outra trilha pode chegar durante a espera
        dados = { ...dados, ...novas };
      });
      p.catch(() => baixadas.delete(rota)); // deixa tentar de novo
      baixadas.set(rota, p);
    }
    return p;
  }
  let listaFalhou = $state(false);
  async function baixar(quais: ItemQuestao[]) {
    listaFalhou = false;
    try {
      await Promise.all([...new Set(quais.map((i) => i.trilha))].map(baixarTrilha));
    } catch {
      listaFalhou = true;
    }
  }

  async function comecar(escolhidas: ItemQuestao[]) {
    if (!escolhidas.length) return;
    treino = escolhidas;
    pos = 0;
    resultados = {};
    estado = 'carregando';
    try {
      await Promise.all([...new Set(escolhidas.map((i) => i.trilha))].map(baixarTrilha));
      estado = 'resolver';
    } catch {
      estado = 'falhou';
    }
    await focar();
  }
  async function focar() {
    await tick();
    alvo?.focus({ preventScroll: true });
    alvo?.scrollIntoView({ block: 'start' });
  }
  async function avancar() {
    respostas = lerRespostas();
    if (pos + 1 < treino.length) pos++;
    else estado = 'fim';
    await focar();
  }
  async function sair() {
    respostas = lerRespostas();
    estado = 'escolher';
    await focar();
  }
  async function alternarLista() {
    listaAberta = !listaAberta;
    if (listaAberta) await baixar(lista.slice(0, quantas));
  }
  async function maisQuestoes() {
    quantas += PAGINA;
    await baixar(lista.slice(0, quantas));
  }
</script>

<section class="praticar" aria-labelledby="praticar-t">
  <h2 id="praticar-t" tabindex="-1" bind:this={alvo}>
    {#if estado === 'resolver'}Questão {pos + 1} de {treino.length}{:else if estado === 'fim'}Treino terminado{:else}Praticar{/if}
  </h2>

  {#if estado === 'escolher'}
    <div class="fichas desliza" role="group" aria-label="Trilha">
      <button type="button" aria-pressed={!filtro.trilha} onclick={() => mudar({ trilha: null, modulo: null })}>Todas as trilhas</button>
      {#each trilhas as t}
        <button type="button" data-area={t.area} aria-pressed={filtro.trilha === t.rota} onclick={() => mudar({ trilha: t.rota, modulo: null })}><span class="ponto" aria-hidden="true"></span>{t.nome}</button>
      {/each}
    </div>
    {#if filtro.modulo}
      <div class="fichas"><button type="button" aria-pressed="true" aria-label={`Tirar o filtro do módulo ${titulos[filtro.modulo]}`} onclick={() => mudar({ modulo: null })}>{titulos[filtro.modulo]} ×</button></div>
    {/if}
    <div class="fichas desliza" role="group" aria-label="Tipo de questão">
      <button type="button" aria-pressed={!filtro.tipo} onclick={() => mudar({ tipo: null })}>Todos os tipos</button>
      {#each TIPOS as [id, nome]}
        <button type="button" aria-pressed={filtro.tipo === id} onclick={() => mudar({ tipo: id })}>{nome}</button>
      {/each}
    </div>
    <div class="situacao" role="group" aria-label="Situação">
      {#each SITUACOES as [id, nome]}
        <button type="button" aria-pressed={filtro.situacao === id} onclick={() => mudar({ situacao: id })}>{nome} <span class="n">{n(id)}</span></button>
      {/each}
    </div>

    {#if lista.length}
      <div class="linha">
        <button type="button" class="botao botao-principal" onclick={() => comecar(montarTreino(lista, respostas, TAMANHO))}>
          {lista.length === 1 ? 'Resolver 1 questão' : `Treinar ${Math.min(TAMANHO, lista.length)}`}
        </button>
        <button type="button" class="botao botao-secundario" aria-expanded={listaAberta} onclick={alternarLista}>{listaAberta ? 'Esconder a lista' : 'Escolher na lista'}</button>
      </div>
    {:else}
      <p class="vazio" role="status">{VAZIO[filtro.situacao]}</p>
    {/if}

    {#if listaAberta && lista.length}
      {#if listaFalhou}<p role="alert">Não foi possível carregar as questões. <button type="button" class="botao botao-secundario" onclick={() => baixar(lista.slice(0, quantas))}>Tentar de novo</button></p>{/if}
      <ul class="lista">
        {#each lista.slice(0, quantas) as i (i.id)}
          <li data-area={area(i.trilha)}>
            <p class="de"><span class="ponto" aria-hidden="true"></span>{titulos[i.modulo]}</p>
            <div class="previa">{#if dados[i.id]}{@html dados[i.id].html.enunciado}{:else if !listaFalhou}Carregando…{/if}</div>
            <button type="button" class="botao botao-secundario" aria-label={`Resolver a questão de ${titulos[i.modulo]}`} onclick={() => comecar([i])}>Resolver</button>
          </li>
        {/each}
      </ul>
      {#if lista.length > quantas}<button type="button" class="botao botao-secundario mais" onclick={maisQuestoes}>Mostrar mais ({lista.length - quantas})</button>{/if}
    {/if}

  {:else if estado === 'carregando'}
    <p role="status">Carregando as questões…</p>

  {:else if estado === 'falhou'}
    <p role="alert">Não foi possível carregar as questões. Confira a conexão.</p>
    <div class="linha">
      <button type="button" class="botao botao-principal" onclick={() => comecar(treino)}>Tentar de novo</button>
      <button type="button" class="botao botao-secundario" onclick={sair}>Voltar</button>
    </div>

  {:else if estado === 'resolver' && atual}
    <div class="passos" aria-hidden="true">
      {#each treino as i, k}<span class:aqui={k === pos} class:certa={resultados[i.id] === true} class:errada={resultados[i.id] === false}></span>{/each}
    </div>
    <p class="de" data-area={area(atual.trilha)}><span class="ponto" aria-hidden="true"></span><a href={link(atual)} target="_blank" rel="noopener">{titulos[atual.modulo]}<span class="so-leitor"> (abre em outra aba)</span></a></p>
    <div class="cartao">
      {#key atual.id}
        <QuestaoInterativa id={atual.id} html={dados[atual.id].html} detalhes={dados[atual.id].detalhes} aoResponder={(c) => (resultados = { ...resultados, [atual.id]: c })} />
      {/key}
      <p class="legenda">{dados[atual.id].legenda}</p>
    </div>
    <div class="linha">
      <button type="button" class={`botao ${atual.id in resultados ? 'botao-principal' : 'botao-secundario'}`} onclick={avancar}>
        {pos + 1 === treino.length ? 'Terminar' : atual.id in resultados ? 'Próxima' : 'Pular'}
      </button>
      <button type="button" class="botao botao-secundario" onclick={sair}>Sair do treino</button>
    </div>

  {:else if estado === 'fim'}
    {#if respondidas}
      <p class="placar"><strong>{certas} de {respondidas}</strong> {respondidas === 1 ? 'certa' : 'certas'} na primeira tentativa{#if respondidas < treino.length}{' '}· {treino.length - respondidas} sem resposta{/if}</p>
    {:else}
      <p class="placar">Nenhuma questão respondida neste treino.</p>
    {/if}
    {#if erradas.length}
      <h3>Para rever</h3>
      <ul class="rever">
        {#each [...new Map(erradas.map((i) => [i.modulo, i])).values()] as i}<li><a href={link(i)}>{titulos[i.modulo]}</a></li>{/each}
      </ul>
    {/if}
    <div class="linha">
      <button type="button" class="botao botao-principal" onclick={sair}>Novo treino</button>
      {#if erradas.length}<button type="button" class="botao botao-secundario" onclick={() => comecar(erradas)}>Refazer os erros</button>{/if}
      <a class="botao botao-secundario" href={`${base}progresso/`}>Ver desempenho</a>
    </div>
  {/if}
</section>

<style>
  .praticar { display: grid; grid-template-columns: minmax(0, 1fr); gap: var(--espaco-3); }
  h2, h3 { margin: 0; scroll-margin-top: calc(var(--espaco-6) + var(--espaco-4)); }
  h2:focus { outline: none; } /* foco só de leitura, dado por código */
  .fichas, .linha { display: flex; flex-wrap: wrap; gap: var(--espaco-2); align-items: center; }
  .fichas button, .situacao button {
    display: inline-flex; align-items: center; gap: var(--espaco-1); min-height: var(--altura-toque); padding: 0 var(--espaco-3);
    border: var(--borda-fina) solid var(--borda); border-radius: var(--raio-pilula); background: var(--superficie); color: var(--texto);
    font: inherit; font-size: var(--tamanho-rotulo); font-weight: 600; cursor: pointer;
  }
  .fichas button[aria-pressed='true'], .situacao button[aria-pressed='true'] { border-color: var(--destaque); background: var(--destaque-suave); color: var(--destaque-texto); }
  @media (max-width: 47.99rem) {
    .desliza { flex-wrap: nowrap; overflow-x: auto; margin-inline: calc(-1 * var(--espaco-3)); padding: var(--espaco-1) var(--espaco-3); scrollbar-width: none; }
    .desliza button { flex: none; }
  }
  .situacao { display: flex; flex-wrap: wrap; gap: var(--espaco-1); padding-top: var(--espaco-2); border-top: var(--borda-fina) solid var(--borda); }
  .n { font-weight: 500; color: var(--texto-secundario); }
  .ponto { width: 0.6rem; height: 0.6rem; border-radius: 50%; background: var(--area, var(--destaque)); flex: none; }
  .vazio { margin: 0; color: var(--texto-secundario); }
  .lista { list-style: none; margin: 0; padding: 0; display: grid; grid-template-columns: minmax(0, 1fr); gap: var(--espaco-2); }
  .lista li, .cartao { display: grid; grid-template-columns: minmax(0, 1fr); gap: var(--espaco-2); justify-items: start; padding: var(--espaco-4); background: var(--superficie); border: var(--borda-fina) solid var(--borda); border-radius: var(--raio-md); }
  .cartao { justify-items: stretch; gap: var(--espaco-3); }
  .cartao p { margin: 0; }
  .de { display: flex; align-items: center; gap: var(--espaco-1); margin: 0; font-size: var(--tamanho-rotulo); color: var(--texto-secundario); }
  .previa { max-width: 100%; max-height: 5lh; overflow: hidden; }
  .mais { justify-self: start; }
  .passos { display: flex; gap: var(--espaco-1); }
  .passos span { flex: 1; height: 0.4rem; border-radius: var(--raio-pilula); background: var(--borda); }
  .passos .aqui { background: var(--texto-secundario); }
  .passos .certa { background: var(--destaque); }
  .passos .errada { background: var(--erro); }
  .placar { margin: 0; font-size: var(--tamanho-h3); }
  .rever { margin: 0; padding-left: var(--espaco-4); }
</style>

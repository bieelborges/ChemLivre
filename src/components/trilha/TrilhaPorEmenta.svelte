<script lang="ts">
  import { onMount } from 'svelte';
  import { sincronizar, sincronizarLogo } from '../../lib/sincronizacao';
  import { temSessaoGuardada } from '../../lib/supabase';
  import { converterTrilhaAntiga, salvarTrilha } from '../../lib/trilhas-salvas';
  import TrilhasSalvas from './TrilhasSalvas.svelte';
  import { casar, extrairProvas, extrairTopicos, montarAgenda, montarTrilha, type Casamento, type ModuloIndexado, type Prova } from '../../lib/trilha-por-ementa';

  type Processo = { id: string; nome: string; trilhas: string[] };
  let { indice, ordem, base, processos = [], nomesTrilhas = {} }: { indice: ModuloIndexado[]; ordem: string[]; base: string; processos?: Processo[]; nomesTrilhas?: Record<string, string> } = $props();

  // Vindo de /processos-seletivos (?processo=pos|euq|concursos): mostra o tipo de seleção e as trilhas que costumam cobri-lo.
  let processo = $state<Processo | null>(null);
  $effect(() => {
    const id = new URLSearchParams(window.location.search).get('processo');
    processo = processos.find((p) => p.id === id) ?? null;
  });

  let versao = $state(0);
  let naoSalvou = $state(false);
  onMount(() => {
    converterTrilhaAntiga();
    versao++;
    if (temSessaoGuardada()) void sincronizar().then(() => versao++);
  });
  let casamentos = $state<Casamento[]>([]);
  let estado = $state<'inicio' | 'lendo' | 'pronto' | 'erro'>('inicio');
  let salvo = $state(false);
  let provas = $state<Prova[]>([]);

  const trilha = $derived(montarTrilha(casamentos, ordem));
  const agenda = $derived(montarAgenda(trilha, provas));
  const dia = (d: string) => new Date(`${d}T12:00:00`).toLocaleDateString('pt-BR', { weekday: 'short', day: '2-digit', month: '2-digit' });
  const semModulo = $derived(casamentos.filter((c) => c.modulos.length === 0).length);

  async function textoDoArquivo(arq: File): Promise<string> {
    if (!/\.pdf$/i.test(arq.name)) return await arq.text();
    const pdfjs = await import('pdfjs-dist');
    const trabalhador = (await import('pdfjs-dist/build/pdf.worker.min.mjs?url')).default;
    pdfjs.GlobalWorkerOptions.workerSrc = trabalhador;
    const doc = await pdfjs.getDocument({ data: new Uint8Array(await arq.arrayBuffer()) }).promise;
    let saida = '';
    for (let i = 1; i <= doc.numPages; i++) {
      const pag = await doc.getPage(i);
      const conteudo = await pag.getTextContent();
      let ultimoY: number | null = null;
      for (const it of conteudo.items as any[]) {
        const y = it.transform?.[5];
        if (ultimoY !== null && y !== undefined && Math.abs(y - ultimoY) > 2) saida += '\n';
        saida += it.str + ' ';
        ultimoY = y ?? ultimoY;
      }
      saida += '\n';
    }
    return saida;
  }

  async function aoEscolher(e: Event) {
    const arq = (e.currentTarget as HTMLInputElement).files?.[0];
    if (!arq) return;
    estado = 'lendo';
    try {
      // O arquivo é lido aqui, no navegador; nada é enviado nem guardado.
      const texto = await textoDoArquivo(arq);
      casamentos = casar(extrairTopicos(texto), indice);
      provas = extrairProvas(texto);
      estado = 'pronto';
      salvo = naoSalvou = false;
    } catch {
      estado = 'erro';
    }
  }

  function remover(i: number) {
    casamentos = casamentos.filter((_, k) => k !== i);
    salvo = false;
  }

  function salvar() {
    if (salvo) return;
    // Nome feito da área com mais módulos: o nome do arquivo poderia trazer dados da pessoa.
    const quantos = (rota: string) => trilha.filter((m) => m.rota === rota).length;
    const [maior, ...resto] = [...new Set(trilha.map((m) => m.rota))].sort((x, y) => quantos(y) - quantos(x));
    const outras = resto.length;
    const nome = `${nomesTrilhas[maior] ?? 'Trilha'}${outras ? ` e mais ${outras}` : ''} · ${new Date().toLocaleDateString('pt-BR')}`;
    salvo = salvarTrilha(nome, trilha.map((m) => m.chave));
    naoSalvou = !salvo;
    versao++;
    sincronizarLogo(500);
  }
</script>

{#if processo}
  <aside class="processo" aria-label={`Processo seletivo: ${processo.nome}`}>
    <p><strong>{processo.nome}.</strong> O edital oficial manda no conteúdo: baixe o PDF dele no site da instituição e envie abaixo. Enquanto isso, estas trilhas costumam cobrir esse tipo de seleção:</p>
    <p>
      {#each processo.trilhas as t, i}
        <a href={`${base}${t}/`}>{nomesTrilhas[t] ?? t}</a>{i < processo.trilhas.length - 1 ? ' · ' : ''}
      {/each}
    </p>
  </aside>
{/if}
<p>
  Escolha o arquivo (PDF ou TXT) da ementa, do plano de ensino ou do edital. Ele é lido neste aparelho e <strong>não é enviado nem guardado</strong>.
  A trilha usa só módulos que já existem no site.
</p>
<label class="botao arquivo">
  Escolher arquivo
  <input type="file" accept=".pdf,.txt,text/plain,application/pdf" onchange={aoEscolher} />
</label>

<TrilhasSalvas modulos={indice} {base} {versao} />

{#if estado === 'lendo'}<p role="status">Lendo o arquivo…</p>{/if}
{#if estado === 'erro'}<p role="alert">Não consegui ler este arquivo. Se o PDF for imagem escaneada, tente um TXT.</p>{/if}

{#if estado === 'pronto'}
  <h2>Sua trilha ({trilha.length} {trilha.length === 1 ? 'módulo' : 'módulos'})</h2>
  {#if trilha.length === 0}
    <p>Nenhum tópico encontrou módulo no site.</p>
  {:else}
    <ol class="trilha">
      {#each trilha as m}
        <li>
          <a href={`${base}${m.rota}/${m.id}`}>{m.titulo}</a>
          {#if !m.disponivel}<span class="legenda"> · em preparação</span>{/if}
          {#if m.obras?.length}
            <span class="obras">Na Biblioteca: {#each m.obras as o, i (o.href)}{i > 0 ? ' · ' : ''}<a href={o.href}>{o.nome}</a>{/each}</span>
          {/if}
        </li>
      {/each}
    </ol>
    <button class="botao botao-secundario" type="button" disabled={salvo} onclick={salvar}>{salvo ? '✓ Trilha salva' : 'Salvar só esta lista de módulos'}</button>
    {#if naoSalvou}<p role="alert">O navegador não deixou guardar a trilha neste aparelho.</p>{/if}
  {/if}

  {#if agenda.length}
    <h2>Agenda até {provas.length === 1 ? 'a prova' : 'as provas'}</h2>
    <p class="legenda">Datas lidas do arquivo: confira com o professor. Os módulos foram divididos por igual entre as provas, na ordem da trilha.</p>
    <ol class="agenda">
      {#each agenda as d (d.data + d.tipo)}
        <li class={d.tipo}>
          <time datetime={d.data}>{dia(d.data)}</time>
          <span>
            <strong>{d.tipo === 'prova' ? d.nome : d.tipo === 'revisar' ? 'Rever' : 'Estudar'}</strong>
            {#each d.modulos as m, i (m.chave)}{i > 0 ? ' · ' : ' '}<a href={`${base}${m.rota}/${m.id}`}>{m.titulo}</a>{/each}
          </span>
        </li>
      {/each}
    </ol>
  {:else if trilha.length}
    <p class="legenda">Nenhuma data de prova futura apareceu no arquivo. Quando houver (por exemplo, “12/03 Prova 1”), a agenda de estudo aparece aqui.</p>
  {/if}

  <h2>Tópicos encontrados</h2>
  <p class="legenda">Confira: remova o que não faz sentido. {semModulo} sem módulo no site.</p>
  <ul class="topicos">
    {#each casamentos as c, i}
      <li>
        <span>{c.topico}</span>
        <span class="destino">
          {#if c.modulos.length}→ {c.modulos.map((m) => m.titulo).join(' · ')}{:else}ainda sem módulo{/if}
        </span>
        <button type="button" class="botao botao-secundario" onclick={() => remover(i)} aria-label={`Remover ${c.topico}`}>Remover</button>
      </li>
    {/each}
  </ul>
{/if}

<style>
  .processo { padding: var(--espaco-3); border: 1px solid var(--borda); border-left: 4px solid var(--destaque); border-radius: var(--raio-md); background: var(--superficie); }
  .processo p { margin: 0 0 var(--espaco-2); }
  .arquivo { position: relative; cursor: pointer; width: fit-content; }
  .arquivo input { position: absolute; inset: 0; opacity: 0; cursor: pointer; }
  .arquivo:focus-within { outline: 3px solid var(--destaque); outline-offset: 2px; }
  .trilha { display: grid; gap: var(--espaco-1); }
  .obras { display: block; font-size: var(--tamanho-rotulo); line-height: 1.9; color: var(--texto-secundario); }
  .agenda { list-style: none; margin: 0; padding: 0; display: grid; gap: var(--espaco-1); }
  .agenda li { display: grid; grid-template-columns: 7.5rem 1fr; gap: var(--espaco-2); padding: var(--espaco-2); border-bottom: 1px solid var(--borda); line-height: 1.9; }
  .agenda time { color: var(--texto-secundario); }
  .agenda .prova { background: var(--destaque-suave); border-radius: var(--raio-sm); }
  .topicos { list-style: none; margin: 0; padding: 0; display: grid; gap: var(--espaco-1); }
  .topicos li { display: grid; grid-template-columns: 1fr 1fr auto; gap: var(--espaco-2); align-items: center; padding-block: var(--espaco-1); border-bottom: 1px solid var(--borda); }
  .destino { color: var(--texto-secundario); }
  @media (max-width: 767px) { .topicos li { grid-template-columns: 1fr; } }
</style>

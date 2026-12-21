<script lang="ts">
  import { casar, extrairTopicos, montarTrilha, type Casamento, type ModuloIndexado } from '../../lib/trilha-por-ementa';

  let { indice, ordem, base }: { indice: ModuloIndexado[]; ordem: string[]; base: string } = $props();

  const CHAVE = 'chemlivre:trilha-ementa';
  let casamentos = $state<Casamento[]>([]);
  let estado = $state<'inicio' | 'lendo' | 'pronto' | 'erro'>('inicio');
  let salvo = $state(false);

  const trilha = $derived(montarTrilha(casamentos, ordem));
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
      casamentos = casar(extrairTopicos(await textoDoArquivo(arq)), indice);
      estado = 'pronto';
      salvo = false;
    } catch {
      estado = 'erro';
    }
  }

  function remover(i: number) {
    casamentos = casamentos.filter((_, k) => k !== i);
  }

  function salvar() {
    try {
      localStorage.setItem(CHAVE, JSON.stringify(trilha.map((m) => m.chave)));
      salvo = true;
    } catch {}
  }
</script>

<p>
  Escolha o arquivo (PDF ou TXT) da ementa, do plano de ensino ou do edital. Ele é lido neste aparelho e <strong>não é enviado nem guardado</strong>.
  A trilha usa só módulos que já existem no site.
</p>
<label class="botao arquivo">
  Escolher arquivo
  <input type="file" accept=".pdf,.txt,text/plain,application/pdf" onchange={aoEscolher} />
</label>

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
        </li>
      {/each}
    </ol>
    <button class="botao botao-secundario" type="button" onclick={salvar}>{salvo ? '✓ Salvo neste aparelho' : 'Salvar só esta lista de módulos'}</button>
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
  .arquivo { position: relative; cursor: pointer; width: fit-content; }
  .arquivo input { position: absolute; inset: 0; opacity: 0; cursor: pointer; }
  .arquivo:focus-within { outline: 3px solid var(--destaque); outline-offset: 2px; }
  .trilha { display: grid; gap: var(--espaco-1); }
  .topicos { list-style: none; margin: 0; padding: 0; display: grid; gap: var(--espaco-1); }
  .topicos li { display: grid; grid-template-columns: 1fr 1fr auto; gap: var(--espaco-2); align-items: center; padding-block: var(--espaco-1); border-bottom: 1px solid var(--borda); }
  .destino { color: var(--texto-secundario); }
  @media (max-width: 767px) { .topicos li { grid-template-columns: 1fr; } }
</style>

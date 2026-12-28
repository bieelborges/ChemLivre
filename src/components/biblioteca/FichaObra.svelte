<!-- FichaObra.svelte — conteúdo da ficha aberta sobre a estante. Só redireciona: o Chem Livre não hospeda arquivos. -->
<script lang="ts" module>
  export interface ModuloSite { numero: number; titulo: string; rota: string }
</script>

<script lang="ts">
  import Capa from './Capa.svelte';
  import { nomeDisciplina, referencia, type ObraEstante } from '../../lib/biblioteca';
  import { IDIOMAS, type Item } from '../../lib/biblioteca-estante';
  import { url } from '../../lib/caminhos';

  let { item, modulos }: { item: Item; modulos: ModuloSite[] } = $props();

  const BU = 'https://pergamum.ufsc.br/pergamum/biblioteca/index.php';
  const loja = (t: string) => `https://www.estantevirtual.com.br/busca?q=${encodeURIComponent(t.slice(0, 120))}`;
  const lugares = (o: ObraEstante) => [
    ...(o.doi ? [{ rotulo: 'Ler no site oficial', href: `https://doi.org/${o.doi}`, principal: true }] : []),
    { rotulo: 'Emprestar na BU/UFSC', href: BU, principal: !o.doi },
    ...(o.tipo !== 'artigo' ? [{ rotulo: 'Comprar na Estante Virtual', href: loja(`${o.titulo} ${o.autores[0].split(',')[0]}`), principal: false }] : []),
  ];
  let destinos = $derived(
    item.tipo === 'trilha' ? lugares(item.obra)
      : item.tipo === 'qmc' ? [
          { rotulo: 'Emprestar na BU/UFSC', href: BU, principal: true },
          { rotulo: 'Comprar na Estante Virtual', href: loja(`${item.titulo} ${item.autorCurto}`), principal: false },
        ] : [],
  );
  let ajuda = $derived.by(() => {
    if (item.tipo !== 'trilha') return [];
    const numeros = item.obra.modulos;
    return modulos.filter((m) => numeros.includes(m.numero));
  });
</script>

{#snippet disciplinas(lista: string[])}
  {#if lista.length}
    <ul class="disciplinas" aria-label="Disciplinas que indicam">
      {#each lista as c (c)}<li>{c}{nomeDisciplina(c) && ` · ${nomeDisciplina(c)}`}</li>{/each}
    </ul>
  {/if}
{/snippet}

<div class="ficha">
  <div class="ficha-capa">
    <div class="ficha-livro">
      <Capa titulo={item.titulo} autor={item.autorCurto} rotulo={item.tipo === 'trilha' && item.obra.tipo !== 'artigo' ? String(item.obra.ano) : item.rotulo} tecido={item.tecido} grande />
    </div>
  </div>
  <div class="texto">
    {#if item.tipo === 'classico'}
      {@const o = item.obra}
      <p class="meta">Nº {o.n} · {o.periodo} · {o.ano}</p>
      <h2 id="titulo-ficha">{o.titulo}</h2>
      <p class="autor">{o.autor} · {o.idioma}</p>
      <blockquote>{o.pergunta}</blockquote>
      <p><span class={['selo', item.leitura]}>{item.estado}</span></p>
      {#if o.observacoes}<p class="obs">{o.observacoes}</p>{/if}
      <a class="abrir" href={url(`/biblioteca/${o.slug}`)}>{item.temTexto ? 'Ler a obra' : 'Ver a página da obra'} →</a>
    {:else if item.tipo === 'trilha'}
      {@const o = item.obra}
      <p class="meta">{item.grupo} · {IDIOMAS[o.idioma] ?? o.idioma}{o.indicado_em > 1 ? ` · indicado em ${o.indicado_em} disciplinas` : ''}</p>
      <h2 id="titulo-ficha">{o.titulo}</h2>
      <p class="autor">{item.autor}</p>
      <p>{o.resumo}</p>
      {#if ajuda.length}
        <p class="obs rotulo">Ajuda nos módulos:</p>
        <ul class="modulos">
          {#each ajuda as m (m.rota)}<li><a href={url(m.rota)}>{m.titulo}</a></li>{/each}
        </ul>
      {/if}
      {@render disciplinas(item.disciplinas)}
      <p class="ref">{referencia(o)}</p>
      {#if o.conferir.length}<p class="obs">A conferir: {o.conferir.join(' ')}</p>{/if}
    {:else}
      {@const o = item.obra}
      <p class="meta">{o.area} · {o.basica ? 'bibliografia básica' : 'bibliografia complementar'}{o.disciplinas.length > 1 ? ` · ${o.disciplinas.length} disciplinas` : ''}</p>
      <h2 id="titulo-ficha">{item.titulo}</h2>
      {#if o.autores}<p class="autor">{o.autores}</p>{/if}
      {#if o.como_consta}<p class="ref">Como consta no programa: {o.como_consta}</p>{/if}
      {@render disciplinas(item.disciplinas)}
      {#if o.ano}<p class="obs">Edição mais recente citada nos programas: {o.ano}.</p>{/if}
      {#if o.a_conferir}<p class="obs">A conferir: {o.a_conferir}</p>{/if}
    {/if}
    {#if destinos.length}
      <div class="destinos">
        {#each destinos as l (l.rotulo)}<a class={['abrir', { secundario: !l.principal }]} href={l.href} target="_blank" rel="noopener">{l.rotulo} ↗</a>{/each}
      </div>
      <p class="obs">{item.tipo === 'qmc' ? 'Fonte: programas das disciplinas do Departamento de Química da UFSC. O Chem Livre não hospeda arquivos.' : 'O Chem Livre não hospeda arquivos: cada botão leva à fonte oficial, à biblioteca ou à livraria.'}</p>
    {/if}
  </div>
</div>

<style>
  .ficha { display: grid; grid-template-columns: 17rem minmax(0, 1fr); }
  .ficha-capa { background: var(--fundo); display: grid; place-items: center; align-content: start; padding: var(--espaco-6) var(--espaco-4); perspective: 900px; border-right: 1px solid var(--borda); }
  .ficha-livro { width: 190px; transform: rotateY(-14deg); }
  .ficha-livro :global(.capa) { box-shadow: -18px 22px 40px -18px rgb(0 0 0 / 0.5); }
  .texto { padding: var(--espaco-5) var(--espaco-4) var(--espaco-4); overflow-wrap: anywhere; }
  .meta { font-size: 0.75rem; font-weight: 600; letter-spacing: 0.12em; text-transform: uppercase; color: var(--destaque-texto); margin: 0; padding-right: var(--espaco-6); }
  h2 { font-family: var(--fonte-titulo); font-weight: 400; font-size: var(--tamanho-h2); line-height: var(--linha-h2); margin: var(--espaco-2) 0 var(--espaco-1); color: var(--texto); }
  .autor { font-family: var(--fonte-titulo); font-style: italic; margin: 0; color: var(--texto-secundario); }
  blockquote { font-family: var(--fonte-titulo); font-style: italic; font-size: var(--tamanho-h3); line-height: 1.5; margin: var(--espaco-4) 0; padding-left: var(--espaco-3); border-left: 2px solid var(--destaque); color: var(--texto); }
  .selo { font-size: var(--tamanho-legenda); padding: 2px 10px; border-radius: var(--raio-pilula); background: var(--fundo); border: 1px solid var(--borda); }
  .selo.ler { background: var(--destaque-suave); color: var(--destaque-texto); border-color: transparent; }
  .selo.espera { background: var(--aviso-suave); color: var(--aviso); border-color: transparent; }
  ul { list-style: none; padding: 0; display: flex; flex-wrap: wrap; gap: 6px; }
  .rotulo { margin-bottom: var(--espaco-1); }
  .modulos { margin-top: 0; }
  .modulos a { display: inline-flex; align-items: center; min-height: var(--altura-toque, 44px); padding: 4px 14px; border-radius: var(--raio-pilula); background: var(--destaque-suave); color: var(--destaque-texto); font-size: var(--tamanho-rotulo); text-decoration: none; }
  .modulos a:hover { text-decoration: underline; }
  .disciplinas li { font-family: var(--fonte-mono); font-size: 0.75rem; padding: 2px 8px; border: 1px solid var(--borda); border-radius: var(--raio-pilula); color: var(--texto-secundario); }
  .ref { font-size: var(--tamanho-legenda); color: var(--texto-secundario); font-family: var(--fonte-mono); }
  .obs { font-size: var(--tamanho-rotulo); color: var(--texto-secundario); }
  .destinos { display: flex; flex-wrap: wrap; gap: var(--espaco-2); margin-top: var(--espaco-3); }
  .abrir { display: inline-flex; align-items: center; min-height: var(--altura-toque, 44px); padding: 0 18px; border-radius: var(--raio-pilula); border: 1px solid var(--destaque); background: var(--destaque); color: var(--destaque-contraste); text-decoration: none; font-weight: 600; }
  .abrir.secundario { background: transparent; color: var(--destaque-texto); }
  @media (max-width: 40rem) {
    .ficha { grid-template-columns: minmax(0, 1fr); }
    .ficha-capa { border-right: 0; border-bottom: 1px solid var(--borda); padding: var(--espaco-4); }
    .ficha-livro { width: 130px; }
  }
</style>

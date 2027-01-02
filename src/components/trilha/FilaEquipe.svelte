<!-- FilaEquipe.svelte — fila de conferência. A página é pública, mas o banco só responde a quem tem papel de equipe. -->
<script lang="ts">
  import { onMount } from 'svelte';
  import type { SupabaseClient } from '@supabase/supabase-js';
  import { experimentoReal, resultado, type Valores } from '../../lib/dados-reais';
  import { supabase, temSessaoGuardada } from '../../lib/supabase';

  interface Item { id: string; titulo: string; grupo: string; href: string; emBreve: boolean }
  interface Conferencia { item: string; situacao: 'conferido' | 'ajustar'; nota: string | null }
  interface Envio { id: string; experimento: string; valores: Valores; semestre: string; credito: string | null }
  let { itens, base }: { itens: Item[]; base: string } = $props();

  const DADOS = 'Dados de estudantes';
  const MOTIVOS = ['Massas incompatíveis com o experimento.', 'Envio repetido.', 'O nome do agradecimento não pode ser publicado.'];
  const grupos = $derived([DADOS, ...new Set(itens.map((i) => i.grupo))]);
  let estado = $state<'abrindo' | 'fechado' | 'pronto' | 'falhou'>('abrindo');
  let cli = $state.raw<SupabaseClient | null>(null);
  let grupo = $state(DADOS);
  let soPendentes = $state(true);
  let feitas = $state<Record<string, Conferencia>>({});
  let envios = $state<Envio[]>([]);
  let recusando = $state<string | null>(null);
  let anotando = $state<string | null>(null);
  let nota = $state('');
  let recado = $state('');
  let ocupado = $state(false);

  const pendentes = (g: string) => (g === DADOS ? envios.length : itens.filter((i) => i.grupo === g && !feitas[i.id]).length);
  const lista = $derived(itens.filter((i) => i.grupo === grupo && (!soPendentes || !feitas[i.id])));
  const ajustes = $derived(itens.filter((i) => feitas[i.id]?.situacao === 'ajustar'));
  const g = (n: number) => `${n.toLocaleString('pt-BR', { maximumFractionDigits: 4 })} g`;

  async function abrir() {
    estado = 'abrindo';
    if (!temSessaoGuardada()) { estado = 'fechado'; return; }
    try {
      cli = await supabase();
      const uid = (await cli?.auth.getSession())?.data.session?.user.id;
      if (!cli || !uid) { estado = 'fechado'; return; }
      const perfil = await cli.from('perfis').select('papel').eq('id', uid).maybeSingle();
      if (perfil.error) throw perfil.error;
      if (perfil.data?.papel !== 'equipe') { estado = 'fechado'; return; }
      const [c, d] = await Promise.all([
        cli.from('conferencias').select('item, situacao, nota'),
        cli.from('dados_experimentos').select('id, experimento, valores, semestre, credito').eq('situacao', 'em-analise').order('enviado_em'),
      ]);
      if (c.error ?? d.error) throw c.error ?? d.error;
      feitas = Object.fromEntries((c.data as Conferencia[]).map((x) => [x.item, x]));
      envios = d.data as Envio[];
      estado = 'pronto';
    } catch (x) {
      console.error('[equipe]', x);
      estado = 'falhou';
    }
  }
  onMount(() => void abrir());

  /** Faz uma gravação por vez e só muda a tela se o banco aceitar. */
  async function gravar(acao: () => PromiseLike<{ error: unknown }>, depois: () => void) {
    if (ocupado) return;
    ocupado = true;
    recado = '';
    try {
      const { error } = await acao();
      if (error) throw error;
      depois();
    } catch (x) {
      console.error('[equipe]', x);
      recado = 'Não deu para gravar. Tente de novo.';
    }
    ocupado = false;
  }

  const julgar = (e: Envio, situacao: 'aprovado' | 'recusado', motivo: string | null = null) =>
    gravar(
      () => cli!.from('dados_experimentos').update({ situacao, motivo, conferido_em: new Date().toISOString() }).eq('id', e.id),
      () => { envios = envios.filter((x) => x.id !== e.id); recusando = null; recado = situacao === 'aprovado' ? 'Aprovado: entra no site na próxima publicação.' : 'Recusado.'; },
    );

  const marcar = (id: string, situacao: Conferencia['situacao'], texto: string | null = null) =>
    gravar(
      () => cli!.from('conferencias').upsert({ item: id, situacao, nota: texto, em: new Date().toISOString() }, { onConflict: 'item' }),
      () => { feitas = { ...feitas, [id]: { item: id, situacao, nota: texto } }; anotando = null; },
    );

  const desfazer = (id: string) =>
    gravar(() => cli!.from('conferencias').delete().eq('item', id), () => { const { [id]: _, ...resto } = feitas; feitas = resto; });

  async function copiarAjustes() {
    const texto = ajustes.map((i) => `- ${i.titulo} (${i.id}): ${feitas[i.id].nota ?? 'sem nota'}`).join('\n');
    try { await navigator.clipboard.writeText(texto); recado = 'Lista de ajustes copiada.'; } catch { recado = 'O navegador não deixou copiar.'; }
  }
</script>

{#if estado === 'abrindo'}
  <p role="status">Abrindo…</p>
{:else if estado === 'fechado'}
  <p>Esta página é da equipe do Chem Livre. <a href={`${base}conta/`}>Entre com uma conta da equipe</a> para ver a fila.</p>
{:else if estado === 'falhou'}
  <p role="alert">Não deu para abrir a fila agora. <button type="button" class="botao botao-secundario" onclick={abrir}>Tentar de novo</button></p>
{:else}
  <div class="fichas" role="group" aria-label="O que conferir">
    {#each grupos as x}<button type="button" aria-pressed={grupo === x} onclick={() => { grupo = x; anotando = recusando = null; }}>{x} <span>{pendentes(x)}</span></button>{/each}
  </div>
  {#if recado}<p role="status">{recado}</p>{/if}

  {#if grupo === DADOS}
    {#if !envios.length}<p>Nenhum envio à espera.</p>{/if}
    <ul>
      {#each envios as e (e.id)}
        {@const exp = experimentoReal(e.experimento)}
        <li>
          <div class="texto"><strong>{exp?.nome ?? e.experimento}</strong> · {e.semestre}<br />
            {#if exp}{exp.partida.rotulo}: {g(e.valores.partida)} · {exp.produto.rotulo}: {g(e.valores.produto)}<br />{exp.resultado}: <strong>{resultado(exp, e.valores).toLocaleString('pt-BR', { maximumFractionDigits: 0 })}%</strong>{:else}{JSON.stringify(e.valores)}{/if}
            {#if e.credito}<br />Agradecimento público: {e.credito}{/if}</div>
          {#if recusando === e.id}
            <div class="acoes" role="group" aria-label="Motivo da recusa">
              {#each MOTIVOS as m}<button type="button" class="botao botao-secundario" disabled={ocupado} onclick={() => julgar(e, 'recusado', m)}>{m}</button>{/each}
              <button type="button" class="botao botao-secundario" onclick={() => (recusando = null)}>Cancelar</button>
            </div>
          {:else}
            <div class="acoes">
              <button type="button" class="botao botao-principal" disabled={ocupado} onclick={() => julgar(e, 'aprovado')}>Aprovar</button>
              <button type="button" class="botao botao-secundario" onclick={() => (recusando = e.id)}>Recusar</button>
            </div>
          {/if}
        </li>
      {/each}
    </ul>
  {:else}
    <div class="acoes">
      <button type="button" class="botao botao-secundario" aria-pressed={!soPendentes} onclick={() => (soPendentes = !soPendentes)}>{soPendentes ? 'Mostrar os já conferidos' : 'Só os que faltam'}</button>
      {#if ajustes.length}<button type="button" class="botao botao-secundario" onclick={copiarAjustes}>Copiar ajustes ({ajustes.length})</button>{/if}
    </div>
    {#if !lista.length}<p>Tudo conferido aqui.</p>{/if}
    <ul>
      {#each lista as i (i.id)}
        {@const f = feitas[i.id]}
        <li>
          <div class="texto"><a href={i.href} target="_blank" rel="noopener">{i.titulo}<span class="so-leitor"> (abre em outra aba)</span></a>{#if i.emBreve}{' '}<span class="etiqueta">em breve</span>{/if}
            {#if f}<br />{f.situacao === 'conferido' ? '✓ Conferido' : 'Precisa de ajuste'}{f.nota ? `: ${f.nota}` : ''}{/if}</div>
          {#if anotando === i.id}
            <form onsubmit={(ev) => { ev.preventDefault(); void marcar(i.id, 'ajustar', nota.trim() || null); }}>
              <label for={`nota-${i.id}`}>O que precisa mudar?</label>
              <textarea id={`nota-${i.id}`} rows="3" maxlength="1000" bind:value={nota}></textarea>
              <div class="acoes"><button type="submit" class="botao botao-principal" disabled={ocupado}>Salvar</button>
                <button type="button" class="botao botao-secundario" onclick={() => (anotando = null)}>Cancelar</button></div>
            </form>
          {:else}
            <div class="acoes">
              {#if f?.situacao !== 'conferido'}<button type="button" class="botao botao-secundario" disabled={ocupado} onclick={() => marcar(i.id, 'conferido')}>Conferido</button>{/if}
              <button type="button" class="botao botao-secundario" onclick={() => { nota = f?.nota ?? ''; anotando = i.id; }}>{f?.situacao === 'ajustar' ? 'Mudar nota' : 'Ajustar'}</button>
              {#if f}<button type="button" class="botao botao-secundario" disabled={ocupado} onclick={() => desfazer(i.id)}>Desfazer</button>{/if}
            </div>
          {/if}
        </li>
      {/each}
    </ul>
  {/if}
{/if}

<style>
  p { margin: 0; }
  .fichas, .acoes { display: flex; flex-wrap: wrap; gap: var(--espaco-2); }
  .fichas button { min-height: var(--altura-toque); padding: 0 var(--espaco-3); border: var(--borda-fina) solid var(--borda); border-radius: var(--raio-pilula); background: var(--superficie); color: var(--texto); font: inherit; cursor: pointer; }
  .fichas button[aria-pressed='true'] { border-color: var(--destaque); background: var(--destaque-suave); color: var(--destaque-texto); font-weight: 600; }
  ul { list-style: none; margin: 0; padding: 0; }
  li { display: flex; flex-wrap: wrap; align-items: center; gap: var(--espaco-3); padding: var(--espaco-3) 0; border-bottom: var(--borda-fina) solid var(--borda); }
  .texto { flex: 1 1 18rem; overflow-wrap: anywhere; }
  form { display: grid; gap: var(--espaco-2); flex: 1 1 100%; }
  textarea { padding: var(--espaco-2) var(--espaco-3); border: var(--borda-fina) solid var(--borda); border-radius: var(--raio-md); background: var(--fundo); color: var(--texto); font: inherit; }
  textarea:focus-visible { outline: 2px solid var(--destaque); outline-offset: 2px; }
  .botao[disabled] { opacity: .6; cursor: not-allowed; }
</style>

<!-- PerfilConta.svelte — dentro da conta aberta: nome de exibição, cópia dos dados e, para a equipe, o atalho da fila. -->
<script lang="ts">
  import { onMount } from 'svelte';
  import type { SupabaseClient } from '@supabase/supabase-js';
  import { baixarJson, copiaDosDados } from '../../lib/conta-dados';

  let { cli, uid, email, base, nome = $bindable('') }: { cli: SupabaseClient; uid: string; email: string; base: string; nome?: string } = $props();
  const MAXIMO = 40;
  let digitado = $state('');
  let equipe = $state(false);
  let editando = $state(false);
  let ocupado = $state(false);
  let recado = $state('');

  onMount(async () => {
    const { data } = await cli.from('perfis').select('nome_exibicao, papel').eq('id', uid).maybeSingle();
    nome = data?.nome_exibicao ?? '';
    equipe = data?.papel === 'equipe';
  });

  async function salvarNome(e: SubmitEvent) {
    e.preventDefault();
    if (ocupado) return;
    ocupado = true;
    const novo = digitado.trim().slice(0, MAXIMO);
    const { error } = await cli.from('perfis').update({ nome_exibicao: novo || null }).eq('id', uid);
    ocupado = false;
    recado = error ? 'Não deu para salvar o nome agora. Tente de novo.' : novo ? 'Nome salvo.' : 'Nome apagado.';
    if (!error) { nome = novo; editando = false; }
  }

  async function baixar() {
    if (ocupado) return;
    ocupado = true;
    try {
      baixarJson('chem-livre-meus-dados.json', await copiaDosDados(cli, uid, email));
      recado = 'Arquivo baixado.';
    } catch (x) {
      console.error('[conta] cópia dos dados:', x);
      recado = 'Não deu para reunir os dados agora. Tente de novo.';
    }
    ocupado = false;
  }
</script>

{#if editando}
  <form onsubmit={salvarNome}>
    <label for="nome-conta">Como quer ser chamado? <span>Só você e a equipe veem.</span></label>
    <input id="nome-conta" type="text" maxlength={MAXIMO} autocomplete="nickname" bind:value={digitado} />
    <div class="linha">
      <button class="botao botao-principal" type="submit" disabled={ocupado}>Salvar nome</button>
      <button class="botao botao-secundario" type="button" onclick={() => (editando = false)}>Cancelar</button>
    </div>
  </form>
{:else}
  <div class="linha">
    <button class="botao botao-secundario" type="button" onclick={() => { digitado = nome; recado = ''; editando = true; }}>{nome ? 'Mudar nome' : 'Pôr um nome'}</button>
    <button class="botao botao-secundario" type="button" disabled={ocupado} onclick={baixar}>Baixar meus dados</button>
    {#if equipe}<a class="botao botao-secundario" href={`${base}equipe/`}>Fila da equipe</a>{/if}
  </div>
{/if}
{#if recado}<p class="legenda" role="status">{recado}</p>{/if}

<style>
  form { display: grid; gap: var(--espaco-2); }
  label { font-weight: 600; }
  label span { font-weight: 400; color: var(--texto-secundario); }
  input { min-height: var(--altura-toque); padding: 0 var(--espaco-3); border: var(--borda-fina) solid var(--borda); border-radius: var(--raio-md); background: var(--fundo); color: var(--texto); font: inherit; }
  input:focus-visible { outline: 2px solid var(--destaque); outline-offset: 2px; }
  .linha { display: flex; flex-wrap: wrap; gap: var(--espaco-2); }
  .legenda { margin: 0; }
  .botao[disabled] { opacity: .6; cursor: not-allowed; }
</style>

<script lang="ts">
  import { onMount } from 'svelte';
  import { supabase } from '../../lib/supabase';

  let { privacidade }: { privacidade: string } = $props();
  const cli = supabase();
  let email = $state<string | null>(null);
  let digitado = $state('');
  let msg = $state('');
  let confirmando = $state(false);

  onMount(async () => {
    if (!cli) return;
    email = (await cli.auth.getSession()).data.session?.user.email ?? null;
    cli.auth.onAuthStateChange((_e, s) => (email = s?.user.email ?? null));
  });

  async function entrar(e: SubmitEvent) {
    e.preventDefault();
    if (!cli) return;
    const { error } = await cli.auth.signInWithOtp({ email: digitado.trim(), options: { emailRedirectTo: location.href } });
    msg = error ? 'Não foi possível enviar o link. Confira o e-mail e tente de novo.' : 'Enviamos um link de acesso para o seu e-mail.';
  }
  async function sair() {
    await cli?.auth.signOut();
  }
  async function apagar() {
    if (!cli) return;
    const { error } = await cli.rpc('apagar_minha_conta');
    if (error) { msg = 'Não foi possível apagar agora. Tente de novo ou use “Reportar erro”.'; return; }
    await cli.auth.signOut();
    confirmando = false;
    msg = 'Conta e dados apagados.';
  }
</script>

{#if !cli}
  <p>A conta ainda não está ativa. O site funciona normalmente sem ela: seu progresso fica neste aparelho.</p>
{:else if email}
  <p>Você está conectado como <strong>{email}</strong>.</p>
  <div class="linha">
    <button class="botao botao-secundario" type="button" onclick={sair}>Sair</button>
    {#if !confirmando}
      <button class="botao botao-secundario" type="button" onclick={() => (confirmando = true)}>Apagar minha conta e meus dados</button>
    {:else}
      <button class="botao" type="button" onclick={apagar}>Confirmar: apagar tudo, sem volta</button>
      <button class="botao botao-secundario" type="button" onclick={() => (confirmando = false)}>Cancelar</button>
    {/if}
  </div>
{:else}
  <form onsubmit={entrar}>
    <label for="email-conta">E-mail (enviamos um link de acesso, sem senha)</label>
    <input id="email-conta" type="email" required autocomplete="email" bind:value={digitado} />
    <button class="botao" type="submit">Receber link</button>
  </form>
  <p class="legenda">Ao entrar você concorda com o que está em <a href={privacidade}>Privacidade</a>.</p>
{/if}
{#if msg}<p role="status">{msg}</p>{/if}

<style>
  form { display: grid; gap: var(--espaco-2); max-width: 24rem; }
  input { min-height: var(--altura-toque); padding: 0 var(--espaco-2); border: var(--borda-fina) solid var(--borda); border-radius: var(--raio-md); background: var(--superficie); color: var(--texto); }
  .linha { display: flex; gap: var(--espaco-2); flex-wrap: wrap; }
</style>

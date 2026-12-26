<script lang="ts">
  import { onMount, onDestroy } from 'svelte';
  import type { AuthError } from '@supabase/supabase-js';
  import { supabase } from '../../lib/supabase';

  let { privacidade }: { privacidade: string } = $props();
  const cli = supabase();
  const ESPERA = 60;

  type Etapa = 'pedir' | 'enviando' | 'enviado';
  let email = $state<string | null>(null);
  let digitado = $state('');
  let etapa = $state<Etapa>('pedir');
  let erro = $state('');
  let aviso = $state('');
  let confirmando = $state(false);
  let restante = $state(0);
  let relogio: ReturnType<typeof setInterval> | undefined;

  let pararDeOuvir: (() => void) | undefined;

  onMount(async () => {
    if (!cli) return;
    email = (await cli.auth.getSession()).data.session?.user.email ?? null;
    const { data } = cli.auth.onAuthStateChange((_e, s) => (email = s?.user.email ?? null));
    pararDeOuvir = () => data.subscription.unsubscribe();
  });
  onDestroy(() => { clearInterval(relogio); pararDeOuvir?.(); });

  function contar() {
    restante = ESPERA;
    clearInterval(relogio);
    relogio = setInterval(() => { restante -= 1; if (restante <= 0) clearInterval(relogio); }, 1000);
  }

  // Traduz os códigos do Supabase Auth em algo que o estudante entenda.
  function explicar(e: AuthError): string {
    const c = e.code ?? '';
    if (e.status === 429 || c.includes('rate_limit')) return 'Muitos pedidos de link em pouco tempo. Espere alguns minutos e tente de novo.';
    if (c === 'email_address_not_authorized') return 'O envio de e-mails da conta ainda está em configuração e só chega a endereços da equipe. Tente mais tarde.';
    if (c === 'email_address_invalid' || c === 'validation_failed') return 'Esse e-mail parece incompleto. Confira e tente de novo.';
    if (c === 'signup_disabled') return 'Novas contas estão fechadas no momento.';
    return 'Não foi possível enviar o link agora. Tente de novo em instantes.';
  }

  async function entrar(e?: SubmitEvent) {
    e?.preventDefault();
    if (!cli || etapa === 'enviando' || restante > 0) return;
    erro = '';
    etapa = 'enviando';
    const { error } = await cli.auth.signInWithOtp({
      email: digitado.trim(),
      options: { emailRedirectTo: location.origin + location.pathname },
    });
    if (error) {
      console.error('[conta] signInWithOtp:', error.status, error.code, error.message);
      erro = explicar(error);
      etapa = 'pedir';
      return;
    }
    etapa = 'enviado';
    contar();
  }

  function trocarEmail() { etapa = 'pedir'; erro = ''; }
  async function sair() { await cli?.auth.signOut(); aviso = ''; }
  async function apagar() {
    if (!cli) return;
    const { error } = await cli.rpc('apagar_minha_conta');
    if (error) { aviso = 'Não foi possível apagar agora. Tente de novo ou use “Reportar erro” no rodapé.'; return; }
    await cli.auth.signOut();
    confirmando = false;
    aviso = 'Conta e dados apagados.';
  }
</script>

<div class="conta">
  <!-- Ilustração: o mesmo progresso nos dois aparelhos -->
  <figure class="figura" aria-hidden="true">
    <svg viewBox="0 0 320 200" role="presentation">
      <rect x="18" y="40" width="150" height="100" rx="8" class="aparelho" />
      <rect x="6" y="140" width="174" height="10" rx="4" class="aparelho" />
      <rect x="230" y="30" width="72" height="130" rx="12" class="aparelho" />
      <!-- barras de progresso iguais nas duas telas -->
      <rect x="36" y="64" width="114" height="10" rx="5" class="trilho" />
      <rect x="36" y="64" width="76" height="10" rx="5" class="cheio" />
      <rect x="36" y="86" width="114" height="10" rx="5" class="trilho" />
      <rect x="36" y="86" width="40" height="10" rx="5" class="cheio" />
      <rect x="36" y="108" width="114" height="10" rx="5" class="trilho" />
      <rect x="244" y="56" width="44" height="8" rx="4" class="trilho" />
      <rect x="244" y="56" width="29" height="8" rx="4" class="cheio" />
      <rect x="244" y="74" width="44" height="8" rx="4" class="trilho" />
      <rect x="244" y="74" width="15" height="8" rx="4" class="cheio" />
      <rect x="244" y="92" width="44" height="8" rx="4" class="trilho" />
      <!-- frasco -->
      <path d="M258 112 h16 v10 l12 22 a4 4 0 0 1 -4 6 h-32 a4 4 0 0 1 -4 -6 l12 -22 z" class="frasco" />
      <!-- caminho da sincronização -->
      <path id="fio" d="M168 90 C 195 60, 205 60, 230 80" class="fio" />
      <circle r="5" class="pulso"><animateMotion dur="2.4s" repeatCount="indefinite"><mpath href="#fio" /></animateMotion></circle>
    </svg>
    <ul class="vantagens">
      <li>Módulos concluídos e sequência de dias</li>
      <li>No celular, no computador da escola, em casa</li>
      <li>Sem senha: entra por um link no e-mail</li>
    </ul>
  </figure>

  <section class="cartao painel" aria-live="polite">
    {#if !cli}
      <h2>Conta ainda não ativa</h2>
      <p>O site funciona normalmente sem ela: seu progresso fica guardado neste aparelho.</p>
    {:else if email}
      <div class="usuario">
        <span class="inicial" aria-hidden="true">{email[0].toUpperCase()}</span>
        <div>
          <p class="legenda">Conectado como</p>
          <p class="endereco">{email}</p>
        </div>
      </div>
      <p class="legenda">Levar o progresso entre aparelhos ainda está em construção: por enquanto ele fica só neste.</p>
      <div class="linha">
        <button class="botao botao-secundario" type="button" onclick={sair}>Sair</button>
        {#if !confirmando}
          <button class="botao botao-secundario perigo" type="button" onclick={() => (confirmando = true)}>Apagar conta e dados</button>
        {/if}
      </div>
      {#if confirmando}
        <div class="confirmar">
          <p>Isso apaga a conta e todo o progresso guardado nela, sem volta. O progresso deste aparelho continua.</p>
          <div class="linha">
            <button class="botao perigo-cheio" type="button" onclick={apagar}>Apagar tudo</button>
            <button class="botao botao-secundario" type="button" onclick={() => (confirmando = false)}>Cancelar</button>
          </div>
        </div>
      {/if}
    {:else if etapa === 'enviado'}
      <div class="enviado">
        <svg viewBox="0 0 64 48" class="envelope" aria-hidden="true">
          <rect x="2" y="6" width="60" height="40" rx="5" />
          <path d="M4 9 L32 30 L60 9" />
        </svg>
        <h2>Confira seu e-mail</h2>
        <p>Mandamos um link de acesso para <strong>{digitado.trim()}</strong>. Abra-o neste mesmo navegador.</p>
        <p class="legenda">Não chegou em 2 minutos? Olhe a caixa de spam ou promoções. O remetente é o Chem Livre (mail.chemlivre.com.br).</p>
        <div class="linha">
          <button class="botao botao-secundario" type="button" disabled={restante > 0} onclick={() => entrar()}>
            {restante > 0 ? `Reenviar em ${restante} s` : 'Reenviar link'}
          </button>
          <button class="botao botao-secundario" type="button" onclick={trocarEmail}>Usar outro e-mail</button>
        </div>
      </div>
    {:else}
      <h2>Entrar</h2>
      <form onsubmit={entrar}>
        <label for="email-conta">Seu e-mail</label>
        <input id="email-conta" type="email" required autocomplete="email" inputmode="email" placeholder="voce@exemplo.com"
          bind:value={digitado} aria-invalid={erro ? 'true' : undefined} aria-describedby={erro ? 'erro-conta' : undefined} />
        <button class="botao botao-principal" type="submit" disabled={etapa === 'enviando'}>
          {etapa === 'enviando' ? 'Enviando…' : 'Receber link de acesso'}
        </button>
      </form>
      {#if erro}<p id="erro-conta" class="erro" role="alert">{erro}</p>{/if}
      <p class="legenda">Usamos o e-mail só para entrar. Detalhes em <a href={privacidade}>Privacidade</a>.</p>
    {/if}
    {#if aviso}<p role="status" class="aviso">{aviso}</p>{/if}
  </section>
</div>

<style>
  .conta { display: grid; gap: var(--espaco-5); grid-template-columns: 1fr; align-items: center; }
  @media (min-width: 48rem) { .conta { grid-template-columns: 1.1fr 1fr; } }

  .figura { margin: 0; display: grid; gap: var(--espaco-3); order: 2; }
  @media (min-width: 48rem) { .figura { order: 0; } }
  .figura svg { width: 100%; max-width: 26rem; height: auto; max-height: 14rem; }
  .aparelho { fill: var(--superficie); stroke: var(--borda); stroke-width: 2; }
  .trilho { fill: var(--borda); }
  .cheio { fill: var(--destaque); }
  .frasco { fill: var(--destaque-suave); stroke: var(--destaque); stroke-width: 2; }
  .fio { fill: none; stroke: var(--destaque); stroke-width: 2; stroke-dasharray: 4 6; opacity: .6; }
  .pulso { fill: var(--destaque); }
  @media (prefers-reduced-motion: reduce) { .pulso { display: none; } }

  .vantagens { list-style: none; margin: 0; padding: 0; display: grid; gap: var(--espaco-2); color: var(--texto-secundario); }
  .vantagens li { display: flex; gap: var(--espaco-2); align-items: baseline; }
  .vantagens li::before { content: ''; flex: none; width: .5rem; height: .5rem; border-radius: 50%; background: var(--destaque); transform: translateY(-.1rem); }

  .painel { display: grid; gap: var(--espaco-3); padding: var(--espaco-5); max-width: 28rem; width: 100%; }
  .painel h2 { margin: 0; }
  form { display: grid; gap: var(--espaco-2); }
  label { font-weight: 600; }
  input { min-height: var(--altura-toque); padding: 0 var(--espaco-3); border: var(--borda-fina) solid var(--borda); border-radius: var(--raio-md); background: var(--fundo); color: var(--texto); font: inherit; }
  input:focus-visible { outline: 2px solid var(--destaque); outline-offset: 2px; border-color: var(--destaque); }
  input[aria-invalid='true'] { border-color: var(--erro); }
  form .botao { width: 100%; justify-content: center; }
  .botao[disabled] { opacity: .6; cursor: not-allowed; }

  .erro { margin: 0; padding: var(--espaco-2) var(--espaco-3); border-radius: var(--raio-md); background: var(--erro-suave); color: var(--texto); border-left: 4px solid var(--erro); }
  .aviso { margin: 0; padding: var(--espaco-2) var(--espaco-3); border-radius: var(--raio-md); background: var(--aviso-suave); color: var(--texto); }
  .linha { display: flex; gap: var(--espaco-2); flex-wrap: wrap; }

  .enviado { display: grid; gap: var(--espaco-2); justify-items: start; }
  .enviado p { margin: 0; }
  .envelope { width: 4rem; height: auto; fill: var(--destaque-suave); stroke: var(--destaque); stroke-width: 2.5; stroke-linejoin: round; }
  .envelope path { fill: none; }

  .usuario { display: flex; gap: var(--espaco-3); align-items: center; }
  .usuario p { margin: 0; }
  .inicial { display: grid; place-items: center; width: 3rem; height: 3rem; border-radius: 50%; background: var(--destaque); color: var(--destaque-contraste); font-weight: 700; font-size: 1.25rem; }
  .endereco { font-weight: 600; overflow-wrap: anywhere; }
  .perigo { color: var(--erro); border-color: var(--erro); }
  .perigo-cheio { background: var(--erro); border-color: var(--erro); color: var(--destaque-contraste); }
  .confirmar { display: grid; gap: var(--espaco-2); padding: var(--espaco-3); border-radius: var(--raio-md); background: var(--erro-suave); }
  .confirmar p { margin: 0; }
</style>

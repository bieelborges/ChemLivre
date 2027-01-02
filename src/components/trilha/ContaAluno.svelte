<script lang="ts">
  import { onMount, onDestroy, tick } from 'svelte';
  import type { SupabaseClient, User } from '@supabase/supabase-js';
  import PerfilConta from './PerfilConta.svelte';
  import { lerRespostas } from '../../lib/respostas';
  import { lerTrilhas } from '../../lib/trilhas-salvas';
  import { lerDias, lerProgresso, sequenciaDeDias } from '../../lib/progresso';
  import { donoAtual, sairDaConta, sincronizar, soltarDono, type EstadoSinc } from '../../lib/sincronizacao';
  import { contaDisponivel, supabase, temSessaoGuardada } from '../../lib/supabase';

  let { privacidade, progresso, emailPrivado, base, google = false }: { privacidade: string; progresso: string; emailPrivado: string; base: string; google?: boolean } = $props();
  const ligada = contaDisponivel();
  const ESPERA = 60;
  const DIGITOS = 6;
  // No celular, ir ao app de e-mail pode recarregar esta aba: o pedido fica guardado nela por até 1 h (validade do código).
  const CHAVE_PEDIDO = 'chemlivre:pedido-de-codigo';
  const VALIDADE = 3_600_000;

  type Etapa = 'pedir' | 'enviando' | 'enviado';
  let cli = $state.raw<SupabaseClient | null>(null);
  let nome = $state('');
  let questoes = $state(0);
  let uid = $state<string | null>(null);
  let email = $state('');
  let digitado = $state('');
  let codigo = $state('');
  let etapa = $state<Etapa>('pedir');
  let reenviando = $state(false);
  let conferindo = $state(false);
  let ocupado = $state(false);
  let erro = $state('');
  let aviso = $state('');
  let confirmando = $state(false);
  let restante = $state(0);
  let sinc = $state<EstadoSinc | 'enviando'>('enviando');
  let modulos = $state(0);
  let sequencia = $state(0);
  let temDados = $state(false);
  let deOutraEntrada = $state(false);
  let relogio: ReturnType<typeof setInterval> | undefined;
  let pararDeOuvir: (() => void) | undefined;

  let campoEmail = $state<HTMLInputElement>();
  let campoCodigo = $state<HTMLInputElement>();
  let conectado = $state<HTMLElement>();

  function contarLocal() {
    modulos = lerProgresso().filter((p) => p.concluido).length;
    sequencia = sequenciaDeDias();
    questoes = lerRespostas().log.length;
    temDados = modulos > 0 || questoes > 0 || lerDias().length > 0 || lerTrilhas().length > 0;
    deOutraEntrada = donoAtual() !== null;
  }

  async function levar() {
    sinc = 'enviando';
    sinc = await sincronizar();
    contarLocal();
  }

  function aplicar(u: User | undefined) {
    if (u) email = u.email ?? '';
    if ((u?.id ?? null) === uid) return;
    const entrouAgora = etapa === 'enviado';
    uid = u?.id ?? null;
    confirmando = false;
    nome = '';
    if (!uid) { contarLocal(); return; }
    erro = aviso = codigo = '';
    etapa = 'pedir';
    pararRelogio();
    esquecerPedido();
    if (entrouAgora) void tick().then(() => conectado?.focus());
    // Fora do aviso de sessão: chamar o Supabase dentro dele trava a biblioteca.
    setTimeout(levar, 0);
  }

  async function ligar(): Promise<SupabaseClient | null> {
    if (cli) return cli;
    cli = await supabase();
    if (!cli) return null;
    const { data } = cli.auth.onAuthStateChange((_e, s) => aplicar(s?.user));
    pararDeOuvir = () => data.subscription.unsubscribe();
    return cli;
  }

  onMount(async () => {
    if (!ligada) return;
    contarLocal();
    lembrarPedido();
    const retorno = new URLSearchParams(location.hash.slice(1));
    if (retorno.has('error')) {
      etapa = 'pedir';
      erro = retorno.get('error_code') === 'otp_expired' ? 'Esse link já foi usado ou venceu. Peça outro abaixo.' : 'A entrada não foi concluída. Tente de novo ou use o código por e-mail.';
      history.replaceState(null, '', location.pathname);
      return;
    }
    if (!temSessaoGuardada() && !retorno.has('access_token')) return;
    try {
      aplicar((await (await ligar())?.auth.getSession())?.data.session?.user);
    } catch {
      erro = 'Sem conexão para abrir a sua conta. Seu progresso continua neste aparelho.';
    }
  });
  onDestroy(() => { clearInterval(relogio); pararDeOuvir?.(); });

  function contar(segundos = ESPERA) {
    restante = segundos;
    clearInterval(relogio);
    relogio = setInterval(() => { restante -= 1; if (restante <= 0) clearInterval(relogio); }, 1000);
  }

  function pararRelogio() { restante = 0; clearInterval(relogio); }

  function guardarPedido() {
    try { sessionStorage.setItem(CHAVE_PEDIDO, JSON.stringify({ email: digitado.trim(), em: Date.now() })); } catch { /* segue sem guardar */ }
  }
  function esquecerPedido() {
    try { sessionStorage.removeItem(CHAVE_PEDIDO); } catch { /* nada a limpar */ }
  }
  function lembrarPedido() {
    try {
      const p = JSON.parse(sessionStorage.getItem(CHAVE_PEDIDO) ?? 'null');
      const idade = Date.now() - p?.em;
      if (typeof p?.email !== 'string' || !(idade < VALIDADE)) return;
      digitado = p.email;
      etapa = 'enviado';
      const falta = ESPERA - Math.floor(idade / 1000);
      if (falta > 0) contar(falta);
    } catch { /* pedido ilegível: começa do início */ }
  }

  // Traduz os erros do Supabase Auth em algo que o estudante entenda.
  function explicar(e: unknown, acao: 'pedir' | 'conferir'): string {
    const { status, code, name } = (e ?? {}) as { status?: number; code?: string; name?: string };
    const c = code ?? '';
    if (status === 429 || c.includes('rate_limit')) return 'Muitas tentativas em pouco tempo. Espere alguns minutos e tente de novo.';
    if (c === 'otp_expired' || (acao === 'conferir' && (status === 403 || c === 'validation_failed')))
      return 'Código errado ou vencido. Confira os números do e-mail mais recente ou peça outro.';
    if (c === 'email_address_not_authorized') return 'O envio de e-mails da conta ainda está em configuração e só chega a endereços da equipe. Tente mais tarde.';
    if (c === 'email_address_invalid' || c === 'validation_failed') return 'Esse e-mail parece incompleto. Confira e tente de novo.';
    if (c === 'signup_disabled' || c === 'otp_disabled') return 'Novas contas estão fechadas no momento.';
    if (!status || name === 'AuthRetryableFetchError') return 'Sem conexão com a conta agora. Confira a internet e tente de novo.';
    return acao === 'pedir' ? 'Não foi possível enviar o e-mail agora. Tente de novo em instantes.' : 'Não foi possível conferir o código agora. Tente de novo em instantes.';
  }

  async function pedir(e?: SubmitEvent) {
    e?.preventDefault();
    if (etapa === 'enviando' || reenviando || restante > 0) return;
    const reenvio = etapa === 'enviado';
    erro = aviso = '';
    if (reenvio) reenviando = true;
    else etapa = 'enviando';
    let falha: unknown;
    try {
      const c = await ligar();
      if (!c) return;
      falha = (await c.auth.signInWithOtp({
        email: digitado.trim(),
        options: { emailRedirectTo: location.origin + location.pathname },
      })).error;
    } catch (x) {
      falha = x ?? new Error('falhou');
    }
    reenviando = false;
    if (falha) {
      console.error('[conta] pedido de código:', falha);
      erro = explicar(falha, 'pedir');
      etapa = reenvio ? 'enviado' : 'pedir';
      return;
    }
    etapa = 'enviado';
    codigo = '';
    guardarPedido();
    contar();
    if (reenvio) aviso = 'Enviamos outro e-mail. Use o código mais recente.';
    await tick();
    campoCodigo?.focus();
  }

  async function entrarComGoogle() {
    erro = aviso = '';
    try {
      const c = await ligar();
      const r = await c?.auth.signInWithOAuth({ provider: 'google', options: { redirectTo: location.origin + location.pathname, queryParams: { prompt: 'select_account' } } });
      if (r?.error) throw r.error;
    } catch (x) {
      console.error('[conta] google:', x);
      erro = 'Não deu para abrir a entrada do Google agora. Use o código por e-mail.';
    }
  }

  // Aceita colar "123 456": fica só com os números.
  function aoDigitar(e: Event & { currentTarget: HTMLInputElement }) {
    codigo = e.currentTarget.value.replace(/\D/g, '').slice(0, DIGITOS);
    e.currentTarget.value = codigo;
    erro = '';
  }

  async function conferir(e: SubmitEvent) {
    e.preventDefault();
    if (conferindo) return;
    aviso = '';
    if (codigo.length !== DIGITOS) {
      erro = `O código tem ${DIGITOS} números.`;
      campoCodigo?.focus();
      return;
    }
    erro = '';
    conferindo = true;
    let falha: unknown;
    try {
      const c = await ligar();
      const r = await c?.auth.verifyOtp({ email: digitado.trim(), token: codigo, type: 'email' });
      falha = r?.error;
      if (!falha) aplicar(r?.data.user ?? undefined);
    } catch (x) {
      falha = x ?? new Error('falhou');
    }
    conferindo = false;
    if (falha) {
      console.error('[conta] código:', falha);
      erro = explicar(falha, 'conferir');
      await tick();
      campoCodigo?.select();
    }
  }

  async function trocarEmail() {
    etapa = 'pedir';
    erro = aviso = codigo = '';
    pararRelogio();
    esquecerPedido();
    await tick();
    campoEmail?.focus();
  }

  async function sair() {
    if (!cli || !uid || ocupado) return;
    ocupado = true;
    let saiu = false;
    try { saiu = await sairDaConta(cli, uid); } catch (x) { console.error('[conta] sair:', x); }
    ocupado = false;
    if (!saiu) { aviso = 'Não deu para sair agora. Confira a internet e tente de novo.'; return; }
    aplicar(undefined);
    contarLocal();
    aviso = 'Você saiu. Seu progresso volta a aparecer aqui quando você entrar de novo.';
  }

  async function apagar() {
    if (!cli || !uid || ocupado) return;
    ocupado = true;
    const quem = uid;
    let falha: unknown;
    try { falha = (await cli.rpc('apagar_minha_conta')).error; } catch (x) { falha = x ?? new Error('falhou'); }
    if (falha) {
      ocupado = false;
      aviso = `Não foi possível apagar agora. Tente de novo ou escreva para ${emailPrivado}.`;
      return;
    }
    soltarDono(quem);
    try { await cli.auth.signOut({ scope: 'local' }); } catch { /* a conta já não existe */ }
    ocupado = false;
    aplicar(undefined);
    contarLocal();
    aviso = 'Conta e dados apagados. O progresso deste aparelho continua aqui.';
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
      <li>Módulos, questões, trilhas salvas e sequência de dias</li>
      <li>No celular, no computador da escola, em casa</li>
      <li>Sem senha: entra com um código ou link do e-mail</li>
    </ul>
  </figure>

  <section class="cartao painel" aria-label="Conta">
    {#if !ligada}
      <h2>Conta ainda não ativa</h2>
      <p>O site funciona normalmente sem ela: seu progresso fica guardado neste aparelho.</p>
    {:else if uid}
      <div class="usuario">
        <span class="inicial" aria-hidden="true">{(nome[0] ?? email[0] ?? '?').toUpperCase()}</span>
        <div tabindex="-1" bind:this={conectado}>
          <p class="legenda">{nome ? `Olá, ${nome}` : 'Conectado como'}</p>
          <p class="endereco">{email}</p>
        </div>
      </div>
      <ul class="resumo" aria-label="Seu progresso">
        <li><strong>{modulos}</strong> {modulos === 1 ? 'módulo estudado' : 'módulos estudados'}</li>
        <li><strong>{questoes}</strong> {questoes === 1 ? 'questão respondida' : 'questões respondidas'}</li>
        <li><strong>{sequencia}</strong> {sequencia === 1 ? 'dia seguido' : 'dias seguidos'}</li>
      </ul>
      <p class="legenda" role="status">
        {#if sinc === 'enviando'}Sincronizando…
        {:else if sinc === 'ok'}Tudo sincronizado com a sua conta.
        {:else}Parte do progresso ainda não chegou à conta. Ele está guardado neste aparelho e vai na próxima visita.{/if}
      </p>
      <div class="linha">
        <a class="botao botao-principal" href={progresso}>Ver meu progresso</a>
        {#if sinc === 'parcial' || sinc === 'falhou'}
          <button class="botao botao-secundario" type="button" onclick={levar}>Tentar de novo</button>
        {/if}
        <button class="botao botao-secundario" type="button" disabled={ocupado} onclick={sair}>Sair</button>
        {#if !confirmando}
          <button class="botao botao-secundario perigo" type="button" onclick={() => (confirmando = true)}>Apagar conta e dados</button>
        {/if}
      </div>
      {#if cli}{#key uid}<PerfilConta {cli} {uid} {email} {base} bind:nome />{/key}{/if}
      {#if confirmando}
        <div class="confirmar">
          <p>Isso apaga a conta e tudo o que está guardado nela, inclusive dados de experimentos que você enviou, sem volta. O progresso deste aparelho continua.</p>
          <div class="linha">
            <button class="botao perigo-cheio" type="button" disabled={ocupado} onclick={apagar}>Apagar tudo</button>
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
        <p id="ajuda-codigo">Mandamos um código para <strong>{digitado.trim()}</strong>. Digite os {DIGITOS} números aqui ou abra o link do e-mail neste navegador.</p>
        <form onsubmit={conferir} novalidate>
          <label for="codigo-conta">Código de {DIGITOS} números</label>
          <input id="codigo-conta" class="codigo" type="text" inputmode="numeric" autocomplete="one-time-code" pattern="[0-9]*" placeholder="000000"
            bind:this={campoCodigo} value={codigo} oninput={aoDigitar}
            aria-invalid={erro ? 'true' : undefined} aria-describedby={erro ? 'erro-codigo ajuda-codigo' : 'ajuda-codigo'} />
          {#if erro}<p id="erro-codigo" class="erro" role="alert">{erro}</p>{/if}
          <button class="botao botao-principal" type="submit" disabled={conferindo}>{conferindo ? 'Conferindo…' : 'Entrar'}</button>
        </form>
        <p class="legenda">Não chegou em 2 minutos? Olhe a caixa de spam ou promoções. O remetente é o Chem Livre (mail.chemlivre.com.br).</p>
        <div class="linha">
          <button class="botao botao-secundario" type="button" disabled={restante > 0 || reenviando} onclick={() => pedir()}>
            {restante > 0 ? `Reenviar em ${restante} s` : 'Reenviar e-mail'}
          </button>
          <button class="botao botao-secundario" type="button" onclick={trocarEmail}>Usar outro e-mail</button>
        </div>
      </div>
    {:else}
      <h2>Entrar</h2>
      <form onsubmit={pedir}>
        <label for="email-conta">Seu e-mail</label>
        <input id="email-conta" type="email" required autocomplete="email" inputmode="email" placeholder="voce@exemplo.com"
          bind:this={campoEmail} bind:value={digitado} aria-invalid={erro ? 'true' : undefined} aria-describedby={erro ? 'erro-conta' : undefined} />
        <button class="botao botao-principal" type="submit" disabled={etapa === 'enviando'}>
          {etapa === 'enviando' ? 'Enviando…' : 'Receber código por e-mail'}
        </button>
      </form>
      {#if google}<button class="botao botao-secundario" type="button" onclick={entrarComGoogle}>Entrar com Google</button>{/if}
      {#if erro}<p id="erro-conta" class="erro" role="alert">{erro}</p>{/if}
      {#if deOutraEntrada}
        <p class="legenda">O progresso deste aparelho é de uma conta que já entrou aqui. Entre com ela para continuar; com outra conta, os dois ficam separados.</p>
      {:else if temDados}
        <p class="legenda">Ao entrar, o progresso deste aparelho ({modulos} {modulos === 1 ? 'módulo' : 'módulos'}) passa para a sua conta. Aparelho de outra pessoa? Entre pelo seu.</p>
      {/if}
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

  .codigo { font-size: var(--tamanho-h3); font-variant-numeric: tabular-nums; letter-spacing: .35em; }
  .enviado form { width: 100%; }
  .resumo { list-style: none; margin: 0; padding: 0; display: flex; flex-wrap: wrap; gap: var(--espaco-2) var(--espaco-4); }
  .resumo strong { font-size: var(--tamanho-h3); }
  .painel .legenda { margin: 0; }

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

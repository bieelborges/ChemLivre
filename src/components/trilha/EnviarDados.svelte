<!-- EnviarDados.svelte — envio das massas medidas num experimento real. Pede conta; nada aparece no site antes da conferência. -->
<script lang="ts">
  import { onMount } from 'svelte';
  import type { SupabaseClient } from '@supabase/supabase-js';
  import { EXPERIMENTOS, experimentoReal, lerNumero, problema, resultado, semestres, type Valores } from '../../lib/dados-reais';
  import { contaDisponivel, supabase, temSessaoGuardada } from '../../lib/supabase';

  let { base }: { base: string } = $props();
  interface Envio { id: string; experimento: string; valores: Valores; semestre: string; situacao: string; motivo: string | null }
  const SITUACAO: Record<string, string> = { 'em-analise': 'Em análise', aprovado: 'Aprovado', recusado: 'Não publicado' };
  const opcoes = semestres();

  let estado = $state<'abrindo' | 'sem-conta' | 'pronto' | 'falhou'>('abrindo');
  let cli = $state.raw<SupabaseClient | null>(null);
  let slug = $state(EXPERIMENTOS[0].slug);
  let textos = $state<Record<string, string>>({ partida: '', produto: '' });
  let semestre = $state(opcoes[0]);
  let credito = $state('');
  let aceito = $state(false);
  let erro = $state('');
  let recado = $state('');
  let ocupado = $state(false);
  let envios = $state<Envio[]>([]);

  const e = $derived(experimentoReal(slug)!);
  const valores = $derived({ partida: lerNumero(textos.partida), produto: lerNumero(textos.produto) });
  const previa = $derived(problema(e, valores) ? null : resultado(e, valores as Valores));
  const pct = (n: number) => `${n.toLocaleString('pt-BR', { maximumFractionDigits: 0 })}%`;
  const g = (n: number) => `${n.toLocaleString('pt-BR', { maximumFractionDigits: 4 })} g`;

  async function carregar() {
    const uid = (await cli!.auth.getSession()).data.session?.user.id;
    if (!uid) { estado = 'sem-conta'; return; }
    const { data, error } = await cli!.from('dados_experimentos').select('id, experimento, valores, semestre, situacao, motivo').eq('user_id', uid).order('enviado_em', { ascending: false });
    if (error) throw error;
    envios = data;
    estado = 'pronto';
  }

  async function abrir() {
    estado = 'abrindo';
    if (!contaDisponivel() || !temSessaoGuardada()) { estado = 'sem-conta'; return; }
    try {
      cli = await supabase();
      await carregar();
    } catch (x) {
      console.error('[dados reais] abrir:', x);
      estado = 'falhou';
    }
  }

  onMount(() => {
    const pedido = new URLSearchParams(location.search).get('experimento');
    if (pedido && experimentoReal(pedido)) slug = pedido;
    void abrir();
  });

  async function enviar(ev: SubmitEvent) {
    ev.preventDefault();
    if (ocupado || !cli) return;
    recado = '';
    erro = problema(e, valores) ?? (aceito ? '' : 'Marque a autorização para enviar.');
    if (erro) return;
    ocupado = true;
    const { error } = await cli.from('dados_experimentos').insert({ experimento: slug, valores, semestre, credito: credito.trim() || null, consentimento: true });
    if (error) {
      console.error('[dados reais] envio:', error);
      erro = error.code === '42501' ? 'Você já tem muitos envios em análise. Espere a conferência deles.' : 'Não deu para enviar agora. Tente de novo em instantes.';
    } else {
      textos = { partida: '', produto: '' };
      aceito = false;
      recado = 'Recebido. Depois da conferência, o resultado entra na página do experimento.';
      try { await carregar(); } catch { /* o envio já foi; a lista atualiza na próxima visita */ }
    }
    ocupado = false;
  }

  async function retirar(id: string) {
    if (ocupado || !cli) return;
    ocupado = true;
    const { error } = await cli.from('dados_experimentos').delete().eq('id', id);
    if (error) recado = 'Não deu para retirar agora. Tente de novo.';
    else { envios = envios.filter((x) => x.id !== id); recado = 'Envio retirado.'; }
    ocupado = false;
  }
</script>

<div class="fichas" role="group" aria-label="Experimento">
  {#each EXPERIMENTOS as x}
    <button type="button" aria-pressed={slug === x.slug} onclick={() => { slug = x.slug; erro = ''; }}>{x.nome}</button>
  {/each}
</div>

{#if estado === 'abrindo'}
  <p role="status">Abrindo…</p>
{:else if estado === 'falhou'}
  <p role="alert">Não deu para falar com a conta agora. <button type="button" class="botao botao-secundario" onclick={abrir}>Tentar de novo</button></p>
{:else if estado === 'sem-conta'}
  <div class="cartao">
    <p>Para enviar, entre na sua conta. Assim você acompanha a conferência e pode retirar os dados quando quiser.</p>
    <a class="botao botao-principal" href={`${base}conta/`}>Entrar</a>
  </div>
{:else}
  <form class="cartao" onsubmit={enviar} novalidate>
    <div class="balancas">
      {#each [e.partida, e.produto] as c (c.id)}
        <label>
          <span>{c.rotulo}</span>
          <span class="visor"><input type="text" inputmode="decimal" autocomplete="off" placeholder="0,000" bind:value={textos[c.id]} oninput={() => (erro = '')} /> g</span>
        </label>
      {/each}
    </div>
    <p class="previa" aria-live="polite">{#if previa !== null}{e.resultado}: <strong>{pct(previa)}</strong>{#if previa > 100}{' '}· acima de 100%, em geral, é produto úmido ou impuro; pode enviar assim mesmo{/if}{:else}<span>{e.resultado}: {e.conta}.</span>{/if}</p>

    <fieldset>
      <legend>Quando você fez</legend>
      <div class="fichas">{#each opcoes as s}<button type="button" aria-pressed={semestre === s} onclick={() => (semestre = s)}>{s}</button>{/each}</div>
    </fieldset>

    <label class="credito"><span>Nome para o agradecimento <em>(opcional, fica público)</em></span>
      <input type="text" maxlength="60" autocomplete="off" bind:value={credito} /></label>

    <label class="aceite"><input type="checkbox" bind:checked={aceito} onchange={() => (erro = '')} />
      <span>Eu medi estes valores e autorizo o Chem Livre a publicá-los sob a licença <a href="https://creativecommons.org/licenses/by/4.0/deed.pt-br" target="_blank" rel="noopener">CC BY 4.0</a>.</span></label>

    {#if erro}<p class="erro" role="alert">{erro}</p>{/if}
    <button class="botao botao-principal" type="submit" disabled={ocupado}>{ocupado ? 'Enviando…' : 'Enviar'}</button>
  </form>

  {#if recado}<p role="status">{recado}</p>{/if}
  {#if envios.length}
    <h2>Seus envios</h2>
    <ul class="envios">
      {#each envios as x (x.id)}
        {@const exp = experimentoReal(x.experimento)}
        <li>
          <div><strong>{exp?.nome ?? x.experimento}</strong> · {x.semestre}<br />
            {#if exp}{g(x.valores.partida)} → {g(x.valores.produto)} ({pct(resultado(exp, x.valores))}){/if}
            {#if x.motivo}<br />{x.motivo}{/if}</div>
          <span class="etiqueta">{SITUACAO[x.situacao]}</span>
          <button type="button" class="botao botao-secundario" disabled={ocupado} aria-label={`Retirar o envio de ${exp?.nome ?? x.experimento}, ${x.semestre}`} onclick={() => retirar(x.id)}>Retirar</button>
        </li>
      {/each}
    </ul>
  {/if}
{/if}

<style>
  p, h2 { margin: 0; }
  .fichas { display: flex; flex-wrap: wrap; gap: var(--espaco-2); }
  .fichas button { min-height: var(--altura-toque); padding: 0 var(--espaco-3); border: var(--borda-fina) solid var(--borda); border-radius: var(--raio-pilula); background: var(--superficie); color: var(--texto); font: inherit; cursor: pointer; }
  .fichas button[aria-pressed='true'] { border-color: var(--destaque); background: var(--destaque-suave); color: var(--destaque-texto); font-weight: 600; }
  .cartao { display: grid; gap: var(--espaco-4); justify-items: start; padding: var(--espaco-4); background: var(--superficie); border: var(--borda-fina) solid var(--borda); border-radius: var(--raio-md); }
  .balancas { display: grid; gap: var(--espaco-3); grid-template-columns: repeat(auto-fit, minmax(min(100%, 14rem), 1fr)); width: 100%; }
  .balancas label, .credito { display: grid; gap: var(--espaco-1); align-content: end; }
  .visor { display: flex; align-items: center; gap: var(--espaco-2); padding: var(--espaco-2) var(--espaco-3); background: var(--fundo); border: var(--borda-fina) solid var(--borda); border-radius: var(--raio-md); font-size: var(--tamanho-h2); font-variant-numeric: tabular-nums; }
  .visor:focus-within, .credito input:focus-visible { outline: 2px solid var(--destaque); outline-offset: 2px; }
  .visor input { width: 100%; min-width: 0; border: 0; outline: 0; background: none; color: var(--texto); font: inherit; text-align: right; }
  .previa span, em { color: var(--texto-secundario); font-style: normal; }
  fieldset { border: 0; margin: 0; padding: 0; display: grid; gap: var(--espaco-2); }
  legend { padding: 0; margin-bottom: var(--espaco-2); }
  .credito { width: 100%; max-width: 24rem; }
  .credito input { min-height: var(--altura-toque); padding: 0 var(--espaco-3); border: var(--borda-fina) solid var(--borda); border-radius: var(--raio-md); background: var(--fundo); color: var(--texto); font: inherit; }
  .aceite { display: flex; gap: var(--espaco-3); align-items: start; max-width: var(--largura-leitura); padding-block: var(--espaco-2); }
  .aceite input { flex: none; width: 1.5rem; height: 1.5rem; margin: 0; accent-color: var(--destaque); }
  .erro { padding: var(--espaco-2) var(--espaco-3); border-radius: var(--raio-md); background: var(--erro-suave); border-left: 4px solid var(--erro); }
  .envios { list-style: none; margin: 0; padding: 0; display: grid; gap: var(--espaco-2); }
  .envios li { display: flex; flex-wrap: wrap; align-items: center; gap: var(--espaco-3); padding: var(--espaco-3) 0; border-bottom: var(--borda-fina) solid var(--borda); }
  .envios li div { flex: 1 1 14rem; }
  .botao[disabled] { opacity: .6; cursor: not-allowed; }
</style>

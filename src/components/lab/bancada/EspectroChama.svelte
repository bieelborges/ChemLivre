<script lang="ts">
  // EspectroChama.svelte — o que se vê na ocular: a tira da chama com um fio de medida que se arrasta e, embaixo, os padrões.
  // Nos desafios, os padrões são tocáveis: toca-se no que casa.
  import FaixaEspectro from './FaixaEspectro.svelte';
  import { fmt } from '../../../lab/formato';
  import { ELEMENTOS, composicao, energiaFoton, picos } from '../../../lab/modelos/espectro-chama';
  import { nomeDe, type BancadaChama, type Incognita } from '../../../lab/motor/teste-de-chama.svelte';
  let { b, alvo = null, padroes = true }: { b: BancadaChama; alvo?: Incognita | null; padroes?: boolean } = $props();
  const ps = $derived(b.espectro ? picos(b.emite) : []);
  const a = $derived(b.dominante);
  const nm = $derived((a && b.leituras[a]) || 589);
  const pct = $derived(((nm - 395) / 385) * 100);
  const marcas = [400, 500, 600, 700];
  let tira = $state<HTMLDivElement>();
  let ativo = false;
  /** o fio de medida gruda na linha ou no pico mais perto */
  function por(v: number) {
    const lim = Math.min(778, Math.max(397, v)), p = ps.filter((q) => q.I > 0).map((q) => q.nm).sort((x, y) => Math.abs(x - lim) - Math.abs(y - lim))[0];
    b.ler(p && Math.abs(p - lim) < 3 ? p : Math.round(lim));
  }
  const doPonteiro = (e: PointerEvent) => { if (!tira) return; const r = tira.getBoundingClientRect(); por(395 + ((e.clientX - r.left) / r.width) * 385); };
  const tecla = (e: KeyboardEvent) => { const d = { ArrowRight: 4, ArrowUp: 4, ArrowLeft: -4, ArrowDown: -4, PageUp: 20, PageDown: -20 }[e.key]; if (d) { e.preventDefault(); por(nm + d); } };
  const certo = (id: string) => !!alvo && !!b.respostas[alvo]?.includes(id as never);
  const estado = $derived(!b.gas ? 'Bico apagado.' : !b.espectro ? (b.vidro && padroes ? 'Padrões vistos pelo vidro azul.' : 'Espectroscópio de lado.') : !b.azul ? 'Arco-íris inteiro: é a fuligem quente.' : a ? `${nomeDe(a).replace('amostra', 'Amostra')}${b.suja ? ' e resto' : ''}` : b.suja && b.lugar === 'chama' ? 'Sem amostra, mas há linha: resto no fio.' : 'Chama vazia: nenhuma linha.');
</script>

<div class="esp">
  <p class="legenda linha"><span>{estado}</span>{#if a && b.espectro}<b class="mono">{fmt(nm, nm % 1 ? 1 : 0)} nm · {fmt(energiaFoton(nm).eV, 2)} eV</b>{/if}</p>
  {#if b.espectro || !padroes}
  <!-- svelte-ignore a11y_no_noninteractive_tabindex -->
  <div class="tira" bind:this={tira} role={a && b.espectro ? 'slider' : undefined} tabindex={a && b.espectro ? 0 : undefined} aria-label="Fio de medida" aria-valuemin={397} aria-valuemax={778} aria-valuenow={Math.round(nm)} aria-valuetext={`${fmt(nm, 0)} nanômetros`}
    onkeydown={tecla} onpointerdown={(e) => { if (!a || !b.espectro) return; ativo = true; tira?.setPointerCapture(e.pointerId); doPonteiro(e); }} onpointermove={(e) => ativo && doPonteiro(e)} onpointerup={() => (ativo = false)} onpointercancel={() => (ativo = false)}>
    <FaixaEspectro {ps} vidro={b.vidro} continuo={b.espectro && b.gas && !b.azul} rotulo="Espectro da chama agora" />
    {#if a && b.espectro}<span class="fio" style={`left:${pct}%`}></span>{/if}
  </div>
  <div class="escala" aria-hidden="true">{#each marcas as m}<span style={`left:${((m - 395) / 385) * 100}%`}>{m}</span>{/each}</div>
  {/if}
  {#if padroes}
    <div class="lista-p" role="group" aria-label={alvo ? `Padrões: toque no que casa com a amostra ${alvo}` : 'Padrões'}>
      {#each ELEMENTOS as e}
        <button type="button" class:certo={certo(e.id)} disabled={!alvo || certo(e.id)} aria-label={`${e.nome}${certo(e.id) ? ', marcado' : ''}`} onclick={() => alvo && b.casar(alvo, e.id)}><b>{e.simbolo}{certo(e.id) ? ' ✓' : ''}</b><FaixaEspectro ps={picos(composicao(e.id))} vidro={b.vidro} alto={15} rotulo={`Espectro de ${e.nome}`} /></button>
      {/each}
    </div>
  {/if}
</div>

<style>
  .esp { display: grid; grid-template-columns: minmax(0, 1fr); gap: 3px; } .esp p { margin: 0; }
  .tira { position: relative; touch-action: none; cursor: ew-resize; margin-left: 2.6rem; }
  .fio { position: absolute; top: -3px; bottom: -3px; width: 2px; margin-left: -1px; background: #ffffff; outline: 1px solid #1d2430; pointer-events: none; } .fio::after { content: ''; position: absolute; left: -6px; bottom: -8px; width: 14px; height: 10px; border-radius: 4px; background: var(--destaque); }
  .escala { position: relative; height: 1.1rem; margin-left: 2.6rem; font-size: 0.72rem; color: var(--texto-secundario); } .escala span { position: absolute; transform: translateX(-50%); } .escala span:first-child { transform: none; }
  .linha { display: flex; flex-wrap: wrap; justify-content: space-between; gap: 0 8px; } .linha b { color: var(--texto); white-space: nowrap; }
  .lista-p { display: grid; gap: 1px; }
  .lista-p button { display: grid; grid-template-columns: 2.3rem minmax(0, 1fr); gap: 0.3rem; align-items: center; min-height: 24px; padding: 0; border: 0; border-radius: 6px; background: transparent; color: var(--texto); font: inherit; font-size: 0.85rem; text-align: left; }
  .lista-p button:enabled { cursor: pointer; } .lista-p button:enabled:hover, .lista-p button:focus-visible { background: var(--destaque-suave); } .certo b { color: var(--destaque-texto); }
</style>

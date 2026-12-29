<script lang="ts">
  // ControlesFis.svelte — o painel da etapa: escolha e palpite, gráfico do refluxo, funil e destilação.
  import { fmt } from '../../../lab/formato';
  import { ACIDO_MAX, ACIDO_MIN, SIM, type BancadaFischer } from '../../../lab/motor/acetato-de-isoamila.svelte';
  import { N_ALCOOL, TEORICA_g, molAcido } from '../../../lab/modelos/esterificacao-fischer';
  import Regua from '../../visuais/Regua.svelte';
  import GraficoFis from './GraficoFis.svelte';
  export interface Acoes { juntar(): void; h2so4(): void; pedras(): void; agua(): void; manta(): void; verter(): void; aliviar(): void; agitar(): void; sulfato(): void; trocar(): void; parar(): void; pesar(): void }
  let { b, ac }: { b: BancadaFischer; ac: Acoes } = $props();
  const demo = $derived(b.modo === 'demonstracao');
  const id = $derived(!b.junto ? 'prever' : !b.refluxado ? (b.h2so4 && (b.t > 0 || (b.pedras && b.agua)) ? 'refluxo' : 'montar') : !b.lavado ? 'lavar' : !b.seco ? 'secar' : !b.parado ? 'destilar' : 'pesar');
  const r = $derived(molAcido(b.acido_mL) / N_ALCOOL);
</script>

<div class="ct">
  {#if id === 'prever'}
    <p class="linha"><strong>Ácido acético</strong><b class="mono">{fmt(b.acido_mL, 0)} mL</b></p>
    <Regua valor={b.acido_mL} min={ACIDO_MIN} max={ACIDO_MAX} passo={1} rotulo="Volume de ácido acético" falado={(v) => `${v} mililitros`} onmudou={(v) => b.medir(v)} />
    <div class="mols" role="img" aria-label={`${fmt(r, 1)} de ácido para 1 de álcool`}>
      <div>{#each Array(Math.max(1, Math.round(r * 2))) as _}<i class="ac"></i>{/each}</div><span>{fmt(r, 1)} de ácido para 1 de álcool</span>
    </div>
    <p class="linha"><strong>Quanto do álcool vira éster?</strong><b class="mono">{b.palpite}%</b></p>
    <Regua valor={b.palpite} min={0} max={100} passo={1} rotulo="Seu palpite" falado={(v) => `${v} por cento`} onmudou={(v) => b.prever(v)} />
    {#if !demo}<button type="button" class="botao botao-principal" onclick={ac.juntar}>Juntar no balão</button>{/if}
  {:else if id === 'montar'}
    <ul class="lista-montar">
      <li><button type="button" class="botao {b.h2so4 ? 'botao-secundario' : 'botao-principal'}" disabled={b.h2so4} onclick={ac.h2so4}>{b.h2so4 ? '✓ ' : ''}H₂SO₄, devagar</button></li>
      <li><button type="button" class="botao {b.pedras || !b.h2so4 ? 'botao-secundario' : 'botao-principal'}" disabled={b.pedras} onclick={ac.pedras}>{b.pedras ? '✓ ' : ''}Pedras de ebulição</button></li>
      <li><button type="button" class="botao {b.agua || !b.pedras ? 'botao-secundario' : 'botao-principal'}" onclick={ac.agua}>{b.agua ? '✓ Água aberta' : 'Abrir a água'}</button></li>
      {#if b.modo === 'livre'}<li><button type="button" class="botao botao-secundario" onclick={ac.manta}>Ligar a manta</button></li>{/if}
    </ul>
  {:else if id === 'refluxo'}
    <GraficoFis {b} tipo="refluxo" />
    {#if !demo}<button type="button" class="botao {!b.manta || b.t >= SIM.parado_min ? 'botao-principal' : 'botao-secundario'}" onclick={ac.manta}>{b.manta ? 'Desligar a manta' : 'Ligar a manta'}</button>{/if}
  {:else if id === 'lavar'}
    <p><strong>{b.lavagens === 0 ? 'Lavagem 1: água' : 'Lavagem 2: bicarbonato'}</strong></p>
    <p class="legenda">{b.lavagens === 0 ? 'Leva o ácido sulfúrico e o excesso de ácido acético.' : 'Neutraliza o ácido que restou, e solta CO₂.'}</p>
    {#if !demo}
      {#if !b.cheio}<button type="button" class="botao botao-principal" onclick={ac.verter}>{b.lavagens === 0 ? 'Levar ao funil com água' : 'Juntar bicarbonato'}</button>
      {:else if !b.agitado}<div class="lado"><button type="button" class="botao {b.aliviado ? 'botao-secundario' : 'botao-principal'}" onclick={ac.aliviar}>Aliviar</button><button type="button" class="botao {b.aliviado ? 'botao-principal' : 'botao-secundario'}" onclick={ac.agitar}>Agitar</button></div>
      {:else if b.rolha}<button type="button" class="botao botao-principal" onclick={() => b.tirarRolha()}>Tirar a rolha</button>
      {:else}<p class="linha"><span>Torneira</span><b class="mono">falta {fmt(b.Vaq, 0)} mL</b></p><Regua valor={b.tornFunil} min={0} max={1} passo={0.05} rotulo="Abrir a torneira do funil" falado={(v) => `${Math.round(v * 100)} por cento`} onmudou={(v) => b.girarFunil(v)} />{/if}
    {/if}
  {:else if id === 'secar'}
    <p><strong>Turvo é água.</strong> O sulfato de magnésio a prende.</p>
    {#if !demo}<button type="button" class="botao botao-principal" disabled={b.sulfato} onclick={ac.sulfato}>{b.sulfato ? 'Secando…' : 'Pôr o sulfato'}</button>{/if}
  {:else if id === 'destilar'}
    <p class="linha"><strong>Termômetro</strong><b class="mono">{fmt(b.T, 1)} °C</b></p>
    <GraficoFis {b} tipo="destilacao" />
    {#if !demo}
      {#if !b.manta}<button type="button" class="botao botao-principal" onclick={ac.manta}>Ligar a manta</button>
      {:else if b.troca === null}<button type="button" class="botao {b.T >= SIM.T_troca - 0.5 ? 'botao-principal' : 'botao-secundario'}" onclick={ac.trocar}>Trocar o frasco</button>
      {:else}<button type="button" class="botao botao-principal" onclick={ac.parar}>Parar</button>{/if}
    {/if}
  {:else}
    {#if !b.pesado}{#if !demo}<button type="button" class="botao botao-principal" onclick={ac.pesar}>Pesar o éster</button>{/if}
    {:else}
      {#each [['Teórico', 1, 'te'], ['Teto do equilíbrio', b.teto, 'eq'], ['Seu frasco', b.rendimento, 'seu']] as const as [n, f, c]}
        <p class="linha"><span>{n}</span><b class="mono">{fmt(f * TEORICA_g, 1)} g · {fmt(f * 100, 0)}%</b></p><div class="barra"><i class={c} style={`width:${Math.min(100, f * 100)}%`}></i></div>
      {/each}
    {/if}
  {/if}
</div>

<style>
  .ct { display: grid; grid-template-columns: minmax(0, 1fr); gap: var(--espaco-1); }
  .ct p { margin: 0; }
  .linha { display: flex; justify-content: space-between; gap: 8px; }
  .linha b { white-space: nowrap; }
  .lado { display: grid; grid-template-columns: 1fr 1fr; gap: var(--espaco-1); }
  .lista-montar { list-style: none; margin: 0; padding: 0; display: grid; gap: var(--espaco-1); }
  .lista-montar .botao { width: 100%; }
  .mols { display: grid; gap: 2px; font-size: 0.8rem; color: var(--texto-secundario); }
  .mols div { display: flex; flex-wrap: wrap; gap: 3px; min-height: 13px; }
  .mols i { width: 10px; height: 13px; border-radius: 3px; background: #4b8fd6; }
  .barra { height: 9px; border-radius: 5px; background: var(--fundo); overflow: hidden; }
  .barra i { display: block; height: 100%; background: var(--texto-secundario); } .barra .eq { background: #4b8fd6; } .barra .seu { background: #e3a51c; }
</style>

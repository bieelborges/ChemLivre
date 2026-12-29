<script lang="ts">
  // ControlesGas.svelte — o painel da etapa: fita, palpite, tubo, níveis, desconto do vapor e a reta final.
  import { fmt } from '../../../lab/formato';
  import { PROC, SIM, type BancadaGas } from '../../../lab/motor/volume-molar-gas.svelte';
  import { R } from '../../../lab/modelos/volume-molar';
  import Regua from '../../visuais/Regua.svelte';
  import GraficoGas from './GraficoGas.svelte';
  export interface Acoes { lixar(): void; pesar(): void; acido(): void; agua(): void; fechar(): void; inverter(): void; bater(): void; levar(): void; ler(): void; repetir(): void }
  let { b, ac }: { b: BancadaGas; ac: Acoes } = $props();
  const demo = $derived(b.modo === 'demonstracao');
  const id = $derived(!b.pesada ? 'fita' : !b.previsto ? 'prever' : !b.fechado ? 'montar' : !b.naProveta ? 'reagir' : b.lido === null ? 'nivelar' : b.desconta === null ? 'contas' : 'fim');
</script>

<div class="ct">
  {#if id === 'fita'}
    <p class="linha"><strong>Fita de magnésio</strong><b class="mono">≈ {fmt(b.comp_cm * SIM.g_por_cm, 3)} g</b></p>
    <Regua valor={b.comp_cm} min={SIM.comp_min_cm} max={SIM.comp_max_cm} passo={0.1} rotulo="Comprimento da fita" falado={(v) => `${fmt(v, 1)} centímetros`} onmudou={(v) => b.cortar(v)} />
    <p class="legenda">Limite: 0,0400 g, para o gás caber no tubo.</p>
    {#if !demo}<div class="lado"><button type="button" class="botao {b.lixada ? 'botao-secundario' : 'botao-principal'}" disabled={b.lixada} onclick={ac.lixar}>{b.lixada ? '✓ Lixada' : 'Lixar'}</button><button type="button" class="botao {b.lixada ? 'botao-principal' : 'botao-secundario'}" onclick={ac.pesar}>Pesar</button></div>{/if}
  {:else if id === 'prever'}
    <p class="linha"><strong>Quanto gás ela solta?</strong><b class="mono">{b.palpite} mL</b></p>
    <Regua valor={b.palpite} min={0} max={PROC.tubo_mL} passo={1} rotulo="Seu palpite de volume" falado={(v) => `${v} mililitros`} onmudou={(v) => b.prever(v)} />
    {#if !demo}<button type="button" class="botao botao-principal" onclick={() => b.confirmar()}>É o meu palpite</button>{/if}
  {:else if id === 'montar'}
    {#if !demo}
      <button type="button" class="botao {b.acido ? 'botao-secundario' : 'botao-principal'}" disabled={b.acido} onclick={ac.acido}>{b.acido ? '✓ ' : ''}10 mL de HCl no fundo</button>
      <button type="button" class="botao {!b.acido || b.agua ? 'botao-secundario' : 'botao-principal'}" disabled={b.agua} onclick={ac.agua}>{b.agua ? '✓ ' : ''}Água por cima, até a boca</button>
      <button type="button" class="botao {b.agua ? 'botao-principal' : 'botao-secundario'}" onclick={ac.fechar}>Rolha com a fita</button>
    {/if}
  {:else if id === 'reagir'}
    <p class="linha"><strong>Gás no tubo</strong><b class="mono">{fmt(b.gas.V, 1)} mL</b></p>
    <p class="linha"><span>Temperatura do gás</span><b class="mono">{fmt(b.T, 1)} °C</b></p>
    {#if !demo}
      {#if !b.invertido}<button type="button" class="botao botao-principal" onclick={ac.inverter}>Inverter no béquer</button>
      {:else}<div class="lado"><button type="button" class="botao {b.pronto && b.presas > 0 ? 'botao-principal' : 'botao-secundario'}" onclick={ac.bater}>Bater de leve</button><button type="button" class="botao {b.frio && b.presas === 0 ? 'botao-principal' : 'botao-secundario'}" onclick={ac.levar}>Levar à proveta</button></div>{/if}
    {/if}
  {:else if id === 'nivelar'}
    <GraficoGas {b} tipo="nivel" />
    <p class="linha"><span>Altura do tubo</span><b class="mono">{fmt(b.gas.V, 1)} mL</b></p>
    <Regua valor={b.topo} min={SIM.topo_min_cm} max={SIM.topo_max_cm} passo={0.2} rotulo="Altura do tubo" falado={(v) => `${fmt(v, 1)} centímetros acima da água`} onmudou={(v) => b.mover(v)} />
    {#if !demo}<button type="button" class="botao botao-principal" onclick={ac.ler}>Ler o volume</button>{/if}
  {:else if id === 'contas'}
    <p><strong>{fmt(b.lido!, 1)} mL a {fmt(b.amb.P_kPa, 1)} kPa.</strong> Qual é a pressão do H₂?</p>
    {#if !demo}
      <button type="button" class="botao botao-secundario" onclick={() => b.descontar(false)}>Toda: {fmt(b.amb.P_kPa, 1)} kPa</button>
      <button type="button" class="botao botao-secundario" onclick={() => b.descontar(true)}>{fmt(b.amb.P_kPa, 1)} − {fmt(b.Pv, 1)} = {fmt(b.amb.P_kPa - b.Pv, 1)} kPa</button>
    {/if}
  {:else}
    <GraficoGas {b} tipo="reta" />
    <p class="linha"><span>1 mol nesta sala</span><b class="mono">{fmt(b.Vmedio!, 1)} L</b></p>
    <p class="linha"><span>gás ideal</span><b class="mono">{fmt(b.Videal, 1)} L</b></p>
    <p class="linha"><span>R medido · aceito</span><b class="mono">{fmt(b.Rmedio!, 2)} · {fmt(R, 2)}</b></p>
    {#if !b.extras.length && !demo}<button type="button" class="botao botao-principal" onclick={ac.repetir}>Repetir com mais duas fitas</button>{/if}
  {/if}
</div>

<style>
  .ct { display: grid; grid-template-columns: minmax(0, 1fr); gap: var(--espaco-1); }
  .ct p { margin: 0; }
  .linha { display: flex; justify-content: space-between; gap: 8px; }
  .linha b { white-space: nowrap; }
  .lado { display: grid; grid-template-columns: 1fr 1fr; gap: var(--espaco-1); }
  .lado .botao { padding-inline: 4px; }
</style>

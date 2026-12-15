<script lang="ts">
  // ============================================================
  // EletrodosDeReferencia.svelte — régua dos eletrodos de referência da Tab. 23-1 (Skoog, Holler e Nieman, 5ª ed., p. 527; Fund8, Tab. 21.1, p. 600).
  // Potenciais frente ao EPH (0,000 V); um botão leve troca a escala para "vs Ag/AgCl saturado" (decisão 1 do contrato). A temperatura vai de 15 a 35 °C
  // (linhas completas da tabela). Cálculo: potencialDaReferencia / emOutraReferencia em src/lib/instrumental-potenciometria.ts. Props: descricao (obrigatório)
  // ============================================================
  import Passo from '../analitica-estatistica/Passo.svelte';
  import { REFERENCIAS, fmt, potencialDaReferencia, type ItemReferencia } from '../../lib/instrumental-potenciometria';

  interface Props { descricao: string }
  let { descricao }: Props = $props();

  const ITENS = REFERENCIAS.itens as ItemReferencia[];
  const TEMPS = REFERENCIAS.temperaturas_c;
  let iT = $state(2);
  let vsAgCl = $state(false);
  const tempC = $derived(TEMPS[iT]);
  const base = $derived(vsAgCl ? potencialDaReferencia('agcl-sat', tempC) : 0);
  const linhas = $derived(ITENS.map((i) => ({ ...i, e: potencialDaReferencia(i.id, tempC) - base })));
  const D0 = $derived(vsAgCl ? -0.2 : 0);
  const D1 = $derived(vsAgCl ? 0.15 : 0.35);
  const pos = (e: number) => ((e - D0) / (D1 - D0)) * 100;
  const sinal = (e: number) => (e > 0 ? '+' : '');
  const leitura = $derived(
    `A ${tempC} °C, ${vsAgCl ? 'frente ao Ag/AgCl saturado' : 'frente ao EPH'}: ` + linhas.map((l) => `${l.rotulo} ${sinal(l.e)}${fmt(l.e, 4)} V`).join('; ') + '.'
  );
  const marcasEscala = $derived(vsAgCl ? [-0.2, -0.1, 0, 0.1] : [0, 0.1, 0.2, 0.3]);
</script>

<section class="ref" data-area="redox" aria-label="Potenciais dos eletrodos de referência">
  <div class="escolha" role="group" aria-label={`Escala do eixo. ${descricao}`}>
    <button type="button" class="botao botao-secundario opcao" aria-pressed={!vsAgCl} onclick={() => (vsAgCl = false)}>mV vs EPH</button>
    <button type="button" class="botao botao-secundario opcao" aria-pressed={vsAgCl} onclick={() => (vsAgCl = true)}>mV vs Ag/AgCl (sat.)</button>
  </div>
  <div class="quadro" role="img" aria-label={leitura}>
    <div class="topo" aria-hidden="true">
      <span></span>
      <div class="escala">{#each marcasEscala as t (t)}<span style={`left:${pos(t)}%`}>{sinal(t)}{fmt(t * 1000, 0)}</span>{/each}</div>
      <span class="un">mV</span>
    </div>
    {#each linhas as l (l.id)}
      <div class="linha">
        <span class="nome">{l.rotulo}</span>
        <svg viewBox="0 0 100 22" preserveAspectRatio="none" aria-hidden="true">
          <line x1={pos(0)} x2={pos(0)} y1="0" y2="22" class="zero" />
          <rect x={Math.min(pos(0), pos(l.e))} y="8" width={Math.max(0.8, Math.abs(pos(l.e) - pos(0)))} height="6" class="barra" />
          <rect x={pos(l.e) - 1} y="3" width="2" height="16" class="ponta" />
        </svg>
        <span class="num">{sinal(l.e)}{fmt(l.e * 1000, 1)}</span>
      </div>
    {/each}
  </div>
  <Passo rotulo="Temperatura" valor={`${tempC} °C`} indice={iT} total={TEMPS.length} aoMudar={(i) => (iT = i)} />
  <p class="leitura" aria-live="polite">{leitura}</p>
  <p class="rodape">Tab. 23-1, p. 527 (Bates, 1978). A 25 °C: ECS 0,2444 V; Ag/AgCl saturado 0,199 V.</p>
</section>

<style>
  .ref { display: grid; grid-template-columns: minmax(0, 1fr); gap: var(--espaco-3); min-width: 0; max-width: 46rem; }
  .escolha { display: flex; flex-wrap: wrap; gap: var(--espaco-2); }
  .opcao { min-height: var(--altura-toque); }
  .opcao[aria-pressed='true'] { background: var(--area-suave); border-color: var(--area); outline: 2px solid var(--area); outline-offset: -2px; font-weight: 600; }
  .quadro { display: grid; grid-template-columns: minmax(0, 1fr); min-width: 0; }
  .topo, .linha { display: grid; grid-template-columns: minmax(6rem, 9rem) minmax(0, 1fr) 4.5rem; gap: var(--espaco-2); align-items: center; }
  .topo { font-size: 12px; font-family: var(--fonte-mono); color: var(--texto-secundario); }
  .escala { position: relative; height: 1.3rem; }
  .escala span { position: absolute; transform: translateX(-50%); white-space: nowrap; }
  .linha { min-height: 2.2rem; border-bottom: 1px solid var(--borda); font-size: var(--tamanho-rotulo); color: var(--texto); }
  .num { font-family: var(--fonte-mono); font-size: 12px; text-align: right; white-space: nowrap; }
  svg { width: 100%; height: 22px; display: block; }
  .zero { stroke: var(--texto-secundario); stroke-width: 1.5; stroke-dasharray: 3 2; vector-effect: non-scaling-stroke; }
  .barra { fill: var(--area); }
  .ponta { fill: var(--texto); }
  .leitura { margin: 0; min-height: 6em; font-size: var(--tamanho-rotulo); line-height: var(--linha-rotulo); color: var(--texto); }
  .rodape { margin: 0; font-size: var(--tamanho-rotulo); color: var(--texto-secundario); }
</style>

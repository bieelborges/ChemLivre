<script lang="ts">
  // ============================================================
  // DuplaCamadaFajans.svelte — cena 4 do módulo 6 da Analítica (método de Fajans).
  // Partícula coloidal de AgCl na titulação de Cl⁻ (50,00 mL de 0,0500 M) com AgNO₃ 0,1000 M e fluoresceína (Skoog et al., 8ª ed., Seção 13F.3, p. 363–364):
  // antes do PE sobra Cl⁻ e a camada primária é negativa (o fluoresceinato é repelido); depois, sobra Ag⁺, a camada é positiva e o corante é atraído
  // para a camada de contra-íons (adsorção, não precipitação). A adsorção é reversível com Cl⁻ (p. 364). Esquema fora de escala.
  // Carga: cargaSuperficial (src/lib/analitica-volumetria-precipitacao.ts). Sem movimento. Props: descricao (obrigatório)
  // ============================================================
  import { cargaSuperficial, pAgEmVolume, sal, fmt } from '../../lib/analitica-volumetria-precipitacao';
  import Passo from '../analitica-estatistica/Passo.svelte';

  interface Props { descricao: string }
  let { descricao }: Props = $props();

  const V_EQ = 25;
  const VOLS = [10, 20, 24, 25, 26, 30, 40];
  let iV = $state(1);
  let retro = $state(false);
  const v = $derived(VOLS[iV]);
  const carga = $derived(cargaSuperficial(v, V_EQ));
  const efetiva = $derived(retro && carga === 'positiva' ? 'negativa' : carga);
  const p = $derived(pAgEmVolume([{ c: 0.05, ksp: sal('AgCl').ksp }], 50, 0.1, v));

  const N = 10;
  const ang = (k: number, r: number, off = 0) => ({ x: 180 + r * Math.cos(((k + off) / N) * 2 * Math.PI), y: 115 + r * Math.sin(((k + off) / N) * 2 * Math.PI) });
  const leitura = $derived(
    efetiva === 'negativa'
      ? `${fmt(v, 2)} mL: sobra Cl⁻, e a superfície do AgCl fica negativa (AgCl·Cl⁻). Os contra-íons são Na⁺ e o fluoresceinato é repelido: o líquido segue verde-amarelado e o sólido, claro.`
      : efetiva === 'neutra'
        ? `${fmt(v, 2)} mL: ponto de equivalência, [Ag⁺] = [Cl⁻]. O livro descreve só o antes e o depois; a inversão ocorre ao redor deste volume.`
        : `${fmt(v, 2)} mL: sobra Ag⁺, e a superfície do AgCl fica positiva (AgCl·Ag⁺). O fluoresceinato é atraído para a camada de contra-íons e o sólido fica rosa-avermelhado: ponto final.`
  );
</script>

<section class="faj" data-area="solidos" aria-label="Inversão de carga no método de Fajans">
  <div class="controles">
    <Passo rotulo="Volume de AgNO₃" valor={`${fmt(v, 2)} mL`} indice={iV} total={VOLS.length} aoMudar={(i) => { iV = i; retro = false; }} />
    <div class="botoes" role="group" aria-label="Retrotitulação com cloreto">
      <button type="button" class="botao botao-secundario" aria-pressed={retro} aria-disabled={carga !== 'positiva'} onclick={() => { if (carga === 'positiva') retro = !retro; }}>Voltar com Cl⁻ (retrotitulação)</button>
    </div>
  </div>

  <svg viewBox="0 0 360 230" width="100%" role="img" aria-label={`${descricao} Agora: ${leitura}`} class="fig">
    <circle cx="180" cy="115" r="48" class={`particula ${efetiva}`} />
    <text x="180" y="119" text-anchor="middle" class="rot-centro">AgCl</text>
    {#each Array.from({ length: N }, (_, k) => k) as k (k)}
      {@const q = ang(k, 56)}
      <circle cx={q.x} cy={q.y} r="9" class={`ion ${efetiva === 'positiva' ? 'mais' : 'menos'}`} />
      <text x={q.x} y={q.y + 4} text-anchor="middle" class="rot-ion">{efetiva === 'positiva' ? '+' : efetiva === 'negativa' ? '−' : ''}</text>
    {/each}
    {#each Array.from({ length: 6 }, (_, k) => k) as k (k)}
      {@const q = ang(k * (N / 6), 88, 0.5)}
      <circle cx={q.x} cy={q.y} r="11" class="contra" />
      <text x={q.x} y={q.y + 4} text-anchor="middle" class="rot-ion">{efetiva === 'positiva' ? 'NO₃⁻' : 'Na⁺'}</text>
    {/each}
    {#each [0, 1, 2] as k (k)}
      {@const adsorvido = efetiva === 'positiva'}
      {@const q = adsorvido ? ang(k * 3 + 1, 74, 0.2) : { x: 38 + k * 28, y: 38 + k * 46 }}
      <path d={`M ${q.x} ${q.y - 11} L ${q.x + 13} ${q.y} L ${q.x} ${q.y + 11} L ${q.x - 13} ${q.y} Z`} class={`fl ${adsorvido ? 'ads' : 'livre'}`} />
      <text x={q.x} y={q.y + 4} text-anchor="middle" class="rot-fl">Fl⁻</text>
    {/each}
    <text x="12" y="222" class="rot-peq">Fl⁻ = fluoresceinato; esquema fora de escala</text>
  </svg>

  <div class="estado">
    <span><strong>Carga primária:</strong> {efetiva === 'negativa' ? 'negativa (Cl⁻ adsorvido)' : efetiva === 'positiva' ? 'positiva (Ag⁺ adsorvido)' : 'quase neutra'}</span>
    <span><strong>Fl⁻:</strong> {efetiva === 'positiva' ? 'na camada de contra-íons (sólido rosa-avermelhado)' : 'livre na solução (verde-amarelado)'}</span>
    <span><strong>pAg:</strong> {fmt(p, 2)}</span>
  </div>
  <p class="leitura" aria-live="polite">{leitura}{retro ? ' Com Cl⁻ de volta, o corante dessorve e a cor volta à solução: a adsorção é reversível (p. 364).' : ''}</p>
</section>

<style>
  .faj { display: grid; gap: var(--espaco-3); min-width: 0; }
  .controles { display: grid; gap: var(--espaco-2); max-width: 34rem; }
  .botoes { display: flex; flex-wrap: wrap; gap: var(--espaco-2); }
  .botao[aria-pressed='true'] { background: var(--area-suave); color: var(--area); outline: 2px solid var(--area); outline-offset: 1px; }
  .botao[aria-disabled='true'] { opacity: 0.45; cursor: not-allowed; }
  .botao:focus-visible { outline: var(--contorno-foco, 2px) solid var(--destaque); outline-offset: 2px; }
  .fig { max-width: 34rem; height: auto; overflow: visible; }
  .particula { fill: var(--superficie); stroke: var(--texto); stroke-width: 2; }
  .particula.positiva { fill: var(--coordenacao-suave); stroke: var(--coordenacao); stroke-dasharray: 5 3; }
  .ion { stroke: var(--texto); stroke-width: 1.5; }
  .ion.mais { fill: var(--superficie); }
  .ion.menos { fill: var(--area-suave); }
  .contra { fill: var(--superficie); stroke: var(--texto-secundario); stroke-width: 1; stroke-dasharray: 2 2; }
  .fl.livre { fill: var(--acidos-suave); stroke: var(--acidos); stroke-width: 1.5; }
  .fl.ads { fill: var(--coordenacao-suave); stroke: var(--coordenacao); stroke-width: 2; }
  .rot-centro { font-size: 14px; font-weight: 700; fill: var(--texto); }
  .rot-ion, .rot-fl { font-size: 12px; fill: var(--texto); font-weight: 700; }
  .rot-peq { font-size: 12px; fill: var(--texto-secundario); }
  .estado { display: grid; gap: var(--espaco-1); font-size: var(--tamanho-rotulo); line-height: var(--linha-rotulo); }
  .leitura { margin: 0; min-height: 5em; font-size: var(--tamanho-rotulo); line-height: var(--linha-rotulo); }
</style>

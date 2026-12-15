<script lang="ts">
  // ============================================================
  // PotencialJuncaoEImpedancia.svelte — duas cenas compactas do M10, escolhidas por `modo`.
  //  · modo="juncao": mobilidades díspares (H⁺ × Cl⁻) separam cargas e geram E_j; uma ponte de KCl, com mobilidades que diferem 4%, o reduz a poucos mV
  //    (Skoog, Holler e Nieman, 5ª ed., Seção 22B-2, p. 507–508, Fig. 22-4; Fund8, Seção 21C, p. 601–602). O comprimento das setas de H⁺ e Cl⁻ é
  //    ILUSTRATIVO (o livro diz só "várias vezes"); K⁺ e Cl⁻ diferem 4% (p. 508).
  //  · modo="impedancia": divisor de tensão célula + entrada do medidor; erro = −R_s/(R_M + R_s) (Exemplo 23-1, p. 542–543; Fund8, Recuadro 21.4, p. 623–624).
  //    O multímetro de 10 MΩ é entrada típica NOSSA; o E = 0,800 V é o do Exemplo 23-1.
  // Cálculo: src/lib/instrumental-potenciometria.ts. Props: modo, descricao (obrigatório)
  // ============================================================
  import Passo from '../analitica-estatistica/Passo.svelte';
  import { DADOS, cientifico, erroDeCargaMedidor, erroDeConcentracaoPorErroDePotencial, fmt } from '../../lib/instrumental-potenciometria';

  interface Props { modo: 'juncao' | 'impedancia'; descricao: string }
  let { modo, descricao }: Props = $props();

  // ---------- junção ----------
  let ponte = $state(false);
  const J = DADOS.juncao_liquida;
  const catiao = $derived(ponte ? 'K⁺' : 'H⁺');
  const lenCat = $derived(ponte ? 52 : 104);
  const lenAni = $derived(ponte ? 50 : 26);
  const leituraJ = $derived(
    ponte
      ? `Com a ponte de KCl concentrado, K⁺ e Cl⁻ andam quase juntos (mobilidades diferem em ${J.ponte_kcl.diferenca_mobilidade_pct}%): quase não há separação de cargas e o potencial de junção fica em ${J.ponte_kcl.resultado}.`
      : `Sem ponte (${J.exemplo}), o H⁺ difunde muito mais depressa que o Cl⁻: o lado diluído fica positivo, o concentrado fica negativo, e o potencial de junção chega a ${J.juncao_hcl_mv_ou_mais} mV ou mais.`
  );

  // ---------- impedância ----------
  const M = DADOS.medidor;
  const ENTRADAS = [1e7, 1e8, 1e9, 1e10, 1e11, 1e12];
  const VIDROS = [2e7, 1e8];
  let iM = $state(0);
  let iV = $state(1);
  const rM = $derived(ENTRADAS[iM]);
  const rS = $derived(VIDROS[iV]);
  const E = M.exemplo_23_1.e_v;
  const r = $derived(erroDeCargaMedidor(E, rS, rM));
  const rotR = (x: number) => (x >= 1e9 ? `${cientifico(x, 0)} Ω` : `${fmt(x / 1e6, 0)} MΩ`);
  const nomeM = (x: number) => (x === 1e7 ? ' (multímetro comum)' : x >= 1e11 ? ' (pHmetro)' : '');
  const lido = $derived(Math.max(0, Math.min(100, r.fracaoRecebida * 100)));
  const mV1 = erroDeConcentracaoPorErroDePotencial(0.001, 1);
  const leituraI = $derived(
    `O vidro de ${rotR(rS)} em série com a entrada de ${rotR(rM)}${nomeM(rM)}: passa ${fmt(r.correnteA * 1e9, r.correnteA * 1e9 < 0.1 ? 3 : 1)} nA e o medidor lê ${fmt(r.eLidoV, 3)} V dos ${fmt(E, 3)} V da célula (${fmt(lido, lido < 99.9 ? 1 : 2)}% do sinal). Erro de carga: ${fmt(r.erroPct, Math.abs(r.erroPct) < 0.1 ? 3 : 1)}%. Cada 1 mV de erro já vale cerca de ${fmt(mV1, 0)}% na concentração de H⁺.`
  );

  let largura = $state(520);
  const W = $derived(Math.max(280, largura));
</script>

{#if modo === 'juncao'}
  <section class="cena" data-area="redox" aria-label="Potencial de junção líquida e ponte salina">
    <div class="escolha" role="group" aria-label="Contato entre as soluções">
      <button type="button" class="botao botao-secundario opcao" aria-pressed={!ponte} onclick={() => (ponte = false)}>Sem ponte: HCl 1 M | HCl 0,01 M</button>
      <button type="button" class="botao botao-secundario opcao" aria-pressed={ponte} onclick={() => (ponte = true)}>Ponte de KCl concentrado</button>
    </div>
    <div class="fig" bind:clientWidth={largura}>
      <svg width={W} height="170" viewBox={`0 0 ${W} 170`} role="img" aria-label={`${descricao} Agora: ${leituraJ}`}>
        <rect x="2" y="24" width={W / 2 - 6} height="104" class="sol" />
        <rect x={W / 2 + 4} y="24" width={W / 2 - 6} height="104" class="sol dil" />
        <text x={W / 4} y="16" text-anchor="middle" class="rot">{ponte ? 'KCl concentrado' : 'concentrado (1 M)'}</text>
        <text x={(3 * W) / 4} y="16" text-anchor="middle" class="rot">{ponte ? 'solução do analito' : 'diluído (0,01 M)'}</text>
        <line x1={W / 2} x2={W / 2} y1="20" y2="132" class="fronteira" />
        <!-- setas de difusão: cátion e ânion saem para o lado diluído -->
        <line x1={W / 2 - lenCat / 2 - 6} x2={W / 2 - lenCat / 2 - 6 + lenCat} y1="58" y2="58" class="seta cat" marker-end="url(#ponta-cat)" />
        <text x={W / 2 - lenCat / 2 - 6} y="50" class="rot">{catiao}</text>
        <line x1={W / 2 - lenAni / 2 - 6} x2={W / 2 - lenAni / 2 - 6 + lenAni} y1="98" y2="98" class="seta ani" marker-end="url(#ponta-ani)" />
        <text x={W / 2 - lenAni / 2 - 6} y="90" class="rot">Cl⁻</text>
        <!-- cargas acumuladas -->
        {#each [0, 1, 2] as k (k)}
          {#if !ponte}
            <text x={W / 2 + 14} y={50 + k * 26} class="carga mais">+</text>
            <text x={W / 2 - 24} y={50 + k * 26} class="carga menos">−</text>
          {:else}
            <text x={W / 2 + 14} y={50 + k * 26} class="carga fraca">{k === 1 ? '±' : ''}</text>
          {/if}
        {/each}
        <text x={W / 2} y="152" text-anchor="middle" class="rot forte">E_j {ponte ? 'de poucos mV ou menos' : `≥ ${J.juncao_hcl_mv_ou_mais} mV`}</text>
        <defs>
          <marker id="ponta-cat" markerWidth="8" markerHeight="8" refX="7" refY="4" orient="auto"><path d="M0 0 L8 4 L0 8 z" class="pt" /></marker>
          <marker id="ponta-ani" markerWidth="8" markerHeight="8" refX="7" refY="4" orient="auto"><path d="M0 0 L8 4 L0 8 z" class="pt" /></marker>
        </defs>
      </svg>
    </div>
    <p class="leitura" aria-live="polite">{leituraJ}</p>
    <p class="rodape">Comprimento das setas ilustrativo (o livro diz que o H⁺ é "várias vezes" mais móvel que o Cl⁻); a diferença de 4% do K⁺ e do Cl⁻ é do livro (p. 508).</p>
  </section>
{:else}
  <section class="cena" data-area="redox" aria-label="Divisor de tensão: eletrodo de vidro e medidor">
    <div class="fig" bind:clientWidth={largura}>
      <svg width={W} height="150" viewBox={`0 0 ${W} 150`} role="img" aria-label={`${descricao} Agora: ${leituraI}`}>
        <!-- circuito: fonte (célula) – resistor do vidro – medidor -->
        <path d={`M 20 30 H ${W * 0.3} M ${W * 0.3 + 70} 30 H ${W - 20} V 100 H 20 V 30`} class="fio" />
        <rect x={W * 0.3} y="18" width="70" height="24" class="caixa" />
        <text x={W * 0.3 + 35} y="35" text-anchor="middle" class="rot">R vidro</text>
        <text x={W * 0.3 + 35} y="12" text-anchor="middle" class="rot pequeno">{rotR(rS)}</text>
        <text x="28" y="68" class="rot">E = {fmt(E, 3)} V</text>
        <rect x={W - 62} y="52" width="44" height="26" class="caixa medidor" />
        <text x={W - 40} y="69" text-anchor="middle" class="rot">V</text>
        <text x={W - 20} y="120" text-anchor="end" class="rot pequeno">entrada {rotR(rM)}</text>
        <!-- barra: parte lida × parte perdida na célula -->
        <rect x="20" y="126" width={W - 40} height="14" class="barra-perda" />
        <rect x="20" y="126" width={Math.max(2, ((W - 40) * lido) / 100)} height="14" class="barra-lida" />
      </svg>
    </div>
    <div class="legenda-barra" aria-hidden="true"><span class="sw lida"></span> lido pelo medidor <span class="sw perda"></span> perdido na célula</div>
    <div class="controles">
      <Passo rotulo="Entrada do medidor" valor={rotR(rM)} indice={iM} total={ENTRADAS.length} aoMudar={(i) => (iM = i)} />
      <Passo rotulo="Resistência do vidro" valor={rotR(rS)} indice={iV} total={VIDROS.length} aoMudar={(i) => (iV = i)} />
    </div>
    <p class="leitura" aria-live="polite">{leituraI}</p>
    <p class="rodape">Exemplo 23-1 (p. 542–543): 0,800 V, vidro de 20 MΩ e medidor de 100 MΩ dão −17%. O multímetro de 10 MΩ é valor típico nosso; o livro diz que o medidor deve ter 10¹² Ω ou mais (p. 543).</p>
  </section>
{/if}

<style>
  .cena { display: grid; grid-template-columns: minmax(0, 1fr); gap: var(--espaco-3); min-width: 0; }
  .escolha { display: flex; flex-wrap: wrap; gap: var(--espaco-2); }
  .opcao { min-height: var(--altura-toque); }
  .opcao[aria-pressed='true'] { background: var(--area-suave); border-color: var(--area); outline: 2px solid var(--area); outline-offset: -2px; font-weight: 600; }
  .fig { min-width: 0; }
  svg { display: block; overflow: visible; }
  .sol { fill: var(--superficie); stroke: var(--borda); stroke-width: 1; }
  .sol.dil { fill: var(--area-suave); }
  .fronteira { stroke: var(--texto-secundario); stroke-width: 1.5; stroke-dasharray: 4 3; }
  .seta { stroke-width: 3; }
  .seta.cat { stroke: var(--area); }
  .seta.ani { stroke: var(--texto); stroke-dasharray: 6 3; }
  .pt { fill: var(--texto); }
  .carga { font-size: 18px; font-weight: 700; fill: var(--texto); }
  .carga.fraca { fill: var(--texto-secundario); }
  .rot { font-size: 12px; fill: var(--texto); }
  .rot.pequeno { fill: var(--texto-secundario); }
  .rot.forte { font-weight: 700; font-size: 13px; }
  .fio { fill: none; stroke: var(--texto); stroke-width: 2; }
  .caixa { fill: var(--superficie); stroke: var(--texto); stroke-width: 2; }
  .caixa.medidor { fill: var(--area-suave); stroke: var(--area); }
  .barra-perda { fill: none; stroke: var(--texto); stroke-width: 1.5; stroke-dasharray: 4 3; }
  .barra-lida { fill: var(--area); }
  .legenda-barra { display: flex; flex-wrap: wrap; align-items: center; gap: 0.5rem; font-size: var(--tamanho-rotulo); color: var(--texto-secundario); }
  .sw { display: inline-block; width: 1.2rem; height: 0.8rem; }
  .sw.lida { background: var(--area); }
  .sw.perda { border: 1.5px dashed var(--texto); }
  .controles { display: grid; gap: var(--espaco-2); max-width: 34rem; }
  .leitura { margin: 0; min-height: 6em; font-size: var(--tamanho-rotulo); line-height: var(--linha-rotulo); color: var(--texto); }
  .rodape { margin: 0; font-size: var(--tamanho-rotulo); color: var(--texto-secundario); }
</style>

<script lang="ts">
  // ============================================================
  // SimuladorMembranaNikolsky.svelte — ÂNCORA do M10: corte esquemático da membrana + curva E × pA com o interferente.
  // Química (Skoog, Holler e Nieman, Princípios de Análise Instrumental, 5ª ed., Eq. 23-15, p. 534–535; k = peso do interferente, p. 535):
  //   E = K + (RT/z_A F)·ln(a_A + k·a_B^(z_A/z_B)). Vidro: k derivado do ponto pH 12 → 11,3 em Na⁺ 1 M (p. 534). F⁻: k lido da Tab. 23-3 (p. 537, _conferir).
  //   K⁺: k ≈ 10⁻⁴ (p. 538). K = 0: o gráfico mostra E relativo, em mV. Cálculo: src/lib/instrumental-potenciometria.ts.
  // Os "sítios" desenhados seguem o peso do interferente no sinal (troca iônica: mesma razão de Nikolsky, p. 533 e 535).
  // Interação: botões escolhem o eletrodo; passos mudam o interferente e a amostra; clicar num ponto do gráfico também escolhe a amostra.
  // Props: descricao (obrigatório)
  // ============================================================
  import GraficoSVG from '../visuais/GraficoSVG.svelte';
  import type { SerieGrafico } from '../visuais/GraficoSVG.svelte';
  import Passo from '../analitica-estatistica/Passo.svelte';
  import { SISTEMAS, cientifico, curvaDoSistema, erroRelativoInterferente, fmt, pALimite, pAAparente, pesoDoInterferente, sistema } from '../../lib/instrumental-potenciometria';

  interface Props { descricao: string }
  let { descricao }: Props = $props();

  const INICIAL: Record<string, number> = { vidro: 12, fluoreto: 4, potassio: 4 };
  let id = $state('vidro');
  let iB = $state(3);
  let pAmostra = $state(12);
  const s = $derived(sistema(id));
  const aB = $derived(s.interferente_m[Math.min(iB, s.interferente_m.length - 1)]);
  const rotuloB = (a: number) => (a === 0 ? 'ausente' : a >= 0.01 ? `${fmt(a, a < 0.1 ? 2 : 1)} M` : `${cientifico(a, 0)} M`);
  function escolher(novo: string) {
    id = novo;
    iB = sistema(novo).interferente_m.length - 1;
    pAmostra = INICIAL[novo];
  }

  const curva = $derived(curvaDoSistema(s, aB, s.p_max - s.p_min + 1));
  const pontos = $derived(curva.map((p) => ({ x: p.pA, y: p.eMV, chave: String(p.pA), destaque: p.pA === pAmostra })));
  const ideal = $derived(curva.map((p) => ({ x: p.pA, y: p.eIdealMV, chave: String(p.pA) })));
  const series = $derived<SerieGrafico[]>([
    { id: 'real', rotulo: aB === 0 ? 'resposta (sem interferente)' : `resposta com ${s.interferente} ${rotuloB(aB)}`, pontos, traco: 'cheio', marcador: 'circulo' },
    { id: 'ideal', rotulo: 'resposta ideal de Nernst', pontos: ideal, traco: 'tracejado', marcador: 'losango' },
  ]);
  // janela vertical fixa (todas as curvas do sistema), para o patamar não "pular" ao trocar o interferente
  const limitesY = $derived.by(() => {
    const todos = s.interferente_m.flatMap((b) => curvaDoSistema(s, b, 2).flatMap((p) => [p.eMV, p.eIdealMV]));
    return { min: Math.floor(Math.min(...todos) / 100) * 100, max: Math.ceil(Math.max(...todos) / 100) * 100 };
  });

  const aA = $derived(10 ** -pAmostra);
  const interf = $derived([{ aB, zB: s.z_b, kAB: s.k_ab }]);
  const peso = $derived(pesoDoInterferente(aA, s.z_a, interf));
  const pLido = $derived(pAAparente(aA, s.z_a, interf));
  const erro = $derived(erroRelativoInterferente(aA, s.z_a, aB, s.z_b, s.k_ab));
  const limite = $derived(pALimite(s, aB));
  const nB = $derived(Math.round(peso * 10));
  const fmtErro = (e: number) => (e >= 100 ? fmt(e, 0) : e >= 1 ? fmt(e, 1) : e >= 0.01 ? fmt(e, 2) : '< 0,01');
  const leitura = $derived(
    `${s.rotulo}, ${aB === 0 ? 'sem interferente' : `${s.interferente} ${rotuloB(aB)}`}. Amostra em ${s.eixo} ${pAmostra}: o eletrodo lê ${s.eixo} ${fmt(pLido, 2)} (erro de ${fmtErro(erro)}% na atividade); ` +
      (aB === 0 ? 'toda a resposta vem do analito. ' : `${fmt(peso * 100, peso < 0.995 ? 0 : 1)}% do sinal vem do ${s.interferente}. `) +
      (limite === null ? 'A curva segue Nernst em toda a janela.' : `O patamar começa perto de ${s.eixo} ${fmt(limite, 1)} (erro de 5%): daí em diante o eletrodo já não mede o analito.`)
  );

  let largura = $state(520);
  const W = $derived(Math.max(280, largura));
  const xMem = $derived(Math.round(W * 0.44));
  const wMem = 64;
  const nSolucao = $derived(aB === 0 ? 0 : s.interferente_m.indexOf(aB));
  const SIMB_A = $derived(s.analito);
  const SIMB_B = $derived(s.interferente);
</script>

<section class="ancora" data-area="redox" aria-label="Simulador de membrana íon-seletiva e equação de Nikolsky–Eisenman">
  <div class="escolha" role="group" aria-label="Tipo de eletrodo">
    {#each SISTEMAS as x (x.id)}
      <button type="button" class="botao botao-secundario opcao" aria-pressed={id === x.id} onclick={() => escolher(x.id)}>{x.rotulo}</button>
    {/each}
  </div>

  <div class="corte" bind:clientWidth={largura}>
    <svg width={W} height="176" viewBox={`0 0 ${W} 176`} role="img" aria-label={`${descricao} Agora: corte da membrana: solução do analito à esquerda com ${SIMB_A}${aB === 0 ? '' : ` e ${SIMB_B}`}, membrana ao centro com 10 sítios na face externa, dos quais ${nB} ocupados por ${SIMB_B}, e solução interna fixa à direita.`}>
      <rect x="2" y="22" width={xMem - 8} height="128" class="sol" />
      <rect x={xMem + wMem + 6} y="22" width={W - xMem - wMem - 8} height="128" class="sol" />
      <rect x={xMem} y="14" width={wMem} height="144" class="mem" />
      <text x={(xMem - 6) / 2} y="14" text-anchor="middle" class="rot">solução do analito</text>
      <text x={xMem + wMem / 2} y="172" text-anchor="middle" class="rot">membrana</text>
      <text x={xMem + wMem + 6 + (W - xMem - wMem - 8) / 2} y="14" text-anchor="middle" class="rot">solução interna</text>
      <!-- íons da solução do analito: círculos = analito; quadrados = interferente -->
      {#each [0, 1, 2, 3, 4, 5] as k (k)}
        <circle cx={18 + (k % 3) * 34} cy={44 + Math.floor(k / 3) * 38} r="8" class="ion-a" />
        <text x={18 + (k % 3) * 34} y={48.5 + Math.floor(k / 3) * 38} text-anchor="middle" class="in-ion">A</text>
      {/each}
      {#each Array.from({ length: nSolucao * 2 }, (_, k) => k) as k (k)}
        <rect x={10 + (k % 3) * 34} y={96 + Math.floor(k / 3) * 26} width="16" height="16" class="ion-b" />
        <text x={18 + (k % 3) * 34} y={108.5 + Math.floor(k / 3) * 26} text-anchor="middle" class="in-ion b">B</text>
      {/each}
      <!-- sítios da face externa: 10 posições -->
      {#each Array.from({ length: 10 }, (_, k) => k) as k (k)}
        {#if k < nB}
          <rect x={xMem + 6} y={26 + k * 12.4} width="9" height="9" class="sitio-b" />
        {:else}
          <circle cx={xMem + 10.5} cy={30.5 + k * 12.4} r="4.5" class="sitio-a" />
        {/if}
      {/each}
      <line x1={xMem + 30} x2={xMem + 30} y1="26" y2="146" class="miolo" />
      <text x={xMem + 38} y="92" class="rot pequeno">interior</text>
      <circle cx={xMem + wMem + 12} cy="86" r="4.5" class="sitio-a" />
      <text x={xMem + wMem + 22} y="90" class="rot pequeno">a fixa</text>
    </svg>
    <p class="chave" aria-hidden="true">
      <span class="sw"><svg width="16" height="16" aria-hidden="true"><circle cx="8" cy="8" r="6" class="ion-a" /></svg> A = {SIMB_A} (analito)</span>
      <span class="sw"><svg width="16" height="16" aria-hidden="true"><rect x="2" y="2" width="12" height="12" class="ion-b" /></svg> B = {SIMB_B} (interferente)</span>
    </p>
  </div>

  <div class="controles">
    <Passo rotulo={`${s.interferente} (interferente)`} valor={rotuloB(aB)} indice={iB} total={s.interferente_m.length} aoMudar={(i) => (iB = i)} />
    <Passo rotulo={`Amostra (${s.eixo})`} valor={String(pAmostra)} indice={pAmostra - s.p_min} total={s.p_max - s.p_min + 1} aoMudar={(i) => (pAmostra = s.p_min + i)} />
  </div>

  <GraficoSVG
    {series}
    eixoX={{ rotulo: s.eixo, min: s.p_min, max: s.p_max, casas: 0 }}
    eixoY={{ rotulo: 'E relativo', unidade: 'mV', min: limitesY.min, max: limitesY.max, casas: 0 }}
    descricao={`Gráfico do potencial relativo, em milivolts, contra ${s.eixo}. A linha tracejada é a resposta ideal de Nernst e a linha cheia, a resposta real com ${aB === 0 ? 'nenhum interferente' : `${s.interferente} ${rotuloB(aB)}`}; ${aB === 0 ? 'as duas coincidem.' : 'a linha cheia se achata no extremo diluído, onde o interferente passa a controlar o potencial.'}`}
    rotulosNosPontos={false}
    altura={260}
    area="redox"
    fonte="Eq. 23-15, p. 534–535 (Skoog, Holler e Nieman, 5ª ed.); k: ver o texto"
    aoEscolherPonto={(_s, p) => (pAmostra = p.x)}
  >
    {#snippet cartao({ ponto })}
      {@const c = curva.find((q) => q.pA === ponto.x)}
      {#if c}<p>{s.eixo} {c.pA}: E = {fmt(c.eMV, 1)} mV (ideal {fmt(c.eIdealMV, 1)} mV). Erro de {fmtErro(c.erroPct)}% na atividade.</p>{/if}
    {/snippet}
  </GraficoSVG>

  <p class="leitura" aria-live="polite">{leitura}</p>
  <p class="rodape">E relativo (K = 0), 25 °C. {s.k_origem}.</p>
</section>

<style>
  .ancora { display: grid; grid-template-columns: minmax(0, 1fr); gap: var(--espaco-3); min-width: 0; }
  .escolha { display: flex; flex-wrap: wrap; gap: var(--espaco-2); }
  .opcao { min-height: var(--altura-toque); }
  .opcao[aria-pressed='true'] { background: var(--area-suave); border-color: var(--area); outline: 2px solid var(--area); outline-offset: -2px; font-weight: 600; }
  .corte { min-width: 0; }
  svg { display: block; overflow: visible; }
  .sol { fill: var(--superficie); stroke: var(--borda); stroke-width: 1; }
  .mem { fill: var(--area-suave); stroke: var(--area); stroke-width: 1.5; }
  .ion-a { fill: var(--area); }
  .ion-b { fill: var(--superficie); stroke: var(--texto); stroke-width: 2; }
  .in-ion { font-size: 12px; font-weight: 700; fill: var(--superficie); }
  .in-ion.b { fill: var(--texto); }
  .sitio-a { fill: var(--area); }
  .sitio-b { fill: var(--superficie); stroke: var(--texto); stroke-width: 2; }
  .miolo { stroke: var(--texto-secundario); stroke-width: 1; stroke-dasharray: 3 3; }
  .rot { font-size: 12px; fill: var(--texto); }
  .pequeno { fill: var(--texto-secundario); }
  .chave { margin: var(--espaco-2) 0 0; display: flex; flex-wrap: wrap; gap: var(--espaco-3); font-size: var(--tamanho-rotulo); color: var(--texto-secundario); }
  .sw { display: inline-flex; align-items: center; gap: 0.35rem; }
  .sw svg { display: inline-block; }
  .controles { display: grid; gap: var(--espaco-2); max-width: 34rem; }
  .leitura { margin: 0; min-height: 6.5em; font-size: var(--tamanho-rotulo); line-height: var(--linha-rotulo); color: var(--texto); }
  .rodape { margin: 0; font-size: var(--tamanho-rotulo); color: var(--texto-secundario); }
</style>

<script lang="ts">
  // ============================================================
  // OxigenioEUltramicroeletrodos.svelte — cena 6 do M12.
  //   O₂ dissolvido: duas ondas de mesma altura, O₂ + 2H⁺ + 2e⁻ → H₂O₂ e H₂O₂ + 2H⁺ + 2e⁻ → 2H₂O (Inst5, Seção 25C-3, p. 576, Fig. 25-13); remove-se
  //   borbulhando gás inerte (em geral N₂) por vários minutos e mantendo uma corrente do gás sobre a solução. Os potenciais das ondas NÃO estão no texto
  //   lido: o eixo é esquemático e não traz valores. Ultramicroeletrodos (< ~20 µm; fibra de carbono de 5 µm de raio; correntes de pA a nA; queda iR
  //   desprezível; dispensam três eletrodos): Inst5, Seção 25G, p. 592–593, Fig. 25-35. Resistência de 100 kΩ e 1 µA: exemplo NOSSO.
  // Interação: botões; sem formulário. Props: descricao (obrigatório). Cálculo das ondas: src/lib/instrumental-voltametria.ts.
  // ============================================================
  import { escala } from '../analitica-calibracao/escala';
  import { fmt, ondaVoltametricaHidrodinamica } from '../../lib/instrumental-voltametria';

  interface Props { descricao: string }
  let { descricao }: Props = $props();
  const uid = $props.id();

  let desareada = $state(false);
  let ume = $state(false);

  // ondas esquemáticas (unidades arbitrárias): altura 1 para cada onda do O₂; analito catódico de altura 0,6 sobreposto à 2ª onda
  const W = 330, H = 200, X0 = 20, X1 = 318, Y0 = 20, Y1 = 170;
  const xe = escala(0.2, -1.4, X0, X1), yi = escala(0, 2.8, Y0, Y1);
  const onda = (e: number) => {
    const o2 = ondaVoltametricaHidrodinamica(e, -0.35, 2, 1) + ondaVoltametricaHidrodinamica(e, -0.95, 2, 1);
    const analito = ondaVoltametricaHidrodinamica(e, -0.85, 2, 0.6);
    return { o2: desareada ? 0 : o2, analito, total: (desareada ? 0 : o2) + analito };
  };
  const pts = Array.from({ length: 141 }, (_, j) => 0.2 - (j * 1.6) / 140);
  const caminho = (f: (e: number) => number) => pts.map((e, j) => `${j === 0 ? 'M' : 'L'}${xe(e).toFixed(1)},${yi(f(e)).toFixed(1)}`).join(' ');
  const dTotal = $derived(caminho((e) => onda(e).total));
  const dAnalito = $derived(caminho((e) => onda(e).analito));
  const leituraO2 = $derived(
    desareada
      ? 'Depois de borbulhar N₂ por vários minutos (e manter uma corrente do gás sobre a solução), as ondas do O₂ somem: sobra só a onda do analito, com a altura certa.'
      : 'Com ar na solução aparecem duas ondas de mesma altura, uma para cada redução de 2 e⁻ do oxigênio. A segunda cai na região do analito e soma corrente a ele: a altura medida sai maior que a verdadeira.'
  );

  // ultramicroeletrodo: escala logarítmica de corrente, 1 pA a 10 µA
  const R_OHM = 100000, I_CLAS = 1e-6, I_UME = 1e-9;
  const iR = (i: number) => i * R_OHM;
  const BW = 330, BH = 120, BX0 = 24, BX1 = 318;
  const xb = escala(-12, -5, BX0, BX1);
  const faixaClas = [-6, -5], faixaUme = [-12, -9]; // log10(A): µA a 10 µA; pA a nA
  const fV = (v: number): string => (v >= 1 ? `${fmt(v, 1)} V` : v >= 1e-3 ? `${fmt(v * 1e3, 1)} mV` : `${fmt(v * 1e6, 1)} µV`);
  const leituraUme = $derived(
    ume
      ? `Ultramicroeletrodo (menor que ~20 µm, por exemplo fibra de carbono de 5 µm de raio): correntes de pA a nA. Com ${R_OHM / 1000} kΩ de solução (exemplo nosso) e 1 nA, a queda iR é de ${fV(iR(I_UME))}: não distorce a onda, o sistema de três eletrodos deixa de ser necessário e dá para medir em solvente não aquoso de resistência alta.`
      : `Microeletrodo clássico (milímetros): correntes de microampères. Com ${R_OHM / 1000} kΩ (exemplo nosso) e 1 µA, a queda iR é de ${fV(iR(I_CLAS))}, o bastante para deslocar e distorcer a onda: é por isso que se usa o contra-eletrodo.`
  );
  const rotuloPainel = 'Painel: ondas do O₂ com e sem desareação e correntes dos eletrodos de dois tamanhos';
</script>

<section class="painel" data-area="redox" aria-label={rotuloPainel} aria-describedby={`${uid}-d`}>
  <div class="escolha" role="group" aria-label="Solução">
    <button type="button" class="botao botao-secundario opcao" aria-pressed={!desareada} onclick={() => (desareada = false)}>Saturada de ar</button>
    <button type="button" class="botao botao-secundario opcao" aria-pressed={desareada} onclick={() => (desareada = true)}>Desareada com N₂</button>
  </div>
  <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label={desareada ? 'Voltamograma de um analito catódico em solução desareada: uma só onda, de altura 0,6 unidades.' : 'Voltamograma de um analito catódico em solução com ar: duas ondas de mesma altura do oxigênio dissolvido somadas à onda do analito, que fica sobre a segunda onda do oxigênio.'}>
    <line x1={X0} x2={X1} y1={Y0} y2={Y0} class="eixo" /><line x1={X0} x2={X0} y1={Y0} y2={Y1} class="eixo" />
    <path d={dAnalito} class="analito" />
    <path d={dTotal} class="linha" />
    {#if !desareada}
      <text x={xe(-0.35) + 8} y={yi(0.5) + 14} class="t">O₂ → H₂O₂</text>
      <text x={xe(-0.95) + 8} y={yi(2.1) + 14} class="t">H₂O₂ → H₂O</text>
    {/if}
    <text x={xe(-0.85) - 6} y={yi(0.35)} text-anchor="end" class="t">analito (— —)</text>
    <text x={X1} y={Y0 + 14} text-anchor="end" class="t">E: mais negativo →  (eixo esquemático, sem valores)</text>
    <text x={X0 + 4} y={H - 8} class="t">corrente catódica ↓</text>
  </svg>
  <p class="leitura" aria-live="polite">{leituraO2}</p>

  <div class="escolha" role="group" aria-label="Tamanho do eletrodo de trabalho">
    <button type="button" class="botao botao-secundario opcao" aria-pressed={!ume} onclick={() => (ume = false)}>Microeletrodo clássico (mm)</button>
    <button type="button" class="botao botao-secundario opcao" aria-pressed={ume} onclick={() => (ume = true)}>Ultramicroeletrodo (µm)</button>
  </div>
  <svg viewBox={`0 0 ${BW} ${BH}`} role="img" aria-label={ume ? 'Faixa de corrente do ultramicroeletrodo: de picoampères a nanoampères, em escala logarítmica.' : 'Faixa de corrente do microeletrodo clássico: microampères, em escala logarítmica.'}>
    <line x1={BX0} x2={BX1} y1="70" y2="70" class="eixo" />
    {#each [-12, -9, -6] as m (m)}<line x1={xb(m)} x2={xb(m)} y1="70" y2="75" class="eixo" /><text x={xb(m)} y="90" text-anchor="middle" class="t">{m === -12 ? '1 pA' : m === -9 ? '1 nA' : '1 µA'}</text>{/each}
    <rect x={xb(faixaClas[0])} y="30" width={xb(faixaClas[1]) - xb(faixaClas[0])} height="30" class={`faixa ${!ume ? 'ativa' : ''}`} />
    <rect x={xb(faixaUme[0])} y="30" width={xb(faixaUme[1]) - xb(faixaUme[0])} height="30" class={`faixa ${ume ? 'ativa' : ''}`} />
    <text x={xb(-5.5)} y="24" text-anchor="middle" class="t">clássico</text>
    <text x={xb(-10.5)} y="24" text-anchor="middle" class="t">ultra</text>
    <text x={BX1} y={BH - 6} text-anchor="end" class="t">corrente típica (escala logarítmica) →</text>
  </svg>
  <p class="leitura" aria-live="polite">{leituraUme}</p>
  <p class="rodape">Livro: Inst5, p. 576 (O₂) e p. 592–593 (ultramicroeletrodos). Eixo das ondas esquemático; 100 kΩ, 1 µA e 1 nA: exemplo nosso.</p>
  <p class="oculto" id={`${uid}-d`}>{descricao}</p>
</section>

<style>
  .painel { display: grid; grid-template-columns: minmax(0, 1fr); gap: var(--espaco-3); min-width: 0; max-width: 40rem; }
  .escolha { display: flex; flex-wrap: wrap; gap: var(--espaco-2); }
  .opcao { min-height: var(--altura-toque); }
  .opcao[aria-pressed='true'] { background: var(--area-suave); border-color: var(--area); outline: 2px solid var(--area); outline-offset: -2px; font-weight: 600; }
  svg { display: block; width: 100%; height: auto; }
  .eixo { stroke: var(--texto-secundario); stroke-width: 1; }
  .t { font-size: 11.5px; fill: var(--texto); }
  .linha { fill: none; stroke: var(--area); stroke-width: 2.5; }
  .analito { fill: none; stroke: var(--texto); stroke-width: 1.8; stroke-dasharray: 6 4; }
  .faixa { fill: none; stroke: var(--texto-secundario); stroke-width: 1.2; stroke-dasharray: 3 3; }
  .faixa.ativa { fill: var(--area-suave); stroke: var(--area); stroke-width: 2.2; stroke-dasharray: none; }
  .leitura { margin: 0; min-height: 5.5em; font-size: var(--tamanho-rotulo); line-height: var(--linha-rotulo); color: var(--texto); }
  .rodape { margin: 0; font-size: var(--tamanho-rotulo); line-height: var(--linha-rotulo); color: var(--texto-secundario); }
  .oculto { position: absolute; width: 1px; height: 1px; overflow: hidden; clip-path: inset(50%); }
</style>

<script lang="ts">
  // ============================================================
  // OndaVoltametricaEstacionaria.svelte — cena 3 do M12: a onda em S da voltametria hidrodinâmica.
  //   i_l = k·c (Inst5, p. 569–571) com camada de Nernst de espessura δ (10⁻² a 10⁻³ cm, p. 571); onda reversível E = E½ − (0,0592/n) log[i/(i_l − i)]
  //   (Eq. 25-11 a 25-13, p. 574–575); E½ de Cd²⁺, Pb²⁺ e Cu²⁺ da Tab. 25-1 (p. 584, meio não complexante). Convenção IUPAC: o livro desenha a
  //   onda com corrente catódica positiva e potencial negativo à direita (Fig. 25-5). A, D, δ e as concentrações são exemplo NOSSO.
  // Interação: botões de espécie, passos de concentração e de potencial; sem formulário. Props: descricao (obrigatório).
  // ============================================================
  import Passo from '../analitica-estatistica/Passo.svelte';
  import { escala, marcas } from '../analitica-calibracao/escala';
  import { DADOS, correnteLimite, fmt, ondaVoltametricaHidrodinamica } from '../../lib/instrumental-voltametria';

  interface Props { descricao: string }
  let { descricao }: Props = $props();
  const uid = $props.id();
  const O = DADOS.onda_estacionaria;
  const ESP = DADOS.tab_25_1.itens;
  const CONCS = O.concentracoes_mM;
  const E_TOPO = 0.3, E_BASE = -0.9, N_E = 25; // 25 potenciais de +0,30 a −0,90 V

  let esp = $state('pb');
  let iC = $state(2);
  let iE = $state(8);
  const e = $derived(ESP.find((x) => x.id === esp)!);
  const E = $derived(E_TOPO - (iE * (E_TOPO - E_BASE)) / (N_E - 1));
  const il = (c: number) => correnteLimite(O.n, O.area_cm2, O.difusao_cm2_s, c * 1e-6, O.delta_cm) * 1e6; // µA
  const ilAtual = $derived(il(CONCS[iC]));
  const iAtual = $derived(ondaVoltametricaHidrodinamica(E, e.e_meia_onda_V, O.n, ilAtual));
  const fracao = $derived(iAtual / ilAtual);

  const W = 330, H = 230, X0 = 44, X1 = 318, Y0 = 20, Y1 = 196; // corrente catódica negativa: desce
  const I_MAX = il(CONCS[CONCS.length - 1]) * 1.1;
  const xe = escala(E_BASE, E_TOPO, X0, X1), yi = escala(0, I_MAX, Y0, Y1);
  const curva = (eMeia: number, il_: number) => Array.from({ length: 121 }, (_, j) => {
    const ee = E_BASE + (j * (E_TOPO - E_BASE)) / 120;
    return `${j === 0 ? 'M' : 'L'}${xe(ee).toFixed(1)},${yi(ondaVoltametricaHidrodinamica(ee, eMeia, O.n, il_)).toFixed(1)}`;
  }).join(' ');
  const dPrincipal = $derived(curva(e.e_meia_onda_V, ilAtual));
  const marcasE = marcas(E_BASE, E_TOPO, 5);
  const marcasI = $derived(marcas(0, I_MAX, 4));

  // perfil na camada de Nernst: c(x) vai de c0 = c(1 − i/i_l) na superfície até c em x = δ
  const PW = 330, PH = 230, PX0 = 44, PX1 = 318, PY0 = 196, PY1 = 20;
  const dUm = O.delta_cm * 1e4;
  const xpMax = dUm * 2;
  const px = escala(0, xpMax, PX0, PX1), py = escala(0, 1, PY0, PY1);
  const c0 = $derived(1 - fracao);
  const dPerfil = $derived(`M${px(0)},${py(c0)} L${px(dUm)},${py(1)} L${px(xpMax)},${py(1)}`);
  const leitura = $derived(
    `${e.rotulo} (E½ = ${fmt(e.e_meia_onda_V, 2)} V contra o ECS, p. 584), ${CONCS[iC]} mM: corrente limite ${fmt(ilAtual, 1)} µA. Em E = ${fmt(E, 2)} V a corrente é ${fmt(iAtual, 1)} µA, ${fmt(100 * fracao, 0)}% de i_l: na superfície sobram ${fmt(100 * c0, 0)}% da concentração do seio. ${Math.abs(E - e.e_meia_onda_V) < 0.013 ? 'Aqui E ≈ E½: a corrente é a metade da limite.' : ''}`
  );
</script>

<section class="painel" data-area="redox" aria-label={`Onda voltamétrica estacionária de ${e.rotulo} em ${CONCS[iC]} milimolar`} aria-describedby={`${uid}-d`}>
  <div class="escolha" role="group" aria-label="Espécie reduzida">
    {#each ESP as x (x.id)}
      <button type="button" class="botao botao-secundario opcao" aria-pressed={esp === x.id} onclick={() => (esp = x.id)}>{x.rotulo}</button>
    {/each}
  </div>
  <div class="controles">
    <Passo rotulo="Concentração" valor={`${CONCS[iC]} mM`} indice={iC} total={CONCS.length} aoMudar={(i) => (iC = i)} />
    <Passo rotulo="Potencial aplicado" valor={`${fmt(E, 2)} V`} indice={iE} total={N_E} aoMudar={(i) => (iE = i)} />
  </div>
  <div class="duas">
    <figure>
      <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label={`Onda voltamétrica de ${e.rotulo}: a corrente catódica, desenhada para baixo, sai de zero e chega ao patamar de ${fmt(ilAtual, 1)} microampères, com a metade no potencial de meia-onda de ${fmt(e.e_meia_onda_V, 2)} volts. Ponto marcado em ${fmt(E, 2)} volts, ${fmt(iAtual, 1)} microampères.`}>
        <line x1={X0} x2={X1} y1={Y0} y2={Y0} class="eixo" /><line x1={X0} x2={X0} y1={Y0} y2={Y1} class="eixo" />
        {#each marcasE as m (m)}<line x1={xe(m)} x2={xe(m)} y1={Y0 - 4} y2={Y0} class="eixo" /><text x={xe(m)} y={Y0 - 7} text-anchor="middle" class="t">{fmt(m, 1)}</text>{/each}
        {#each marcasI as m (m)}<line x1={X0 - 4} x2={X0} y1={yi(m)} y2={yi(m)} class="eixo" /><text x={X0 - 7} y={yi(m) + 4} text-anchor="end" class="t">−{fmt(m, 0)}</text>{/each}
        {#each ESP.filter((x) => x.id !== esp) as x (x.id)}
          <path d={curva(x.e_meia_onda_V, ilAtual)} class="outra" />
          <text x={xe(x.e_meia_onda_V)} y={Y1 + 12} text-anchor="middle" class="t">{x.rotulo}</text>
        {/each}
        <path d={dPrincipal} class="linha" />
        <line x1={X0} x2={xe(e.e_meia_onda_V)} y1={yi(ilAtual / 2)} y2={yi(ilAtual / 2)} class="guia" />
        <line x1={xe(e.e_meia_onda_V)} x2={xe(e.e_meia_onda_V)} y1={yi(ilAtual / 2)} y2={Y0} class="guia" />
        <text x={xe(e.e_meia_onda_V) + 5} y={yi(ilAtual / 2) - 5} class="t">E½, i_l/2</text>
        <line x1={X0} x2={X1} y1={yi(ilAtual)} y2={yi(ilAtual)} class="ref" />
        <text x={X1} y={yi(ilAtual) - 4} text-anchor="end" class="t">i_l</text>
        <circle cx={xe(E)} cy={yi(iAtual)} r="5.5" class="ponto" />
        <text x={X1} y={Y0 + 14} text-anchor="end" class="t">E (V contra o ECS) →</text>
        <text x={X0 + 4} y={H - 6} class="t">corrente catódica (µA) ↓</text>
      </svg>
      <figcaption>A onda: o patamar mede a concentração; o meio do degrau identifica a espécie.</figcaption>
    </figure>
    <figure>
      <svg viewBox={`0 0 ${PW} ${PH}`} role="img" aria-label={`Concentração do analito perto do eletrodo: na superfície vale ${fmt(100 * c0, 0)}% da concentração do seio e cresce em linha reta até ela, ao longo da camada de Nernst de ${fmt(dUm, 0)} micrômetros.`}>
        <line x1={PX0} x2={PX1} y1={PY0} y2={PY0} class="eixo" /><line x1={PX0} x2={PX0} y1={PY1} y2={PY0} class="eixo" />
        <line x1={px(dUm)} x2={px(dUm)} y1={PY1} y2={PY0} class="guia" />
        <text x={px(dUm) + 4} y={PY1 + 8} class="t">δ = {fmt(dUm, 0)} µm</text>
        <path d={dPerfil} class="linha" />
        {#each [0, 0.5, 1] as m (m)}<line x1={PX0 - 4} x2={PX0} y1={py(m)} y2={py(m)} class="eixo" /><text x={PX0 - 7} y={py(m) + 4} text-anchor="end" class="t">{fmt(m, 1)}</text>{/each}
        <text x={px(0) + 4} y={py(c0) - 6} class="t">c₀ = {fmt(c0, 2)} c</text>
        <text x={PX1} y={PH - 6} text-anchor="end" class="t">distância ao eletrodo (µm) →</text>
        <text x={PX0 + 4} y={PH - 6} class="t">c(x)/c</text>
      </svg>
      <figcaption>Dentro da camada de Nernst, o gradiente (c − c₀)/δ manda a corrente: em i_l, c₀ = 0.</figcaption>
    </figure>
  </div>
  <p class="leitura" aria-live="polite">{leitura}</p>
  <p class="rodape">Convenção do livro: corrente catódica positiva; aqui ela desce. A, D e δ iguais para os três metais: exemplo nosso.</p>
  <p class="oculto" id={`${uid}-d`}>{descricao}</p>
</section>

<style>
  .painel { display: grid; grid-template-columns: minmax(0, 1fr); gap: var(--espaco-3); min-width: 0; max-width: 46rem; }
  .controles { display: grid; grid-template-columns: repeat(auto-fit, minmax(min(100%, 15rem), 1fr)); gap: var(--espaco-2); }
  .escolha { display: flex; flex-wrap: wrap; gap: var(--espaco-2); }
  .opcao { min-height: var(--altura-toque); }
  .opcao[aria-pressed='true'] { background: var(--area-suave); border-color: var(--area); outline: 2px solid var(--area); outline-offset: -2px; font-weight: 600; }
  .duas { display: grid; grid-template-columns: repeat(auto-fit, minmax(min(100%, 18rem), 1fr)); gap: var(--espaco-3); }
  figure { margin: 0; min-width: 0; }
  figcaption { font-size: var(--tamanho-legenda); line-height: var(--linha-legenda); color: var(--texto-secundario); }
  svg { display: block; width: 100%; height: auto; }
  .eixo { stroke: var(--texto-secundario); stroke-width: 1; }
  .t { font-size: 11.5px; fill: var(--texto); }
  .linha { fill: none; stroke: var(--area); stroke-width: 2.5; }
  .outra { fill: none; stroke: var(--texto-secundario); stroke-width: 1.3; stroke-dasharray: 2 3; }
  .guia { stroke: var(--texto-secundario); stroke-width: 1; stroke-dasharray: 3 3; }
  .ref { stroke: var(--texto-secundario); stroke-width: 1; stroke-dasharray: 6 3; }
  .ponto { fill: var(--area); stroke: var(--superficie); stroke-width: 2; }
  .leitura { margin: 0; min-height: 6em; font-size: var(--tamanho-rotulo); line-height: var(--linha-rotulo); color: var(--texto); }
  .rodape { margin: 0; font-size: var(--tamanho-rotulo); line-height: var(--linha-rotulo); color: var(--texto-secundario); }
  .oculto { position: absolute; width: 1px; height: 1px; overflow: hidden; clip-path: inset(50%); }
</style>

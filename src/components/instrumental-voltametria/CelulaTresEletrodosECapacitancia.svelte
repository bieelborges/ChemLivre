<script lang="ts">
  // ============================================================
  // CelulaTresEletrodosECapacitancia.svelte — cenas 2 e 4 do M12.
  //   modo 'celula': esquema do potenciostato com três eletrodos (Inst5, Seção 25B, p. 567–568, Fig. 25-2 e nota 4 da p. 568: com dois
  //   eletrodos a queda iR distorce os voltamogramas) e o papel do eletrólito de suporte (p. 567 e 571).
  //   modo 'pulso': corrente capacitiva (decai exponencialmente) × faradaica (difusão, ∝ t^(−1/2)) depois de um degrau de potencial;
  //   a DPV e a SWV amostram no fim do pulso (Inst5, p. 585–588, Fig. 25-27 a 25-31). Valores de R, C, A, D e concentrações: exemplo NOSSO.
  // Interação: 'celula' = tocar nos eletrodos e na solução do próprio desenho + 4 fichas de montagem; 'pulso' = arrastar a linha de amostragem no gráfico e régua de concentração. Sem formulário. Props: modo ('celula' | 'pulso'), descricao (obrigatório). Cálculo: src/lib/instrumental-voltametria.ts.
  // ============================================================
  import Regua from '../visuais/Regua.svelte';
  import FichaSvg from '../visuais/FichaSvg.svelte';
  import { escala } from '../analitica-calibracao/escala';
  import { DADOS, correnteCapacitivaVarredura, correntesAposDegrau, fmt } from '../../lib/instrumental-voltametria';

  interface Props { modo: 'celula' | 'pulso'; descricao: string }
  let { modo, descricao }: Props = $props();
  const uid = $props.id();

  // ---------------- célula ----------------
  type Peca = 'trabalho' | 'referencia' | 'contra' | 'suporte';
  const PECAS: { id: Peca; rotulo: string; texto: string }[] = [
    { id: 'trabalho', rotulo: 'Eletrodo de trabalho', texto: 'Pequeno e polarizável: é nele que o analito reage. O potenciostato fixa o potencial dele em relação à referência.' },
    { id: 'referencia', rotulo: 'Eletrodo de referência', texto: 'Mantém um potencial conhecido e quase não conduz corrente (resistência maior que 10¹¹ Ω), então não sofre queda iR nem se polariza.' },
    { id: 'contra', rotulo: 'Contra-eletrodo', texto: 'Fecha o circuito e carrega toda a corrente; a reação dele (muitas vezes solvente ou mediador) não é a que se mede.' },
    { id: 'suporte', rotulo: 'Eletrólito de suporte', texto: 'Sal inerte em grande excesso: leva a corrente iônica da solução, baixa a resistência e tira do analito a tarefa de migrar, deixando só a difusão.' },
  ];
  let peca = $state<Peca>('trabalho');
  let comSuporte = $state(true);
  let tresEletrodos = $state(true);
  const I_UA = 10; // corrente de exemplo nosso
  const R_COM = 200, R_SEM = 50000; // resistências de exemplo nossas (Ω)
  const erroIR = $derived((I_UA * 1e-6) * (comSuporte ? R_COM : R_SEM));
  const pecaAtual = $derived(PECAS.find((p) => p.id === peca)!);
  const leituraCelula = $derived(
    `${pecaAtual.texto} ${tresEletrodos ? 'Com três eletrodos o potenciostato lê o potencial entre trabalho e referência, sem corrente na referência: a queda iR do trajeto até o contra-eletrodo não entra na leitura.' : `Com só dois eletrodos, o segundo faz de referência e de contra-eletrodo ao mesmo tempo: a corrente de ${I_UA} µA em ${fmt(comSuporte ? R_COM : R_SEM, 0)} Ω (exemplo nosso) desloca o potencial em ${fmt(erroIR * 1000, comSuporte ? 1 : 0)} mV e distorce o voltamograma.`} ${comSuporte ? 'Com eletrólito de suporte a migração do analito é suprimida.' : 'Sem eletrólito de suporte o analito também migra no campo elétrico e a resistência da solução é alta.'}`
  );
  const destaque = (p: Peca) => (peca === p ? 'sel' : '');

  // ---------------- pulso ----------------
  const C = DADOS.capacitiva;
  const CF = C.capacitancia_uF_cm2 * 1e-6 * C.area_cm2;
  const TEMPOS = C.tempos_amostragem_ms, CONCS = C.concentracoes_uM;
  let iT = $state(3);
  let iC = $state(0);
  const W = 330, H = 220, X0 = 52, X1 = 320, Y0 = 188, Y1 = 14;
  const T_MIN = -2, T_MAX = 2, I_MIN = -10, I_MAX = -3; // log10(ms) e log10(A)
  const xl = escala(T_MIN, T_MAX, X0, X1), yl = escala(I_MIN, I_MAX, Y0, Y1);
  const pontosT = Array.from({ length: 81 }, (_, j) => T_MIN + (j * (T_MAX - T_MIN)) / 80);
  const nCurva = (c: number) => pontosT.map((lt) => correntesAposDegrau(10 ** lt * 1e-3, C.amplitude_pulso_mV / 1000, C.resistencia_ohm, CF, 1, C.area_cm2, C.difusao_cm2_s, c * 1e-9));
  const curvas = $derived(nCurva(CONCS[iC]));
  const cam = (ys: number[]) => {
    let d = '';
    ys.forEach((y, j) => { const v = Math.log10(Math.max(y, 1e-30)); const yy = yl(Math.max(I_MIN, Math.min(I_MAX, v))); d += `${d ? 'L' : 'M'}${xl(pontosT[j]).toFixed(1)},${yy.toFixed(1)} `; });
    return d;
  };
  const dCap = $derived(cam(curvas.map((c) => c.capacitiva)));
  const dFar = $derived(cam(curvas.map((c) => c.faradaica)));
  const amostra = $derived(correntesAposDegrau(TEMPOS[iT] * 1e-3, C.amplitude_pulso_mV / 1000, C.resistencia_ohm, CF, 1, C.area_cm2, C.difusao_cm2_s, CONCS[iC] * 1e-9));
  const fundoLinear = correnteCapacitivaVarredura(C.capacitancia_uF_cm2, C.area_cm2, 0.05);
  const fI = (a: number): string => (a < 1e-12 ? 'menos de 1 pA' : a < 1e-9 ? `${fmt(a * 1e12, 0)} pA` : a < 1e-6 ? `${fmt(a * 1e9, 1)} nA` : a < 1e-3 ? `${fmt(a * 1e6, 1)} µA` : `${fmt(a * 1e3, 1)} mA`);
  const leituraPulso = $derived(
    `Degrau de ${C.amplitude_pulso_mV} mV em ${CONCS[iC]} µM. Lido ${TEMPOS[iT]} ms depois do degrau: corrente capacitiva ${fI(amostra.capacitiva)}, faradaica ${fI(amostra.faradaica)}. Na varredura linear a 50 mV/s a capacitiva de fundo é C·A·v = ${fI(fundoLinear)} o tempo todo, sem decair: ${amostra.faradaica > fundoLinear ? 'aqui o sinal faradaico ainda a supera' : 'aqui o sinal faradaico fica abaixo dela e se perde no fundo'}.`
  );
  let svgP: SVGSVGElement | undefined = $state();
  let arr = false;
  const doPonteiro = (e: PointerEvent) => {
    const m = svgP?.getScreenCTM();
    if (!m) return;
    const lt = T_MIN + ((new DOMPoint(e.clientX, e.clientY).matrixTransform(m.inverse()).x - X0) / (X1 - X0)) * (T_MAX - T_MIN);
    let melhor = 0;
    TEMPOS.forEach((t: number, j: number) => { if (Math.abs(Math.log10(t) - lt) < Math.abs(Math.log10(TEMPOS[melhor]) - lt)) melhor = j; });
    iT = melhor;
  };
  const teclaT = (e: KeyboardEvent) => {
    const d = e.key === 'ArrowRight' || e.key === 'ArrowUp' ? 1 : e.key === 'ArrowLeft' || e.key === 'ArrowDown' ? -1 : 0;
    if (d) { e.preventDefault(); iT = Math.min(TEMPOS.length - 1, Math.max(0, iT + d)); }
  };
  const marcasT = [-2, -1, 0, 1, 2];
  const marcasY = [-9, -8, -7, -6, -5, -4];
  const rotuloT = (m: number) => fmt(10 ** m, m < 0 ? -m : 0);
  const rotuloY = (m: number) => (m < -6 ? `${10 ** (m + 9)} nA` : `${10 ** (m + 6)} µA`);
</script>

<section class="painel" data-area="redox" aria-label={modo === 'celula' ? 'Célula voltamétrica de três eletrodos e eletrólito de suporte' : 'Corrente capacitiva e faradaica depois de um degrau de potencial'} aria-describedby={`${uid}-d`}>
  {#if modo === 'celula'}
    <svg viewBox="0 0 330 290" role="group" aria-label={`Esquema de uma célula voltamétrica ${tresEletrodos ? 'com três eletrodos' : 'com dois eletrodos'}, ${comSuporte ? 'com' : 'sem'} eletrólito de suporte. Peça em destaque: ${pecaAtual.rotulo}. Toque nos eletrodos ou na solução para ver o papel de cada um.`}>
      <FichaSvg x={2} y={2} w={78} h={26} rotulo="3 eletrodos" ativa={tresEletrodos} aria="Montagem com três eletrodos" onescolher={() => (tresEletrodos = true)} />
      <FichaSvg x={84} y={2} w={78} h={26} rotulo="2 eletrodos" ativa={!tresEletrodos} aria="Montagem com só dois eletrodos" onescolher={() => (tresEletrodos = false)} />
      <FichaSvg x={168} y={2} w={78} h={26} rotulo="Com sal" ativa={comSuporte} aria="Com eletrólito de suporte" onescolher={() => (comSuporte = true)} />
      <FichaSvg x={250} y={2} w={78} h={26} rotulo="Sem sal" ativa={!comSuporte} aria="Sem eletrólito de suporte" onescolher={() => (comSuporte = false)} />
      <g transform="translate(0,40)">
      <rect x="95" y="6" width="140" height="40" rx="6" class="caixa" />
      <text x="165" y="22" text-anchor="middle" class="t">potenciostato</text>
      <text x="165" y="38" text-anchor="middle" class="t">fixa E(trabalho − ref.)</text>
      <path d="M55 70 V150 Q55 232 100 232 H230 Q275 232 275 150 V70" class="vidro" />
      <rect x="57" y="110" width="216" height="120" rx="14" class="solucao" />
      <!-- fios -->
      <path d="M125 46 V80" class="fio" /><path d="M165 46 V80" class="fio" />
      {#if tresEletrodos}<path d="M205 46 V80" class="fio" />{/if}
      <!-- trabalho -->
      <rect x="119" y="80" width="12" height="102" class={`el ${destaque('trabalho')}`} />
      <rect x="116" y="176" width="18" height="10" class={`ponta ${destaque('trabalho')}`} />
      <text x="125" y="205" text-anchor="middle" class="t">trabalho</text>
      <!-- referência -->
      <rect x="159" y="80" width="12" height="80" class={`el ref ${destaque('referencia')}`} style={tresEletrodos ? '' : 'opacity:0.25'} />
      {#if tresEletrodos}<text x="165" y="205" text-anchor="middle" class="t">referência</text>{/if}
      <!-- contra -->
      <rect x="199" y="80" width="26" height="102" class={`el ${destaque('contra')}`} />
      <text x="212" y="205" text-anchor="middle" class="t">{tresEletrodos ? 'contra' : 'ref. + contra'}</text>
      {#if !tresEletrodos}<path d="M165 46 V60 H212 V80" class="fio" />{/if}
      <!-- íons -->
      {#each [[75, 130], [85, 170], [95, 205], [250, 125], [255, 165], [245, 205], [150, 215], [185, 130], [70, 150]] as p, k (k)}
        <text x={p[0]} y={p[1]} class={`ion ${comSuporte ? '' : 'apagado'} ${peca === 'suporte' ? 'sel-ion' : ''}`}>{k % 2 === 0 ? '+' : '−'}</text>
      {/each}
      {#if !comSuporte}
        <path d="M150 150 H138" class="seta" /><text x="140" y="146" class="t" text-anchor="end">migra</text>
      {/if}
      <text x="165" y="124" text-anchor="middle" class="t">analito ● difunde</text>
      <text x="165" y="246" text-anchor="middle" class="t">{comSuporte ? '+ − : sal do eletrólito de suporte' : 'sem sal: poucos íons'}</text>
      {#each [{ id: 'trabalho', x: 110, w: 30, y: 80, h: 112 }, { id: 'referencia', x: 150, w: 30, y: 80, h: 90 }, { id: 'contra', x: 195, w: 34, y: 80, h: 112 }, { id: 'suporte', x: 60, w: 40, y: 115, h: 100 }] as z (z.id)}
        <rect x={z.x} y={z.y} width={z.w} height={z.h} class="toque" role="button" tabindex="0" aria-label={PECAS.find((q) => q.id === z.id)!.rotulo} aria-pressed={peca === z.id} onclick={() => (peca = z.id as Peca)} onkeydown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); peca = z.id as Peca; } }} />
      {/each}
      </g>
    </svg>
    <p class="leitura" role="status">{leituraCelula}</p>
    <p class="rodape">Corrente de {I_UA} µA e resistências de {fmt(R_COM, 0)} Ω e {fmt(R_SEM, 0)} Ω: exemplo nosso. Livro: Inst5, p. 567–568 e 571.</p>
  {:else}
    <div class="controles">
      <span class="rot-regua">Concentração do analito: <strong>{CONCS[iC]} µM</strong></span>
      <Regua rotulo="Concentração do analito" min={0} max={CONCS.length - 1} marcas={CONCS.map((_, i) => i)} bind:valor={iC} falado={(v) => `${CONCS[v]} micromolar`} />
    </div>
    <svg bind:this={svgP} viewBox={`0 0 ${W} ${H}`} role="group" aria-label={`Corrente contra tempo, em escala logarítmica, depois de um degrau de ${C.amplitude_pulso_mV} milivolts: a corrente capacitiva cai de forma exponencial e some em poucos milissegundos; a faradaica cai devagar, como o inverso da raiz do tempo. Amostrando em ${TEMPOS[iT]} milissegundos, a capacitiva vale ${fI(amostra.capacitiva)} e a faradaica ${fI(amostra.faradaica)}. Arraste a linha de amostragem para mudar o tempo.`}>
      <line x1={X0} x2={X1} y1={Y0} y2={Y0} class="eixo" /><line x1={X0} x2={X0} y1={Y1} y2={Y0} class="eixo" />
      {#each marcasT as m (m)}<line x1={xl(m)} x2={xl(m)} y1={Y0} y2={Y0 + 4} class="eixo" /><text x={xl(m)} y={Y0 + 16} text-anchor="middle" class="t">{rotuloT(m)}</text>{/each}
      {#each marcasY as m (m)}<line x1={X0 - 4} x2={X0} y1={yl(m)} y2={yl(m)} class="eixo" /><text x={X0 - 7} y={yl(m) + 4} text-anchor="end" class="t">{rotuloY(m)}</text>{/each}
      <line x1={X0} x2={X1} y1={yl(Math.log10(fundoLinear))} y2={yl(Math.log10(fundoLinear))} class="fundo" />
      <text x={X1} y={yl(Math.log10(fundoLinear)) - 4} text-anchor="end" class="t">fundo da varredura linear</text>
      <path d={dCap} class="cap" />
      <path d={dFar} class="far" />
      <line x1={xl(Math.log10(TEMPOS[iT]))} x2={xl(Math.log10(TEMPOS[iT]))} y1={Y1} y2={Y0} class="amostra" />
      <circle cx={xl(Math.log10(TEMPOS[iT]))} cy={yl(Math.max(I_MIN, Math.log10(Math.max(amostra.faradaica, 1e-30))))} r="5" class="ponto" />
      <circle cx={xl(Math.log10(TEMPOS[iT]))} cy={Y0 - 16} r="9" class="alca" />
      <circle cx={xl(Math.log10(TEMPOS[iT]))} cy={Y0 - 16} r="20" class="toque" role="slider" tabindex="0" aria-label="Tempo de amostragem" aria-valuemin={0} aria-valuemax={TEMPOS.length - 1} aria-valuenow={iT} aria-valuetext={`${TEMPOS[iT]} milissegundos`} onkeydown={teclaT}
        onpointerdown={(e) => { arr = true; (e.currentTarget as SVGCircleElement).setPointerCapture(e.pointerId); doPonteiro(e); }} onpointermove={(e) => arr && doPonteiro(e)} onpointerup={() => (arr = false)} onpointercancel={() => (arr = false)} />
      <text x={X1} y={Y1 + 8} text-anchor="end" class="t">——— faradaica</text>
      <text x={X1} y={Y1 + 22} text-anchor="end" class="t">— — capacitiva</text>
      <text x={X1} y={H - 6} text-anchor="end" class="t">tempo depois do degrau (ms) →</text>
    </svg>
    <p class="leitura" role="status">{leituraPulso}</p>
    <p class="rodape">R = {C.resistencia_ohm} Ω, C = {C.capacitancia_uF_cm2} µF/cm², A = {fmt(C.area_cm2, 3)} cm², D = 10⁻⁵ cm²/s: exemplo nosso. Livro: pulso de 50 mV nos últimos 50 ms (p. 586).</p>
  {/if}
  <p class="oculto" id={`${uid}-d`}>{descricao}</p>
</section>

<style>
  .painel { display: grid; grid-template-columns: minmax(0, 1fr); gap: var(--espaco-3); min-width: 0; max-width: 40rem; }
  .controles { display: grid; grid-template-columns: repeat(auto-fit, minmax(min(100%, 15rem), 1fr)); gap: var(--espaco-2); }
  .rot-regua { font-size: var(--tamanho-rotulo); color: var(--texto); }
  .toque { fill: transparent; cursor: pointer; touch-action: none; }
  .toque:focus-visible { outline: 2px solid var(--destaque); outline-offset: 2px; }
  .alca { fill: var(--superficie); stroke: var(--area); stroke-width: 3; pointer-events: none; }
  svg { display: block; width: 100%; height: auto; }
  .eixo { stroke: var(--texto-secundario); stroke-width: 1; }
  .t { font-size: 11.5px; fill: var(--texto); }
  .caixa { fill: var(--superficie); stroke: var(--texto-secundario); stroke-width: 1.5; }
  .vidro { fill: none; stroke: var(--texto-secundario); stroke-width: 2; }
  .solucao { fill: var(--area-suave); opacity: 0.7; }
  .fio { fill: none; stroke: var(--texto); stroke-width: 1.5; }
  .el { fill: var(--texto-secundario); stroke: var(--texto); stroke-width: 1; }
  .el.ref { fill: var(--superficie); stroke-dasharray: 4 2; }
  .el.sel, .ponta.sel { stroke: var(--area); stroke-width: 3.5; }
  .ponta { fill: var(--texto); stroke: var(--texto); }
  .ion { font-size: 14px; fill: var(--texto); font-weight: 700; }
  .ion.apagado { opacity: 0.15; }
  .ion.sel-ion { fill: var(--area); font-size: 18px; }
  .seta { stroke: var(--texto); stroke-width: 2; }
  .fundo { stroke: var(--texto-secundario); stroke-width: 1; stroke-dasharray: 2 3; }
  .cap { fill: none; stroke: var(--texto); stroke-width: 2.2; stroke-dasharray: 7 4; }
  .far { fill: none; stroke: var(--area); stroke-width: 2.4; }
  .amostra { stroke: var(--texto-secundario); stroke-width: 1; stroke-dasharray: 3 3; }
  .ponto { fill: var(--area); stroke: var(--superficie); stroke-width: 2; }
  .leitura { margin: 0; min-height: 6.5em; font-size: var(--tamanho-rotulo); line-height: var(--linha-rotulo); color: var(--texto); }
  .rodape { margin: 0; font-size: var(--tamanho-rotulo); line-height: var(--linha-rotulo); color: var(--texto-secundario); }
  .oculto { position: absolute; width: 1px; height: 1px; overflow: hidden; clip-path: inset(50%); }
</style>

<script lang="ts">
  // ============================================================
  // BancadaSinalRuidoEMonocromador.svelte — cena 1 (âncora) do M13: o compromisso entre resolução e S/R.
  //   Painel A: monocromador Czerny–Turner (Inst5, Fig. 7-16, p. 152), rede de reflexão (Eq. 7-6, p. 153), dispersão linear recíproca
  //   (Eq. 7-10, p. 155) e largura de banda efetiva Δλ_ef = w·D⁻¹ (Eq. 7-17, p. 158); duas linhas vizinhas só se separam se Δλ_ef ≤ Δλ/2 (Fig. 7-23, p. 159).
  //   Painel B: a mesma fenda dá um sinal com ruído de detector constante (p. 100); promediar N varreduras melhora S/R com √N (Eq. 5-7 a 5-10, p. 107–108).
  //   P ∝ w² é dedução NOSSA; ruído e linhas são exemplo nosso (o Na do Exemplo 7-2, p. 158, serve de modelo para o par de linhas).
  // Interação: quatro passos (λ, rede, fenda, varreduras), sem formulário; ruído com semente (determinístico). Props: descricao (obrigatório).
  // ============================================================
  import Passo from '../analitica-estatistica/Passo.svelte';
  import { escala, marcas } from '../analitica-calibracao/escala';
  import {
    DADOS, fmt, rotacaoParaLambda, larguraBandaEfetiva, razaoValePico, varrerLinhas, potenciaRelativaDaFenda, ruidoRelativoPorVarredura,
    conjuntoDeVarreduras, mediaDasPrimeiras, razaoSinalRuidoMedida, mediaDeConjuntoSR, varreduraParaRecuperar,
  } from '../../lib/instrumental-sinais-optica';

  interface Props { descricao: string }
  let { descricao }: Props = $props();
  const uid = $props.id();
  const B = DADOS.bancada;
  const SR_MIN = DADOS.ruido.regra_deteccao.sr_minimo;

  let iL = $state(3);
  let iR = $state(2);
  let iW = $state(1);
  let iN = $state(0);

  const lambda = $derived(B.lambda_opcoes_nm[iL]);
  const ranhuras = $derived(B.ranhuras_mm_opcoes[iR]);
  const w = $derived(B.fendas_mm_opcoes[iW]);
  const n = $derived(B.n_varreduras_opcoes[iN]);
  const phi = $derived(rotacaoParaLambda(ranhuras, B.meio_desvio_K_graus, lambda));
  const reflexao = $derived((phi ?? 0) - B.meio_desvio_K_graus);
  const lb = $derived(larguraBandaEfetiva(ranhuras, B.focal_mm, w, reflexao));
  const DL = B.separacao_linhas_nm;
  const vale = $derived(razaoValePico(DL, lb.deltaLambda_nm));
  const estado = $derived(vale < 0.02 ? 'separadas' : vale < 0.98 ? 'em parte' : 'fundidas');
  const potencia = $derived(potenciaRelativaDaFenda(w, B.fenda_referencia_mm));
  const sigma = $derived(ruidoRelativoPorVarredura(w, B.fenda_referencia_mm, B.ruido_detector_relativo));

  // espectro: duas linhas de intensidade 1 em λ ± 0,3 nm vistas pela fenda triangular
  const meia = $derived(Math.max(1.2, 2.4 * lb.deltaLambda_nm));
  const NP = B.pontos_do_espectro;
  const linhas = $derived([{ lambda: lambda - DL / 2, intensidade: 1 }, { lambda: lambda + DL / 2, intensidade: 1 }]);
  const curva = $derived(varrerLinhas(linhas, lambda - meia, lambda + meia, NP, lb.deltaLambda_nm));
  const limpo = $derived(curva.map((p) => p.sinal));
  const conjunto = $derived(conjuntoDeVarreduras(limpo, sigma, B.semente, B.n_varreduras_opcoes[B.n_varreduras_opcoes.length - 1]));
  const media = $derived(mediaDasPrimeiras(conjunto, n));
  const srMedida = $derived(razaoSinalRuidoMedida(limpo, media));
  const srPrevista = $derived(mediaDeConjuntoSR(Math.max(...limpo), sigma, n).srN);
  const nRecuperar = $derived(varreduraParaRecuperar(B.fenda_referencia_mm, w));

  const W = 330, H = 180, X0 = 40, X1 = 322, YB = 150, YT = 14;
  const xs = $derived(escala(lambda - meia, lambda + meia, X0, X1));
  const yA = escala(0, 2.2, YB, YT);
  const yB = escala(-1.5, 3.5, YB, YT);
  const casas = $derived(meia < 2 ? 2 : meia < 20 ? 1 : 0);
  const marcasX = $derived(marcas(lambda - meia, lambda + meia, 3));
  const caminho = (ys: number[], y: (v: number) => number) => ys.map((v, i) => `${i === 0 ? 'M' : 'L'}${xs(curva[i].lambda).toFixed(1)},${y(v).toFixed(1)}`).join(' ');
  const dA = $derived(caminho(limpo, yA));
  const dBlimpo = $derived(caminho(limpo, yB));
  const dBmedia = $derived(caminho(media, yB));

  // desenho do monocromador (esquemático): o ângulo da rede é o φ calculado
  const rot = $derived(phi ?? 0);
  const leitura = $derived(
    `Rede de ${ranhuras} ranhuras/mm girada ${fmt(rot, 1)}° da ordem zero seleciona ${fmt(lambda, 1)} nm. Com fenda de ${fmt(w, 2)} mm e dispersão de ${fmt(lb.dReciproca_nm_mm, 2)} nm/mm, a largura de banda efetiva é ${fmt(lb.deltaLambda_nm, 2)} nm: as duas linhas, separadas de ${fmt(DL, 1)} nm, ficam ${estado}${estado === 'separadas' ? ' (Δλ_ef ≤ Δλ/2)' : ''}. A potência que chega ao detector é ${fmt(100 * potencia, potencia < 0.1 ? 2 : 0)}% da de uma fenda de 1 mm.`
  );
  const leituraB = $derived(
    `${n} ${n === 1 ? 'varredura' : 'varreduras'}: S/R medida ${fmt(srMedida, 1)} (prevista ${fmt(srPrevista, 1)}, crescendo com √N). ${srMedida < SR_MIN[1] ? 'Abaixo de 2 a 3 não se detecta o sinal com segurança (p. 100). ' : ''}${nRecuperar > 1 ? `Recuperar a S/R da fenda de 1 mm custaria ${nRecuperar} varreduras (dedução nossa).` : ''}`
  );
</script>

<section class="painel" data-area="elementos" aria-label="Bancada do monocromador e do ruído: fenda, resolução e número de varreduras" aria-describedby={`${uid}-d`}>
  <div class="controles">
    <Passo rotulo="Comprimento de onda (gira a rede)" valor={`${fmt(lambda, 1)} nm`} indice={iL} total={B.lambda_opcoes_nm.length} aoMudar={(i) => (iL = i)} />
    <Passo rotulo="Densidade da rede" valor={`${ranhuras} ranh./mm`} indice={iR} total={B.ranhuras_mm_opcoes.length} aoMudar={(i) => (iR = i)} />
    <Passo rotulo="Largura da fenda" valor={`${fmt(w, 2)} mm`} indice={iW} total={B.fendas_mm_opcoes.length} aoMudar={(i) => (iW = i)} />
    <Passo rotulo="Varreduras somadas (N)" valor={`${n}`} indice={iN} total={B.n_varreduras_opcoes.length} aoMudar={(i) => (iN = i)} />
  </div>
  <div class="tres">
    <figure>
      <svg viewBox="0 0 330 230" role="img" aria-label={`Esquema de um monocromador Czerny–Turner: a luz entra pela fenda de entrada, é colimada por um espelho, difratada pela rede girada ${fmt(rot, 1)} graus, focalizada por outro espelho e sai pela fenda de saída até o detector.`}>
        <path class="feixe" d="M62,34 L96,186" /><path class="feixe" d="M96,186 L165,56" /><path class="feixe" d="M165,56 L236,186" /><path class="feixe" d="M236,186 L270,34" />
        <line class="espelho" x1="80" y1="190" x2="112" y2="182" /><line class="espelho" x1="220" y1="182" x2="252" y2="190" />
        <g transform={`rotate(${-rot.toFixed(2)} 165 56)`} class="giro">
          <rect x="141" y="53" width="48" height="6" class="rede" />
          {#each [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10] as k (k)}<line x1={144 + k * 4.2} x2={144 + k * 4.2} y1="59" y2="64" class="eixo" />{/each}
        </g>
        <line class="fenda" x1="52" x2="72" y1="34" y2="34" /><line class="fenda" x1="260" x2="280" y1="34" y2="34" />
        <rect x="258" y="14" width="24" height="10" class="detector" />
        <text x="62" y="22" text-anchor="middle" class="t">entrada</text>
        <text x="228" y="22" text-anchor="end" class="t">saída</text>
        <text x="286" y="12" class="t">detector</text>
        <text x="165" y="86" text-anchor="middle" class="t">rede</text>
        <text x="96" y="214" text-anchor="middle" class="t">espelho colimador</text>
        <text x="238" y="214" text-anchor="middle" class="t">espelho de foco</text>
      </svg>
      <figcaption>Girar a rede (φ = {fmt(rot, 1)}°) põe {fmt(lambda, 1)} nm na fenda de saída.</figcaption>
    </figure>
    <figure>
      <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label={`Duas linhas vizinhas, separadas por ${fmt(DL, 1)} nanômetros, vistas por uma fenda com largura de banda efetiva de ${fmt(lb.deltaLambda_nm, 2)} nanômetros: ficam ${estado}. Razão entre o vale e o pico: ${fmt(vale, 2)}.`}>
        <line x1={X0} x2={X1} y1={YB} y2={YB} class="eixo" /><line x1={X0} x2={X0} y1={YT} y2={YB} class="eixo" />
        {#each marcasX as m (m)}<line x1={xs(m)} x2={xs(m)} y1={YB} y2={YB + 4} class="eixo" /><text x={xs(m)} y={YB + 16} text-anchor="middle" class="t">{fmt(m, casas)}</text>{/each}
        <path d={dA} class="linha" />
        <line x1={xs(lambda - DL / 2)} x2={xs(lambda - DL / 2)} y1={yA(2.1)} y2={YB} class="guia" /><line x1={xs(lambda + DL / 2)} x2={xs(lambda + DL / 2)} y1={yA(2.1)} y2={YB} class="guia" />
        <text x={X1} y={H - 4} text-anchor="end" class="t">λ (nm) →</text>
        <text x={X0 + 4} y={YT + 8} class="t">vale/pico = {fmt(vale, 2)}</text>
      </svg>
      <figcaption>Painel A: resolução. Separadas só se Δλ_ef ≤ Δλ/2.</figcaption>
    </figure>
    <figure>
      <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label={`Sinal do detector com ruído, média de ${n} varreduras: S/R medida ${fmt(srMedida, 1)}.`}>
        <defs><clipPath id={`${uid}-c`}><rect x={X0} y={YT} width={X1 - X0} height={YB - YT} /></clipPath></defs>
        <line x1={X0} x2={X1} y1={YB} y2={YB} class="eixo" /><line x1={X0} x2={X0} y1={YT} y2={YB} class="eixo" />
        {#each marcasX as m (m)}<line x1={xs(m)} x2={xs(m)} y1={YB} y2={YB + 4} class="eixo" /><text x={xs(m)} y={YB + 16} text-anchor="middle" class="t">{fmt(m, casas)}</text>{/each}
        <g clip-path={`url(#${uid}-c)`}><path d={dBlimpo} class="ref" /><path d={dBmedia} class="linha fina" /></g>
        <text x={X1} y={H - 4} text-anchor="end" class="t">λ (nm) →</text>
        <text x={X0 + 4} y={YT + 8} class="t">S/R = {fmt(srMedida, 1)} · N = {n}</text>
      </svg>
      <figcaption>Painel B: ruído. A linha tracejada é o sinal sem ruído.</figcaption>
    </figure>
  </div>
  <p class="leitura" aria-live="polite">{leitura}</p>
  <p class="leitura" aria-live="polite">{leituraB}</p>
  <p class="rodape">Ruído do detector constante e semente fixa: exemplo nosso. P ∝ w² é dedução nossa; os livros só dizem que a potência cai muito (Inst5, p. 159).</p>
  <p class="oculto" id={`${uid}-d`}>{descricao}</p>
</section>

<style>
  .painel { display: grid; grid-template-columns: minmax(0, 1fr); gap: var(--espaco-3); min-width: 0; }
  .controles { display: grid; grid-template-columns: repeat(auto-fit, minmax(min(100%, 15rem), 1fr)); gap: var(--espaco-2); }
  .tres { display: grid; grid-template-columns: repeat(auto-fit, minmax(min(100%, 17rem), 1fr)); gap: var(--espaco-3); }
  figure { margin: 0; min-width: 0; }
  figcaption { font-size: var(--tamanho-legenda); line-height: var(--linha-legenda); color: var(--texto-secundario); }
  svg { display: block; width: 100%; height: auto; }
  .eixo { stroke: var(--texto-secundario); stroke-width: 1; }
  .t { font-size: 11.5px; fill: var(--texto); }
  .linha { fill: none; stroke: var(--area); stroke-width: 2.5; }
  .linha.fina { stroke-width: 1.5; }
  .ref { fill: none; stroke: var(--texto-secundario); stroke-width: 1.2; stroke-dasharray: 3 3; }
  .guia { stroke: var(--texto-secundario); stroke-width: 1; stroke-dasharray: 3 3; }
  .feixe { fill: none; stroke: var(--area); stroke-width: 1.8; }
  .espelho { stroke: var(--texto); stroke-width: 4; stroke-linecap: round; }
  .rede { fill: var(--area-suave); stroke: var(--area); stroke-width: 1.5; }
  .giro { transition: transform 0.3s ease; }
  .fenda { stroke: var(--texto); stroke-width: 4; }
  .detector { fill: var(--area-suave); stroke: var(--texto); stroke-width: 1.2; }
  .leitura { margin: 0; min-height: 4.5em; font-size: var(--tamanho-rotulo); line-height: var(--linha-rotulo); color: var(--texto); }
  .rodape { margin: 0; font-size: var(--tamanho-rotulo); line-height: var(--linha-rotulo); color: var(--texto-secundario); }
  .oculto { position: absolute; width: 1px; height: 1px; overflow: hidden; clip-path: inset(50%); }
  @media (prefers-reduced-motion: reduce) { .giro { transition: none; } }
</style>

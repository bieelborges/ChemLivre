<script lang="ts">
  // ============================================================
  // DesconvolucaoDoisComponentes.svelte — cena 6 (parte 1) do M14: dois espectros sobrepostos e o sistema 2×2 de Beer aditivo
  //   (Eq. 13-9, p. 278; Prob. 14-6, p. 320: Co e Ni com 8-hidroxiquinolina, ε a 365 e 700 nm). Só esses quatro ε vêm do livro; o formato dos
  //   espectros entre eles é esquemático e NOSSO, e a mistura (6,0 e 4,0 × 10⁻⁵ mol/L) também. Erro de leitura de ±0,002 em A (nosso, pior caso simples).
  // Interação: dois passos (λ1 e λ2). Sem formulário. Props: descricao.
  // ============================================================
  import Passo from '../analitica-estatistica/Passo.svelte';
  import { escala, marcas } from '../analitica-calibracao/escala';
  import { DADOS, fmt, cientifico, epsilonEsquematico, matrizDoPar, misturaComErroDeLeitura } from '../../lib/instrumental-uv-vis';

  interface Props { descricao: string }
  let { descricao }: Props = $props();
  const uid = $props.id();
  const P = DADOS.especies_modelo.par_co_ni_8hq;
  const LAMBDAS = [330, 365, 400, 450, 500, 550, 600, 650, 700, 750];
  const { Co: cX, Ni: cY } = P.mistura_exemplo_mol_L;
  const DA = 0.002;
  let i1 = $state(1);
  let i2 = $state(8);
  const l1 = $derived(LAMBDAS[i1]);
  const l2 = $derived(LAMBDAS[i2]);
  const r = $derived(misturaComErroDeLeitura(cX, cY, 1, matrizDoPar(l1, l2), DA));
  const mal = $derived(!Number.isFinite(r.cX) || r.condicionamento > 100);

  const W = 330, H = 200, X0 = 40, X1 = 322, YT = 14, YB = 160;
  const LN = Array.from({ length: 72 }, (_, k) => 320 + k * 6);
  const xl = escala(320, 750, X0, X1);
  const ymax = 0.5;
  const ya = escala(0, ymax, YB, YT);
  const aX = (l: number) => epsilonEsquematico('Co', l) * cX;
  const aY = (l: number) => epsilonEsquematico('Ni', l) * cY;
  const trilha = (g: (l: number) => number) => LN.map((l, k) => `${k === 0 ? 'M' : 'L'}${xl(l).toFixed(1)},${ya(Math.min(ymax, g(l))).toFixed(1)}`).join(' ');
  const leitura = $derived(
    mal
      ? `λ₁ = ${l1} nm e λ₂ = ${l2} nm: os dois espectros têm quase a mesma razão nestes pontos (condicionamento ${Number.isFinite(r.condicionamento) ? fmt(r.condicionamento, 0) : '∞'}). Um erro de só ${fmt(DA, 3)} em A muda as concentrações para Co ${Number.isFinite(r.cX) ? cientifico(r.cX, 1) : '?'} e Ni ${Number.isFinite(r.cY) ? cientifico(r.cY, 1) : '?'} mol/L (erros de ${Number.isFinite(r.erroX) ? fmt(100 * r.erroX, 0) : '∞'} % e ${Number.isFinite(r.erroY) ? fmt(100 * r.erroY, 0) : '∞'} %). Separe os comprimentos de onda.`
      : `λ₁ = ${l1} nm e λ₂ = ${l2} nm: o sistema 2×2 devolve Co ${cientifico(r.cX, 2)} e Ni ${cientifico(r.cY, 2)} mol/L (reais: ${cientifico(cX, 1)} e ${cientifico(cY, 1)}), com erro de ${fmt(100 * r.erroX, 1)} % e ${fmt(100 * r.erroY, 1)} % para um erro de leitura de ${fmt(DA, 3)} em A. Condicionamento ${fmt(r.condicionamento, 0)}.`,
  );
</script>

<section class="painel" data-area="elementos" aria-label="Mistura de dois componentes: dois comprimentos de onda e o sistema linear" aria-describedby={`${uid}-d`}>
  <div class="controles">
    <Passo rotulo="λ₁" valor={`${l1} nm`} indice={i1} total={LAMBDAS.length} aoMudar={(k) => (i1 = k)} />
    <Passo rotulo="λ₂" valor={`${l2} nm`} indice={i2} total={LAMBDAS.length} aoMudar={(k) => (i2 = k)} />
  </div>
  <figure>
    <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label={`Três espectros de absorbância entre 320 e 750 nanômetros: o cobalto, com banda forte em 365 e fraca em 700; o níquel, com banda forte em 365 e quase nada em 700; e a soma. Duas linhas verticais marcam λ1 em ${l1} e λ2 em ${l2} nanômetros.`}>
      <line x1={X0} x2={X1} y1={YB} y2={YB} class="eixo" /><line x1={X0} x2={X0} y1={YT} y2={YB} class="eixo" />
      {#each [350, 450, 550, 650, 750] as l (l)}<line x1={xl(l)} x2={xl(l)} y1={YB} y2={YB + 4} class="eixo" /><text x={xl(l)} y={YB + 16} text-anchor="middle" class="t">{l}</text>{/each}
      {#each marcas(0, ymax, 5) as v (v)}<line x1={X0 - 4} x2={X0} y1={ya(v)} y2={ya(v)} class="eixo" /><text x={X0 - 7} y={ya(v) + 4} text-anchor="end" class="t">{fmt(v, 1)}</text>{/each}
      <path d={trilha(aX)} class="x" /><path d={trilha(aY)} class="y" /><path d={trilha((l) => aX(l) + aY(l))} class="soma" />
      <line x1={xl(l1)} x2={xl(l1)} y1={YT} y2={YB} class="marca" /><line x1={xl(l2)} x2={xl(l2)} y1={YT} y2={YB} class="marca2" />
      <text x={xl(l1) + 3} y={YT + 9} class="t">λ₁</text><text x={xl(l2) + 3} y={YT + 21} class="t">λ₂</text>
      <text x={X1} y={H - 4} text-anchor="end" class="t">λ (nm) →</text><text x={X0 + 4} y={H - 4} class="t">A (b = 1 cm) ↑</text>
    </svg>
    <figcaption>Cheia: Co. Tracejada: Ni. Pontilhada grossa: a mistura, soma das duas.</figcaption>
  </figure>
  <p class="leitura" aria-live="polite">{leitura}</p>
  <p class="rodape">ε a 365 e 700 nm: Inst5, Prob. 14-6, p. 320. Formato do espectro e a mistura: exemplo nosso.</p>
  <p class="oculto" id={`${uid}-d`}>{descricao}</p>
</section>

<style>
  .painel { display: grid; grid-template-columns: minmax(0, 1fr); gap: var(--espaco-3); min-width: 0; max-width: 46rem; }
  .controles { display: flex; flex-wrap: wrap; gap: var(--espaco-2); }
  .controles :global(.passo) { flex: 1 1 16rem; }
  figure { margin: 0; min-width: 0; }
  figcaption { font-size: var(--tamanho-legenda); line-height: var(--linha-legenda); color: var(--texto-secundario); }
  svg { display: block; width: 100%; height: auto; }
  .eixo { stroke: var(--texto-secundario); stroke-width: 1; }
  .t { font-size: 11.5px; fill: var(--texto); }
  .x { fill: none; stroke: var(--area); stroke-width: 2.6; }
  .y { fill: none; stroke: var(--texto); stroke-width: 2.2; stroke-dasharray: 7 4; }
  .soma { fill: none; stroke: var(--texto-secundario); stroke-width: 3.2; stroke-dasharray: 1 4; stroke-linecap: round; }
  .marca { stroke: var(--texto); stroke-width: 1.4; }
  .marca2 { stroke: var(--texto); stroke-width: 1.4; stroke-dasharray: 5 3; }
  .leitura { margin: 0; min-height: 7em; font-size: var(--tamanho-rotulo); line-height: var(--linha-rotulo); color: var(--texto); }
  .rodape { margin: 0; font-size: var(--tamanho-rotulo); line-height: var(--linha-rotulo); color: var(--texto-secundario); }
  .oculto { position: absolute; width: 1px; height: 1px; overflow: hidden; clip-path: inset(50%); }
</style>

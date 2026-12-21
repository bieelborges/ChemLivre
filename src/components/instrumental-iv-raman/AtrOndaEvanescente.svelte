<script lang="ts">
  // ============================================================
  // AtrOndaEvanescente.svelte — cena 4 do M16: reflexão total atenuada (ATR) e a profundidade da onda evanescente.
  // Fonte: Inst5, Seção 17B-3, p. 376–378 (profundidade depende de λ, dos índices e do ângulo; "alguns micrômetros"; cristais KRS-5, Ge, ZnSe;
  // ângulos 30°, 45° ou 60°, Fig. 17-11). A fórmula de dp (Harrick) e os índices de refração vêm de Chemistry LibreTexts / PIKE Technologies (ver JSON).
  // Interação: três passos (cristal, ângulo, número de onda). Sem animação. Props: descricao.
  // ============================================================
  import Passo from '../analitica-estatistica/Passo.svelte';
  import { DADOS, fmt, escala, profundidadePenetracaoATR, lambdaUmDeNumeroDeOnda, anguloCriticoGraus, campoEvanescente } from '../../lib/instrumental-iv-raman';

  interface Props { descricao: string }
  let { descricao }: Props = $props();
  const uid = $props.id();
  const A = DADOS.atr;
  let ic = $state(0), ia = $state(1), iv = $state(1);
  const cr = $derived(A.cristais[ic]);
  const teta = $derived(A.angulos_graus[ia]);
  const nu = $derived(A.numeros_de_onda_cm1[iv]);
  const lambda = $derived(lambdaUmDeNumeroDeOnda(nu));
  const crit = $derived(anguloCriticoGraus(cr.n, A.n_amostra));
  const dp = $derived(profundidadePenetracaoATR(lambda, cr.n, A.n_amostra, teta));

  const W = 330, Y_BASE = 72, ESP = 32, PXUM = 22;
  const delta = $derived(2 * ESP * Math.tan((teta * Math.PI) / 180));
  const quicadas = $derived.by(() => {
    const xs: number[] = [];
    for (let x = 30 + delta / 2; x < W - 20; x += delta) xs.push(x);
    return xs;
  });
  const feixe = $derived.by(() => {
    const p = [`18,${Y_BASE - ESP}`];
    for (const x of quicadas) { p.push(`${x.toFixed(1)},${Y_BASE}`); p.push(`${(x + delta / 2).toFixed(1)},${Y_BASE - ESP}`); }
    return p.join(' ');
  });
  const perfil = (x: number) => {
    if (dp === null) return '';
    const zs = [0, 0.5, 1, 1.5, 2, 3].map((k) => k * dp);
    const lados = zs.map((z) => `${(x + 22 * campoEvanescente(z, dp)).toFixed(1)},${(Y_BASE + z * PXUM).toFixed(1)}`);
    const esq = zs.map((z) => `${(x - 22 * campoEvanescente(z, dp)).toFixed(1)},${(Y_BASE + z * PXUM).toFixed(1)}`).reverse();
    return [...lados, ...esq].join(' ');
  };
  const yEsc = escala(0, 1, Y_BASE, Y_BASE + PXUM);
  const leitura = $derived(
    dp === null
      ? `Com ${cr.rotulo} (n ≈ ${fmt(cr.n, 2)}) e amostra de n ≈ ${fmt(A.n_amostra, 1)}, o ângulo crítico é ${fmt(crit, 1)}°: a ${teta}° o feixe não é totalmente refletido e atravessa a amostra, sem ATR. Escolha um ângulo maior ou um cristal de índice mais alto.`
      : `${cr.rotulo}, ${teta}°, ${fmt(nu, 0)} cm⁻¹ (λ = ${fmt(lambda, 2)} µm): a onda evanescente cai a 1/e em dp ≈ ${fmt(dp, 2)} µm dentro da amostra, em cada uma das ${quicadas.length} reflexões. Número de onda menor, λ maior, penetra mais: por isso as bandas de baixo número de onda saem relativamente mais fortes que no espectro de transmissão. Ângulo crítico: ${fmt(crit, 1)}°.`,
  );
</script>

<section class="painel" data-area="elementos" aria-label="Reflexão total atenuada e onda evanescente" aria-describedby={`${uid}-d`}>
  <div class="controles">
    <Passo rotulo="Cristal" valor={cr.rotulo} indice={ic} total={A.cristais.length} aoMudar={(k) => (ic = k)} />
    <Passo rotulo="Ângulo de incidência" valor={`${teta}°`} indice={ia} total={A.angulos_graus.length} aoMudar={(k) => (ia = k)} />
    <Passo rotulo="Número de onda" valor={`${fmt(nu, 0)} cm⁻¹`} indice={iv} total={A.numeros_de_onda_cm1.length} aoMudar={(k) => (iv = k)} />
  </div>
  <figure>
    <svg viewBox={`0 0 ${W} 150`} role="img" aria-label={dp === null ? `Cristal sobre a amostra; a ${teta} graus o feixe não sofre reflexão total e atravessa a amostra.` : `Cristal sobre a amostra; o feixe quica ${quicadas.length} vezes na face de baixo e, em cada reflexão, um campo evanescente penetra ${fmt(dp, 2)} micrômetros na amostra, decaindo com a profundidade.`}>
      <rect x="10" y={Y_BASE - ESP} width={W - 20} height={ESP} class="cristal" /><text x="16" y={Y_BASE - ESP + 14} class="t">cristal {cr.rotulo}</text>
      <rect x="10" y={Y_BASE} width={W - 20} height="70" class="amostra" /><text x="16" y="140" class="t">amostra (n ≈ {fmt(A.n_amostra, 1)})</text>
      <polyline points={feixe} class="feixe" class:fura={dp === null} />
      {#if dp !== null}{#each quicadas as x (x)}<polygon points={perfil(x)} class="onda" />{/each}{/if}
      {#if dp !== null}<line x1={W - 14} x2={W - 14} y1={yEsc(0)} y2={yEsc(1)} class="regua" /><text x={W - 18} y={Y_BASE + 14} text-anchor="end" class="t">1 µm</text>{/if}
      {#if dp === null}<line x1="100" y1={Y_BASE} x2="180" y2={Y_BASE + 62} class="feixe fura" />{/if}
    </svg>
  </figure>
  <p class="leitura" aria-live="polite">{leitura}</p>
  <p class="rodape">Fórmula de dp (equação de Harrick) e índices típicos (ZnSe 2,4; KRS-5 2,37; Ge 4,0): Chemistry LibreTexts / PIKE Technologies; o Inst5 (p. 377) descreve os fatores. Pastilha de KBr: Inst5, p. 366.</p>
  <p class="oculto" id={`${uid}-d`}>{descricao}</p>
</section>

<style>
  .painel { display: grid; grid-template-columns: minmax(0, 1fr); gap: var(--espaco-3); min-width: 0; max-width: 46rem; }
  .controles { display: grid; grid-template-columns: minmax(0, 1fr); gap: var(--espaco-2); }
  figure { margin: 0; min-width: 0; }
  svg { display: block; width: 100%; height: auto; }
  .t { font-size: 11.5px; fill: var(--texto); }
  .cristal { fill: var(--area-suave); stroke: var(--texto); stroke-width: 2; }
  .amostra { fill: none; stroke: var(--texto-secundario); stroke-width: 1.5; stroke-dasharray: 4 3; }
  .feixe { fill: none; stroke: var(--texto); stroke-width: 2; }
  .feixe.fura { stroke-dasharray: 5 3; }
  .onda { fill: var(--area); stroke: var(--texto); stroke-width: 1.2; fill-opacity: 0.85; }
  .regua { stroke: var(--destaque); stroke-width: 3; }
  .leitura { margin: 0; min-height: 8em; font-size: var(--tamanho-rotulo); line-height: var(--linha-rotulo); color: var(--texto); }
  .rodape { margin: 0; font-size: var(--tamanho-rotulo); line-height: var(--linha-rotulo); color: var(--texto-secundario); }
  .oculto { position: absolute; width: 1px; height: 1px; overflow: hidden; clip-path: inset(50%); }
</style>

<script lang="ts">
  // ============================================================
  // SensibilidadeFundoEscuro.svelte — cena 4 do M15: por que a fluorescência é mais sensível (F ∝ P0 sobre fundo escuro; A = log(P0/P) não depende de P0).
  //   Inst5, Eq. 15-6, p. 331; Fund8, Seção 27C, p. 842–843 (Eq. 27.5 e 27.7); ruído de transmitância k1 = 0,0030 (Inst5, Tab. 13-3, p. 283).
  //   Φ = 0,5 e o ruído de escuro de 1 × 10⁻⁴ de P0 são exemplo NOSSO (sensibilidade no JSON).
  // Interação: dois passos (ganho da fonte e absorbância da amostra). Sem formulário. Props: descricao.
  // ============================================================
  import Passo from '../analitica-estatistica/Passo.svelte';
  import { DADOS, fmt, escala, absorbanciaDeUmaAmostra, fluorescenciaComGanho, incertezaRelativaAbsorcao, incertezaRelativaFluorescencia } from '../../lib/instrumental-luminescencia';

  interface Props { descricao: string }
  let { descricao }: Props = $props();
  const uid = $props.id();
  const S = DADOS.sensibilidade;
  let ig = $state(0);
  let ia = $state(2);
  const g = $derived(S.ganhos_p0[ig]);
  const A = $derived(S.absorbancias[ia]);
  const aLida = $derived(absorbanciaDeUmaAmostra(g, A));
  const F = $derived(fluorescenciaComGanho(g, A, S.phi));
  const uAbs = $derived(100 * incertezaRelativaAbsorcao(A, S.sigma_T));
  const uFlu = $derived(100 * incertezaRelativaFluorescencia(g, A, S.phi, S.ruido_escuro_relativo));

  const W = 330, H = 150, X0 = 120, X1 = 318;
  const xs = escala(-3, 2, X0, X1); // log10 de σc/c em %
  const lg = (v: number) => Math.log10(Math.min(100, Math.max(1e-3, v)));
  const leitura = $derived(
    `Fonte ${fmt(g, 0)}× mais forte, amostra de A = ${fmt(A, 3)}. Absorção: a absorbância lida continua ${fmt(aLida, 3)} (só a razão P/P₀ importa) e a incerteza na concentração é de ${fmt(uAbs, 1)} %, porque P e P₀ são quase iguais. Fluorescência: o sinal vale ${fmt(F, 4)} (unidades relativas), ${fmt(g, 0)}× o da fonte original, sobre fundo quase escuro; a incerteza cai para ${fmt(uFlu, uFlu < 0.1 ? 3 : 2)} %.`,
  );
</script>

<section class="painel" data-area="elementos" aria-label="Sensibilidade da fluorescência contra a absorção" aria-describedby={`${uid}-d`}>
  <Passo rotulo="Potência da fonte" valor={`${fmt(g, 0)}×`} indice={ig} total={S.ganhos_p0.length} aoMudar={(k) => (ig = k)} />
  <Passo rotulo="Absorbância da amostra" valor={fmt(A, 3)} indice={ia} total={S.absorbancias.length} aoMudar={(k) => (ia = k)} />
  <figure>
    <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label={`Duas barras horizontais em escala logarítmica da incerteza relativa na concentração: absorção, ${fmt(uAbs, 1)} por cento, não muda com a potência da fonte; fluorescência, ${fmt(uFlu, 3)} por cento, cai quando a fonte fica mais forte.`}>
      {#each [0.001, 0.01, 0.1, 1, 10, 100] as v (v)}<line x1={xs(Math.log10(v))} x2={xs(Math.log10(v))} y1="14" y2="100" class="grade" /><text x={xs(Math.log10(v))} y="116" text-anchor="middle" class="t">{fmt(v, v < 1 ? (v < 0.01 ? 3 : v < 0.1 ? 2 : 1) : 0)}</text>{/each}
      <text x="8" y="44" class="t">Absorção</text>
      <rect x={X0} y="26" width={Math.max(2, xs(lg(uAbs)) - X0)} height="26" class="barra vazada" />
      <text x="8" y="88" class="t">Fluorescência</text>
      <rect x={X0} y="70" width={Math.max(2, xs(lg(uFlu)) - X0)} height="26" class="barra" />
      <text x={X1} y={H - 6} text-anchor="end" class="t">σc/c (%), escala logarítmica →</text>
    </svg>
    <figcaption>Barra vazada: absorção. Barra cheia: fluorescência. Mais curta é melhor.</figcaption>
  </figure>
  <p class="leitura" aria-live="polite">{leitura}</p>
  <p class="rodape">Livro: F é proporcional a P₀ (Eq. 15-6) e a fluorescência é de 10 a 1000 vezes mais sensível (Fund8, p. 842–843). Ruído de escuro fixo de 1 × 10⁻⁴ e Φ = 0,5 são exemplo nosso; com a fonte muito forte o ruído do próprio sinal passaria a mandar.</p>
  <p class="oculto" id={`${uid}-d`}>{descricao}</p>
</section>

<style>
  .painel { display: grid; grid-template-columns: minmax(0, 1fr); gap: var(--espaco-3); min-width: 0; max-width: 46rem; }
  figure { margin: 0; min-width: 0; }
  figcaption { font-size: var(--tamanho-legenda); line-height: var(--linha-legenda); color: var(--texto-secundario); }
  svg { display: block; width: 100%; height: auto; }
  .grade { stroke: var(--texto-secundario); stroke-width: 0.6; stroke-dasharray: 2 3; }
  .t { font-size: 11.5px; fill: var(--texto); }
  .barra { fill: var(--area); stroke: var(--texto); stroke-width: 1.5; }
  .barra.vazada { fill: var(--superficie); }
  .leitura { margin: 0; min-height: 7em; font-size: var(--tamanho-rotulo); line-height: var(--linha-rotulo); color: var(--texto); }
  .rodape { margin: 0; font-size: var(--tamanho-rotulo); line-height: var(--linha-rotulo); color: var(--texto-secundario); }
  .oculto { position: absolute; width: 1px; height: 1px; overflow: hidden; clip-path: inset(50%); }
</style>

<script lang="ts">
  // ============================================================
  // ConvergenciaDoDesvio.svelte — cena 2: o s estimado com poucas réplicas oscila em torno do σ verdadeiro.
  //
  // Simulação: réplicas normais (semente fixa) com média 9,982 mL e σ = 0,0056 mL (o quadro-resumo das 50 pipetagens do livro,
  // Skoog Tab. 6.2, p. 110). Cada ponto é o s calculado com as N primeiras réplicas, com divisor N − 1 (Eq. 6.4, p. 117).
  // Tocar num ponto (ou usar o passo) mostra ν, s, CV (Eq. 6.9, p. 123) e "x̄ ± s" arredondado ao primeiro dígito incerto (p. 136).
  // Gráfico: GraficoSVG (genérico). Props: descricao (obrigatório)
  // ============================================================
  import GraficoSVG from '../visuais/GraficoSVG.svelte';
  import { RESUMO_PIPETAGENS, estatisticasBasicas, fmt, formatarMedida, normaisPadrao } from '../../lib/analitica-estatistica';
  import FichaSvg from '../visuais/FichaSvg.svelte';

  interface Props {
    descricao: string;
  }
  let { descricao }: Props = $props();

  const SIGMA = RESUMO_PIPETAGENS.desvio_padrao;
  const MU = RESUMO_PIPETAGENS.media;
  const NS = [3, 4, 5, 6, 8, 10, 15, 20, 30, 50];
  let semente = $state(11);
  let iN = $state(2);

  const xsTodos = $derived(normaisPadrao(semente, 50).map((z) => MU + SIGMA * z));
  const estat = $derived(Object.fromEntries(NS.map((n) => [n, estatisticasBasicas(xsTodos.slice(0, n))])));
  const e = $derived(estat[NS[iN]]);
  const serie = $derived({
    id: 's',
    rotulo: 's calculado com N réplicas',
    ligar: true,
    pontos: NS.map((n) => ({ x: n, y: estat[n].s, chave: String(n), destaque: n === NS[iN] })),
  });
</script>

<div class="conv" data-area="quimiometria">
  <GraficoSVG
    series={[serie]}
    eixoX={{ rotulo: 'N (réplicas)', min: 0, max: 52 }}
    eixoY={{ rotulo: 's', unidade: 'mL', min: 0, max: 0.012, casas: 3 }}
    linhasY={[{ valor: SIGMA, rotulo: 'σ = 0,0056' }]}
    rotulosNosPontos={false}
    altura={260}
    area="quimiometria"
    fonte="Simulação com σ do quadro-resumo da Tab. 6.2 (Skoog, p. 110)"
    aoEscolherPonto={(_s, p) => {
      const i = NS.indexOf(Number(p.chave));
      if (i >= 0) iN = i;
    }}
    {descricao}
  />
  <div class="painel">
    <p class="nota">Toque num ponto do gráfico para escolher N (setas do teclado também): N = {NS[iN]}.</p>
    <p class="leitura" aria-live="polite">
      ν = N − 1 = {e.gl} · s = {fmt(e.s, 4)} mL · CV = {fmt(e.cv, 3)}%<br />
      x̄ ± s = {formatarMedida(e.media, e.s)} mL
    </p>
    <svg class="fichas" viewBox="0 0 200 40" role="group" aria-label="Sortear">
      <FichaSvg x={2} y={4} w={170} h={30} rotulo="Nova amostra" aria="Nova amostra: sortear outras réplicas" onescolher={() => (semente += 1)} />
    </svg>
  </div>
</div>

<style>
  .conv {
    display: grid;
    gap: var(--espaco-3);
    min-width: 0;
  }
  .painel {
    display: grid;
    gap: var(--espaco-2);
    max-width: 34rem;
  }
  .leitura {
    margin: 0;
    min-height: 3em;
    font-family: var(--fonte-mono);
    font-size: var(--tamanho-formula);
    line-height: var(--linha-formula);
    color: var(--texto);
  }
  .nota {
    margin: 0;
    font-size: var(--tamanho-rotulo);
    line-height: var(--linha-rotulo);
    color: var(--texto-secundario);
  }
  .fichas {
    width: 200px;
    height: 40px;
  }
</style>

<script lang="ts">
  // ============================================================
  // LimpezaDigitalDeSinal.svelte — cena 6 do M13: filtros digitais sobre UMA varredura ruidosa.
  //   Média móvel sem pesos (Inst5, Fig. 5-13, p. 110); alisamento polinomial de Savitzky–Golay (p. 110–111; 5 pontos: −3, 12, 17, 12, −3 ÷ 35, Fig. 5-14a);
  //   filtro passa-baixa digital por transformada de Fourier (Fig. 5-12, p. 109–110). Todo alisamento reduz o ruído e distorce algo do sinal (p. 111).
  //   A média de N varreduras (Eq. 5-7 a 5-10) já está na âncora e não se repete aqui. Espectro, ruído e janelas: exemplo NOSSO, ruído com semente.
  // Interação: quatro botões de método e um passo de janela/corte; sem formulário. Props: descricao (obrigatório).
  // ============================================================
  import Passo from '../analitica-estatistica/Passo.svelte';
  import { escala, marcas } from '../analitica-calibracao/escala';
  import {
    DADOS, fmt, espectroDeExemplo, conjuntoDeVarreduras, suavizacaoMediaMovel, suavizacaoSavitzkyGolay, filtroPassaBaixaFFT, rms, distorcaoDoPico,
  } from '../../lib/instrumental-sinais-optica';

  interface Props { descricao: string }
  let { descricao }: Props = $props();
  const uid = $props.id();
  const L = DADOS.limpeza;
  const METODOS = [
    { id: 'nenhum', rotulo: 'Sem filtro' },
    { id: 'media', rotulo: 'Média móvel' },
    { id: 'sg', rotulo: 'Savitzky–Golay' },
    { id: 'fft', rotulo: 'Fourier passa-baixa' },
  ] as const;
  type Metodo = (typeof METODOS)[number]['id'];
  const CORTES = [0.5, 0.3, 0.15, 0.08];
  let metodo = $state<Metodo>('sg');
  let iJ = $state(2);

  const limpo = espectroDeExemplo(L.n_pontos, L.picos);
  const ruidoso = conjuntoDeVarreduras(limpo, L.ruido_relativo, L.semente, 1)[0];
  const aplicar = (s: number[]): number[] => {
    if (metodo === 'media') return suavizacaoMediaMovel(s, L.janelas_opcoes[iJ]);
    if (metodo === 'sg') return suavizacaoSavitzkyGolay(s, L.janelas_opcoes[iJ]);
    if (metodo === 'fft') return filtroPassaBaixaFFT(s, CORTES[iJ]);
    return s;
  };
  const filtrado = $derived(aplicar(ruidoso));
  const dist = $derived(metodo === 'nenhum' ? 0 : distorcaoDoPico(limpo, aplicar(limpo)));
  const r0 = rms(ruidoso, limpo);
  const r1 = $derived(rms(filtrado, limpo));
  const parametro = $derived(metodo === 'fft' ? `${fmt(100 * CORTES[iJ], 0)}% da frequência de Nyquist` : `${L.janelas_opcoes[iJ]} pontos`);

  const W = 330, H = 200, X0 = 34, X1 = 322, YT = 14, YB = 170;
  const xs = escala(0, L.n_pontos - 1, X0, X1), ys = escala(-0.35, 1.45, YB, YT);
  const caminho = (v: number[]) => v.map((y, i) => `${i === 0 ? 'M' : 'L'}${xs(i).toFixed(1)},${ys(y).toFixed(1)}`).join(' ');
  const dRuido = caminho(ruidoso), dLimpo = caminho(limpo);
  const dFiltro = $derived(caminho(filtrado));
  const marcasY = marcas(0, 1.4, 4);
  const leitura = $derived(
    metodo === 'nenhum'
      ? `Uma varredura com ruído: erro rms de ${fmt(r0, 3)} contra um pico de altura 1. Escolha um filtro para ver o que se ganha e o que se perde.`
      : `${METODOS.find((m) => m.id === metodo)!.rotulo} com ${parametro}: o erro rms cai de ${fmt(r0, 3)} para ${fmt(r1, 3)} (${fmt(r0 / r1, 1)} vezes menor), mas o pico mais alto fica ${fmt(100 * dist, 1)}% mais baixo. ${metodo === 'sg' ? 'O polinômio acompanha a curvatura do pico e distorce menos que a média simples na mesma janela.' : metodo === 'media' ? 'A média simples dá peso igual a pontos distantes e achata o pico.' : 'Cortar frequências demais também corta a forma do pico.'}`
  );
</script>

<section class="painel" data-area="elementos" aria-label="Filtros digitais para limpar uma varredura ruidosa" aria-describedby={`${uid}-d`}>
  <div class="escolha" role="group" aria-label="Método de filtragem">
    {#each METODOS as m (m.id)}
      <button type="button" class="botao botao-secundario opcao" aria-pressed={metodo === m.id} onclick={() => (metodo = m.id)}>{m.rotulo}</button>
    {/each}
  </div>
  <Passo rotulo={metodo === 'fft' ? 'Corte do filtro' : 'Janela'} valor={parametro} indice={iJ} total={4} aoMudar={(i) => (iJ = i)} desativado={metodo === 'nenhum'} />
  <figure>
    <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label={`Espectro com dois picos e ruído, ${L.n_pontos} pontos. ${metodo === 'nenhum' ? 'Sem filtro.' : `Filtrado por ${METODOS.find((m) => m.id === metodo)!.rotulo}, ${parametro}.`} Erro rms ${fmt(r1, 3)}; pico ${fmt(100 * dist, 1)} por cento mais baixo.`}>
      <line x1={X0} x2={X1} y1={ys(0)} y2={ys(0)} class="eixo" /><line x1={X0} x2={X0} y1={YT} y2={YB} class="eixo" />
      {#each marcasY as m (m)}<line x1={X0 - 4} x2={X0} y1={ys(m)} y2={ys(m)} class="eixo" /><text x={X0 - 7} y={ys(m) + 4} text-anchor="end" class="t">{fmt(m, 1)}</text>{/each}
      <path d={dRuido} class="ruido" /><path d={dLimpo} class="ref" />
      {#if metodo !== 'nenhum'}<path d={dFiltro} class="linha" />{/if}
      <text x={X1} y={H - 4} text-anchor="end" class="t">posição no espectro →</text>
      <text x={X0 + 4} y={H - 4} class="t">sinal ↑</text>
    </svg>
    <figcaption>Cinza: varredura com ruído. Tracejado: o sinal verdadeiro. Linha cheia: o resultado do filtro.</figcaption>
  </figure>
  <p class="leitura" aria-live="polite">{leitura}</p>
  <p class="oculto" id={`${uid}-d`}>{descricao}</p>
</section>

<style>
  .painel { display: grid; grid-template-columns: minmax(0, 1fr); gap: var(--espaco-3); min-width: 0; max-width: 46rem; }
  .escolha { display: flex; flex-wrap: wrap; gap: var(--espaco-2); }
  .opcao { min-height: var(--altura-toque); }
  .opcao[aria-pressed='true'] { background: var(--area-suave); border-color: var(--area); outline: 2px solid var(--area); outline-offset: -2px; font-weight: 600; }
  figure { margin: 0; min-width: 0; }
  figcaption { font-size: var(--tamanho-legenda); line-height: var(--linha-legenda); color: var(--texto-secundario); }
  svg { display: block; width: 100%; height: auto; }
  .eixo { stroke: var(--texto-secundario); stroke-width: 1; }
  .t { font-size: 11.5px; fill: var(--texto); }
  .ruido { fill: none; stroke: var(--texto-secundario); stroke-width: 1; opacity: 0.7; }
  .ref { fill: none; stroke: var(--texto); stroke-width: 1.2; stroke-dasharray: 4 3; }
  .linha { fill: none; stroke: var(--area); stroke-width: 2.5; }
  .leitura { margin: 0; min-height: 6.5em; font-size: var(--tamanho-rotulo); line-height: var(--linha-rotulo); color: var(--texto); }
  .oculto { position: absolute; width: 1px; height: 1px; overflow: hidden; clip-path: inset(50%); }
</style>

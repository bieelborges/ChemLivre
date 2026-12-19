<script lang="ts">
  // ============================================================
  // IndiceDeKovatsCG.svelte — cena 6 do M20: o índice de retenção de Kovats como régua de n-alcanos (Inst5, Seção 27D-1, p. 633–634, Fig. 27-12). Três exemplos:
  //   (1) Problema 27-20 (p. 639): 1-hexeno entre n-pentano e n-hexano; o valor 558 é cálculo NOSSO com os dados do enunciado (o acervo não traz a resposta);
  //   (2) benzeno 644 e tolueno 749 em esqualano a 60 °C (Fig. 27-12, p. 634); (3) acenafteno a 140 °C em três fases: 1 460, 1 500 e 2 084 (p. 634).
  //   O n-alcano vale 100·n em qualquer fase e temperatura (p. 634); os índices dos outros solutos mudam com a fase. GC-EM: só texto (EntendaMelhor).
  // Interação: um passo escolhe o exemplo. Sem formulário. Props: descricao.
  // ============================================================
  import Passo from '../analitica-estatistica/Passo.svelte';
  import { DADOS, fmt, escala, indiceDoProblema2720 } from '../../lib/instrumental-cg';

  interface Props { descricao: string }
  let { descricao }: Props = $props();
  const uid = $props.id();
  const K = DADOS.kovats;
  const P = K.problema_27_20;
  const EXEMPLOS = [
    { id: 'hexeno', nome: '1-hexeno (Problema 27-20)' },
    { id: 'aromaticos', nome: 'Benzeno e tolueno (esqualano, 60 °C)' },
    { id: 'acenafteno', nome: 'Acenafteno em três fases (140 °C)' },
  ];
  let ie = $state(0);
  const ex = $derived(EXEMPLOS[ie].id);

  const I = indiceDoProblema2720();
  const lt = (t: number) => Math.log10(t - P.tM_min);
  const l5 = lt(P.n_pentano_min), l6 = lt(P.n_hexano_min), lx = lt(P.hexeno_min);

  const W = 330, H = 214, X0 = 40, X1 = 310, Y0 = 18, Y1 = 150;
  // exemplo 1: log t' contra o índice (de 460 a 640)
  const ex1x = escala(460, 640, X0, X1);
  const ex1y = escala(0, 0.7, Y1, Y0);
  // exemplos 2 e 3: régua
  const RX0 = 24, RX1 = 306;
  const faixa = $derived(ex === 'aromaticos' ? { a: 500, b: 900 } : { a: 1400, b: 2200 });
  const rx = $derived(escala(faixa.a, faixa.b, RX0, RX1));
  const alcanos = $derived(Array.from({ length: (faixa.b - faixa.a) / 100 + 1 }, (_, i) => faixa.a + i * 100));
  const marcasReg = $derived(
    ex === 'aromaticos'
      ? K.fig_27_12.map((m, i) => ({ nome: m.nome, indice: m.indice, linha: i }))
      : K.acenafteno.map((m, i) => ({ nome: m.fase, indice: m.indice, linha: i })),
  );
  const leitura = $derived(
    ex === 'hexeno'
      ? `Tempos ajustados (tR − tM, com tM = ${fmt(P.tM_min, 3)} min): n-pentano ${fmt(P.n_pentano_min - P.tM_min, 3)}, 1-hexeno ${fmt(P.hexeno_min - P.tM_min, 3)}, n-hexano ${fmt(P.n_hexano_min - P.tM_min, 3)} min. Em log, o 1-hexeno fica a ${fmt((lx - l5) / (l6 - l5) * 100, 0)} % do caminho entre C5 e C6: I = 100·(5 + ${fmt((lx - l5) / (l6 - l5), 3)}) ≈ ${fmt(I, 0)} (cálculo nosso; o livro dá só os dados). Interpolar em tempo, e não em log, daria outro número.`
      : ex === 'aromaticos'
        ? 'Em esqualano a 60 °C, o benzeno tem índice 644 e o tolueno 749 (Fig. 27-12, p. 634): o benzeno sai entre o n-hexano (600) e o n-heptano (700); o tolueno, logo depois do n-heptano. O n-heptano vale 700 por definição, em qualquer coluna.'
        : `O acenafteno, a ${K.acenafteno_temperatura_c} °C, tem índice ${K.acenafteno.map((a) => fmt(a.indice, 0)).join(', ')} nas três fases (da menos para a mais polar): o índice de um soluto muda com a fase, mas os n-alcanos ficam parados em 100·n. Por isso a escala serve de referência entre colunas.`,
  );
</script>

<section class="painel" data-area="solidos" aria-label="Índice de retenção de Kovats" aria-describedby={`${uid}-d`}>
  <Passo rotulo="Exemplo" valor={`${ie + 1} de ${EXEMPLOS.length}: ${EXEMPLOS[ie].nome}`} indice={ie} total={EXEMPLOS.length} aoMudar={(k) => (ie = k)} />
  <figure>
    <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label={`Índice de retenção de Kovats: ${EXEMPLOS[ie].nome}. ${leitura}`}>
      {#if ex === 'hexeno'}
        <line x1={X0} x2={X1} y1={Y1} y2={Y1} class="eixo" /><line x1={X0} x2={X0} y1={Y0} y2={Y1} class="eixo" />
        <text x="4" y={Y0 + 2} class="rot">log (tR − tM)</text>
        {#each [500, 600] as v (v)}<line x1={ex1x(v)} x2={ex1x(v)} y1={Y1} y2={Y1 + 4} class="eixo" /><text x={ex1x(v)} y={Y1 + 17} text-anchor="middle" class="rot">{v === 500 ? 'C5 = 500' : 'C6 = 600'}</text>{/each}
        <line x1={ex1x(500)} x2={ex1x(600)} y1={ex1y(l5)} y2={ex1y(l6)} class="reta" />
        <circle cx={ex1x(500)} cy={ex1y(l5)} r="5" class="alcano" /><circle cx={ex1x(600)} cy={ex1y(l6)} r="5" class="alcano" />
        <text x={ex1x(500) - 8} y={ex1y(l5) - 8} text-anchor="end" class="rot">n-pentano</text><text x={ex1x(600) + 8} y={ex1y(l6) - 8} class="rot">n-hexano</text>
        <line x1={X0} x2={ex1x(I)} y1={ex1y(lx)} y2={ex1y(lx)} class="proj" /><line x1={ex1x(I)} x2={ex1x(I)} y1={ex1y(lx)} y2={Y1} class="proj" />
        <rect x={ex1x(I) - 5} y={ex1y(lx) - 5} width="10" height="10" class="soluto" />
        <text x={ex1x(I) + 10} y={Y1 - 8} class="rot forte">1-hexeno: I ≈ {fmt(I, 0)}</text>
        <text x="8" y={H - 20} class="rot">índice de retenção (= 100 × número de carbonos nos alcanos)</text>
      {:else}
        <line x1={RX0} x2={RX1} y1="80" y2="80" class="eixo" />
        {#each alcanos as v, i (v)}
          <line x1={rx(v)} x2={rx(v)} y1="72" y2="88" class="eixo" />
          {#if ex === 'aromaticos' || i % 2 === 0}<text x={rx(v)} y="106" text-anchor="middle" class="rot">{ex === 'aromaticos' && v === 700 ? 'n-heptano 700' : v}</text>{/if}
        {/each}
        <text x="8" y="126" class="rot">n-alcanos (100 × nº de carbonos): fixos em qualquer fase</text>
        {#each marcasReg as m (m.nome)}
          {@const y = ex === 'aromaticos' ? 42 : 24 + m.linha * 16}
          <line x1={rx(m.indice)} x2={rx(m.indice)} y1={y + 4} y2="80" class="proj" />
          <rect x={rx(m.indice) - 5} y={y - 5} width="10" height="10" class="soluto" />
          {@const esq = rx(m.indice) > 200 && ex !== 'aromaticos' || (ex === 'aromaticos' && m.linha === 0)}
          <text x={rx(m.indice) + (esq ? -9 : 9)} y={y + 4} text-anchor={esq ? 'end' : 'start'} class="rot forte">{m.nome} {m.indice}</text>
        {/each}
        <text x="8" y={H - 20} class="rot">índice de retenção</text>
      {/if}
    </svg>
  </figure>
  <p class="leitura" aria-live="polite">{leitura}</p>
  <p class="rodape">Índices de benzeno, tolueno e acenafteno: Inst5, p. 634. O valor 558 do 1-hexeno é cálculo nosso com os tempos do Problema 27-20 (p. 639). Fora de escala vertical.</p>
  <p class="oculto" id={`${uid}-d`}>{descricao}</p>
</section>

<style>
  .painel { display: grid; grid-template-columns: minmax(0, 1fr); gap: var(--espaco-3); min-width: 0; max-width: 46rem; }
  figure { margin: 0; min-width: 0; }
  svg { display: block; width: 100%; height: auto; }
  .eixo { stroke: var(--texto-secundario); stroke-width: 1.2; }
  .reta { stroke: var(--area); stroke-width: 2.6; }
  .alcano { fill: var(--area); stroke: var(--texto); stroke-width: 1.4; }
  .soluto { fill: var(--fundo); stroke: var(--texto); stroke-width: 2.2; }
  .proj { stroke: var(--texto); stroke-width: 1.2; stroke-dasharray: 3 3; }
  .rot { font-size: 11.5px; fill: var(--texto); }
  .rot.forte { font-weight: 700; }
  .leitura { margin: 0; min-height: 9em; font-size: var(--tamanho-rotulo); line-height: var(--linha-rotulo); color: var(--texto); }
  .rodape { margin: 0; font-size: var(--tamanho-rotulo); line-height: var(--linha-rotulo); color: var(--texto-secundario); }
  .oculto { position: absolute; width: 1px; height: 1px; overflow: hidden; clip-path: inset(50%); }
</style>

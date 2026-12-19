<script lang="ts">
  // ============================================================
  // DecompositorResolucaoMestra.svelte — cena 5 do M19: a equação mestra Rs = (√N/4)·((α−1)/α)·(k/(1+k)) (Inst5, Eq. 26-21, p. 610) ligada a dois
  //   picos gaussianos. Rs ≥ 1,5: separação essencialmente completa; sobreposição de ~4 % em Rs = 1,0 e ~0,3 % em 1,5 (Fig. 26-11, p. 610).
  //   Janela de k de 1 a 5 e k < 10: Inst5, p. 612 (Fig. 26-12). Valores de partida: exemplo nosso. O livro escreve k' (aqui k).
  // Interação: três passos (N, α, k) e a fórmula viva: tocar num símbolo realça o fator na figura. Sem formulário. Props: descricao.
  // ============================================================
  import Passo from '../analitica-estatistica/Passo.svelte';
  import FormulaViva from '../visuais/FormulaViva.svelte';
  import {
    DADOS, fmt, escala, marcas, parDePicos, resolucaoCromatografica, sobreposicaoPct, classeDeResolucao, tempoRelativo, curvaDoCromatograma, pratosNecessarios,
  } from '../../lib/instrumental-teoria-cromatografica';

  interface Props { descricao: string }
  let { descricao }: Props = $props();
  const uid = $props.id();
  const R = DADOS.resolucao;
  let iN = $state(R.passos_n.indexOf(R.padrao.n));
  let iA = $state(R.passos_alfa.indexOf(R.padrao.alfa));
  let iK = $state(R.passos_k.indexOf(R.padrao.k));
  let ativo = $state<string | null>(null);
  const N = $derived(R.passos_n[iN]);
  const alfa = $derived(R.passos_alfa[iA]);
  const k = $derived(R.passos_k[iK]);
  const res = $derived(resolucaoCromatografica(N, alfa, k));
  const classe = $derived(classeDeResolucao(res.Rs));
  const tRel = $derived(tempoRelativo(N, k, R.padrao.n, R.padrao.k));
  const nParaUm5 = $derived(pratosNecessarios(1.5, alfa, k));
  const NOMES = { coeluicao: 'sem separação útil', parcial: 'separação parcial', quase: 'quase completa (cerca de 4 % de sobreposição em Rs = 1,0)', 'linha-de-base': 'linha de base (separação essencialmente completa)' };
  const par = $derived(parDePicos(N, alfa, k, N / R.padrao.n));
  const sobrep = $derived(sobreposicaoPct(res.Rs));

  const W = 330, H = 262, X0 = 14, X1 = 318, Y0 = 16, Y1 = 118;
  const xMax = $derived(par.tRB * 1.2 + 0.5);
  const xs = $derived(escala(0, xMax, X0, X1));
  const picoMax = $derived(Math.max(1 / (par.A.sigma * Math.sqrt(2 * Math.PI)), 1 / (par.B.sigma * Math.sqrt(2 * Math.PI))) * 1.08);
  const ys = $derived((v: number) => Y1 - Math.min(1, v / picoMax) * (Y1 - Y0));
  const caminho = (p: typeof par.A) => curvaDoCromatograma([p], 0, xMax, 200).map((q, i) => `${i ? 'L' : 'M'}${xs(q.t).toFixed(1)} ${ys(q.y).toFixed(1)}`).join(' ');
  const somaCaminho = $derived(curvaDoCromatograma([par.A, par.B], 0, xMax, 240).map((q, i) => `${i ? 'L' : 'M'}${xs(q.t).toFixed(1)} ${ys(q.y).toFixed(1)}`).join(' '));
  const ticks = $derived(marcas(0, xMax, 4));

  // barras dos três fatores, cada uma na sua escala
  const BX0 = 124, BX1 = 318;
  const barras = $derived([
    { id: 'n', nome: '√N / 4', v: res.termoEficiencia, max: 32, txt: fmt(res.termoEficiencia, 1) },
    { id: 'alfa', nome: '(α − 1)/α', v: res.termoSeletividade, max: 0.2, txt: fmt(res.termoSeletividade, 3) },
    { id: 'k', nome: 'k / (1 + k)', v: res.termoRetencao, max: 1, txt: fmt(res.termoRetencao, 2) },
  ]);
  const GY = 168;
  const rx = escala(0, 2.5, BX0, BX1);
  const termos = $derived([
    { id: 'rs', simbolo: 'R', sub: 's', nome: 'Resolução', explicacao: 'Distância entre os picos em larguras de pico. Com Rs de 1,5 ou mais a separação é essencialmente completa.', valor: fmt(res.Rs, 2), fonte: 'Inst5, Eq. 26-21, p. 610' },
    '=',
    { id: 'n', simbolo: '√N', nome: 'Eficiência da coluna', explicacao: 'N é o número de pratos. Entra pela raiz: dobrar N (coluna duas vezes mais longa) melhora Rs por √2 e dobra o tempo.', valor: fmt(res.termoEficiencia * 4, 0), fonte: 'Inst5, p. 610–612 (Ex. 26-1)' },
    '/ 4 ×',
    { id: 'alfa', simbolo: '(α − 1)/α', nome: 'Seletividade', explicacao: 'Depende só dos dois solutos e das fases. Com α = 1 vale zero e nenhum N separa os picos.', valor: fmt(res.termoSeletividade, 3), fonte: 'Inst5, p. 610 e 612–613' },
    '×',
    { id: 'k', simbolo: 'k/(1 + k)', nome: 'Retenção', explicacao: 'Cresce depressa até k perto de 2 e depois satura; acima de 10 quase não ajuda e o tempo aumenta muito.', valor: fmt(res.termoRetencao, 2), fonte: 'Inst5, p. 612 (Fig. 26-12)' },
  ]);
  const leitura = $derived(
    `N = ${fmt(N, 0)}, α = ${fmt(alfa, 2)}, k = ${fmt(k, 1)}: Rs = ${fmt(res.termoEficiencia, 1)} × ${fmt(res.termoSeletividade, 3)} × ${fmt(res.termoRetencao, 2)} = ${fmt(res.Rs, 2)}, ${NOMES[classe]}. ` +
      `Sobreposição das áreas: cerca de ${sobrep >= 10 ? fmt(sobrep, 0) : fmt(sobrep, 2)} %. Tempo de eluição relativo ao ponto de partida: ${fmt(tRel, 1)} vez(es). ` +
      (alfa <= 1 ? 'Com α = 1 os picos coeluem para qualquer N: só mudar a química (fase, solvente ou temperatura) separa.' : res.Rs < 1.5 ? `Para Rs = 1,5 com este α e este k seriam necessários cerca de ${fmt(nParaUm5, 0)} pratos.` : 'Já passou de 1,5: aumentar N só gasta tempo.'),
  );
</script>

<section class="painel" data-area="solidos" aria-label="A equação mestra da resolução cromatográfica" aria-describedby={`${uid}-d`}>
  <FormulaViva
    bind:ativo
    area="solidos"
    mostrarValores
    abrirCartao={false}
    descricao="Equação mestra da resolução: Rs é igual à raiz de N dividida por 4, vezes alfa menos 1 sobre alfa, vezes k sobre 1 mais k. Os três fatores medem eficiência da coluna, seletividade e retenção."
    {termos}
  />
  <Passo rotulo="Pratos N" valor={fmt(N, 0)} indice={iN} total={R.passos_n.length} aoMudar={(i) => (iN = i)} />
  <Passo rotulo="Seletividade α" valor={fmt(alfa, 2)} indice={iA} total={R.passos_alfa.length} aoMudar={(i) => (iA = i)} />
  <Passo rotulo="Retenção k" valor={fmt(k, 1)} indice={iK} total={R.passos_k.length} aoMudar={(i) => (iK = i)} />
  <figure>
    <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label={`Dois picos gaussianos, A menos retido e B mais retido, e três barras: eficiência, seletividade e retenção. ${leitura}`}>
      <line x1={X0} x2={X1} y1={Y1} y2={Y1} class="eixo" />
      {#each ticks as v (v)}<text x={xs(v)} y={Y1 + 14} text-anchor="middle" class="rot">{fmt(v, v < 10 ? 1 : 0)}</text>{/each}
      <text x={X1} y={Y1 + 28} text-anchor="end" class="rot">tempo relativo (tM do ponto de partida = 1)</text>
      <path d={`${somaCaminho} L${xs(xMax)} ${Y1} L${xs(0)} ${Y1} Z`} class="soma" />
      <path d={caminho(par.A)} class="linhaA" /><path d={caminho(par.B)} class="linhaB" />
      <text x={xs(par.tRA) - 5} y={Y0 + 2} text-anchor="end" class="rot forte">A</text><text x={xs(par.tRB) + 6} y={Y0 + 2} class="rot forte">B</text>
      {#each barras as b, i (b.id)}
        {@const y = GY + i * 24}
        <text x="8" y={y + 4} class={ativo === b.id ? 'rot forte' : 'rot'}>{b.nome} = {b.txt}</text>
        <rect x={BX0} y={y - 7} width={BX1 - BX0} height="14" class="trilho" />
        <rect x={BX0} y={y - 7} width={Math.max(2, (b.v / b.max) * (BX1 - BX0))} height="14" class={ativo === b.id ? 'barra ativa' : 'barra'} />
      {/each}
      <text x="8" y={GY + 76} class={ativo === 'rs' ? 'rot forte' : 'rot'}>Rs = {fmt(res.Rs, 2)}</text>
      <rect x={BX0} y={GY + 66} width={BX1 - BX0} height="14" class="trilho" />
      <rect x={BX0} y={GY + 66} width={Math.max(2, Math.min(1, res.Rs / 2.5) * (BX1 - BX0))} height="14" class={ativo === 'rs' ? 'barra ativa' : 'barra'} />
      {#each [0.75, 1.0, 1.5] as m (m)}
        <line x1={rx(m)} x2={rx(m)} y1={GY + 62} y2={GY + 84} class="limite" /><text x={rx(m)} y={GY + 98} text-anchor="middle" class="rot">{fmt(m, m === 1 ? 1 : 2)}</text>
      {/each}
    </svg>
    <figcaption>As barras mostram os três fatores, cada um na sua escala (a de α vai só até 0,2). Marcas do Rs: 0,75, 1,0 e 1,5. A fórmula acima também é tocável.</figcaption>
  </figure>
  <p class="leitura" aria-live="polite">{leitura}</p>
  <p class="rodape">Os picos usam N = 16 (tR/W)² para a largura de cada um; o Rs da fórmula supõe larguras iguais e difere um pouco do Rs medido nos picos (Eq. 26-20). Janela de k de 1 a 5: Inst5, p. 612. Valores iniciais: exemplo nosso. O livro escreve k'.</p>
  <p class="oculto" id={`${uid}-d`}>{descricao}</p>
</section>

<style>
  .painel { display: grid; grid-template-columns: minmax(0, 1fr); gap: var(--espaco-3); min-width: 0; max-width: 46rem; }
  figure { margin: 0; min-width: 0; }
  figcaption { font-size: var(--tamanho-legenda); line-height: var(--linha-legenda); color: var(--texto-secundario); }
  svg { display: block; width: 100%; height: auto; }
  .eixo { stroke: var(--texto-secundario); stroke-width: 1.2; }
  .soma { fill: var(--area-suave); opacity: 0.85; }
  .linhaA { fill: none; stroke: var(--area); stroke-width: 2.6; }
  .linhaB { fill: none; stroke: var(--texto); stroke-width: 2.2; stroke-dasharray: 6 3; }
  .trilho { fill: var(--superficie); stroke: var(--borda); stroke-width: 1; }
  .barra { fill: var(--area-suave); stroke: var(--area); stroke-width: 1.4; }
  .barra.ativa { fill: var(--area); stroke: var(--texto); stroke-width: 2.4; }
  .limite { stroke: var(--texto); stroke-width: 1.4; stroke-dasharray: 3 2; }
  .rot { font-size: 11.5px; fill: var(--texto); }
  .rot.forte { font-weight: 700; }
  .leitura { margin: 0; min-height: 7em; font-size: var(--tamanho-rotulo); line-height: var(--linha-rotulo); color: var(--texto); }
  .rodape { margin: 0; font-size: var(--tamanho-rotulo); line-height: var(--linha-rotulo); color: var(--texto-secundario); }
  .oculto { position: absolute; width: 1px; height: 1px; overflow: hidden; clip-path: inset(50%); }
</style>

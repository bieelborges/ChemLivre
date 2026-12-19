<script lang="ts">
  // ============================================================
  // LendoOCromatograma.svelte — cena 4 do M19: do cromatograma do Exemplo 26-1 (Inst5, p. 611–612) a t_M, t_R, W, k, α, N, H e Rs
  //   (Eq. 26-8, 26-10/26-11, 26-12, 26-17 e 26-20; Fig. 26-4 e 26-6, p. 602–605). O livro escreve k'; aqui k (IUPAC 1993; nota 6, p. 602).
  // Interação: um passo percorre as sete grandezas; cada uma desenha sua marca no cromatograma. Sem formulário. Props: descricao.
  // ============================================================
  import Passo from '../analitica-estatistica/Passo.svelte';
  import { DADOS, fmt, cientifico, escala, exemplo261, densidadeNormal, EX261, alturaDoPico } from '../../lib/instrumental-teoria-cromatografica';

  interface Props { descricao: string }
  let { descricao }: Props = $props();
  const uid = $props.id();
  const r = exemplo261();
  const [tA, tB] = EX261.tR_min, [wA, wB] = EX261.W_min, tM = EX261.tM_min;
  const picoA = { id: 'A', tR: tA, sigma: wA / 4, area: 1 }, picoB = { id: 'B', tR: tB, sigma: wB / 4, area: 1 };
  const naoRetido = { id: 'M', tR: tM, sigma: 0.06, area: 0.12 };
  const PASSOS = [
    { id: 'tm', nome: 'Tempo morto', ...DADOS.cromatograma_26_4.grandezas[0] },
    { id: 'tr', nome: 'Tempo de retenção', ...DADOS.cromatograma_26_4.grandezas[1] },
    { id: 'w', nome: 'Largura na base', ...DADOS.cromatograma_26_4.grandezas[2] },
    { id: 'k', nome: 'Fator de retenção', ...DADOS.cromatograma_26_4.grandezas[3] },
    { id: 'alfa', nome: 'Fator de separação', ...DADOS.cromatograma_26_4.grandezas[4] },
    { id: 'n', nome: 'Pratos e altura', ...DADOS.cromatograma_26_4.grandezas[5] },
    { id: 'rs', nome: 'Resolução', texto: 'Rs = 2 (tR,B − tR,A)/(WA + WB): a distância entre os picos medida em larguras.', fonte: 'Inst5, Eq. 26-20, p. 609' },
  ];
  let ip = $state(0);
  const p = $derived(PASSOS[ip]);

  const W = 330, H = 258, X0 = 14, X1 = 318, Y0 = 20, Y1 = 150;
  const TMAX = 20;
  const xs = escala(0, TMAX, X0, X1);
  const hmax = alturaDoPico(picoA, tA) * 1.06;
  const ys = (v: number) => Y1 - Math.min(1, v / hmax) * (Y1 - Y0);
  const curva = (pico: { tR: number; sigma: number; area: number }) =>
    Array.from({ length: 201 }, (_, i) => { const t = (TMAX * i) / 200; return `${i ? 'L' : 'M'}${xs(t).toFixed(1)} ${ys(pico.area * densidadeNormal(t, pico.tR, pico.sigma)).toFixed(1)}`; }).join(' ');
  // tangente no ponto de inflexão (tR ± σ): corta a base em tR ± 2σ, e por isso W = 4σ (Inst5, Fig. 26-6, p. 604)
  const reta = (pico: { tR: number; sigma: number; area: number }, lado: -1 | 1) => {
    const ti = pico.tR + lado * pico.sigma;
    const hi = pico.area * densidadeNormal(ti, pico.tR, pico.sigma);
    const dh = (-(ti - pico.tR) / pico.sigma ** 2) * hi;
    const tBase = ti - hi / dh;
    const tTopo = tBase + (hi * 1.8) / dh;
    return { x1: xs(tBase), y1: Y1, x2: xs(tTopo), y2: ys(hi * 1.8) };
  };
  const tangentes = [reta(picoA, -1), reta(picoA, 1), reta(picoB, -1), reta(picoB, 1)];
  const kk = (v: number) => fmt(v, 1);
  const leitura = $derived.by(() => {
    switch (p.id) {
      case 'tm': return `tM = ${fmt(tM, 2)} min: é o pico pequeno à esquerda, da espécie que passa sem ficar retida.`;
      case 'tr': return `tR,A = ${fmt(tA, 2)} min e tR,B = ${fmt(tB, 2)} min, contados da injeção até o máximo de cada pico.`;
      case 'w': return `W,A = ${fmt(wA, 2)} min e W,B = ${fmt(wB, 2)} min: a base do triângulo formado pelas tangentes nos pontos de inflexão (cerca de 4 desvios-padrão).`;
      case 'k': return `kA = (${fmt(tA, 2)} − ${fmt(tM, 2)})/${fmt(tM, 2)} = ${kk(r.kA)}; kB = (${fmt(tB, 2)} − ${fmt(tM, 2)})/${fmt(tM, 2)} = ${kk(r.kB)}. Os dois ficam acima de 10, fora da faixa ideal de 2 a 10 (p. 602–603): eluição lenta.`;
      case 'alfa': return `α = kB/kA = ${kk(r.kB)}/${kk(r.kA)} = ${fmt(r.alfa, 3)}. Quanto mais perto de 1, mais difícil separar (conta nossa com a Eq. 26-11; o livro não calcula α neste exemplo).`;
      case 'n': return `NA = 16 (${fmt(tA, 2)}/${fmt(wA, 2)})² = ${cientifico(r.NA, 2)}; NB = ${cientifico(r.NB, 2)}; média N = ${cientifico(r.N, 2)} (livro: 3,44 × 10³). H = L/N = ${EX261.L_cm}/${fmt(r.N, 0)} = ${cientifico(r.H, 1)} cm.`;
      default: return `Rs = 2 (${fmt(tB, 2)} − ${fmt(tA, 2)})/(${fmt(wA, 2)} + ${fmt(wB, 2)}) = ${fmt(r.Rs, 2)}: abaixo de 1,5, os picos ainda se sobrepõem. A equação mestra (Eq. 26-21) dá ${fmt(r.RsEq2621, 2)}, um pouco menos, porque supõe larguras iguais.`;
    }
  });
  const barraY = (n: number) => Y1 + 14 + n * 15;
</script>

<section class="painel" data-area="solidos" aria-label="Lendo o cromatograma do Exemplo 26-1" aria-describedby={`${uid}-d`}>
  <Passo rotulo="Grandeza" valor={`${ip + 1} de ${PASSOS.length}: ${p.nome}`} indice={ip} total={PASSOS.length} aoMudar={(k) => (ip = k)} />
  <figure>
    <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label={`Cromatograma do Exemplo 26-1 de uma coluna de 30 cm: pico pequeno do soluto não retido em 1,30 min e dois picos, A em 16,40 min e B em 17,63 min, com larguras de 1,11 e 1,21 min. Grandeza em destaque: ${p.nome}. ${leitura}`}>
      <line x1={X0} x2={X1} y1={Y1} y2={Y1} class="eixo" />
      {#each [0, 5, 10, 15, 20] as v (v)}<text x={xs(v)} y={Y1 + 14} text-anchor="middle" class="rot">{v}</text>{/each}
      <text x={X1} y={Y1 + 28} text-anchor="end" class="rot">tempo depois da injeção (min)</text>
      <path d={curva(naoRetido)} class="linhaM" />
      <path d={curva(picoA)} class="linhaA" />
      <path d={curva(picoB)} class="linhaB" />
      <text x={xs(tM) + 4} y={ys(naoRetido.area * densidadeNormal(tM, tM, naoRetido.sigma)) + 4} class="rot">não retido</text>
      <text x={xs(tA) - 5} y={Y0 + 8} text-anchor="end" class="rot forte">A</text><text x={xs(tB) + 6} y={Y0 + 8} class="rot forte">B</text>

      {#if p.id === 'tm'}
        <line x1={xs(0)} x2={xs(tM)} y1={Y1 + 44} y2={Y1 + 44} class="marca" /><text x={xs(tM) + 6} y={Y1 + 48} class="rot forte">tM = {fmt(tM, 2)}</text>
      {:else if p.id === 'tr'}
        <line x1={xs(0)} x2={xs(tA)} y1={Y1 + 44} y2={Y1 + 44} class="marca" /><text x={xs(tA) - 4} y={Y1 + 40} text-anchor="end" class="rot forte">tR,A</text>
        <line x1={xs(0)} x2={xs(tB)} y1={Y1 + 58} y2={Y1 + 58} class="marca tr" /><text x={xs(tB) + 4} y={Y1 + 62} class="rot forte">tR,B</text>
        <line x1={xs(tA)} x2={xs(tA)} y1={Y1} y2={Y1 + 44} class="guia" /><line x1={xs(tB)} x2={xs(tB)} y1={Y1} y2={Y1 + 58} class="guia" />
      {:else if p.id === 'w'}
        {#each tangentes as s, i (i)}<line x1={s.x1} y1={s.y1} x2={s.x2} y2={s.y2} class="tang" />{/each}
        <line x1={xs(tA - 2 * picoA.sigma)} x2={xs(tA + 2 * picoA.sigma)} y1={Y1 + 44} y2={Y1 + 44} class="marca" /><text x={xs(tA) - 4} y={Y1 + 60} text-anchor="end" class="rot forte">W,A</text>
        <line x1={xs(tB - 2 * picoB.sigma)} x2={xs(tB + 2 * picoB.sigma)} y1={Y1 + 44} y2={Y1 + 44} class="marca tr" /><text x={xs(tB) + 4} y={Y1 + 60} class="rot forte">W,B</text>
      {:else if p.id === 'k' || p.id === 'alfa'}
        <line x1={xs(tM)} x2={xs(tA)} y1={barraY(2)} y2={barraY(2)} class="marca" /><text x={xs(tA) - 4} y={barraY(2) - 4} text-anchor="end" class="rot forte">tR,A − tM → kA {kk(r.kA)}</text>
        <line x1={xs(tM)} x2={xs(tB)} y1={barraY(3.6)} y2={barraY(3.6)} class="marca tr" /><text x={xs(tB) + 4} y={barraY(3.6) + 4} class="rot forte">kB {kk(r.kB)}</text>
        <line x1={xs(tM)} x2={xs(tM)} y1={Y1} y2={barraY(3.6)} class="guia" />
        {#if p.id === 'alfa'}<text x={X0} y={H - 4} class="rot forte">α = {fmt(r.alfa, 3)} = razão das duas barras</text>{/if}
      {:else if p.id === 'n'}
        <line x1={xs(tA - 2 * picoA.sigma)} x2={xs(tA + 2 * picoA.sigma)} y1={Y1 + 44} y2={Y1 + 44} class="marca" /><text x={xs(tA) - 4} y={Y1 + 60} text-anchor="end" class="rot forte">N = 16 (tR/W)²</text>
        <line x1={xs(tB - 2 * picoB.sigma)} x2={xs(tB + 2 * picoB.sigma)} y1={Y1 + 44} y2={Y1 + 44} class="marca tr" />
      {:else}
        <line x1={xs(tA)} x2={xs(tB)} y1={Y1 + 44} y2={Y1 + 44} class="marca" /><text x={(xs(tA) + xs(tB)) / 2} y={Y1 + 62} text-anchor="middle" class="rot forte">Δt = {fmt(tB - tA, 2)} min</text>
        <line x1={xs(tA - 2 * picoA.sigma)} x2={xs(tA + 2 * picoA.sigma)} y1={Y1 + 76} y2={Y1 + 76} class="marca" /><line x1={xs(tB - 2 * picoB.sigma)} x2={xs(tB + 2 * picoB.sigma)} y1={Y1 + 76} y2={Y1 + 76} class="marca tr" />
        <text x={X0} y={Y1 + 94} class="rot forte">Rs = {fmt(r.Rs, 2)}</text>
      {/if}
    </svg>
    <figcaption>Exemplo 26-1: coluna de 30,0 cm. Pico A: linha cheia; B: tracejada. As marcas embaixo mudam com a grandeza escolhida.</figcaption>
  </figure>
  <p class="leitura" aria-live="polite"><strong>{p.nome}.</strong> {leitura}</p>
  <p class="rodape">{p.texto} ({p.fonte}). O livro escreve k' para o fator de retenção; usamos k (IUPAC 1993, nota 6, p. 602).</p>
  <p class="oculto" id={`${uid}-d`}>{descricao}</p>
</section>

<style>
  .painel { display: grid; grid-template-columns: minmax(0, 1fr); gap: var(--espaco-3); min-width: 0; max-width: 46rem; }
  figure { margin: 0; min-width: 0; }
  figcaption { font-size: var(--tamanho-legenda); line-height: var(--linha-legenda); color: var(--texto-secundario); }
  svg { display: block; width: 100%; height: auto; }
  .eixo { stroke: var(--texto-secundario); stroke-width: 1.2; }
  .linhaM { fill: none; stroke: var(--texto-secundario); stroke-width: 1.8; }
  .linhaA { fill: none; stroke: var(--area); stroke-width: 2.8; }
  .linhaB { fill: none; stroke: var(--texto); stroke-width: 2.2; stroke-dasharray: 6 3; }
  .marca { stroke: var(--area); stroke-width: 3.4; }
  .marca.tr { stroke: var(--texto); stroke-width: 2.2; stroke-dasharray: 6 3; }
  .guia { stroke: var(--texto-secundario); stroke-width: 1.2; stroke-dasharray: 2 3; }
  .tang { stroke: var(--texto); stroke-width: 1.2; stroke-dasharray: 2 2; }
  .rot { font-size: 11.5px; fill: var(--texto); }
  .rot.forte { font-weight: 700; }
  .leitura { margin: 0; min-height: 6em; font-size: var(--tamanho-rotulo); line-height: var(--linha-rotulo); color: var(--texto); }
  .rodape { margin: 0; font-size: var(--tamanho-rotulo); line-height: var(--linha-rotulo); color: var(--texto-secundario); }
  .oculto { position: absolute; width: 1px; height: 1px; overflow: hidden; clip-path: inset(50%); }
</style>

<script lang="ts">
  // ============================================================
  // ExtracaoLiquidoLiquido.svelte — cena 2 do M19: por que várias porções pequenas de solvente extraem mais que uma grande
  //   (Fund8, Eq. 30.3 e Ejemplo 30.1, p. 923; Fig. 30.2, p. 924). Cálculo com K = 2, 5, 10 e 40: NOSSO (a Eq. 30.3), não é dado do livro.
  // Interação: passos de K e de nº de porções; botão "Exemplo do livro" (I₂, K = 85). Sem formulário. Props: descricao.
  // ============================================================
  import Passo from '../analitica-estatistica/Passo.svelte';
  import { DADOS, fmt, cientifico, escala, fracaoRestanteExtracao, ganhoDeDividir } from '../../lib/instrumental-teoria-cromatografica';

  interface Props { descricao: string }
  let { descricao }: Props = $props();
  const uid = $props.id();
  const E = DADOS.extracao_particao;
  const LV = E.exemplo_livro;
  let ik = $state(0);
  let inn = $state(4); // 5 porções
  let livro = $state(false);

  const K = $derived(livro ? LV.K : E.passos_k[ik]);
  const vAq = $derived(livro ? LV.v_aq_ml : E.fig_30_2.v_aq_ml);
  const vOrg = $derived(livro ? LV.v_org_total_ml : E.fig_30_2.v_org_total_ml);
  const n = $derived(E.passos_n[inn]);
  const uma = $derived(fracaoRestanteExtracao(vAq, vOrg, 1, K));
  const varias = $derived(fracaoRestanteExtracao(vAq, vOrg, n, K));
  const ganho = $derived(ganhoDeDividir(vAq, vOrg, n, K));
  const pct = (f: number) => (f >= 0.001 ? `${fmt(f * 100, 2)} %` : `${cientifico(f * 100, 2)} %`);
  const conc = (f: number) => `${cientifico(LV.conc_inicial_m * f, 2)} M`;
  const fmtVol = (v: number) => fmt(v, v % 1 === 0 ? 0 : 1);

  // gráfico: % que resta na água (log) contra o número de porções
  const W = 330, H = 214, X0 = 44, X1 = 318, Y0 = 14, Y1 = 170;
  const LMIN = -9, LMAX = 2.3;
  const xs = escala(0.5, 10.5, X0, X1);
  const ys = (frac: number) => escala(LMIN, LMAX, Y1, Y0)(Math.max(LMIN, Math.log10(frac * 100)));
  const ns = Array.from({ length: 10 }, (_, i) => i + 1);
  const pontos = $derived(ns.map((m) => ({ n: m, f: fracaoRestanteExtracao(vAq, vOrg, m, K).fracaoRestante })));
  const linha = $derived(pontos.map((p, i) => `${i ? 'L' : 'M'}${xs(p.n).toFixed(1)} ${ys(p.f).toFixed(1)}`).join(' '));
  const TICKS = [2, 0, -2, -4, -6, -8];
  const sup = (e: number) => `10${String(e).replace('-', '⁻').replace(/\d/g, (c) => '⁰¹²³⁴⁵⁶⁷⁸⁹'[+c])}`;
  const leitura = $derived(
    `K = ${K}, ${fmtVol(vAq)} mL de água e ${fmtVol(vOrg)} mL de solvente no total. Uma porção de ${fmtVol(vOrg)} mL deixa ${pct(uma.fracaoRestante)} na água` +
      (livro ? ` (${conc(uma.fracaoRestante)})` : '') + `. ${n} porções de ${fmtVol(varias.vPorcao)} mL deixam ${pct(varias.fracaoRestante)}` +
      (livro ? ` (${conc(varias.fracaoRestante)})` : '') + (n === 1 ? '.' : `: ${ganho >= 100 ? cientifico(ganho, 1) : fmt(ganho, 1)} vezes menos soluto.`),
  );
  // porções desenhadas: mesmo volume total, n fatias
  const fatias = $derived(Array.from({ length: n }, (_, i) => ({ x: X0 + (i * (X1 - X0)) / n, w: (X1 - X0) / n - 2 })));
</script>

<section class="painel" data-area="solidos" aria-label="Extração líquido-líquido em várias porções" aria-describedby={`${uid}-d`}>
  <div class="grupo" role="group" aria-label="Situação">
    <button type="button" class="botao botao-secundario opcao" aria-pressed={!livro} onclick={() => (livro = false)}>Cenário nosso (100 mL + 100 mL)</button>
    <button type="button" class="botao botao-secundario opcao" aria-pressed={livro} onclick={() => (livro = true)}>Exemplo do livro (I₂, K = 85)</button>
  </div>
  <Passo rotulo="Constante K" valor={livro ? '85 (livro)' : String(K)} indice={livro ? 0 : ik} total={livro ? 1 : E.passos_k.length} aoMudar={(k) => (ik = k)} desativado={livro} />
  <Passo rotulo="Porções" valor={`${n} × ${fmtVol(varias.vPorcao)} mL`} indice={inn} total={E.passos_n.length} aoMudar={(k) => (inn = k)} />
  <figure>
    <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label={`Gráfico, escala log, do percentual de soluto que resta na água depois de 1 a 10 porções de solvente, com o mesmo volume total. K = ${K}. ${leitura}`}>
      {#each TICKS as e (e)}
        <line x1={X0} x2={X1} y1={escala(LMIN, LMAX, Y1, Y0)(e)} y2={escala(LMIN, LMAX, Y1, Y0)(e)} class="grade" />
        <text x={X0 - 4} y={escala(LMIN, LMAX, Y1, Y0)(e) + 4} text-anchor="end" class="rot">{sup(e)}</text>
      {/each}
      <line x1={X0} x2={X1} y1={Y1} y2={Y1} class="eixo" />
      <line x1={X0} x2={X1} y1={ys(uma.fracaoRestante)} y2={ys(uma.fracaoRestante)} class="ref" />
      <text x={X1} y={ys(uma.fracaoRestante) - 5} text-anchor="end" class="rot">1 porção grande</text>
      <path d={linha} class="curva" />
      {#each pontos as p (p.n)}
        {#if p.n === n}<rect x={xs(p.n) - 6} y={ys(p.f) - 6} width="12" height="12" class="ponto sel" />
        {:else}<circle cx={xs(p.n)} cy={ys(p.f)} r="3.6" class="ponto" />{/if}
        <text x={xs(p.n)} y={Y1 + 15} text-anchor="middle" class="rot">{p.n}</text>
      {/each}
      <text x={X1} y={Y1 + 31} text-anchor="end" class="rot">número de porções (mesmo volume total de solvente)</text>
      <text x={X0} y={Y0 - 3} class="rot">% que resta na água (escala log)</text>
      {#each fatias as f, i (i)}<rect x={f.x} y={H - 14} width={f.w} height="10" class="fatia" />{/each}
    </svg>
    <figcaption>Quadrado: a escolha no passo. Faixa de baixo: o mesmo volume de solvente cortado em {n} {n === 1 ? 'porção' : 'porções'}. A queda da curva fica mais lenta: o livro diz que não vale passar de 5 ou 6 porções (p. 924).</figcaption>
  </figure>
  <p class="leitura" aria-live="polite">{leitura}</p>
  <p class="rodape">{livro ? 'Valores do Ejemplo 30.1 (Fund8, p. 923): 1 × 50 mL deixa 1,16 × 10⁻⁵ M; 2 × 25 mL, 5,28 × 10⁻⁷ M; 5 × 10 mL, 5,29 × 10⁻¹⁰ M.' : 'Cálculo nosso com a Eq. 30.3 (Fund8, p. 923); só K = 2 com 100 mL + 100 mL é a Fig. 30.2 (p. 924).'}</p>
  <p class="oculto" id={`${uid}-d`}>{descricao}</p>
</section>

<style>
  .painel { display: grid; grid-template-columns: minmax(0, 1fr); gap: var(--espaco-3); min-width: 0; max-width: 46rem; }
  .grupo { display: flex; flex-wrap: wrap; gap: var(--espaco-2); }
  .opcao { min-height: var(--altura-toque); }
  .opcao[aria-pressed='true'] { background: var(--area-suave); border-color: var(--area); outline: 2px solid var(--area); outline-offset: -2px; font-weight: 600; }
  figure { margin: 0; min-width: 0; }
  figcaption { font-size: var(--tamanho-legenda); line-height: var(--linha-legenda); color: var(--texto-secundario); }
  svg { display: block; width: 100%; height: auto; }
  .grade { stroke: var(--borda); stroke-width: 1; }
  .eixo { stroke: var(--texto-secundario); stroke-width: 1.2; }
  .ref { stroke: var(--texto-secundario); stroke-width: 1.4; stroke-dasharray: 5 4; }
  .curva { fill: none; stroke: var(--area); stroke-width: 2.6; }
  .ponto { fill: var(--fundo); stroke: var(--texto); stroke-width: 2; }
  .ponto.sel { fill: var(--area); }
  .fatia { fill: var(--area-suave); stroke: var(--area); stroke-width: 1.4; }
  .rot { font-size: 11.5px; fill: var(--texto); }
  .leitura { margin: 0; min-height: 5em; font-size: var(--tamanho-rotulo); line-height: var(--linha-rotulo); color: var(--texto); }
  .rodape { margin: 0; font-size: var(--tamanho-rotulo); line-height: var(--linha-rotulo); color: var(--texto-secundario); }
  .oculto { position: absolute; width: 1px; height: 1px; overflow: hidden; clip-path: inset(50%); }
</style>

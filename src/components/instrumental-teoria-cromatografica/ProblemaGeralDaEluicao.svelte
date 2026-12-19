<script lang="ts">
  // ============================================================
  // ProblemaGeralDaEluicao.svelte — cena 6 do M19: seis componentes (três pares) em três condições fixas e em gradiente (Inst5, Seção 26D-5, p. 614,
  //   Fig. 26-14). Os números (k de cada componente, divisores das condições, tempos de troca, N = 1600) são EXEMPLO NOSSO; só a ideia vem do livro.
  // Interação: quatro botões (condição a, b, c e gradiente). Sem formulário. Props: descricao.
  // ============================================================
  import { DADOS, fmt, escala, marcas, picosDaCorrida, resolucoesVizinhas, tempoTotal, curvaDoCromatograma } from '../../lib/instrumental-teoria-cromatografica';

  interface Props { descricao: string }
  let { descricao }: Props = $props();
  const uid = $props.id();
  const P = DADOS.problema_geral;
  const MODOS = [...P.condicoes.map((c) => ({ id: c.id, nome: c.nome, texto: c.texto })), { id: 'gradiente', nome: 'Gradiente', texto: 'A condição muda durante a corrida: começa como a, passa a c e termina como b (gradiente de solvente em CL; rampa de temperatura em CG).' }];
  let modo = $state('a');
  const m = $derived(MODOS.find((x) => x.id === modo)!);
  const picos = $derived(picosDaCorrida(modo));
  const rs = $derived(resolucoesVizinhas(picos));
  const tTot = $derived(tempoTotal(picos));
  const tA = tempoTotal(picosDaCorrida('a'));
  const ok = $derived(rs.every((r) => r >= P.limite_resolucao));
  const falhas = $derived(rs.map((r, i) => ({ par: `${i + 1}–${i + 2}`, r, ok: r >= P.limite_resolucao })));

  const W = 330, H = 232, X0 = 14, X1 = 318, Y0 = 26, Y1 = 150;
  const xMax = $derived(tTot * 1.12 + 1);
  const xs = $derived(escala(0, xMax, X0, X1));
  const lista = $derived(picos.map((p) => ({ ...p, pico: { id: p.id, tR: p.tR, sigma: p.sigma, area: 1 } })));
  const hmax = $derived(Math.max(...picos.map((p) => 1 / (p.sigma * Math.sqrt(2 * Math.PI)))) * 1.1);
  const ys = $derived((v: number) => Y1 - Math.min(1, v / hmax) * (Y1 - Y0));
  const caminho = $derived(
    curvaDoCromatograma(lista.map((l) => l.pico), 0, xMax, 320).map((q, i) => `${i ? 'L' : 'M'}${xs(q.t).toFixed(1)} ${ys(q.y).toFixed(1)}`).join(' '),
  );
  const ticks = $derived(marcas(0, xMax, 5));
  const trocas = $derived(modo === 'gradiente' ? P.gradiente.filter((g) => g.ate_tm !== null).map((g, i) => ({ t: g.ate_tm as number, para: P.gradiente[i + 1].condicao })) : []);
  const leitura = $derived(
    `${m.nome}: último pico em ${fmt(tTot, 1)} tM (a condição a leva ${fmt(tA, 1)}). ${m.texto} ` +
      (ok ? 'Todos os pares vizinhos chegam a Rs ≥ 1,5.' : `Pares com Rs abaixo de 1,5: ${falhas.filter((f) => !f.ok).map((f) => `${f.par} (${fmt(f.r, 2)})`).join(', ')}.`),
  );
</script>

<section class="painel" data-area="solidos" aria-label="O problema geral da eluição" aria-describedby={`${uid}-d`}>
  <div class="grupo" role="group" aria-label="Condição da corrida">
    {#each MODOS as x (x.id)}
      <button type="button" class="botao botao-secundario opcao" aria-pressed={modo === x.id} onclick={() => (modo = x.id)}>{x.id === 'gradiente' ? 'Gradiente' : `Condição ${x.id}`}</button>
    {/each}
  </div>
  <figure>
    <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label={`Cromatograma de seis componentes, em três pares. ${leitura}`}>
      <line x1={X0} x2={X1} y1={Y1} y2={Y1} class="eixo" />
      {#each ticks as v (v)}<text x={xs(v)} y={Y1 + 14} text-anchor="middle" class="rot">{v}</text>{/each}
      <text x={X1} y={Y1 + 28} text-anchor="end" class="rot">tempo em unidades de tM (eixo ajustado a cada condição)</text>
      <path d={`${caminho} L${xs(xMax)} ${Y1} L${xs(0)} ${Y1} Z`} class="area" />
      <path d={caminho} class="linha" />
      {#each picos as p, i (p.id)}
        <text x={xs(p.tR)} y={Math.max(Y0 - 4, ys(1 / (p.sigma * Math.sqrt(2 * Math.PI))) - 5)} text-anchor="middle" class="rot forte">{p.id}</text>
      {/each}
      {#each trocas as t (t.t)}
        <line x1={xs(t.t)} x2={xs(t.t)} y1={Y0 - 6} y2={Y1} class="troca" /><text x={xs(t.t) + 3} y={Y0 + 10} class="rot">troca → {t.para}</text>
      {/each}
      <!-- tempo total em barras: o da condição a é a referência -->
      <text x="8" y={Y1 + 52} class="rot">tempo total</text>
      <rect x="88" y={Y1 + 42} width={X1 - 88} height="12" class="trilho" /><rect x="88" y={Y1 + 42} width={Math.max(3, (tTot / tA) * (X1 - 88))} height="12" class="barra" />
      <text x="8" y={Y1 + 72} class="rot">pares ≥ 1,5</text>
      {#each falhas as f, i (f.par)}
        <g transform={`translate(${88 + i * 46} ${Y1 + 62})`}><rect width="40" height="14" class={f.ok ? 'pare ok' : 'pare falha'} /><text x="20" y="11" text-anchor="middle" class="rot">{f.par} {f.ok ? '✓' : '✗'}</text></g>
      {/each}
    </svg>
    <figcaption>Picos 1 a 6, do menos ao mais retido (as áreas são iguais; os tardios saem baixos e largos). ✓ marca vizinhos com Rs ≥ 1,5; ✗, os que ficaram abaixo.</figcaption>
  </figure>
  <p class="leitura" aria-live="polite">{leitura}</p>
  <p class="rodape">Números ilustrativos (exemplo nosso); a ideia vem da Fig. 26-14 (Inst5, p. 614). O eixo do tempo se ajusta a cada condição para os picos caberem; compare o tempo total pela barra.</p>
  <p class="oculto" id={`${uid}-d`}>{descricao}</p>
</section>

<style>
  .painel { display: grid; grid-template-columns: minmax(0, 1fr); gap: var(--espaco-3); min-width: 0; max-width: 46rem; }
  .grupo { display: flex; flex-wrap: wrap; gap: var(--espaco-2); }
  .opcao { min-height: var(--altura-toque); min-width: var(--altura-toque); }
  .opcao[aria-pressed='true'] { background: var(--area-suave); border-color: var(--area); outline: 2px solid var(--area); outline-offset: -2px; font-weight: 600; }
  figure { margin: 0; min-width: 0; }
  figcaption { font-size: var(--tamanho-legenda); line-height: var(--linha-legenda); color: var(--texto-secundario); }
  svg { display: block; width: 100%; height: auto; }
  .eixo { stroke: var(--texto-secundario); stroke-width: 1.2; }
  .area { fill: var(--area-suave); opacity: 0.85; }
  .linha { fill: none; stroke: var(--area); stroke-width: 2.4; }
  .troca { stroke: var(--texto); stroke-width: 1.4; stroke-dasharray: 3 3; }
  .trilho { fill: var(--superficie); stroke: var(--borda); stroke-width: 1; }
  .barra { fill: var(--area); stroke: var(--texto); stroke-width: 1.2; }
  .pare { fill: var(--fundo); stroke: var(--texto); stroke-width: 1.4; }
  .pare.falha { stroke-dasharray: 3 2; }
  .rot { font-size: 11.5px; fill: var(--texto); }
  .rot.forte { font-weight: 700; }
  .leitura { margin: 0; min-height: 7em; font-size: var(--tamanho-rotulo); line-height: var(--linha-rotulo); color: var(--texto); }
  .rodape { margin: 0; font-size: var(--tamanho-rotulo); line-height: var(--linha-rotulo); color: var(--texto-secundario); }
  .oculto { position: absolute; width: 1px; height: 1px; overflow: hidden; clip-path: inset(50%); }
</style>

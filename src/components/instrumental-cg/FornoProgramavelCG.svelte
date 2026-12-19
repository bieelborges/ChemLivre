<script lang="ts">
  // ============================================================
  // FornoProgramavelCG.svelte — âncora do M20: mistura de n-alcanos C6 a C15 no forno do cromatógrafo a gás, em isoterma fria (45 °C), isoterma quente (145 °C)
  //   ou rampa programada (Inst5, Fig. 27-5, p. 624; Fund8, Fig. 31.7, p. 963). Só a FORMA vem do livro; tempos, k e N são EXEMPLO NOSSO (src/data/instrumental-cg.json).
  // Interação: três botões de modo e dois passos (temperatura inicial e taxa da rampa; só valem na rampa). Sem formulário. Props: descricao.
  // ============================================================
  import Passo from '../analitica-estatistica/Passo.svelte';
  import {
    DADOS, MODOS_FORNO, fmt, escala, marcas, homologosPadrao, simularCromatogramaIsotermicoVsRampa, resolucoesDosVizinhos, paresNaoResolvidos, temperaturaDoForno, curvaAdaptativa,
    type ModoForno,
  } from '../../lib/instrumental-cg';

  interface Props { descricao: string }
  let { descricao }: Props = $props();
  const uid = $props.id();
  const F = DADOS.forno;
  const HOMOLOGOS = homologosPadrao();

  let modo = $state<ModoForno>('rampa');
  let iT0 = $state(F.rampa.passos_t_inicial_c.indexOf(F.rampa.padrao_t_inicial_c));
  let iTaxa = $state(F.rampa.passos_taxa_c_min.indexOf(F.rampa.padrao_taxa_c_min));
  const t0 = $derived(F.rampa.passos_t_inicial_c[iT0]);
  const taxa = $derived(F.rampa.passos_taxa_c_min[iTaxa]);
  const ehRampa = $derived(modo === 'rampa');

  const picos = $derived(simularCromatogramaIsotermicoVsRampa(HOMOLOGOS, modo, t0, taxa));
  const rs = $derived(resolucoesDosVizinhos(picos));
  const naoRes = $derived(paresNaoResolvidos(picos));
  const tUltimo = $derived(Math.max(...picos.map((p) => p.tR)));
  const xMax = $derived(Math.min(F.janela_max_min, tUltimo * 1.08));
  const dentro = $derived(picos.filter((p) => p.tR + 3 * p.sigma <= xMax));
  const fora = $derived(picos.filter((p) => p.tR + 3 * p.sigma > xMax));
  const nomeModo = $derived(MODOS_FORNO.find((m) => m.id === modo)!.nome);
  const duracao = (min: number) => (min >= 120 ? `${fmt(min / 60, 0)} h` : `${fmt(min, min >= 10 ? 0 : 1)} min`);

  const W = 330, H = 292, X0 = 36, X1 = 318, Y0 = 22, Y1 = 142, TY0 = 176, TY1 = 244;
  const xs = $derived(escala(0, xMax, X0, X1));
  const hmax = $derived(Math.max(...dentro.map((p) => 1 / (p.sigma * Math.sqrt(2 * Math.PI)))) * 1.1);
  const ys = $derived((v: number) => Y1 - Math.min(1, v / hmax) * (Y1 - Y0));
  const caminho = $derived(
    curvaAdaptativa(picos, 0, xMax, 260).map((q, i) => `${i ? 'L' : 'M'}${xs(q.t).toFixed(1)} ${ys(q.y).toFixed(1)}`).join(' '),
  );
  const ticks = $derived(marcas(0, xMax, 5));
  const rotulados = $derived(dentro.filter((p) => [6, 9, 12, 15].includes(p.n)));
  const ty = escala(0, 200, TY1, TY0);
  const perfil = $derived(
    Array.from({ length: 61 }, (_, i) => { const t = (xMax * i) / 60; return `${i ? 'L' : 'M'}${xs(t).toFixed(1)} ${ty(temperaturaDoForno(modo, t0, taxa, t)).toFixed(1)}`; }).join(' '),
  );
  const programa = $derived(modo === 'rampa' ? `rampa de ${t0} a ${F.rampa.t_final_c} °C a ${taxa} °C/min` : `isoterma a ${temperaturaDoForno(modo, 0, 0, 0)} °C`);

  const leitura = $derived(
    `${nomeModo} (${programa}): o último pico, C15, sai em ${duracao(tUltimo)}. ` +
      (naoRes.length === 0 ? 'Todos os 9 pares vizinhos chegam a Rs ≥ 1,5.' : `${naoRes.length} de 9 pares ficam abaixo de Rs = 1,5: ${naoRes.join(', ')}.`) +
      ` Largura na base: C6 ${fmt(picos[0].W, picos[0].W < 0.1 ? 2 : 1)} min, C15 ${fmt(picos[picos.length - 1].W, picos[picos.length - 1].W < 0.1 ? 2 : 1)} min.` +
      (fora.length ? ` Fora do gráfico: ${fora.map((p) => p.id).join(', ')} (saem entre ${duracao(fora[0].tR)} e ${duracao(tUltimo)}).` : ''),
  );
</script>

<section class="painel" data-area="solidos" aria-label="Forno programável do cromatógrafo a gás" aria-describedby={`${uid}-d`}>
  <div class="grupo" role="group" aria-label="Programa de temperatura do forno">
    {#each MODOS_FORNO as m (m.id)}
      <button type="button" class="botao botao-secundario opcao" aria-pressed={modo === m.id} onclick={() => (modo = m.id)}>{m.nome}</button>
    {/each}
  </div>
  <div class="passos">
    <Passo rotulo="Temperatura inicial" valor={`${t0} °C`} indice={iT0} total={F.rampa.passos_t_inicial_c.length} aoMudar={(i) => (iT0 = i)} desativado={!ehRampa} />
    <Passo rotulo="Taxa da rampa" valor={`${taxa} °C/min`} indice={iTaxa} total={F.rampa.passos_taxa_c_min.length} aoMudar={(i) => (iTaxa = i)} desativado={!ehRampa} />
  </div>
  <figure>
    <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label={`Cromatograma de dez n-alcanos, C6 a C15, e o programa de temperatura do forno. ${leitura}`}>
      <line x1={X0} x2={X1} y1={Y1} y2={Y1} class="eixo" />
      {#each ticks as v (v)}<text x={xs(v)} y={Y1 + 14} text-anchor="middle" class="rot">{v}</text>{/each}
      <text x={X1} y={Y1 + 28} text-anchor="end" class="rot">tempo (min)</text>
      <path d={`${caminho} L${xs(xMax)} ${Y1} L${xs(0)} ${Y1} Z`} class="area" />
      <path d={caminho} class="linha" />
      {#each rotulados as p (p.id)}
        <text x={xs(p.tR)} y={Math.max(Y0 - 4, ys(1 / (p.sigma * Math.sqrt(2 * Math.PI))) - 5)} text-anchor="middle" class="rot forte">{p.id}</text>
      {/each}
      {#if fora.length}
        <text x={X1} y={Y0 - 8} text-anchor="end" class="rot">{fora[0].id} a C15: depois de {fmt(xMax, 0)} min →</text>
      {/if}
      <text x="4" y={Y0 + 6} class="rot">sinal</text>
      <!-- perfil de temperatura, no mesmo eixo de tempo -->
      <line x1={X0} x2={X1} y1={TY1} y2={TY1} class="eixo" />
      <line x1={X0} x2={X0} y1={TY0} y2={TY1} class="eixo" />
      {#each [0, 100, 200] as v (v)}
        <line x1={X0 - 3} x2={X0} y1={ty(v)} y2={ty(v)} class="eixo" /><text x={X0 - 6} y={ty(v) + 4} text-anchor="end" class="rot">{v}</text>
      {/each}
      {#each ticks as v (v)}<line x1={xs(v)} x2={xs(v)} y1={TY1} y2={TY1 + 3} class="eixo" />{/each}
      <path d={perfil} class="temp" />
      <text x={X0 + 4} y={TY0 - 6} class="rot">forno (°C)</text>
      <text x={X1} y={TY1 + 16} text-anchor="end" class="rot">tempo (min)</text>
    </svg>
    <figcaption>C6 (mais volátil) sai primeiro. Em cima, o sinal; embaixo, a temperatura do forno no mesmo eixo de tempo. A área de cada pico é igual: picos baixos e largos são os que saem tarde, em k alto.</figcaption>
  </figure>
  <div class="pares" role="list" aria-label="Resolução entre picos vizinhos">
    {#each rs as r, i (i)}
      {@const ok = r >= F.limite_resolucao}
      <span role="listitem" class={ok ? 'par ok' : 'par falha'}>C{6 + i}–C{7 + i} {ok ? '✓' : '✗'}</span>
    {/each}
  </div>
  <p class="leitura" aria-live="polite">{leitura}</p>
  <p class="rodape">Forma da Fig. 27-5 (Inst5, p. 624); os tempos, os k e os 10 000 pratos são exemplo nosso. ✓ marca vizinhos com Rs ≥ 1,5; ✗, os que ficaram abaixo.</p>
  <p class="oculto" id={`${uid}-d`}>{descricao}</p>
</section>

<style>
  .painel { display: grid; grid-template-columns: minmax(0, 1fr); gap: var(--espaco-3); min-width: 0; max-width: 46rem; }
  .grupo { display: flex; flex-wrap: wrap; gap: var(--espaco-2); }
  .passos { display: grid; grid-template-columns: minmax(0, 1fr); gap: var(--espaco-2); }
  .opcao { min-height: var(--altura-toque); min-width: var(--altura-toque); }
  .opcao[aria-pressed='true'] { background: var(--area-suave); border-color: var(--area); outline: 2px solid var(--area); outline-offset: -2px; font-weight: 600; }
  figure { margin: 0; min-width: 0; }
  figcaption { font-size: var(--tamanho-legenda); line-height: var(--linha-legenda); color: var(--texto-secundario); }
  svg { display: block; width: 100%; height: auto; }
  .eixo { stroke: var(--texto-secundario); stroke-width: 1.2; }
  .area { fill: var(--area-suave); opacity: 0.85; }
  .linha { fill: none; stroke: var(--area); stroke-width: 2.2; stroke-linejoin: round; }
  .temp { fill: none; stroke: var(--texto); stroke-width: 2.2; stroke-dasharray: 6 3; }
  .rot { font-size: 11.5px; fill: var(--texto); }
  .rot.forte { font-weight: 700; }
  .pares { display: flex; flex-wrap: wrap; gap: var(--espaco-1); }
  .par { padding: 2px 8px; border: 1.4px solid var(--texto); border-radius: 4px; font-size: var(--tamanho-rotulo); background: var(--fundo); }
  .par.falha { border-style: dashed; font-weight: 600; }
  .leitura { margin: 0; min-height: 8em; font-size: var(--tamanho-rotulo); line-height: var(--linha-rotulo); color: var(--texto); }
  .rodape { margin: 0; font-size: var(--tamanho-rotulo); line-height: var(--linha-rotulo); color: var(--texto-secundario); }
  .oculto { position: absolute; width: 1px; height: 1px; overflow: hidden; clip-path: inset(50%); }
</style>

<script lang="ts">
  // ============================================================
  // FornoProgramavelCG.svelte — âncora do M20: mistura de n-alcanos C6 a C15 no forno do cromatógrafo a gás, em isoterma fria (45 °C), isoterma quente (145 °C)
  //   ou rampa programada (Inst5, Fig. 27-5, p. 624; Fund8, Fig. 31.7, p. 963). Só a FORMA vem do livro; tempos, k e N são EXEMPLO NOSSO (src/data/instrumental-cg.json).
  // Interação: três fichas de modo e duas alças arrastáveis NO perfil de temperatura (inicial e fim da rampa = taxa; só valem na rampa). Sem formulário. Props: descricao.
  // ============================================================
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

  const W = 330, H = 330, X0 = 36, X1 = 318, Y0 = 22, Y1 = 142, TY0 = 176, TY1 = 244;
  let arr = $state<{ h: 'T0' | 'taxa'; xMax: number } | null>(null); // durante o arrasto o eixo do tempo fica parado
  const xMaxEf = $derived(arr ? arr.xMax : xMax);
  const xs = $derived(escala(0, xMaxEf, X0, X1));
  const hmax = $derived(Math.max(...dentro.map((p) => 1 / (p.sigma * Math.sqrt(2 * Math.PI)))) * 1.1);
  const ys = $derived((v: number) => Y1 - Math.min(1, v / hmax) * (Y1 - Y0));
  const caminho = $derived(
    curvaAdaptativa(picos, 0, xMaxEf, 260).map((q, i) => `${i ? 'L' : 'M'}${xs(q.t).toFixed(1)} ${ys(q.y).toFixed(1)}`).join(' '),
  );
  const ticks = $derived(marcas(0, xMaxEf, 5));
  const rotulados = $derived(dentro.filter((p) => [6, 9, 12, 15].includes(p.n)));
  const ty = escala(0, 200, TY1, TY0);
  const perfil = $derived(
    Array.from({ length: 61 }, (_, i) => { const t = (xMaxEf * i) / 60; return `${i ? 'L' : 'M'}${xs(t).toFixed(1)} ${ty(temperaturaDoForno(modo, t0, taxa, t)).toFixed(1)}`; }).join(' '),
  );
  const TF = F.rampa.t_final_c;
  const tFim = $derived((TF - t0) / taxa); // min até a rampa chegar a t_final
  const perto = (lista: number[], v: number) => lista.reduce((m, x, k) => (Math.abs(x - v) < Math.abs(lista[m] - v) ? k : m), 0);
  let svgEl: SVGSVGElement;
  const doPonteiro = (e: PointerEvent) => { const pt = svgEl.createSVGPoint(); pt.x = e.clientX; pt.y = e.clientY; return pt.matrixTransform(svgEl.getScreenCTM()!.inverse()); };
  const pegar = (e: PointerEvent, h: 'T0' | 'taxa') => { if (!ehRampa) return; (e.currentTarget as Element).setPointerCapture(e.pointerId); arr = { h, xMax }; };
  const mexer = (e: PointerEvent) => {
    if (!arr) return;
    const q = doPonteiro(e);
    if (arr.h === 'T0') iT0 = perto(F.rampa.passos_t_inicial_c, 200 * (TY1 - q.y) / (TY1 - TY0));
    else { const tm = Math.max(0.5, ((q.x - X0) / (X1 - X0)) * arr.xMax); iTaxa = perto(F.rampa.passos_taxa_c_min, (TF - t0) / tm); }
  };
  const soltar = () => (arr = null);
  const tecla = (e: KeyboardEvent, h: 'T0' | 'taxa') => {
    const d = e.key === 'ArrowUp' || e.key === 'ArrowRight' ? 1 : e.key === 'ArrowDown' || e.key === 'ArrowLeft' ? -1 : 0;
    if (!d || !ehRampa) return;
    e.preventDefault();
    if (h === 'T0') iT0 = Math.min(F.rampa.passos_t_inicial_c.length - 1, Math.max(0, iT0 + d));
    else iTaxa = Math.min(F.rampa.passos_taxa_c_min.length - 1, Math.max(0, iTaxa - d)); // → alonga a rampa = taxa menor
  };
  const programa = $derived(modo === 'rampa' ? `rampa de ${t0} a ${F.rampa.t_final_c} °C a ${taxa} °C/min` : `isoterma a ${temperaturaDoForno(modo, 0, 0, 0)} °C`);

  const leitura = $derived(
    `${nomeModo} (${programa}): o último pico, C15, sai em ${duracao(tUltimo)}. ` +
      (naoRes.length === 0 ? 'Todos os 9 pares vizinhos chegam a Rs ≥ 1,5.' : `${naoRes.length} de 9 pares ficam abaixo de Rs = 1,5: ${naoRes.join(', ')}.`) +
      ` Largura na base: C6 ${fmt(picos[0].W, picos[0].W < 0.1 ? 2 : 1)} min, C15 ${fmt(picos[picos.length - 1].W, picos[picos.length - 1].W < 0.1 ? 2 : 1)} min.` +
      (fora.length ? ` Fora do gráfico: ${fora.map((p) => p.id).join(', ')} (saem entre ${duracao(fora[0].tR)} e ${duracao(tUltimo)}).` : ''),
  );
</script>

<section class="painel" data-area="solidos" aria-label="Forno programável do cromatógrafo a gás" aria-describedby={`${uid}-d`}>
  <figure>
    <svg bind:this={svgEl} viewBox={`0 0 ${W} ${H}`} role="group" onpointermove={mexer} onpointerup={soltar} onpointercancel={soltar} aria-label={`Cromatograma de dez n-alcanos, C6 a C15, e o programa de temperatura do forno. ${leitura}`}>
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
      {#if ehRampa}
        <g class="alca" role="slider" tabindex="0" aria-label="Temperatura inicial do forno" aria-valuemin={F.rampa.passos_t_inicial_c[0]} aria-valuemax={F.rampa.passos_t_inicial_c[F.rampa.passos_t_inicial_c.length - 1]} aria-valuenow={t0} aria-valuetext={`${t0} graus Celsius`} onpointerdown={(e) => pegar(e, 'T0')} onkeydown={(e) => tecla(e, 'T0')}>
          <circle cx={X0} cy={ty(t0)} r="14" fill="transparent" /><circle cx={X0} cy={ty(t0)} r="6" />
        </g>
        <g class="alca" role="slider" tabindex="0" aria-label="Taxa da rampa: fim da rampa no tempo" aria-valuemin={F.rampa.passos_taxa_c_min[0]} aria-valuemax={F.rampa.passos_taxa_c_min[F.rampa.passos_taxa_c_min.length - 1]} aria-valuenow={taxa} aria-valuetext={`${taxa} graus por minuto`} onpointerdown={(e) => pegar(e, 'taxa')} onkeydown={(e) => tecla(e, 'taxa')}>
          <circle cx={xs(Math.min(tFim, xMaxEf))} cy={ty(TF)} r="14" fill="transparent" /><circle cx={xs(Math.min(tFim, xMaxEf))} cy={ty(TF)} r="6" />
        </g>
        <text x={X0 + 12} y={ty(t0) + 26} class="rot forte">{t0} °C · {taxa} °C/min</text>
      {/if}
      {#each MODOS_FORNO as m, k (m.id)}
        <g role="button" tabindex="0" class="chip" class:sel={modo === m.id} aria-pressed={modo === m.id} onclick={() => (modo = m.id)} onkeydown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); modo = m.id; } }}>
          <rect x={X0 + k * 96} y={TY1 + 24} width="92" height="26" rx="13" /><text x={X0 + 46 + k * 96} y={TY1 + 41} text-anchor="middle" class="rot peq">{m.id === 'rampa' ? 'Rampa' : m.nome.replace('Isotérmico', 'Isoterma')}</text>
        </g>
      {/each}
      <text x={X0 + 4} y={TY0 - 6} class="rot">forno (°C)</text>
      <text x={X1} y={TY1 + 16} text-anchor="end" class="rot">tempo (min)</text>
    </svg>
    <figcaption>Arraste as bolinhas da rampa (temperatura inicial e fim da rampa). C6 (mais volátil) sai primeiro. Em cima, o sinal; embaixo, a temperatura do forno no mesmo eixo de tempo. A área de cada pico é igual: picos baixos e largos são os que saem tarde, em k alto.</figcaption>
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
  .alca { cursor: grab; touch-action: none; outline: none; }
  .alca circle:last-child { fill: var(--superficie); stroke: var(--area); stroke-width: 3; }
  .alca:focus-visible circle:last-child { stroke: var(--destaque); stroke-width: 4; }
  .chip { cursor: pointer; outline: none; }
  .chip rect { fill: var(--superficie); stroke: var(--texto-secundario); stroke-width: 1.4; }
  .chip.sel rect { fill: var(--area-suave); stroke: var(--area); stroke-width: 2.4; }
  .chip:focus-visible rect { outline: 2px solid var(--destaque); outline-offset: 2px; }
  figure { margin: 0; min-width: 0; }
  figcaption { font-size: var(--tamanho-legenda); line-height: var(--linha-legenda); color: var(--texto-secundario); }
  svg { display: block; width: 100%; height: auto; }
  .eixo { stroke: var(--texto-secundario); stroke-width: 1.2; }
  .area { fill: var(--area-suave); opacity: 0.85; }
  .linha { fill: none; stroke: var(--area); stroke-width: 2.2; stroke-linejoin: round; }
  .temp { fill: none; stroke: var(--texto); stroke-width: 2.2; stroke-dasharray: 6 3; }
  .rot { font-size: 11.5px; fill: var(--texto); }
  .rot.peq { font-size: 10px; }
  .rot.forte { font-weight: 700; }
  .pares { display: flex; flex-wrap: wrap; gap: var(--espaco-1); }
  .par { padding: 2px 8px; border: 1.4px solid var(--texto); border-radius: 4px; font-size: var(--tamanho-rotulo); background: var(--fundo); }
  .par.falha { border-style: dashed; font-weight: 600; }
  .leitura { margin: 0; min-height: 8em; font-size: var(--tamanho-rotulo); line-height: var(--linha-rotulo); color: var(--texto); }
  .rodape { margin: 0; font-size: var(--tamanho-rotulo); line-height: var(--linha-rotulo); color: var(--texto-secundario); }
  .oculto { position: absolute; width: 1px; height: 1px; overflow: hidden; clip-path: inset(50%); }
</style>

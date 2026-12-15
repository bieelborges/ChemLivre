<script lang="ts">
  // ============================================================
  // VoltamogramaCiclicoEDifusao.svelte — âncora do M12: o "bico de pato" sincronizado com o perfil de concentração junto ao eletrodo.
  //   Varredura triangular em solução sem agitação, difusão semi-infinita (Inst5, Seção 25D, p. 579–581, Fig. 25-19 e 25-20);
  //   ΔEp = 0,0592/n (p. 580; Fund8 Eq. 23.15, p. 706) e Randles–Ševčík (Fund8 Eq. 23.16, p. 706). Convenção IUPAC (E cresce para a direita,
  //   corrente anódica para cima); o Skoog usa a americana (Fig. 25-20). Cálculo: src/lib/instrumental-voltametria.ts (diferenças finitas).
  // Interação: passos de velocidade e de posição no ciclo, três botões de cinética, saltos para os pontos notáveis e "Traçar" (animação, que some
  // com prefers-reduced-motion). Sem formulário. Props: descricao (obrigatório).
  // ============================================================
  import { onMount } from 'svelte';
  import Passo from '../analitica-estatistica/Passo.svelte';
  import { escala, marcas } from '../analitica-calibracao/escala';
  import { CINETICAS, DADOS, VELOCIDADES, deltaEpReversivel, fmt, voltamogramaCiclicoSimulado, type Reversibilidade } from '../../lib/instrumental-voltametria';

  interface Props { descricao: string }
  let { descricao }: Props = $props();
  const uid = $props.id();
  const FE = DADOS.ferricianeto;
  const NPOS = 61; // posições do passo (0..60) ao longo do ciclo

  let iV = $state(2);
  let cin = $state<Reversibilidade>('reversivel');
  let pos = $state(0);
  let tocando = $state(false);
  let reduzido = $state(false);

  onMount(() => {
    reduzido = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  });
  $effect(() => {
    if (!tocando) return;
    const id = setInterval(() => {
      if (pos >= NPOS - 1) { tocando = false; return; }
      pos += 1;
    }, 90);
    return () => clearInterval(id);
  });

  const sim = $derived(voltamogramaCiclicoSimulado(VELOCIDADES[iV], FE.n, FE.c_mM, cin));
  const N = $derived(sim.potencial.length);
  const idx = $derived(Math.round((pos / (NPOS - 1)) * (N - 1)));
  const posDoIdx = (j: number) => Math.round((j / (N - 1)) * (NPOS - 1));
  const idxPicoIda = $derived(sim.corrente.indexOf(Math.min(...sim.corrente)));
  const idxPicoVolta = $derived(sim.corrente.indexOf(Math.max(...sim.corrente.slice(sim.indiceInversao))));

  // ---- voltamograma ----
  const W = 330, H = 230, X0 = 44, X1 = 318, Y0 = 200, Y1 = 14;
  const E_MIN = FE.e_formal_V_ecs - FE.janela_simulada_V, E_MAX = FE.e_formal_V_ecs + FE.janela_simulada_V;
  const I_MAX = 70;
  const xe = escala(E_MIN, E_MAX, X0, X1), yi = escala(-I_MAX, I_MAX, Y0, Y1);
  const caminho = (ate: number) => sim.potencial.slice(0, ate + 1).map((e, j) => `${j === 0 ? 'M' : 'L'}${xe(e).toFixed(1)},${yi(sim.corrente[j]).toFixed(1)}`).join(' ');
  const fantasma = $derived(caminho(N - 1));
  const tracado = $derived(caminho(idx));
  const marcasE = marcas(E_MIN, E_MAX, 5);
  const marcasI = [-60, -30, 0, 30, 60];

  // ---- perfil de concentração ----
  const PW = 330, PH = 230, PX0 = 44, PX1 = 318, PY0 = 200, PY1 = 14;
  const xMaxUm = $derived(sim.perfis.xUm[sim.perfis.xUm.length - 1]);
  const px = $derived(escala(0, xMaxUm, PX0, PX1));
  const py = escala(0, 1, PY0, PY1);
  const perfil = (c: Float32Array) => Array.from(c, (q, j) => `${j === 0 ? 'M' : 'L'}${px(sim.perfis.xUm[j]).toFixed(1)},${py(q).toFixed(1)}`).join(' ');
  const pOx = $derived(perfil(sim.perfis.ox[idx]));
  const pRed = $derived(perfil(sim.perfis.red[idx]));
  const marcasX = $derived(marcas(0, xMaxUm, 4));
  const oxSup = $derived(sim.perfis.ox[idx][0]);

  const reversivelDelta = deltaEpReversivel(FE.n) * 1000;
  const razaoDelta = $derived((sim.deltaEp * 1000) / reversivelDelta);
  const veredito = $derived(razaoDelta < 1.15 ? 'reversível' : razaoDelta < 2 ? 'quase reversível' : 'lenta (quase irreversível)');
  const fase = $derived(idx < sim.indiceInversao ? 'ida (varredura catódica)' : 'volta (varredura anódica)');
  const leitura = $derived(
    `Ponto ${fase}: E = ${fmt(sim.potencial[idx], 3)} V contra o ECS, corrente ${fmt(sim.corrente[idx], 1)} µA. Junto ao eletrodo restam ${fmt(100 * oxSup, 0)}% de Fe(CN)₆³⁻ e há ${fmt(100 * (1 - oxSup), 0)}% de Fe(CN)₆⁴⁻.`
  );
  const diagnostico = $derived(
    `v = ${VELOCIDADES[iV]} mV/s · i_p da ida = ${fmt(sim.ipc, 1)} µA (Randles–Ševčík, caso reversível: ${fmt(sim.ipRandles, 1)} µA) · i_p/√v = ${fmt(sim.ipc / Math.sqrt(VELOCIDADES[iV]), 2)} µA por (mV/s)^½ · ΔEp = ${fmt(sim.deltaEp * 1000, 1)} mV (reversível: ${fmt(reversivelDelta, 1)} mV) · |i_pa|/|i_pc| = ${fmt(sim.ipcSobreIpa, 2)} · sistema ${veredito}.`
  );
  const salta = (j: number) => { tocando = false; pos = posDoIdx(j); };
  const rotuloPainel = $derived(`Voltamograma cíclico a ${VELOCIDADES[iV]} mV/s com cinética ${CINETICAS.find((x) => x.id === cin)!.rotulo.toLowerCase()}, ao lado do perfil de concentração junto ao eletrodo`);
</script>

<section class="painel" data-area="redox" aria-label={rotuloPainel} aria-describedby={`${uid}-d`}>
  <div class="controles">
    <Passo rotulo="Velocidade de varredura" valor={`${VELOCIDADES[iV]} mV/s`} indice={iV} total={VELOCIDADES.length} aoMudar={(i) => (iV = i)} />
    <Passo rotulo="Posição no ciclo" valor={`${Math.round((100 * pos) / (NPOS - 1))}%`} indice={pos} total={NPOS} aoMudar={(i) => { tocando = false; pos = i; }} />
  </div>
  <div class="escolha" role="group" aria-label="Velocidade da transferência de elétrons">
    {#each CINETICAS as k (k.id)}
      <button type="button" class="botao botao-secundario opcao" aria-pressed={cin === k.id} onclick={() => (cin = k.id)}>{k.rotulo}</button>
    {/each}
  </div>
  <div class="escolha" role="group" aria-label="Ir a um ponto do ciclo">
    <button type="button" class="botao botao-secundario opcao" onclick={() => salta(0)}>Início</button>
    <button type="button" class="botao botao-secundario opcao" onclick={() => salta(idxPicoIda)}>Pico da ida</button>
    <button type="button" class="botao botao-secundario opcao" onclick={() => salta(sim.indiceInversao)}>Inversão</button>
    <button type="button" class="botao botao-secundario opcao" onclick={() => salta(idxPicoVolta)}>Pico da volta</button>
    <button type="button" class="botao botao-secundario opcao" onclick={() => salta(N - 1)}>Fim</button>
    {#if !reduzido}
      <button type="button" class="botao opcao" aria-pressed={tocando} onclick={() => { if (!tocando && pos >= NPOS - 1) pos = 0; tocando = !tocando; }}>{tocando ? 'Pausar' : 'Traçar'}</button>
    {/if}
  </div>

  <div class="duas">
    <figure>
      <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label={`Voltamograma cíclico, a ${VELOCIDADES[iV]} mV/s: corrente anódica positiva para cima, potencial crescente para a direita. Pico catódico de ${fmt(sim.ipc, 1)} microampères em ${fmt(sim.epc, 3)} volts; pico anódico em ${fmt(sim.epa, 3)} volts; ΔEp de ${fmt(sim.deltaEp * 1000, 1)} milivolts.`}>
        <line x1={X0} x2={X1} y1={yi(0)} y2={yi(0)} class="eixo" />
        <line x1={X0} x2={X0} y1={Y1} y2={Y0} class="eixo" />
        {#each marcasE as m (m)}<line x1={xe(m)} x2={xe(m)} y1={Y0} y2={Y0 + 4} class="eixo" /><text x={xe(m)} y={Y0 + 16} text-anchor="middle" class="t">{fmt(m, 1)}</text>{/each}
        {#each marcasI as m (m)}<line x1={X0 - 4} x2={X0} y1={yi(m)} y2={yi(m)} class="eixo" /><text x={X0 - 7} y={yi(m) + 4} text-anchor="end" class="t">{m}</text>{/each}
        <path d={fantasma} class="fantasma" />
        <path d={tracado} class="linha" />
        <line x1={xe(sim.epc)} x2={xe(sim.epc)} y1={Y0} y2={yi(-sim.ipc)} class="pico" />
        <line x1={xe(sim.epa)} x2={xe(sim.epa)} y1={Y0} y2={yi(Math.max(...sim.corrente.slice(sim.indiceInversao)))} class="pico" />
        <text x={xe(sim.epc) - 4} y={yi(-sim.ipc) + 12} text-anchor="end" class="t">E_pc</text>
        <text x={xe(sim.epa) + 4} y={yi(Math.max(...sim.corrente.slice(sim.indiceInversao))) - 4} class="t">E_pa</text>
        <circle cx={xe(sim.potencial[idx])} cy={yi(sim.corrente[idx])} r="5.5" class="ponto" />
        <text x={X1} y={H - 6} text-anchor="end" class="t">E (V contra o ECS) →</text>
        <text x={X0 + 4} y={Y1 + 6} class="t">i (µA) ↑ anódica</text>
        <text x={X1} y={yi(0) - 5} text-anchor="end" class="t">início</text>
        <text x={X0 + 4} y={yi(0) - 5} class="t">inversão</text>
      </svg>
      <figcaption>Corrente contra potencial. Linha cheia: o que já foi traçado; linha fina: o ciclo todo.</figcaption>
    </figure>
    <figure>
      <svg viewBox={`0 0 ${PW} ${PH}`} role="img" aria-label={`Perfil de concentração junto ao eletrodo neste ponto do ciclo: na superfície, ${fmt(100 * oxSup, 0)}% de Fe(CN)₆³⁻ e ${fmt(100 * (1 - oxSup), 0)}% de Fe(CN)₆⁴⁻; a camada de difusão se estende por cerca de ${fmt(xMaxUm / 2, 0)} micrômetros.`}>
        <line x1={PX0} x2={PX1} y1={PY0} y2={PY0} class="eixo" /><line x1={PX0} x2={PX0} y1={PY1} y2={PY0} class="eixo" />
        {#each marcasX as m (m)}<line x1={px(m)} x2={px(m)} y1={PY0} y2={PY0 + 4} class="eixo" /><text x={px(m)} y={PY0 + 16} text-anchor="middle" class="t">{fmt(m, 0)}</text>{/each}
        {#each [0, 0.5, 1] as m (m)}<line x1={PX0 - 4} x2={PX0} y1={py(m)} y2={py(m)} class="eixo" /><text x={PX0 - 7} y={py(m) + 4} text-anchor="end" class="t">{fmt(m, 1)}</text>{/each}
        <line x1={PX0} x2={PX1} y1={py(1)} y2={py(1)} class="ref" />
        <path d={pOx} class="ox" />
        <path d={pRed} class="red" />
        <text x={PX1} y={PH - 6} text-anchor="end" class="t">distância ao eletrodo (µm) →</text>
        <text x={PX0 + 4} y={PY1 + 6} class="t">c / c* (c* = 6,0 mM)</text>
        <text x={PX1} y={py(1) + 14} text-anchor="end" class="t">— — Fe(CN)₆³⁻ (Ox)</text>
        <text x={PX1} y={py(1) + 28} text-anchor="end" class="t">——— Fe(CN)₆⁴⁻ (Red)</text>
      </svg>
      <figcaption>Perfil no ponto marcado. Quanto mais rápida a varredura, mais fina a camada que o eletrodo consegue esgotar.</figcaption>
    </figure>
  </div>

  <p class="leitura" aria-live="polite">{leitura}</p>
  <p class="rodape">{diagnostico}</p>
  <p class="rodape">Convenção IUPAC: anódica para cima (o Skoog desenha o contrário). Janela, E°′, área e D são exemplo nosso; o 6,0 mM e os 50 mV/s são do livro (p. 579–580). {reduzido ? 'Movimento reduzido: use o passo de posição.' : ''}</p>
  <p class="oculto" id={`${uid}-d`}>{descricao}</p>
</section>

<style>
  .painel { display: grid; grid-template-columns: minmax(0, 1fr); gap: var(--espaco-3); min-width: 0; max-width: 46rem; }
  .controles { display: grid; grid-template-columns: repeat(auto-fit, minmax(min(100%, 16rem), 1fr)); gap: var(--espaco-2); }
  .escolha { display: flex; flex-wrap: wrap; gap: var(--espaco-2); }
  .opcao { min-height: var(--altura-toque); }
  .opcao[aria-pressed='true'] { background: var(--area-suave); border-color: var(--area); outline: 2px solid var(--area); outline-offset: -2px; font-weight: 600; }
  .duas { display: grid; grid-template-columns: repeat(auto-fit, minmax(min(100%, 18rem), 1fr)); gap: var(--espaco-3); }
  figure { margin: 0; min-width: 0; }
  figcaption { font-size: var(--tamanho-legenda); line-height: var(--linha-legenda); color: var(--texto-secundario); }
  svg { display: block; width: 100%; height: auto; }
  .eixo { stroke: var(--texto-secundario); stroke-width: 1; }
  .fantasma { fill: none; stroke: var(--texto-secundario); stroke-width: 1; opacity: 0.45; }
  .linha { fill: none; stroke: var(--area); stroke-width: 2.4; }
  .pico { stroke: var(--texto-secundario); stroke-width: 1; stroke-dasharray: 3 3; }
  .ponto { fill: var(--area); stroke: var(--superficie); stroke-width: 2; }
  .ref { stroke: var(--texto-secundario); stroke-width: 1; stroke-dasharray: 2 3; opacity: 0.6; }
  .ox { fill: none; stroke: var(--texto); stroke-width: 2.2; stroke-dasharray: 7 4; }
  .red { fill: none; stroke: var(--area); stroke-width: 2.4; }
  .t { font-size: 11.5px; fill: var(--texto); }
  .leitura { margin: 0; min-height: 4.5em; font-size: var(--tamanho-rotulo); line-height: var(--linha-rotulo); color: var(--texto); }
  .rodape { margin: 0; font-size: var(--tamanho-rotulo); line-height: var(--linha-rotulo); color: var(--texto-secundario); }
  .oculto { position: absolute; width: 1px; height: 1px; overflow: hidden; clip-path: inset(50%); }
</style>

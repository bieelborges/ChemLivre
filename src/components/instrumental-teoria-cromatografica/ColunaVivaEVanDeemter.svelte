<script lang="ts">
  // ============================================================
  // ColunaVivaEVanDeemter.svelte — âncora do M19: moléculas migrando na coluna, curva de van Deemter H(u) e cromatograma, ligados
  //   (Inst5, Eq. 26-19 e Tab. 26-3, p. 606–607; Fig. 26-7, 26-9 e 26-10, p. 606–609; Fig. 28-2, p. 643). Coeficientes λ, ω, C_S e D_M: EXEMPLO NOSSO.
  // Interação: dois botões de fase móvel, passos de vazão u, diâmetro de partícula d_p e instante da corrida; "Reproduzir" anima (desligado com
  //   prefers-reduced-motion; o passo de instante faz o mesmo sem movimento). Sem formulário. Props: descricao.
  // ============================================================
  import { onMount } from 'svelte';
  import Passo from '../analitica-estatistica/Passo.svelte';
  import {
    DADOS, fmt, escala, normaisPadrao, aleatorioComSemente, faseMovel, vazoesDaFase, coeficientesEmpacotada, vanDeemter, cromatogramaDaCondicao, curvaDoCromatograma,
  } from '../../lib/instrumental-teoria-cromatografica';

  interface Props { descricao: string }
  let { descricao }: Props = $props();
  const uid = $props.id();
  const VD = DADOS.van_deemter;
  const DP = VD.diametros_particula_um;
  let fase = $state<'liquido' | 'gas'>('liquido');
  let idp = $state(0);
  let iu = $state(4);
  let t = $state(0.75); // instante da corrida, 0 a 1 (1 = o soluto B chega ao detector)
  let tocando = $state(false);
  let reduzido = $state(false);
  onMount(() => {
    reduzido = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  });

  const us = $derived(vazoesDaFase(fase));
  const u = $derived(us[iu]);
  const dp = $derived(DP[idp]);
  const coef = $derived(coeficientesEmpacotada(fase, dp));
  const vd = $derived(vanDeemter(u, coef.A, coef.B, coef.Cs, coef.Cm));
  const cond = $derived(cromatogramaDaCondicao(fase, dp, u));
  const F = $derived(faseMovel(fase));
  const total = $derived(vd.H);
  const dominante = $derived.by(() => {
    const m = Math.max(vd.termoCaminhosMultiplos, vd.termoDifusaoLongitudinal, vd.termoTransferenciaMassa);
    return m === vd.termoCaminhosMultiplos ? 'o termo A (caminhos múltiplos)' : m === vd.termoDifusaoLongitudinal ? 'o termo B/u (difusão longitudinal)' : 'o termo C·u (transferência de massa)';
  });

  // ---- animação: o instante avança de 0 a 1 em cerca de 6 s ----
  $effect(() => {
    if (!tocando || reduzido) return;
    let anterior = performance.now();
    let id = requestAnimationFrame(function passo(agora: number) {
      t = Math.min(1, t + (agora - anterior) / 6000);
      anterior = agora;
      if (t >= 1) { tocando = false; return; }
      id = requestAnimationFrame(passo);
    });
    return () => cancelAnimationFrame(id);
  });
  function reproduzir() {
    if (tocando) { tocando = false; return; }
    if (t >= 1) t = 0;
    tocando = true;
  }

  // ---- geometria ----
  const W = 330;
  const CX0 = 12, CX1 = 318, CY0 = 22, CY1 = 62; // tubo da coluna
  const NMOL = 16;
  const zA = normaisPadrao(11, NMOL), zB = normaisPadrao(23, NMOL);
  const yA = Array.from({ length: NMOL }, (_, i) => aleatorioComSemente(31 + i)());
  const yB = Array.from({ length: NMOL }, (_, i) => aleatorioComSemente(71 + i)());
  const grao = (() => { const r = aleatorioComSemente(5); return Array.from({ length: 22 }, () => ({ x: CX0 + 8 + r() * (CX1 - CX0 - 16), y: CY0 + 6 + r() * (CY1 - CY0 - 12) })); })();
  const par = $derived(cond.par);
  const tabs = $derived(t * (1 + par.kB)); // tempo em unidades de tM
  const posicao = (k: number, z: number) => {
    const f = Math.min(1.02, tabs / (1 + k));
    return Math.max(0, f + z * Math.sqrt(Math.max(f, 0) / cond.N));
  };
  const xc = escala(0, 1, CX0, CX1);

  // ---- curva de van Deemter em log-log ----
  const GX0 = 40, GX1 = 318, GY0 = 96, GY1 = 236;
  const UMIN = $derived(F.u_min), UMAX = $derived(F.u_max);
  const YMIN = -4, YMAX = 0.5; // log10(H em mm)
  const gx = (v: number) => escala(Math.log10(UMIN), Math.log10(UMAX), GX0, GX1)(Math.log10(v));
  const gy = (v: number) => escala(YMIN, YMAX, GY1, GY0)(Math.max(YMIN - 0.5, Math.log10(v)));
  const curva = (f: (uu: number) => number) =>
    Array.from({ length: 61 }, (_, i) => { const uu = UMIN * (UMAX / UMIN) ** (i / 60); return `${i ? 'L' : 'M'}${gx(uu).toFixed(1)} ${gy(f(uu)).toFixed(1)}`; }).join(' ');
  const dA = $derived(curva(() => coef.A));
  const dB = $derived(curva((uu) => coef.B / uu));
  const dC = $derived(curva((uu) => (coef.Cs + coef.Cm) * uu));
  const dH = $derived(curva((uu) => vanDeemter(uu, coef.A, coef.B, coef.Cs, coef.Cm).H));
  const TICKS_Y = [-4, -3, -2, -1, 0];
  const sup = (e: number) => `10${String(e).replace('-', '⁻').replace(/\d/g, (c) => '⁰¹²³⁴⁵⁶⁷⁸⁹'[+c])}`;
  const ticksX = $derived.by(() => {
    const r: number[] = [];
    for (let e = Math.ceil(Math.log10(UMIN)); e <= Math.floor(Math.log10(UMAX)); e++) r.push(e);
    return r;
  });

  // ---- cromatograma (tempo em unidades de tM) ----
  const KX0 = 14, KX1 = 318, KY0 = 258, KY1 = 352;
  const tMax = 6;
  // escala vertical fixa: o pico mais alto possível (partícula de 6 µm, melhor vazão da fase), para ver a altura cair quando a banda alarga
  const CMAX = $derived(Math.max(...us.map((uu) => 1 / (cromatogramaDaCondicao(fase, 6, uu).par.A.sigma * Math.sqrt(2 * Math.PI)))) * 1.05);
  const kx = escala(0, tMax, KX0, KX1);
  const ky = (y: number) => KY1 - Math.min(1, y / CMAX) * (KY1 - KY0);
  const caminho = (pico: typeof par.A) =>
    curvaDoCromatograma([pico], 0, tMax, 160).map((p, i) => `${i ? 'L' : 'M'}${kx(p.t).toFixed(1)} ${ky(p.y).toFixed(1)}`).join(' ');
  const rodadaTexto = $derived(
    `H = ${fmt(total, total < 0.1 ? 3 : 2)} mm = A ${fmt(vd.termoCaminhosMultiplos, 3)} + B/u ${fmt(vd.termoDifusaoLongitudinal, 3)} + C·u ${fmt(vd.termoTransferenciaMassa, 3)}. ` +
      `Domina ${dominante}. Pratos: N = ${fmt(cond.N, 0)}; resolução do par: Rs = ${fmt(par.resolucao.Rs, 2)}.`,
  );
  const leituraTexto = $derived(`Fase móvel ${F.nome}, partícula de ${dp} µm, vazão ${fmt(u, u < 1 ? 2 : 1)} mm/s. ${rodadaTexto}`);
</script>

<section class="painel" data-area="solidos" aria-label="Coluna viva, curva de van Deemter e cromatograma" aria-describedby={`${uid}-d`}>
  <div class="grupo" role="group" aria-label="Fase móvel">
    {#each VD.fases as f (f.id)}
      <button type="button" class="botao botao-secundario opcao" aria-pressed={fase === f.id} onclick={() => { fase = f.id as 'liquido' | 'gas'; iu = 4; }}>{f.nome}</button>
    {/each}
  </div>
  <Passo rotulo="Vazão u" valor={`${fmt(u, u < 1 ? 2 : 1)} mm/s`} indice={iu} total={us.length} aoMudar={(k) => (iu = k)} />
  <Passo rotulo="Partícula d_p" valor={`${dp} µm`} indice={idp} total={DP.length} aoMudar={(k) => (idp = k)} />
  <Passo rotulo="Instante" valor={`${Math.round(t * 100)} % da corrida`} indice={Math.round(t * 8)} total={9} aoMudar={(k) => { tocando = false; t = k / 8; }} />
  {#if !reduzido}
    <button type="button" class="botao botao-secundario opcao" aria-pressed={tocando} onclick={reproduzir}>{tocando ? 'Parar' : 'Reproduzir a corrida'}</button>
  {/if}

  <figure>
    <svg viewBox={`0 0 ${W} 370`} role="img" aria-label={`Três gráficos ligados. Em cima, a coluna com moléculas dos solutos A (círculos) e B (quadrados) no instante ${Math.round(t * 100)} por cento da corrida. No meio, a altura do prato H contra a vazão u, em escala log-log, com as parcelas A, B sobre u e C vezes u. Embaixo, o cromatograma dos dois solutos. ${leituraTexto}`}>
      <!-- coluna -->
      <rect x={CX0} y={CY0} width={CX1 - CX0} height={CY1 - CY0} class="tubo" rx="4" />
      {#each grao as g, i (i)}<circle cx={g.x} cy={g.y} r={Math.max(1.6, dp / 14)} class="grao" />{/each}
      {#each zA as z, i (i)}<circle cx={xc(Math.min(1, posicao(par.kA, z)))} cy={CY0 + 5 + yA[i] * (CY1 - CY0 - 10)} r="2.6" class="molA" />{/each}
      {#each zB as z, i (i)}<rect x={xc(Math.min(1, posicao(par.kB, z))) - 2.6} y={CY0 + 5 + yB[i] * (CY1 - CY0 - 10) - 2.6} width="5.2" height="5.2" class="molB" />{/each}
      <text x={CX0} y="14" class="rot">entrada</text>
      <text x={CX1} y="14" text-anchor="end" class="rot">detector</text>
      <text x={CX0} y="78" class="rot">○ A, menos retido   □ B, mais retido</text>

      <!-- van Deemter -->
      <rect x={GX0} y={GY0} width={GX1 - GX0} height={GY1 - GY0} class="moldura" />
      {#each TICKS_Y as e (e)}
        <line x1={GX0} x2={GX1} y1={gy(10 ** e)} y2={gy(10 ** e)} class="grade" />
        <text x={GX0 - 4} y={gy(10 ** e) + 4} text-anchor="end" class="rot">{sup(e)}</text>
      {/each}
      {#each ticksX as e (e)}
        <line x1={gx(10 ** e)} x2={gx(10 ** e)} y1={GY0} y2={GY1} class="grade" />
        <text x={gx(10 ** e)} y={GY1 + 15} text-anchor="middle" class="rot">{sup(e)}</text>
      {/each}
      <text x={GX1} y={GY1 + 30} text-anchor="end" class="rot">vazão u (mm/s, escala log)</text>
      <text x={GX0} y={GY0 - 6} class="rot">H (mm, escala log)</text>
      <path d={dA} class="termo tA" /><path d={dB} class="termo tB" /><path d={dC} class="termo tC" /><path d={dH} class="total" />
      <line x1={gx(u)} x2={gx(u)} y1={GY0} y2={GY1} class="marca" />
      <circle cx={gx(u)} cy={gy(total)} r="4.5" class="ponto" />
      <text x={GX0 + 4} y={gy(coef.A) - 4} class="rot">A</text>
      <text x={GX0 + 4} y={Math.max(GY0 + 12, gy(coef.B / UMIN) + 14)} class="rot">B/u</text>
      <text x={GX1 - 4} y={Math.min(GY1 - 4, gy(coef.Cs * UMAX + coef.Cm * UMAX) + 14)} text-anchor="end" class="rot">C·u</text>

      <!-- cromatograma -->
      <line x1={KX0} x2={KX1} y1={KY1} y2={KY1} class="eixo" />
      <path d={`${caminho(par.A)} L${kx(tMax)} ${KY1} L${kx(0)} ${KY1} Z`} class="areaA" />
      <path d={caminho(par.A)} class="linhaA" />
      <path d={caminho(par.B)} class="linhaB" />
      <line x1={kx(Math.min(tMax, tabs))} x2={kx(Math.min(tMax, tabs))} y1={KY0 - 4} y2={KY1} class="marca" />
      <text x={kx(par.tRA)} y={KY0 - 6} text-anchor="end" class="rot forte">A</text>
      <text x={kx(par.tRB) + 4} y={KY0 - 6} class="rot forte">B</text>
      {#each [0, 1, 2, 3, 4, 5, 6] as v (v)}<text x={kx(v)} y={KY1 + 15} text-anchor="middle" class="rot">{v}</text>{/each}
      <text x={KX1} y={KY1 + 30} text-anchor="end" class="rot">tempo em unidades de tM (a linha é o instante)</text>
    </svg>
    <figcaption>Linhas finas: A (pontilhada), B/u (tracejada) e C·u (cheia); linha grossa: H. No cromatograma, o soluto A tem linha cheia e área clara; o B, linha tracejada. Parâmetros do exemplo: ilustrativos (exemplo nosso).</figcaption>
  </figure>
  <p class="leitura" aria-live="polite">{rodadaTexto}</p>
  <p class="rodape">A equação H = A + B/u + (C_S + C_M)·u é a Eq. 26-19 do Inst5 (p. 606; o livro escreve C_E, aqui C_S). Os coeficientes são ilustrativos; valores típicos de u ótimo para gases reais ficam em &lt; 10 cm/s (N₂) e ≥ 20–30 cm/s (He/H₂; Shimadzu Nexis GC-2030, p. 309–310). No líquido o mínimo da curva fica em vazão tão baixa que quase nunca é alcançado (p. 606 e 643).</p>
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
  .tubo { fill: var(--superficie); stroke: var(--texto-secundario); stroke-width: 1.5; }
  .grao { fill: var(--borda); }
  .molA { fill: var(--area); stroke: var(--texto); stroke-width: 1; }
  .molB { fill: var(--fundo); stroke: var(--texto); stroke-width: 1.6; }
  .moldura { fill: none; stroke: var(--texto-secundario); stroke-width: 1.2; }
  .grade { stroke: var(--borda); stroke-width: 1; }
  .eixo { stroke: var(--texto-secundario); stroke-width: 1.2; }
  .termo { fill: none; stroke: var(--texto-secundario); stroke-width: 1.6; }
  .tA { stroke-dasharray: 2 4; }
  .tB { stroke-dasharray: 7 4; }
  .tC { stroke-dasharray: 1 0; stroke-width: 2.2; opacity: 0.8; }
  .total { fill: none; stroke: var(--area); stroke-width: 3.6; }
  .marca { stroke: var(--texto); stroke-width: 1.2; stroke-dasharray: 3 3; }
  .ponto { fill: var(--fundo); stroke: var(--texto); stroke-width: 2.4; }
  .areaA { fill: var(--area-suave); opacity: 0.9; }
  .linhaA { fill: none; stroke: var(--area); stroke-width: 2.4; }
  .linhaB { fill: none; stroke: var(--texto); stroke-width: 2; stroke-dasharray: 6 3; }
  .rot { font-size: 11.5px; fill: var(--texto); }
  .rot.forte { font-weight: 700; }
  .leitura { margin: 0; min-height: 5.5em; font-size: var(--tamanho-rotulo); line-height: var(--linha-rotulo); color: var(--texto); }
  .rodape { margin: 0; font-size: var(--tamanho-rotulo); line-height: var(--linha-rotulo); color: var(--texto-secundario); }
  .oculto { position: absolute; width: 1px; height: 1px; overflow: hidden; clip-path: inset(50%); }
</style>

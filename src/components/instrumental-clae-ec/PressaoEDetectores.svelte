<script lang="ts">
  // ============================================================
  // PressaoEDetectores.svelte — cena 2 do M21: por que a CLAE usa partículas pequenas (e alta pressão) e por que o detector de índice de refração não serve em gradiente.
  //   Em cima: H contra a vazão para 45, 20, 10 e 6 µm (van Deemter do M19; Inst5, Fig. 28-2, p. 643). Embaixo: linha de base do detector em eluição isocrática ou em gradiente
  //   (n_D da Tab. 28-2, p. 657). Os coeficientes de H e o tamanho do pico no RI são EXEMPLO NOSSO. Props: descricao.
  // ============================================================
  import Passo from '../analitica-estatistica/Passo.svelte';
  import { DADOS, fmt, escala, hDaColuna, diametrosDeParticula, derivaDoRI, detectorAceitaGradiente, indiceDeRefracaoDaMistura } from '../../lib/instrumental-clae-ec';
  import { vazoesDaFase } from '../../lib/instrumental-teoria-cromatografica';

  interface Props { descricao: string }
  let { descricao }: Props = $props();
  const uid = $props.id();
  const DIAM = diametrosDeParticula();
  const US = vazoesDaFase('liquido', 30);
  const G = DADOS.fase_reversa.gradiente;

  let iDp = $state(DIAM.length - 1);
  let detector = $state<'uv' | 'ri'>('ri');
  let gradiente = $state(true);
  const dp = $derived(DIAM[iDp]);
  const ehRI = $derived(detector === 'ri');

  const W = 330, H = 372, X0 = 40, X1 = 320, A0 = 22, A1 = 150, B0 = 218, B1 = 330;
  const curvas = $derived(DIAM.map((d) => ({ d, pts: US.map((u) => ({ u, H: hDaColuna(d, u).H })) })));
  const todosH = $derived(curvas.flatMap((c) => c.pts.map((p) => p.H)));
  const lx = escala(Math.log10(US[0]), Math.log10(US[US.length - 1]), X0, X1 - 40);
  const ly = $derived(escala(Math.log10(Math.min(...todosH)) - 0.1, Math.log10(Math.max(...todosH)) + 0.1, A1, A0));
  const caminho = (pts: { u: number; H: number }[]) => pts.map((p, i) => `${i ? 'L' : 'M'}${lx(Math.log10(p.u)).toFixed(1)} ${ly(Math.log10(p.H)).toFixed(1)}`).join(' ');
  const hGrande = $derived(hDaColuna(DIAM[0], 1).H);
  const hAtual = $derived(hDaColuna(dp, 1).H);
  const razao = $derived(hGrande / hAtual);
  const xU1 = lx(Math.log10(1));

  // linha de base: gradiente de 20 % a 90 % de acetonitrila a 8 %/min (taxa da Fig. 28-5, p. 645) em 0 a 10 min
  const T = 10;
  const phiT = (t: number) => (gradiente ? Math.min(G.phi_final, 0.2 + (G.taxas_pct_min[1] / 100) * t) : 0.2);
  const drift = $derived(derivaDoRI(0.2, phiT(T)));
  const yMax = 7;
  const bx = escala(0, T, X0, X1), by = escala(0, yMax, B1, B0);
  const dn0 = indiceDeRefracaoDaMistura(0.2);
  const base = (t: number) => (ehRI ? (indiceDeRefracaoDaMistura(phiT(t)) - dn0) / DADOS.detectores.ri_pico_dn : 0);
  const PICOS = [{ t: 2.5, s: 0.18 }, { t: 5.2, s: 0.22 }, { t: 7.8, s: 0.26 }];
  const sinal = (t: number) => base(t) + PICOS.reduce((s, p) => s + Math.exp(-0.5 * ((t - p.t) / p.s) ** 2), 0);
  const caminhoSinal = $derived(Array.from({ length: 161 }, (_, i) => { const t = (T * i) / 160; return `${i ? 'L' : 'M'}${bx(t).toFixed(1)} ${by(Math.min(yMax, sinal(t))).toFixed(1)}`; }).join(' '));
  const caminhoBase = $derived(Array.from({ length: 41 }, (_, i) => { const t = (T * i) / 40; return `${i ? 'L' : 'M'}${bx(t).toFixed(1)} ${by(base(t)).toFixed(1)}`; }).join(' '));
  const aceita = $derived(detectorAceitaGradiente(detector));

  const leitura = $derived(
    `Partícula de ${dp} µm: na vazão de 1 mm/s a altura de prato é ${fmt(hAtual, 3)} mm, ${razao > 1.05 ? `${fmt(razao, 1)} vezes menor que a de 45 µm` : 'a referência de 45 µm'}. Menor partícula, menos espalhamento, mas mais pressão: as bombas chegam a 6 000 psi (Inst5, p. 645) e, as oscilantes, a 10 000 psi (Fund8, p. 989). ` +
      (ehRI
        ? gradiente
          ? `Detector de índice de refração em gradiente: a linha de base sobe ${fmt(drift.vezesOPico, 1)} vezes a altura de um pico (exemplo nosso) e os picos ficam em cima de uma rampa; o RI não serve em gradiente.`
          : 'Detector de índice de refração com a fase móvel constante: linha de base plana e picos normais; o RI só serve em eluição isocrática.'
        : gradiente
          ? 'Detector UV/DAD em gradiente: a linha de base fica plana (a fase móvel não absorve no comprimento de onda escolhido), então o gradiente é compatível.'
          : 'Detector UV/DAD com a fase móvel constante: linha de base plana.'),
  );
</script>

<section class="painel" data-area="solidos" aria-label="Partícula, pressão e detectores da CLAE" aria-describedby={`${uid}-d`}>
  <Passo rotulo="Diâmetro da partícula" valor={`${dp} µm`} indice={iDp} total={DIAM.length} aoMudar={(i) => (iDp = i)} />
  <div class="grupo" role="group" aria-label="Detector">
    <button type="button" class="botao botao-secundario opcao" aria-pressed={detector === 'uv'} onclick={() => (detector = 'uv')}>Detector UV / DAD</button>
    <button type="button" class="botao botao-secundario opcao" aria-pressed={detector === 'ri'} onclick={() => (detector = 'ri')}>Detector de índice de refração</button>
  </div>
  <div class="grupo" role="group" aria-label="Eluição">
    <button type="button" class="botao botao-secundario opcao" aria-pressed={!gradiente} onclick={() => (gradiente = false)}>Isocrática</button>
    <button type="button" class="botao botao-secundario opcao" aria-pressed={gradiente} onclick={() => (gradiente = true)}>Gradiente</button>
  </div>
  <figure>
    <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label={`Altura de prato contra vazão para quatro tamanhos de partícula e linha de base de um detector. ${leitura}`}>
      <text x="4" y={A0 - 9} class="rot">altura de prato H (mm), escala log</text>
      <line x1={X0} x2={X0} y1={A0} y2={A1} class="eixo" /><line x1={X0} x2={X1 - 40} y1={A1} y2={A1} class="eixo" />
      {#each curvas as c (c.d)}
        <path d={caminho(c.pts)} class={c.d === dp ? 'curva forte' : 'curva'} />
        <text x={X1 - 36} y={Math.min(A1 - 2, Math.max(A0 + 8, ly(Math.log10(c.pts[c.pts.length - 1].H)) + 4))} text-anchor="start" class={c.d === dp ? 'rot forte' : 'rot'}>{c.d} µm</text>
      {/each}
      <line x1={xU1} x2={xU1} y1={A0} y2={A1} class="guia" />
      <text x={xU1 + 3} y={A1 - 4} class="rot">1 mm/s</text>
      <text x={X1 - 40} y={A1 + 14} text-anchor="end" class="rot">vazão u (mm/s), escala log</text>

      <text x="4" y={B0 - 9} class="rot">{ehRI ? 'RI' : 'UV / DAD'}: sinal na corrida ({gradiente ? 'gradiente 20 → 90 %' : 'isocrática 20 %'})</text>
      <line x1={X0} x2={X1} y1={B1} y2={B1} class="eixo" /><line x1={X0} x2={X0} y1={B0} y2={B1} class="eixo" />
      {#each [0, 5, 10] as t (t)}<text x={bx(t)} y={B1 + 13} text-anchor="middle" class="rot">{t}</text>{/each}
      <text x={X1} y={B1 + 27} text-anchor="end" class="rot">tempo (min)</text>
      <path d={caminhoBase} class="guia" />
      <path d={caminhoSinal} class="linha" />
      {#if ehRI && gradiente}<text x={X0 + 6} y={B0 + 12} class="rot forte">linha de base +{fmt(drift.vezesOPico, 1)} picos</text>{/if}
    </svg>
    <figcaption>
      Em cima: {dp} µm destacado. Embaixo: pontilhado é a linha de base; os três picos têm a mesma altura. Estado do detector em gradiente: {aceita === 'sim' ? 'compatível' : aceita === 'nao' ? 'incompatível' : 'não citado no livro'}.
    </figcaption>
  </figure>
  <p class="leitura" aria-live="polite">{leitura}</p>
  <p class="rodape">Fig. 28-2, p. 643 (45 → 6 µm: H cai dez vezes ou mais); coeficientes de H e a altura do pico no RI são exemplo nosso. Solventes são filtrados e desgaseificados para não formar bolhas (Inst5, p. 644–645). Partículas de 1,7 µm: [PENDENTE_FONTE].</p>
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
  .curva { fill: none; stroke: var(--texto-secundario); stroke-width: 1.2; stroke-dasharray: 3 3; }
  .curva.forte { stroke: var(--area); stroke-width: 2.6; stroke-dasharray: none; }
  .guia { fill: none; stroke: var(--texto-secundario); stroke-width: 1.2; stroke-dasharray: 2 3; }
  .linha { fill: none; stroke: var(--area); stroke-width: 2.2; stroke-linejoin: round; }
  .rot { font-size: 11.5px; fill: var(--texto); }
  .rot.forte { font-weight: 700; }
  .leitura { margin: 0; min-height: 9em; font-size: var(--tamanho-rotulo); line-height: var(--linha-rotulo); color: var(--texto); }
  .rodape { margin: 0; font-size: var(--tamanho-rotulo); line-height: var(--linha-rotulo); color: var(--texto-secundario); }
  .oculto { position: absolute; width: 1px; height: 1px; overflow: hidden; clip-path: inset(50%); }
</style>

<script lang="ts">
  // Cena 1 (âncora): ciclo de Carnot em p–V e T–S; previsão sobre dividir Tc.
  import './estilo.css';
  import FichaSvg from '../visuais/FichaSvg.svelte';
  import { cicloCarnot } from '../../lib/fisico-quimica-03-segunda-e-terceira-leis';
  import { polilinha, linear, fmt } from '../fisico-quimica-01-gases-reais/grafico';
  let { descricao }: { descricao: string } = $props();
  let Th = $state(600); let Tc = $state(300);
  let etapa = $state(0); let palpite = $state<string | null>(null);
  const c = $derived(cicloCarnot(Th, Tc, 1, 0.001, 0.003, 5 / 3));
  const NOMES = ['Todo o ciclo', '1→2 isotérmica em T quente', '2→3 adiabática, esfria', '3→4 isotérmica em T fria', '4→1 adiabática, esquenta'];
  const W = 300, H = 190, ML = 38, MR = 8, MT = 10, MB = 28;
  const Vmax = $derived(Math.max(...c.pontosPV.map((p) => p.V)) * 1e3), pmax = $derived(Math.max(...c.pontosPV.map((p) => p.p)) / 1e3);
  const fx = $derived(linear(0, Vmax * 1.05, ML, W - MR)), fy = $derived(linear(0, pmax * 1.05, H - MB, MT));
  const trecho = (e: number) => c.pontosPV.filter((p) => p.etapa === e).map((p) => ({ x: p.V * 1e3, y: p.p / 1e3 }));
  const ETAPAS = [1, 2, 3, 4];
  const ativar = (ev: KeyboardEvent, f: () => void) => { if (ev.key === 'Enter' || ev.key === ' ') { ev.preventDefault(); f(); } };
  const escolher = (e: number) => (etapa = etapa === e ? 0 : e);
  const Smax = $derived(c.pontosTS[1].S);
  const gx = $derived(linear(0, Smax * 1.15, ML, W - MR)), gy = linear(0, 950, H - MB, MT);
  const ts = $derived(c.pontosTS.map((p) => ({ x: p.S, y: p.T })));
  const certo = $derived(0.75 > 0.5 ? 'nao' : 'sim');
  // alças arrastáveis nas arestas do retângulo T–S: a de cima é T quente, a de baixo é T fria
  let svgTS: SVGSVGElement;
  const lim = (v: number, a: number, b: number) => Math.min(b, Math.max(a, v));
  function arrastarT(qual: 'q' | 'f', e: PointerEvent) {
    const r = svgTS.getBoundingClientRect();
    const py = ((e.clientY - r.top) / r.height) * H;
    const T = ((H - MB - py) / (H - MB - MT)) * 950;
    etapa = 0;
    if (qual === 'q') Th = lim(Math.round(T / 25) * 25, Tc + 100, 900); else Tc = lim(Math.round(T / 25) * 25, 100, Th - 100);
  }
  function teclaT(qual: 'q' | 'f', e: KeyboardEvent) {
    const d = e.key === 'ArrowUp' ? 25 : e.key === 'ArrowDown' ? -25 : 0;
    if (!d) return;
    e.preventDefault(); etapa = 0;
    if (qual === 'q') Th = lim(Th + d, Tc + 100, 900); else Tc = lim(Tc + d, 100, Th - 100);
  }
</script>

<!-- ai-design-check-ignore-next-line sentence-case -- Carnot e Boltzmann são nomes próprios -->
<section class="bloco fq3" data-area="redox" aria-label="Máquina de Carnot">
  <p class="msg">{NOMES[etapa]}. Toque numa linha do ciclo p–V para destacar a etapa (de novo, volta ao ciclo todo).</p>
  <div class="duplo">
    <svg viewBox="0 0 {W} {H}" role="group" aria-label="Diagrama de pressão contra volume do ciclo de Carnot: toque numa etapa">
      <line x1={ML} y1={H - MB} x2={W - MR} y2={H - MB} class="eixo" /><line x1={ML} y1={MT} x2={ML} y2={H - MB} class="eixo" />
      <text x={W / 2} y={H - 6} text-anchor="middle" class="rot">V / dm³</text><text x="4" y={MT + 8} class="rot">p / kPa</text>
      {#each ETAPAS as e}<polyline points={polilinha(trecho(e), fx, fy)} class="curva" class:apagada={etapa !== 0 && etapa !== e} class:iso={e === 1 || e === 3} fill="none" />{/each}
      {#each ETAPAS as e}<polyline points={polilinha(trecho(e), fx, fy)} class="toque-linha" role="button" tabindex="0" aria-label={NOMES[e]} aria-pressed={etapa === e} onclick={() => escolher(e)} onkeydown={(ev) => ativar(ev, () => escolher(e))} />{/each}
    </svg>
    <svg bind:this={svgTS} viewBox="0 0 {W} {H}" role="group" aria-label="Diagrama de temperatura contra entropia: um retângulo. Arraste a alça de cima para mudar T quente e a de baixo para mudar T fria.">
      <line x1={ML} y1={H - MB} x2={W - MR} y2={H - MB} class="eixo" /><line x1={ML} y1={MT} x2={ML} y2={H - MB} class="eixo" />
      <text x={W / 2} y={H - 6} text-anchor="middle" class="rot">S (qualquer origem)</text><text x="4" y={MT + 8} class="rot">T / K</text>
      <polygon points={polilinha(ts, gx, gy)} class="ret" />
      <text x={(gx(0) + gx(Smax)) / 2 - 18} y={gy(Th) - 4} text-anchor="end" class="rot">q quente</text>
      <text x={(gx(0) + gx(Smax)) / 2 - 18} y={gy(Tc) + 14} text-anchor="end" class="rot">q fria</text>
      {#each [['q', Th], ['f', Tc]] as [qual, T] (qual)}
        <circle cx={(gx(0) + gx(Smax)) / 2} cy={gy(T as number)} r="13" class="alca" role="slider" tabindex="0" aria-label={qual === 'q' ? 'T quente' : 'T fria'} aria-valuemin={100} aria-valuemax={900} aria-valuenow={T as number} aria-valuetext={`${T} kelvin`}
          onpointerdown={(e) => (e.currentTarget as Element).setPointerCapture(e.pointerId)} onpointermove={(e) => { if (e.buttons) arrastarT(qual as 'q' | 'f', e); }} onkeydown={(e) => teclaT(qual as 'q' | 'f', e)} />
        <text x={gx(Smax) + 2} y={gy(T as number) + 4} class="rot">{T} K</text>
      {/each}
    </svg>
  </div>
  {#if palpite === null}
    <svg viewBox="0 0 400 70" width="100%" role="group" aria-label="Prever o rendimento" class="prev">
      <text x="4" y="16" class="rot">Com T quente fixa, se T fria cai pela metade, o rendimento…</text>
      <FichaSvg x={4} y={28} w={150} h={30} rotulo="dobra sempre" onescolher={() => (palpite = 'sim')} />
      <FichaSvg x={162} y={28} w={230} h={30} rotulo="depende da razão T fria/T quente" onescolher={() => (palpite = 'nao')} />
    </svg>
  {:else}
    <div class="resultado" role="status" aria-live="polite">
      <strong>{palpite === certo ? 'Acertou. ' : 'Não era isso. '}η = 1 − T<sub>f</sub>/T<sub>q</sub>: com T<sub>q</sub> = 600 K, T<sub>f</sub> = 300 K dá 50 %; com 150 K dá 75 %, não 100 %.</strong>
      <span>Agora: η = {fmt(c.eficiencia * 100, 0)} % · q<sub>q</sub> = {fmt(c.qh_J, 0)} J · q<sub>f</sub> = {fmt(c.qc_J, 0)} J · w = {fmt(c.wLiquido_J, 0)} J · q<sub>q</sub>/T<sub>q</sub> + q<sub>f</sub>/T<sub>f</sub> = {fmt(c.dS_ciclo, 3)} J/K (ciclo reversível: soma nula).</span>
    </div>
  {/if}
</section>

<style>
  .prev { max-width: 38rem; }
  .msg { margin: 0; font-size: var(--tamanho-rotulo); color: var(--texto-secundario); }
  .toque-linha { fill: none; stroke: transparent; stroke-width: 28; cursor: pointer; pointer-events: stroke; }
  .toque-linha:focus-visible { stroke: var(--destaque); stroke-opacity: 0.35; }
  .toque { fill: transparent; cursor: pointer; }
  .toque:focus-visible { outline: var(--contorno-foco, 2px) solid var(--destaque); }
  .duplo { display: grid; grid-template-columns: repeat(auto-fit, minmax(240px, 1fr)); gap: var(--espaco-3); }
  .curva { stroke: var(--area); stroke-width: 2.5; }
  .curva.iso { stroke: var(--destaque); }
  .curva.apagada { opacity: 0.2; }
  .alca { fill: var(--area-suave); stroke: var(--destaque); stroke-width: 2.5; cursor: ns-resize; touch-action: none; }
  .alca:focus-visible { outline: var(--contorno-foco, 2px) solid var(--destaque); outline-offset: 2px; }
  .ret { fill: var(--area-suave); stroke: var(--area); stroke-width: 2; }
</style>

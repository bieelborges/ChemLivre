<script lang="ts">
  // Cena 6: expansão por barreira porosa (isentálpica) — μ_JT ≈ (2a/RT − b)/Cp,m com a e b de van der Waals.
  import { coeficienteJouleThomsonVdw, temperaturaInversaoVdw, capacidadeCalorifica, CP_COEF, gasJT } from '../../lib/fisico-quimica-02-primeira-lei';
  import FichaSvg from '../visuais/FichaSvg.svelte';
  import TermometroSvg from '../visuais/TermometroSvg.svelte';
  import PistaoSvg from '../visuais/PistaoSvg.svelte';
  import { polilinha, linear, fmt } from '../fisico-quimica-01-gases-reais/grafico';
  let { descricao }: { descricao: string } = $props();
  const GASES = [{ id: 'N2', cp: CP_COEF.N2 }, { id: 'H2', cp: CP_COEF.H2 }, { id: 'He', cp: CP_COEF.Ar }];
  const TS = [100, 200, 298, 500, 800];
  let gi = $state(0); let T = $state(298); let palpite = $state<string | null>(null);
  const g = $derived(gasJT(GASES[gi].id));
  const cp = $derived(GASES[gi].cp);
  const muBar = (t: number) => coeficienteJouleThomsonVdw(t, capacidadeCalorifica(cp, t), g.a, g.b) * 1e5; // K/bar
  const mu = $derived(muBar(T));
  const Ti = $derived(temperaturaInversaoVdw(g.a, g.b));
  const dT = $derived(mu * -10);          // queda de 10 bar
  const real = $derived(mu > 0.005 ? 'esfria' : mu < -0.005 ? 'aquece' : 'não muda');
  const TOPO = 40;
  const W = 320, H = 150, ML = 36, MR = 8, MT = 10, MB = 24;
  const fx = linear(0, 1000, ML, W - MR);
  const curva = $derived(Array.from({ length: 60 }, (_, i) => { const t = 40 + (960 * i) / 59; return { x: t, y: muBar(t) }; }));
  const ymax = $derived(Math.max(1, ...curva.map((q) => Math.abs(q.y))));
  const fy = $derived(linear(-ymax, ymax, H - MB, MT));
  function mudar(f: () => void) { f(); palpite = null; }
</script>

<section role="group" class="jt" data-area="redox" aria-label="Efeito Joule–Thomson">
  <svg viewBox={`0 0 400 ${H + 116}`} role="group" aria-label={descricao} class="fig">
    {#each GASES as x, i (x.id)}
      <FichaSvg x={4 + i * 62} y={4} w={56} h={28} rotulo={gasJT(x.id).formula} ativa={gi === i} onescolher={() => mudar(() => (gi = i))} />
    {/each}
    <TermometroSvg x={334} y={TOPO} h={H + 10} valores={TS} atual={T} rotulo={(v) => `${v} K`} aria="Temperatura inicial" onescolher={(v) => mudar(() => (T = v))} />
    {#if palpite === null}
      <text x="4" y={H + 40 + 26} class="rot">Passando pela barreira porosa de 10 bar para 0, o gás…</text>
      {#each ['esfria', 'não muda', 'aquece'] as o, k (o)}
        <FichaSvg x={4 + k * 92} y={H + 40 + 32} w={86} h={28} rotulo={o} fonte={9.5} aria={`Prever: ${o}`} onescolher={() => (palpite = o)} />
      {/each}
    {/if}
    <g transform="translate(0 40)">
    <line x1={ML} y1={fy(0)} x2={W - MR} y2={fy(0)} class="eixo" /><line x1={ML} y1={MT} x2={ML} y2={H - MB} class="eixo" />
    <text x={W / 2} y={H - 6} text-anchor="middle" class="rot">T / K</text><text x="2" y={MT + 8} class="rot">μ / (K/bar)</text>
    <text x={ML + 4} y={fy(ymax) + 22} class="rot">resfria (μ &gt; 0)</text><text x={ML + 4} y={fy(-ymax) - 4} class="rot">aquece (μ &lt; 0)</text>
    {#if palpite !== null}
      <polyline points={polilinha(curva, fx, fy)} class="curva" fill="none" />
      {#if Ti < 1000}<line x1={fx(Ti)} y1={MT} x2={fx(Ti)} y2={H - MB} class="inv" /><text x={fx(Ti) + 3} y={MT + 18} class="rot">T<tspan baseline-shift="sub">i</tspan> ≈ {fmt(Ti, 0)} K</text>{/if}
      <circle cx={fx(T)} cy={fy(mu)} r="4" class="ponto" />
    {:else}<line x1={fx(T)} y1={MT} x2={fx(T)} y2={H - MB} class="inv" /><text x={fx(T) + 3} y={MT + 18} class="rot">{T} K</text>{/if}
    </g>
  </svg>
  {#if palpite !== null}
    <div class="resultado" role="status" aria-live="polite">
      <strong>{palpite === real ? 'Acertou. ' : 'Não era isso. '}μ<sub>JT</sub> ≈ {fmt(mu, 2)} K/bar → ΔT ≈ {fmt(dT, 1)} K numa queda de 10 bar ({real}).</strong>
      <span>Abaixo de T<sub>i</sub> = 2a/(Rb) a atração domina e o gás esfria; acima, o volume excluído domina e ele aquece. O modelo de van der Waals dá a forma, não o valor da T<sub>i</sub> real. Valores aproximados, baixa pressão.</span>
    </div>
  {/if}
</section>

<style>
  .fig { width: 100%; max-width: 38rem; height: auto; user-select: none; }
  .jt { display: grid; gap: var(--espaco-3); min-width: 0; }
  svg { width: 100%; height: auto; }
  .eixo { stroke: var(--texto-secundario); stroke-width: 1; }
  .rot { font-size: 10px; fill: var(--texto); }
  .curva { stroke: var(--area); stroke-width: 2; }
  .inv { stroke: var(--texto-secundario); stroke-dasharray: 4 3; }
  .ponto { fill: var(--destaque); }
  .resultado { display: grid; gap: 4px; padding: var(--espaco-3); border: 2px solid var(--area); background: var(--area-suave); border-radius: var(--raio-md); font-size: var(--tamanho-rotulo); line-height: var(--linha-rotulo); }
</style>

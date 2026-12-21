<script lang="ts">
  // Cenas 1 e 2: o mesmo gás, o mesmo volume inicial e final, caminhos diferentes → w e q diferentes, ΔU igual.
  import { trabalhoExpansao, type Modo } from '../../lib/fisico-quimica-02-primeira-lei';
  import FichaSvg from '../visuais/FichaSvg.svelte';
  import TermometroSvg from '../visuais/TermometroSvg.svelte';
  import PistaoSvg from '../visuais/PistaoSvg.svelte';
  import { polilinha, linear, fmt } from '../fisico-quimica-01-gases-reais/grafico';
  let { descricao, modo }: { descricao: string; modo: 'ancora' | 'degraus' } = $props();
  type Op = { id: string; rotulo: string; m: Modo; degraus?: number; gamma?: number };
  const OPS_ANCORA: Op[] = [
    { id: 'livre', rotulo: 'Livre (vácuo)', m: 'livre' }, { id: 'd1', rotulo: '1 degrau', m: 'isobarica' },
    { id: 'iso', rotulo: 'Isotérmica reversível', m: 'isotermica_rev' }, { id: 'ad53', rotulo: 'Adiabática γ = 5/3', m: 'adiabatica_rev', gamma: 5 / 3 },
    { id: 'ad75', rotulo: 'Adiabática γ = 7/5', m: 'adiabatica_rev', gamma: 7 / 5 },
  ];
  const OPS_DEGRAUS: Op[] = [
    { id: 'livre', rotulo: 'Livre', m: 'livre' }, { id: 'd1', rotulo: '1 degrau', m: 'isobarica' },
    ...[2, 5, 10, 20].map((n) => ({ id: `d${n}`, rotulo: `${n} degraus`, m: 'multidegraus' as Modo, degraus: n })),
    { id: 'iso', rotulo: 'Reversível', m: 'isotermica_rev' },
  ];
  const ops = $derived(modo === 'ancora' ? OPS_ANCORA : OPS_DEGRAUS);
  let sel = $state('d1'); let palpite = $state<string | null>(null);
  const n = 1, Ti = 300, Vi = 0.010, Vf = 0.040; // 1 mol a 300 K, de 10 a 40 dm³
  const op = $derived(ops.find((o) => o.id === sel) ?? ops[1]);
  const calc = (o: Op) => trabalhoExpansao({ modo: o.m, n, Ti, Vi, Vf, degraus: o.degraus, gamma: o.gamma });
  const r = $derived(calc(op));
  const base = $derived(calc(ops[1])); // 1 degrau
  const W = 320, H = 190, ML = 40, MR = 8, MT = 10, MB = 28;
  const fx = linear(0, 45, ML, W - MR), fy = linear(0, 270, H - MB, MT);
  const curva = $derived(r.curvaPV.map((q) => ({ x: q.V * 1e3, y: q.p / 1e3 })));
  const area = $derived(op.m === 'livre' ? '' : `${polilinha([{ x: 10, y: 0 }, ...curva, { x: 40, y: 0 }], fx, fy)}`);
  const rotuloProx = 'Antes de ver: comparado com 1 degrau, |w| desta trajetória é…';
  const isoterma = Array.from({ length: 31 }, (_, k) => ({ x: 10 + k, y: (n * 8.31447 * Ti) / (10 + k) })); // isoterma de 300 K, p em kPa
  const real = $derived(Math.abs(Math.abs(r.w_J) - Math.abs(base.w_J)) < 1 ? 'igual' : Math.abs(r.w_J) > Math.abs(base.w_J) ? 'maior' : 'menor');
  const barras = $derived([['q', r.q_J], ['w', r.w_J], ['ΔU', r.dU_J], ['ΔH', r.dH_J]] as [string, number][]);
  const maxB = $derived(Math.max(1, ...ops.map((o) => Math.abs(calc(o).w_J)), ...ops.map((o) => Math.abs(calc(o).q_J))));
  const xb = (v: number) => (v / maxB) * 70;
  const porLinha = $derived(ops.length > 5 ? 4 : 3);
  function mudar(id: string) { sel = id; palpite = null; }
</script>

<section role="group" class="pv" data-area="redox" aria-label="Pistão e diagrama p–V">
  <svg viewBox={`0 0 400 ${H + 142}`} role="group" aria-label={descricao} class="fig">
    {#each ops as o, k (o.id)}
      <FichaSvg x={4 + (k % porLinha) * (392 / porLinha)} y={4 + Math.floor(k / porLinha) * 34} w={392 / porLinha - 6} h={28} rotulo={o.rotulo} fonte={9.5} ativa={sel === o.id} onescolher={() => mudar(o.id)} />
    {/each}
    {#if palpite === null}
      <text x="4" y={H + 76 + 18} class="rot">Comparado com 1 degrau, |w| desta trajetória é…</text>
      {#each ['menor', 'igual', 'maior'] as o, k (o)}
        <FichaSvg x={4 + k * 92} y={H + 76 + 26} w={86} h={28} rotulo={o} fonte={9.5} aria={`Prever: ${o}`} onescolher={() => (palpite = o)} />
      {/each}
    {/if}
    <g transform="translate(0 76)">
    <line x1={ML} y1={H - MB} x2={W - MR} y2={H - MB} class="eixo" /><line x1={ML} y1={MT} x2={ML} y2={H - MB} class="eixo" />
    <text x={W / 2} y={H - 6} text-anchor="middle" class="rot">V / dm³ (10 → 40)</text><text x="4" y={MT + 8} class="rot">p / kPa</text>
    {#each [10, 40] as v}<line x1={fx(v)} y1={H - MB} x2={fx(v)} y2={H - MB + 4} class="eixo" /><text x={fx(v)} y={H - MB + 14} text-anchor="middle" class="rot">{v}</text>{/each}
    {#if palpite !== null}
      {#if area}<polygon points={area} class="area" />{/if}
      <polyline points={polilinha(curva, fx, fy)} class="curva" fill="none" />
    {:else}
      <rect x={fx(10)} y={fy(260)} width={fx(40) - fx(10)} height={fy(0) - fy(260)} class="oculta" /><text x={(fx(10) + fx(40)) / 2} y={fy(130)} text-anchor="middle" class="rot">? área = |w|</text>
    {/if}
    <polyline points={polilinha(isoterma, fx, fy)} class="isoterma" fill="none" />
    </g>
  </svg>
  {#if palpite !== null}
    <div class="resultado" role="status" aria-live="polite">
      <strong>{op.id === 'd1' ? 'Esta é a referência (1 degrau).' : palpite === real ? 'Acertou.' : 'Não era isso.'} |w| = {fmt(Math.abs(r.w_J) / 1000, 2)} kJ · q = {fmt(r.q_J / 1000, 2)} kJ · ΔU = {fmt(r.dU_J / 1000, 2)} kJ · ΔH = {fmt(r.dH_J / 1000, 2)} kJ · T final = {fmt(r.Tf_K, 0)} K</strong>
      <svg viewBox="0 0 320 80" role="img" aria-label="Barras de q, w, ΔU e ΔH em kJ">
        {#each barras as [nome, v], i}
          <text x="4" y={14 + i * 18} class="rot">{nome}</text><line x1="150" y1={4 + i * 18} x2="150" y2={16 + i * 18} class="eixo" />
          <rect x={v >= 0 ? 150 : 150 + xb(v) * 2} y={4 + i * 18} width={Math.abs(xb(v)) * 2} height="12" class={v >= 0 ? 'pos' : 'neg'} />
        {/each}
      </svg>
      <span>Convenção IUPAC: ΔU = q + w; o trabalho de expansão feito pelo gás é negativo. {op.m === 'adiabatica_rev' ? 'Sem entrada de calor, o gás gasta energia interna e esfria.' : 'Isotérmico de gás perfeito: ΔU = 0, então q = −w.'}</span>
    </div>
  {/if}
</section>

<style>
  .fig { width: 100%; max-width: 38rem; height: auto; user-select: none; }
  .pv { display: grid; gap: var(--espaco-3); min-width: 0; }
  svg { width: 100%; height: auto; }
  .eixo { stroke: var(--texto-secundario); stroke-width: 1; }
  .rot { font-size: 10px; fill: var(--texto); }
  .area { fill: var(--area-suave); stroke: none; }
  .curva { stroke: var(--area); stroke-width: 2; }
  .isoterma { stroke: var(--texto-secundario); stroke-width: 1; stroke-dasharray: 4 3; }
  .oculta { fill: var(--area-suave); stroke: var(--area); stroke-dasharray: 4 3; }
  .pos { fill: var(--area); } .neg { fill: var(--texto-secundario); }
  .resultado { display: grid; gap: 4px; padding: var(--espaco-3); border: 2px solid var(--area); background: var(--area-suave); border-radius: var(--raio-md); font-size: var(--tamanho-rotulo); line-height: var(--linha-rotulo); }
</style>

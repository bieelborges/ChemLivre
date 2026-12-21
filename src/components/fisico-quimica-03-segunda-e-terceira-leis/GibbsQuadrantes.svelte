<script lang="ts">
  // Cena 5: ΔG = ΔH − TΔS, os 4 quadrantes e Gibbs–Helmholtz.
  import './estilo.css';
  import FichaSvg from '../visuais/FichaSvg.svelte';
  import TermometroSvg from '../visuais/TermometroSvg.svelte';
  import PistaoSvg from '../visuais/PistaoSvg.svelte';
  import { energiaGibbsReacao, gibbsHelmholtz } from '../../lib/fisico-quimica-03-segunda-e-terceira-leis';
  import { polilinha, linear, fmt } from '../fisico-quimica-01-gases-reais/grafico';
  let { descricao }: { descricao: string } = $props();
  // Valores didáticos (não do livro): ΔH em kJ/mol, ΔS em J/(K mol).
  const CASOS = [
    { rot: 'ΔH < 0, ΔS > 0', dH: -100, dS: 100, txt: 'Espontânea em qualquer T.' },
    { rot: 'ΔH < 0, ΔS < 0', dH: -100, dS: -200, txt: 'Espontânea abaixo de T_inv.' },
    { rot: 'ΔH > 0, ΔS > 0', dH: 96, dS: 240, txt: 'Espontânea acima de T_inv.' },
    { rot: 'ΔH > 0, ΔS < 0', dH: 100, dS: -100, txt: 'Nunca espontânea.' },
  ];
  const TEMPS = [200, 300, 400, 600, 900];
  let ci = $state(2); let ti = $state(1); let palpite = $state<string | null>(null);
  const c = $derived(CASOS[ci]); const T = $derived(TEMPS[ti]);
  const g = $derived(energiaGibbsReacao(c.dH * 1000, c.dS, T));
  const W = 300, H = 170, ML = 40, MR = 8, MT = 10, MB = 26;
  const fx = linear(100, 1000, ML, W - MR), fy = linear(-250, 250, H - MB, MT);
  const reta = $derived([100, 1000].map((t) => ({ x: t, y: energiaGibbsReacao(c.dH * 1000, c.dS, t).dG_J / 1000 })));
  const ex = $derived(energiaGibbsReacao(c.dH * 1000, c.dS, 300).dG_J);
  const gh = $derived(gibbsHelmholtz(ex, c.dH * 1000, 300, 600) / 1000);
  const real = $derived(g.espontanea ? 'espontanea' : 'nao');
  const ativar = (ev: KeyboardEvent, f: () => void) => { if (ev.key === 'Enter' || ev.key === ' ') { ev.preventDefault(); f(); } };
  function mudar(f: () => void) { f(); palpite = null; }
</script>

<section role="group" class="bloco fq3" data-area="redox" aria-label="Sinais de ΔH e ΔS">
  <svg viewBox="0 0 400 {palpite === null ? 200 : 160}" width="100%" role="group" aria-label="Quadro de sinais de ΔH e ΔS e termômetro" class="palco">
    <text x="130" y="14" text-anchor="middle" class="rot">ΔS &gt; 0</text><text x="230" y="14" text-anchor="middle" class="rot">ΔS &lt; 0</text>
    <text x="40" y="52" text-anchor="end" class="rot">ΔH &lt; 0</text><text x="40" y="112" text-anchor="end" class="rot">ΔH &gt; 0</text>
    {#each CASOS as q, i (i)}
      {@const cx = 80 + (i % 2) * 100}
      {@const cy = 22 + Math.floor(i / 2) * 60}
      <rect x={cx} y={cy} width="96" height="56" rx="6" class="quad" class:on={ci === i} />
      <text x={cx + 48} y={cy + 32} text-anchor="middle" class="rot forte">{['sempre espontânea', 'só em T baixa', 'só em T alta', 'nunca espontânea'][i]}</text>
      <rect x={cx} y={cy} width="96" height="56" class="toque" role="button" tabindex="0" aria-label={`${q.rot}: ${q.txt}`} aria-pressed={ci === i} onclick={() => mudar(() => (ci = i))} onkeydown={(ev) => ativar(ev, () => mudar(() => (ci = i)))} />
    {/each}
    <TermometroSvg x={300} y={4} h={140} valores={TEMPS} atual={TEMPS[ti]} onescolher={(v) => mudar(() => (ti = TEMPS.indexOf(v)))} />
    {#if palpite === null}
      <text x="4" y="164" class="rot">Nesta temperatura, o processo é…</text>
      <FichaSvg x={4} y={170} w={120} h={28} rotulo="espontâneo" onescolher={() => (palpite = 'espontanea')} />
      <FichaSvg x={130} y={170} w={140} h={28} rotulo="não espontâneo" onescolher={() => (palpite = 'nao')} />
    {/if}
  </svg>
  <p class="et">ΔH = {fmt(c.dH, 0)} kJ/mol · ΔS = {fmt(c.dS, 0)} J K⁻¹ mol⁻¹ (valores de exemplo, não de uma reação real)</p>
  <svg viewBox="0 0 {W} {H}" role="img" aria-label={descricao}>
    <line x1={ML} y1={fy(0)} x2={W - MR} y2={fy(0)} class="eixo" /><line x1={ML} y1={MT} x2={ML} y2={H - MB} class="eixo" />
    <text x={W / 2} y={H - 6} text-anchor="middle" class="rot">T / K</text><text x="4" y={MT + 8} class="rot">ΔG / kJ mol⁻¹</text>
    <polyline points={polilinha(reta, fx, fy)} class="linha" fill="none" />
    {#if palpite !== null}<circle cx={fx(T)} cy={fy(g.dG_J / 1000)} r="5" class="ponto" />{/if}
    {#if g.temperaturaInversao_K && g.temperaturaInversao_K >= 100 && g.temperaturaInversao_K <= 1000}<line x1={fx(g.temperaturaInversao_K)} y1={fy(0) - 6} x2={fx(g.temperaturaInversao_K)} y2={fy(0) + 6} class="eixo" /><text x={fx(g.temperaturaInversao_K)} y={fy(0) - 9} text-anchor="middle" class="rot">T_inv = {fmt(g.temperaturaInversao_K, 0)} K</text>{/if}
  </svg>
  {#if palpite !== null}
    <div class="resultado" role="status" aria-live="polite">
      <strong>{palpite === real ? 'Acertou. ' : 'Não era isso. '}ΔG = {fmt(g.dG_J / 1000, 1)} kJ/mol a {T} K: {g.espontanea ? 'espontâneo' : 'não espontâneo'}. {c.txt}</strong>
      <span>T<sub>inv</sub> = ΔH/ΔS só existe quando os dois têm o mesmo sinal. Gibbs–Helmholtz (ΔH constante): de 300 K para 600 K, ΔG vai de {fmt(ex / 1000, 1)} a {fmt(gh, 1)} kJ/mol.</span>
    </div>
  {/if}
</section>

<style>
  svg { width: 100%; max-width: 38rem; height: auto; }
  .quad { fill: var(--superficie); stroke: var(--texto-secundario); stroke-width: 1.5; }
  .quad.on { fill: var(--area-suave); stroke: var(--area); stroke-width: 3; }
  .toque { fill: transparent; cursor: pointer; }
  .toque:focus-visible { outline: var(--contorno-foco, 2px) solid var(--destaque); outline-offset: -2px; }
  .palco { width: 100%; max-width: 38rem; height: auto; user-select: none; }
  .palco .rot { font-size: 9.5px; fill: var(--texto-secundario); }
  .palco .forte { font-weight: 600; fill: var(--texto); }
  .linha { stroke: var(--area); stroke-width: 2.5; }
  .ponto { fill: var(--destaque); stroke: var(--texto); stroke-width: 1; }
</style>

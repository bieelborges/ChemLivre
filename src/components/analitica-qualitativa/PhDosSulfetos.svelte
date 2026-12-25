<script lang="ts">
  // Cena 3: arrastar o pH na régua do desenho; seis tubos precipitam pelo modelo (Skoog, Eq. 11.42).
  import './estilo.css';
  import { PH_GRUPO_II, PH_GRUPO_III, SULFETOS, concentracaoSulfetoLivre, fmt, phInicio, quaisSulfetosPrecipitam } from '../../lib/analitica-qualitativa';
  import TuboSvg from './TuboSvg.svelte';
  import { cientifico } from './visual';
  let { descricao }: { descricao: string } = $props();
  const X0 = 26, X1 = 374, YR = 214, MAX = 9;
  const px = (ph: number) => X0 + (ph / MAX) * (X1 - X0);
  const tx = (i: number) => 36 + i * 65.6;
  let ph = $state(PH_GRUPO_II), preso = $state(false);
  let svg: SVGSVGElement;
  const s2 = $derived(concentracaoSulfetoLivre(ph));
  const res = $derived(quaisSulfetosPrecipitam(ph));
  const definir = (v: number) => (ph = Math.round(Math.min(MAX, Math.max(0, v)) * 10) / 10);
  function mover(e: PointerEvent) {
    if (!preso) return;
    const p = new DOMPoint(e.clientX, e.clientY).matrixTransform(svg.getScreenCTM()!.inverse());
    definir(((p.x - X0) / (X1 - X0)) * MAX);
  }
  function tecla(e: KeyboardEvent) {
    const d = { ArrowRight: 0.1, ArrowUp: 0.1, ArrowLeft: -0.1, ArrowDown: -0.1, PageUp: 1, PageDown: -1 }[e.key];
    if (d) { e.preventDefault(); definir(ph + d); }
    else if (e.key === 'Home') { e.preventDefault(); definir(0); }
    else if (e.key === 'End') { e.preventDefault(); definir(MAX); }
  }
  const nomes = (f: (r: (typeof res)[number]) => boolean) => res.filter(f).map((r) => r.id).join(', ');
  const msg = $derived.by(() => {
    const parcial = nomes((r) => r.precipita && !r.quantitativo), livres = nomes((r) => !r.precipita);
    if (!livres && !parcial) return 'Os seis cátions saíram da solução. Em pH 9, este é o reagente do Grupo III, usado depois de retirar o Grupo II.';
    if (!parcial && res.filter((r) => r.precipita).length === 3) return `CuS, PbS e CdS saíram; ${livres} continuam dissolvidos como cátions. É a separação do Grupo II.`;
    return `${parcial ? `${parcial} já precipita, mas ainda sobra cátion dissolvido: a separação está incompleta. ` : ''}${livres ? `Ainda sem sólido: ${livres}.` : ''}`;
  });
</script>

<section role="group" class="aq" data-area="acidos" aria-label="Precipitação dos sulfetos conforme o pH">
  <svg bind:this={svg} viewBox="0 0 400 262" role="group" aria-label={descricao}>
    <text x="200" y="14" text-anchor="middle" class="rb">pH {fmt(ph, 1)} · [S²⁻] = {cientifico(s2)} mol/L</text>
    {#each SULFETOS as s, i (s.id)}
      {@const r = res[i]}
      <TuboSvg x={tx(i)} y={28} w={32} h={104} nivel={0.78} solidos={[{ cor: s.cor, quanto: r.fracaoRetirada * 0.8 }]} />
      <text x={tx(i)} y="149" text-anchor="middle" class="rb">{r.precipita ? s.id : s.cation}</text>
      <text x={tx(i)} y="163" text-anchor="middle" class="r">{r.precipita ? s.cor : 'dissolvido'}</text>
    {/each}
    <line x1={X0} y1={YR} x2={X1} y2={YR} style="stroke: var(--texto-secundario); stroke-width: 5; stroke-linecap: round" />
    <line x1={X0} y1={YR} x2={px(ph)} y2={YR} style="stroke: var(--area); stroke-width: 5; stroke-linecap: round" />
    {#each Array.from({ length: 10 }, (_, i) => i) as t (t)}
      <line x1={px(t)} y1={YR + 6} x2={px(t)} y2={YR + 11} class="contorno" /><text x={px(t)} y={YR + 24} text-anchor="middle" class="r">{t}</text>
    {/each}
    <!-- cada limiar só aparece depois de cruzado -->
    {#each SULFETOS.filter((s) => phInicio(s.id) > 0 && phInicio(s.id) <= ph) as s (s.id)}
      <line x1={px(phInicio(s.id))} y1={YR - 18} x2={px(phInicio(s.id))} y2={YR - 3} class="contorno" /><text x={px(phInicio(s.id))} y={YR - 22} text-anchor="middle" class="r">{s.id}</text>
    {/each}
    <text x={px(PH_GRUPO_II)} y={YR + 40} text-anchor="middle" class="rb">Grupo II</text>
    <text x={px(PH_GRUPO_III) + 18} y={YR + 40} text-anchor="end" class="rb">Grupo III</text>
    <circle cx={px(ph)} cy={YR} r="10" style="fill: var(--destaque); stroke: var(--superficie); stroke-width: 2" />
    <rect x={px(ph) - 27} y={YR - 27} width="54" height="54" class="toque" class:preso style="cursor: ew-resize" role="slider" tabindex="0" aria-label="pH da solução saturada de H₂S"
      aria-valuemin={0} aria-valuemax={MAX} aria-valuenow={ph} aria-valuetext={`pH ${fmt(ph, 1)}; precipitam ${nomes((r) => r.precipita)}`}
      onpointerdown={(e) => { preso = true; (e.currentTarget as SVGElement).setPointerCapture(e.pointerId); }} onpointermove={mover}
      onpointerup={() => (preso = false)} onpointercancel={() => (preso = false)} onkeydown={tecla} />
  </svg>
  <p class="msg" role="status" aria-live="polite">{msg}</p>
</section>

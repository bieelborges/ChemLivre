<script lang="ts">
  // Cenas 4 e 5: carga líquida de um aminoácido contra o pH (curva), pI e estado de cada grupo.
  import './estilo.css';
  import FichaSvg from '../visuais/FichaSvg.svelte';
  import { aminoacidoPorTres, gruposDoAminoacido, cargaLiquida, pontoIsoeletrico, fracaoProtonada, curvaCarga } from '../../lib/bioquimica-01-agua-tampoes-aminoacidos';
  import { linear, polilinha, fmt } from '../fisico-quimica-01-gases-reais/grafico';
  let { descricao }: { descricao: string } = $props();
  const LISTA = ['Gly', 'Ala', 'Asp', 'Cys', 'Tyr', 'His', 'Lys', 'Arg'];
  let ai = $state(5); let pH = $state(7.4); let palpite = $state<string | null>(null);
  const aa = $derived(aminoacidoPorTres(LISTA[ai]));
  const g = $derived(gruposDoAminoacido(aa));
  const Z = $derived(cargaLiquida(pH, g));
  const pI = $derived(pontoIsoeletrico(g));
  const curva = $derived(curvaCarga(g));
  const W = 320, H = 150, x = linear(0, 14, 34, W - 12), y = linear(2.2, -2.2, 10, H - 24);
  const sinal = (z: number) => (z > 0.1 ? 'positiva' : z < -0.1 ? 'negativa' : 'nula');
  const real = $derived(sinal(cargaLiquida(7.4, g)));
  let svgN: SVGSVGElement | undefined = $state();
  let preso = false;
  function arrastar(e: PointerEvent) {
    if (!preso || !svgN) return;
    const m = svgN.getScreenCTM(); if (!m) return;
    const px = new DOMPoint(e.clientX, e.clientY).matrixTransform(m.inverse()).x;
    pH = Math.round(Math.min(14, Math.max(0, ((px - 34) / (W - 46)) * 14)) * 10) / 10;
  }
  function teclaPH(e: KeyboardEvent) {
    const d = e.key === 'ArrowRight' || e.key === 'ArrowUp' ? 0.1 : e.key === 'ArrowLeft' || e.key === 'ArrowDown' ? -0.1 : e.key === 'PageUp' ? 1 : e.key === 'PageDown' ? -1 : 0;
    if (e.key === 'Home') { e.preventDefault(); pH = Math.round(pI * 10) / 10; return; }
    if (d) { e.preventDefault(); pH = Math.round(Math.min(14, Math.max(0, pH + d)) * 10) / 10; }
  }
  function trocar(i: number) { ai = i; palpite = null; pH = 7.4; }
</script>

<section role="group" class="bloco bq1" data-area="acidos" aria-label="Titulação de aminoácido">
  <svg viewBox="0 0 400 {palpite === null ? 124 : 76}" width="100%" role="group" aria-label="Aminoácido e previsão" class="palco">
    {#each LISTA as o, i (o)}
      <FichaSvg x={4 + (i % 8) * 50} y={4 + Math.floor(i / 8) * 36} w={44} h={30} rotulo={o} fonte={9.5} ativa={ai === i} onescolher={() => trocar(i)} />
    {/each}
    <text x="4" y="60" class="rot">{aa.nome} livre</text>
    {#if palpite === null}
      <text x="4" y="80" class="rot">Em pH 7,4, a carga líquida é…</text>
      <FichaSvg x={4} y={88} w={110} h={30} rotulo="positiva" fonte={9.5} onescolher={() => (palpite = 'positiva')} />
      <FichaSvg x={120} y={88} w={110} h={30} rotulo="nula (≈ 0)" fonte={9.5} onescolher={() => (palpite = 'nula')} />
      <FichaSvg x={236} y={88} w={110} h={30} rotulo="negativa" fonte={9.5} onescolher={() => (palpite = 'negativa')} />
    {/if}
  </svg>
  {#if palpite !== null}
    <svg bind:this={svgN} viewBox="0 0 {W} {H}" role="group" aria-label={descricao} class="arrasta" onpointermove={arrastar} onpointerup={() => (preso = false)} onpointercancel={() => (preso = false)}>
      <line x1="34" y1={y(0)} x2={W - 12} y2={y(0)} class="ref" /><line x1="34" y1="10" x2="34" y2={H - 24} class="eixo" /><line x1="34" y1={H - 24} x2={W - 12} y2={H - 24} class="eixo" />
      {#each [-2, -1, 0, 1, 2] as t}<text x="30" y={y(t) + 3} text-anchor="end" class="rot">{t > 0 ? '+' : ''}{t}</text>{/each}
      {#each [0, 2, 4, 6, 8, 10, 12, 14] as t}<text x={x(t)} y={H - 10} text-anchor="middle" class="rot">{t}</text>{/each}
      <polyline points={polilinha(curva.map((p) => ({ x: p.pH, y: p.Z })), x, y)} class="curva" />
      {#each g as q}<line x1={x(q.pKa)} y1={H - 24} x2={x(q.pKa)} y2={H - 30} class="eixo" />{/each}
      <line x1={x(pI)} y1="10" x2={x(pI)} y2={H - 24} class="ref" /><text x={x(pI) + 3} y="20" class="rot">pI {fmt(pI, 2)}</text>
      <circle cx={x(pH)} cy={y(Z)} r="6" class="ponto" />
      <text x={W - 12} y="20" text-anchor="end" class="rot">pH {fmt(pH, 1)} · arraste o ponto ↔</text>
      <circle cx={x(pH)} cy={y(Z)} r="18" class="toque" role="slider" tabindex="0" aria-label="pH da solução (setas: 0,1; Page: 1; Home: pI)" aria-valuemin={0} aria-valuemax={14} aria-valuenow={pH} aria-valuetext={`pH ${fmt(pH, 1)}`} onpointerdown={(e) => { preso = true; svgN?.setPointerCapture(e.pointerId); }} onkeydown={teclaPH} />
    </svg>
    <div class="resultado" role="status" aria-live="polite">
      <strong>{palpite === real ? 'Acertou: ' : 'Em pH 7,4 a carga é '}{palpite === real ? '' : real + '. '}Em pH {fmt(pH, 1)}, carga líquida = {fmt(Z, 2)} ({sinal(Z)}).</strong>
      <span>{#each g as q, k}{k ? ' · ' : ''}{q.rotulo} (pKa {fmt(q.pKa, 2)}): {fmt(q.tipo === 'base' ? fracaoProtonada(pH, q.pKa) * 100 : (1 - fracaoProtonada(pH, q.pKa)) * 100, 0)} % {q.tipo === 'base' ? 'protonado (+)' : 'desprotonado (−)'}{/each}.
      O pI é o pH em que Z = 0; com um só grupo R, é a média dos dois pKa que flanqueiam a espécie neutra.</span>
    </div>
  {/if}
</section>

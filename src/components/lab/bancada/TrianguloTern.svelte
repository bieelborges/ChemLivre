<script lang="ts">
  // TrianguloTern.svelte — o triângulo das composições: pontos do aluno, mistura no frasco, linha de amarração que se arrasta e braços da alavanca.
  // No painel, só a parte de baixo (ácido até 40%); `inteiro` mostra o triângulo completo.
  import { fmt } from '../../../lab/formato';
  import { CURVA, MISTURA, naCurva, xy, type Comp, type Ramo } from '../../../lab/modelos/diagrama-ternario';
  import { FRASCOS, type BancadaTernario } from '../../../lab/motor/diagrama-ternario.svelte';
  let { b, inteiro = false }: { b: BancadaTernario; inteiro?: boolean } = $props();
  const L = 260, X0 = 20, topo = $derived(inteiro ? 24 : 6), Y0 = $derived(inteiro ? 250 : 112), corte = 0.4;
  const P = (c: Comp) => { const [x, y] = xy(c); return { x: X0 + x * L, y: Y0 - y * L }; };
  const s = (cs: Comp[]) => cs.map((c) => { const q = P(c); return `${q.x.toFixed(1)},${q.y.toFixed(1)}`; }).join(' ');
  const lado = $derived(inteiro ? s([[0, 1, 0], [0, 0, 1], [1, 0, 0]]) : '');
  const borda = $derived(s([[corte, 1 - corte, 0], [0, 1, 0], [0, 0, 1], [corte, 0, 1 - corte]]));
  const grade = $derived([0.1, 0.2, 0.3, ...(inteiro ? [0.4, 0.6, 0.8] : [])]);
  const meus = $derived(b.pontos.map((_, i) => b.composicao(i)));
  const ramo = (f: Ramo) => FRASCOS.map((x, i) => ({ x, c: meus[i] })).filter((o) => o.x.ramo === f && o.c).map((o) => o.c!);
  const domo = $derived(b.feitos === 6 ? [...CURVA.aq, ...[...CURVA.org].reverse()] : null);
  const titulando = $derived(b.feitos < 6 && b.fichasLidas && b.pontos[b.ativo] === null);
  const linha = $derived(b.linha), M = P(MISTURA);
  const pt = $derived({ aq: P(linha.aq), org: P(linha.org) });

  let svg: SVGSVGElement;
  let pega = $state<Ramo | null>(null);
  function levar(e: PointerEvent) {
    if (!pega) return;
    const m = svg.getScreenCTM(); if (!m) return;
    const q = new DOMPoint(e.clientX, e.clientY).matrixTransform(m.inverse());
    let melhor = 0, d0 = Infinity;
    for (let u = 0; u <= 1; u += 0.005) { const k = P(naCurva(pega, u)), d = Math.hypot(k.x - q.x, k.y - q.y); if (d < d0) { d0 = d; melhor = u; } }
    b.mover(pega, melhor);
  }
  const fala = $derived(`Triângulo de composições: ${b.feitos} de 6 pontos da curva${b.amarrada ? ', com a linha de amarração traçada' : ''}`);
</script>

<svg bind:this={svg} viewBox={`0 0 300 ${inteiro ? 272 : 132}`} role="img" aria-label={fala} onpointermove={levar} onpointerup={() => (pega = null)} onpointerleave={() => (pega = null)}>
  {#each grade as g}{@const p = P([g, 1 - g, 0])}{@const q = P([g, 0, 1 - g])}<line class="grade" x1={p.x} y1={p.y} x2={q.x} y2={q.y} /><text class="num" x={q.x + 4} y={q.y + 4}>{fmt(g * 100, 0)}%</text>{/each}
  {#if domo}<polygon class="domo" points={s(domo)} />{/if}
  {#if inteiro}<polygon class="lado" points={lado} />{:else}<polyline class="lado" points={borda} />{/if}
  <text x={X0} y={Y0 + 15} text-anchor="middle">água</text><text x={X0 + L} y={Y0 + 15} text-anchor="end">acetato de etila</text>
  {#if inteiro}<text x={X0 + L / 2} y={topo - 8} text-anchor="middle">ácido acético</text>{:else}<text x="150" y={topo + 5} text-anchor="middle" class="num">↑ mais ácido</text>{/if}
  <polyline class="meu aq" points={s(ramo('aq'))} /><polyline class="meu org" points={s(ramo('org'))} />
  {#each meus as c, i}{#if c}{@const p = P(c)}<circle class={`ponto ${FRASCOS[i].ramo}`} cx={p.x} cy={p.y} r="4" />{/if}{/each}
  {#if titulando}{@const p = P(b.comp)}<circle class="vivo" class:turvo={b.persiste} cx={p.x} cy={p.y} r="6" />{/if}
  {#if b.titulado}
    {#each ['aq', 'org'] as const as r}{@const a = b.acido[r]}{@const e = P(r === 'aq' ? [a, 1 - a, 0] : [a, 0, 1 - a])}
      {#if !b.amarrada}<line class={`teor ${r}`} x1={e.x} x2={r === 'aq' ? e.x + 90 : e.x - 90} y1={e.y} y2={e.y} />{/if}{/each}
    <line class="amarra" class:firme={b.amarrada} x1={pt.aq.x} y1={pt.aq.y} x2={pt.org.x} y2={pt.org.y} />
    {#each ['aq', 'org'] as const as r}
      <circle class={`ponta ${r}`} class:certa={b.noTeor(r)} cx={pt[r].x} cy={pt[r].y} r="6" />
      {#if !b.amarrada}<circle role="presentation" class="alvo" cx={pt[r].x} cy={pt[r].y} r="18" onpointerdown={(e) => { pega = r; e.preventDefault(); }} />{/if}
    {/each}
  {/if}
  {#if b.pesado}
    <text class="braco org" x={(pt.aq.x + M.x) / 2} y={M.y - 9} text-anchor="middle">{fmt((1 - b.pelaAlavanca) * 100, 0)}%</text>
    <text class="braco aq" x={(pt.org.x + M.x) / 2} y={M.y - 9} text-anchor="middle">{fmt(b.pelaAlavanca * 100, 0)}%</text>
  {/if}
  {#if b.carregado}<path class="mistura" d={`M${M.x - 6} ${M.y + 9}L${M.x} ${M.y}L${M.x + 6} ${M.y + 9}Z`} />{/if}
</svg>

<style>
  svg { display: block; width: 100%; max-width: 30rem; height: auto; touch-action: none; }
  .lado { fill: none; stroke: var(--texto-secundario); stroke-width: 1.5; }
  .grade { stroke: var(--borda); stroke-width: 0.8; }
  .domo { fill: var(--destaque); fill-opacity: 0.12; stroke: var(--texto-secundario); stroke-width: 1.2; stroke-dasharray: 3 3; }
  .meu { fill: none; stroke-width: 1.8; }
  .meu.aq, .teor.aq { stroke: #3b7fc4; } .meu.org, .teor.org { stroke: #b67d10; }
  .ponto { stroke: var(--superficie); stroke-width: 1; }
  .aq.ponto, .aq.ponta { fill: #3b7fc4; } .org.ponto, .org.ponta { fill: #b67d10; }
  .vivo { fill: var(--superficie); stroke: var(--destaque); stroke-width: 2.5; } .vivo.turvo { fill: var(--destaque); }
  .teor { stroke-dasharray: 5 3; stroke-width: 1.4; }
  .amarra { stroke: var(--texto-secundario); stroke-width: 1.4; stroke-dasharray: 4 4; } .amarra.firme { stroke: var(--texto); stroke-width: 2.2; stroke-dasharray: none; }
  .ponta { stroke: var(--superficie); stroke-width: 2; } .ponta.certa { stroke: var(--texto); }
  .alvo { fill: transparent; cursor: grab; }
  .mistura { fill: var(--texto); }
  text { font-family: var(--fonte-texto); font-size: 11px; fill: var(--texto); }
  .num { font-size: 9px; fill: var(--texto-secundario); }
  .braco { font-weight: 700; paint-order: stroke; stroke: var(--superficie); stroke-width: 3px; }
</style>

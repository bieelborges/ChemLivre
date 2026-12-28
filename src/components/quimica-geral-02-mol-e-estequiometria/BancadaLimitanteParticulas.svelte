<script lang="ts">
  // BancadaLimitanteParticulas.svelte — âncora: partículas e gramas juntas. Cada partícula = 0,1 mol (escala didática, fora de proporção real).
  import { REACOES, equacaoTexto, formulaParaTexto, massaMolarDe, reagirParticulas, resolverEstequiometriaLimitante } from '../../lib/quimica-geral-02-mol-e-estequiometria';

  let { descricao }: { descricao: string } = $props();
  const MOL_POR_PARTICULA = 0.1;
  let id = $state('amonia');
  let nA = $state(4);
  let nB = $state(9);
  let real = $state(100);
  const reacao = $derived(REACOES.find((r) => r.id === id)!);
  const [ra, rb] = $derived([reacao.reagentes[0], reacao.reagentes[1]]);
  const part = $derived(reagirParticulas(
    [{ id: ra.id, coef: ra.coef, n: nA }, { id: rb.id, coef: rb.coef, n: nB }],
    reacao.produtos.map((p) => ({ id: p.id, coef: p.coef })),
  ));
  const mol = (r: { formula: Record<string, number> }) => massaMolarDe(r.formula);
  const g = $derived([nA * MOL_POR_PARTICULA * mol(ra), nB * MOL_POR_PARTICULA * mol(rb)]);
  const res = $derived(resolverEstequiometriaLimitante(
    [{ id: ra.id, coef: ra.coef, massa_g: g[0], massaMolar: mol(ra) }, { id: rb.id, coef: rb.coef, massa_g: g[1], massaMolar: mol(rb) }],
    reacao.produtos.map((p) => ({ id: p.id, coef: p.coef, massaMolar: massaMolarDe(p.formula) })),
  ));
  const teorico = $derived(res.rendimentoTeorico_g);
  const obtido = $derived(teorico * real / 100);
  const lim = $derived(nA === 0 || nB === 0 ? null : reacao.reagentes.find((r) => r.id === part.limitanteId)!);
  const mudar = (novo: string) => { id = novo; nA = 4; nB = novo === 'propano' ? 12 : 9; };
  const mais = (lado: 'A' | 'B', d: number) => { if (lado === 'A') nA = Math.min(16, Math.max(0, nA + d)); else nB = Math.min(24, Math.max(0, nB + d)); };

  // desenho: lista de pontos {forma, rótulo}
  type Ponto = { f: number };
  const lista = (n: number, f: number): Ponto[] => Array.from({ length: n }, () => ({ f }));
  const antes = $derived([...lista(nA, 0), ...lista(nB, 1)]);
  const depois = $derived([
    ...lista(part.restos[ra.id], 0), ...lista(part.restos[rb.id], 1),
    ...reacao.produtos.flatMap((p, i) => lista(part.formados[p.id], 2 + i)),
  ]);
  const pos = (i: number) => ({ x: 14 + (i % 10) * 20, y: 14 + Math.floor(i / 10) * 20 });
  // arrastar da bandeja para o quadro "Antes" acrescenta uma partícula; tocar numa partícula do quadro tira uma
  let svgs: SVGSVGElement[] = $state([]);
  let arrasto = $state<{ lado: 'A' | 'B'; x: number; y: number } | null>(null);
  const emSvg = (e: PointerEvent) => {
    const r = svgs[0].getBoundingClientRect();
    return { x: ((e.clientX - r.left) / r.width) * 214, y: ((e.clientY - r.top) / r.height) * 130 };
  };
  const iniciar = (lado: 'A' | 'B', e: PointerEvent) => { (e.currentTarget as Element).setPointerCapture(e.pointerId); arrasto = { lado, ...emSvg(e) }; };
  const mover = (e: PointerEvent) => { if (arrasto) arrasto = { lado: arrasto.lado, ...emSvg(e) }; };
  const soltar = (e: PointerEvent) => {
    if (!arrasto) return;
    const p = emSvg(e);
    const moveu = Math.hypot(p.x - arrasto.x, p.y - arrasto.y) > 0;
    // solto na área das partículas (acima da bandeja) ou um simples toque na fonte: soma uma
    if (p.y < 98 || !moveu) mais(arrasto.lado, 1);
    arrasto = null;
  };
  const fmt = (x: number) => x.toFixed(1).replace('.', ',');
</script>

<section role="group" class="banc" data-area="solidos" aria-label="Reagente limitante em partículas e em gramas">
  <div class="grupo" role="group" aria-label="Reação">
    {#each REACOES as r (r.id)}
      <button type="button" class="botao botao-secundario" aria-pressed={id === r.id} onclick={() => mudar(r.id)}>{r.nome}</button>
    {/each}
  </div>
  <p class="eq" aria-live="polite">{equacaoTexto(reacao)}</p>

  <p class="contagem" aria-live="polite">
    {#each [{ x: ra, n: nA, k: 0 }, { x: rb, n: nB, k: 1 }] as { x, n, k } (k)}<span>{formulaParaTexto(x.formula)}: {n} partículas ({fmt(g[k])} g)</span>{/each}
  </p>

  <div class="paineis">
    {#each [{ titulo: 'Antes', pts: antes }, { titulo: 'Depois', pts: depois }] as { titulo, pts }, ix (titulo)}
      <figure>
        <figcaption>{titulo}</figcaption>
        <svg bind:this={svgs[ix]} viewBox="0 0 214 130" role="group" aria-label={`${titulo}: ${pts.length} partículas`}>
          {#each pts as p, i (i)}
            {@const c = pos(i)}
            {@const lado = i < nA ? 'A' : 'B'}
            {#if p.f === 0}<circle cx={c.x} cy={c.y} r="7" fill="var(--area)" />
            {:else if p.f === 1}<circle cx={c.x} cy={c.y} r="6" fill="none" stroke="var(--texto-secundario)" stroke-width="2.5" />
            {:else if p.f === 2}<rect x={c.x - 6} y={c.y - 6} width="12" height="12" fill="var(--texto-primario, currentColor)" />
            {:else}<polygon points={`${c.x},${c.y - 8} ${c.x + 8},${c.y} ${c.x},${c.y + 8} ${c.x - 8},${c.y}`} fill="none" stroke="currentColor" stroke-width="2" />{/if}
            {#if titulo === 'Antes'}<circle cx={c.x} cy={c.y} r="10" fill="transparent" class="tirar" role="button" tabindex="0" aria-label={`Tirar uma partícula de ${formulaParaTexto((lado === 'A' ? ra : rb).formula)}`} onclick={() => mais(lado, -1)} onkeydown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); mais(lado, -1); } }} />{/if}
          {/each}
          {#if titulo === 'Antes'}
            <line x1="0" x2="214" y1="100" y2="100" stroke="var(--borda, currentColor)" stroke-dasharray="3 3" />
            {#each [{ lado: 'A', cx: 24, f: 0 }, { lado: 'B', cx: 64, f: 1 }] as q (q.lado)}
              <g class="fonte" role="button" tabindex="0" onkeydown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); mais(q.lado as 'A' | 'B', 1); } }} aria-label={`Arraste (ou Enter) para o quadro para somar uma partícula de ${formulaParaTexto((q.lado === 'A' ? ra : rb).formula)}`}
                onpointerdown={(e) => iniciar(q.lado as 'A' | 'B', e)} onpointermove={mover} onpointerup={soltar}>
                <circle cx={q.cx} cy="116" r="12" fill="transparent" />
                {#if q.f === 0}<circle cx={q.cx} cy="116" r="7" fill="var(--area)" />{:else}<circle cx={q.cx} cy="116" r="6" fill="none" stroke="var(--texto-secundario)" stroke-width="2.5" />{/if}
                <rect x={q.cx - 16} y="99" width="32" height="31" fill="transparent" />
              </g>
            {/each}
            <text x="86" y="120" font-size="9" fill="var(--texto-secundario)">arraste p/ cima · toque para tirar</text>
            {#if arrasto}
              <circle cx={arrasto.x} cy={arrasto.y} r="7" fill={arrasto.lado === 'A' ? 'var(--area)' : 'none'} stroke="var(--area)" stroke-width="2" opacity="0.7" pointer-events="none" />
            {/if}
          {/if}
        </svg>
      </figure>
    {/each}
  </div>
  <p class="leg">● {formulaParaTexto(ra.formula)} · ○ {formulaParaTexto(rb.formula)} · ■ {formulaParaTexto(reacao.produtos[0].formula)}{reacao.produtos[1] ? ` · ◇ ${formulaParaTexto(reacao.produtos[1].formula)}` : ''} · cada partícula = 0,1 mol (escala didática)</p>

  <div class="resultado" role="status" aria-live="polite">
    {#if lim}
      <strong>Limitante: {formulaParaTexto(lim.formula)}</strong>
      <span>Sobram {part.restos[ra.id]} de {formulaParaTexto(ra.formula)} e {part.restos[rb.id]} de {formulaParaTexto(rb.formula)}{#each [ra, rb] as r}{#if res.excessoPorReagente_g[r.id] > 0}; sobram {fmt(res.excessoPorReagente_g[r.id])} g de {formulaParaTexto(r.formula)}{/if}{/each}.</span>
    {:else}
      <strong>Sem reagente: nada reage.</strong>
    {/if}
  </div>

  <div class="grupo" role="group" aria-label="Rendimento real">
    <span class="tit">Rendimento real</span>
    {#each [100, 80, 60, 40] as v (v)}
      <button type="button" class="botao botao-secundario" aria-pressed={real === v} onclick={() => (real = v)}>{v} %</button>
    {/each}
  </div>
  <div class="barras" aria-label={`Rendimento teórico ${fmt(teorico)} g e obtido ${fmt(obtido)} g de ${formulaParaTexto(reacao.produtos[0].formula)}`}>
    <div class="b"><span>Teórico {fmt(teorico)} g</span><i style={`width:100%`}></i></div>
    <div class="b"><span>Obtido {fmt(obtido)} g</span><i class="r" style={`width:${real}%`}></i></div>
  </div>
</section>

<style>
  .banc { display: grid; gap: var(--espaco-3); min-width: 0; }
  .grupo { display: flex; flex-wrap: wrap; gap: var(--espaco-2); align-items: center; }
  .tit { font-size: var(--tamanho-rotulo); color: var(--texto-secundario); }
  .eq { margin: 0; font-size: var(--tamanho-rotulo); font-weight: 600; }
  .passo { display: grid; gap: var(--espaco-2); }
  .par { display: flex; flex-wrap: wrap; gap: var(--espaco-2); align-items: center; font-size: var(--tamanho-rotulo); }
  .par span { min-width: 15rem; }
  .botao[aria-pressed='true'] { background: var(--area-suave); color: var(--area); outline: 2px solid var(--area); outline-offset: 1px; }
  .botao:focus-visible { outline: var(--contorno-foco, 2px) solid var(--destaque); outline-offset: 2px; }
  .paineis { display: grid; grid-template-columns: repeat(auto-fit, minmax(14rem, 1fr)); gap: var(--espaco-3); }
  figure { margin: 0; border: 1px solid var(--borda, var(--texto-secundario)); border-radius: var(--raio-md); padding: var(--espaco-2); }
  figcaption { font-size: var(--tamanho-rotulo); color: var(--texto-secundario); }
  .fonte { cursor: grab; touch-action: none; }
  svg { width: 100%; height: auto; color: var(--texto-primario, inherit); }
  .leg { margin: 0; font-size: var(--tamanho-rotulo); color: var(--texto-secundario); }
  .resultado { display: grid; gap: 4px; padding: var(--espaco-3); border: 2px solid var(--area); background: var(--area-suave); border-radius: var(--raio-md); font-size: var(--tamanho-rotulo); line-height: var(--linha-rotulo); }
  .barras { display: grid; gap: var(--espaco-2); }
  .b { display: grid; gap: 2px; font-size: var(--tamanho-rotulo); }
  .b i { display: block; height: 14px; background: var(--texto-secundario); border-radius: 3px; transition: width 0.3s; }
  .b i.r { background: var(--area); }
  @media (prefers-reduced-motion: reduce) { .b i { transition: none; } }
  .contagem { display: flex; flex-wrap: wrap; gap: var(--espaco-4); margin: 0; font-size: var(--tamanho-rotulo); }
  .tirar { cursor: pointer; outline: none; }
  .tirar:focus-visible { stroke: var(--destaque); stroke-width: 2; }
  .fonte { cursor: grab; touch-action: none; outline: none; }
  .fonte:focus-visible circle:first-child { stroke: var(--destaque); stroke-width: 2; }
</style>

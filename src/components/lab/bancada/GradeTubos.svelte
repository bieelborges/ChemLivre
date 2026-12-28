<script lang="ts">
  // ============================================================
  // GradeTubos.svelte — a estante em primeiro plano: ARRASTAR uma solução sobre a outra (ou tocar nas duas),
  // tocar no tubo que você espera ver, e assistir aos íons: os que reagem descem juntos, os espectadores ficam soltos.
  // ============================================================
  import { fmt } from '../../../lab/formato';
  import { SOLUCOES, misturar, solucao, type IdSolucao } from '../../../lab/modelos/condutividade-precipitacao';
  import { PARES, type BancadaCondutividade } from '../../../lab/motor/precipitacao-condutividade.svelte';

  let { b }: { b: BancadaCondutividade } = $props();
  const X = (i: number) => 32 + i * 64;
  let svg: SVGSVGElement;
  let par = $state<[IdSolucao, IdSolucao] | null>(null);
  let primeiro = $state<IdSolucao | null>(null); // tocado, à espera do segundo
  let arrasto = $state<{ id: IdSolucao; x: number; y: number; andou: boolean } | null>(null);
  $effect(() => { void b.geracao; par = null; primeiro = null; });

  const ultimo = $derived(b.tubos[b.tubos.length - 1]);
  const mostrado = $derived<[IdSolucao, IdSolucao] | null>(par ?? (ultimo ? [ultimo.a, ultimo.b] : null));
  const feito = $derived(mostrado ? b.tuboDoPar(...mostrado) : null);
  const mist = $derived(mostrado ? misturar(...mostrado) : null);
  const daVez = $derived(PARES.find(([p, q]) => !b.tuboDoPar(p, q)) ?? null);

  // cada bolinha é um íon da fórmula; as que formam o sólido vão para o fundo
  const VAGAS = [[116, 108], [160, 104], [204, 110], [138, 130], [182, 131], [112, 150], [208, 150]];
  const bolas = $derived.by(() => {
    if (!mist) return [];
    const s = mist.solido;
    const reag = mist.ions.filter((i) => i.reage);
    const pares = s && reag.length === 2 ? Math.min(...reag.map((i) => i.n)) : 0; // os dois sólidos possíveis aqui são 1:1
    const lista: { txt: string; z: number; x: number; y: number; cai: boolean }[] = [];
    let vaga = 0;
    for (const i of mist.ions) for (let k = 0; k < i.n; k++) {
      const cai = !!feito && i.reage && k < pares;
      const [vx, vy] = VAGAS[vaga++ % VAGAS.length];
      lista.push({ txt: i.txt, z: i.z, cai, x: cai ? 160 + (i.z > 0 ? -13 : 13) : vx, y: cai ? 156 : vy });
    }
    return lista;
  });
  const sobe = '⁰¹²³⁴⁵⁶⁷⁸⁹';
  function cient(x: number) {
    const e = Math.floor(Math.log10(x));
    return `${fmt(x / 10 ** e, 1)}×10⁻${String(-e).split('').map((c) => sobe[Number(c)]).join('')}`;
  }
  const equacao = $derived(mist?.solido ? `${mist.ions.filter((i) => i.reage).sort((p, q) => q.z - p.z).map((i) => i.txt).join(' + ')} → ${mist.solido.formula}(s)` : 'nenhuma reação');
  const espectadores = $derived(mist ? mist.ions.filter((i) => !i.reage).map((i) => i.txt).join(', ') : '');

  function juntar(p: IdSolucao, q: IdSolucao) {
    primeiro = null;
    if (p !== q) par = [p, q];
  }
  function tocar(id: IdSolucao) {
    if (primeiro && primeiro !== id) juntar(primeiro, id);
    else primeiro = primeiro === id ? null : id;
  }
  const ler = (e: PointerEvent) => {
    const r = svg.getBoundingClientRect();
    return { x: ((e.clientX - r.left) / r.width) * 320, y: ((e.clientY - r.top) / r.width) * 320 };
  };
  function soltar() {
    if (!arrasto) return;
    const { id, x, y, andou } = arrasto;
    arrasto = null;
    if (!andou) return tocar(id);
    if (y > 84) return;
    const i = Math.max(0, Math.min(4, Math.round((x - 32) / 64)));
    juntar(id, SOLUCOES[i].id);
  }
  function prever(previsao: 'turvo' | 'limpido') {
    if (par) b.misturarTubos(par[0], par[1], previsao);
    par = null; // o resultado fica à vista, e a estante já aceita outro par
  }
  const tecla = (e: KeyboardEvent, fn: () => void) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); fn(); } };
</script>

{#snippet tubo(x: number, y: number, h: number, tipo: 'claro' | 'turvo')}
  <path class={`liq ${tipo}`} d={`M${x - 11},${y + h * 0.35} h22 V${y + h - 11} a11,11 0 0 1 -22,0 z`} />
  <path class="vidro" d={`M${x - 14},${y} h28 M${x - 11},${y} V${y + h - 11} a11,11 0 0 0 22,0 V${y}`} />
{/snippet}

<div class="grade-tubos">
  <!-- no alto, para não ficar cortada no pé da janela -->
  <p class="eq" role="status">
    {#if par}Como vai ficar? Toque no tubo que você espera.
    {:else if mist && feito}{feito.previsao === feito.real ? 'Isso.' : 'Não foi dessa vez.'} <strong>{equacao}</strong>{mist.solido ? ` · espectadores: ${espectadores}` : ` · ${espectadores} continuam livres`}
    {:else}Arraste um tubo sobre o outro, ou toque nos dois.{/if}
  </p>
  <svg bind:this={svg} viewBox="0 0 320 176" role="group" aria-label="Estante com cinco soluções">
    {#each SOLUCOES as s, i}
      <!-- svelte-ignore a11y_no_static_element_interactions -->
      <g class="sol" class:marcada={primeiro === s.id || par?.includes(s.id)} class:vez={!par && !primeiro && b.modo === 'tutorial' && daVez?.includes(s.id)}
        role="button" tabindex="0" aria-pressed={primeiro === s.id} aria-label={`${s.formula}: ${primeiro && primeiro !== s.id ? `misturar com ${solucao(primeiro).formula}` : 'pegar para misturar'}`}
        onkeydown={(e) => tecla(e, () => tocar(s.id))}
        onpointerdown={(e) => { svg.setPointerCapture(e.pointerId); arrasto = { id: s.id, ...ler(e), andou: false }; }}>
        <rect class="alvo" x={X(i) - 31} y="0" width="62" height="74" rx="8" />
        {@render tubo(X(i), 5, 50, 'claro')}
        <text class="nome" x={X(i)} y="69" text-anchor="middle">{s.formula}</text>
      </g>
    {/each}

    {#if par && !feito}
      {#each [{ t: 'limpido', x: 100, n: 'límpido' }, { t: 'turvo', x: 220, n: 'turvo' }] as o}
        <!-- svelte-ignore a11y_no_static_element_interactions -->
        <g class="sol" role="button" tabindex="0" aria-label={`Prever: ${o.n}`} onclick={() => prever(o.t as 'turvo' | 'limpido')} onkeydown={(e) => tecla(e, () => prever(o.t as 'turvo' | 'limpido'))}>
          <rect class="alvo opcao" x={o.x - 46} y="80" width="92" height="94" rx="8" />
          {@render tubo(o.x, 86, 62, o.t === 'turvo' ? 'turvo' : 'claro')}
          <text class="nome" x={o.x} y="167" text-anchor="middle">{o.n}</text>
        </g>
      {/each}
    {:else if mist && feito}
      <path class={`liq ${mist.solido ? 'fraco' : 'claro'}`} d="M92,90 H228 V162 a10,10 0 0 1 -10,10 H102 a10,10 0 0 1 -10,-10 z" />
      <path class="vidro" d="M86,82 H234 M92,82 V162 a10,10 0 0 0 10,10 H218 a10,10 0 0 0 10,-10 V82" />
      {#each bolas as o}
        <g class="ion" style={`transform: translate(${o.x}px, ${o.y}px)`}>
          <circle class={o.z > 0 ? 'pos' : 'neg'} r="13" />
          <text class="rot" y="3.5" text-anchor="middle">{o.txt}</text>
        </g>
      {/each}
    {:else}
      <!-- vazio, mas com a mesma altura: a janela mede o conteúdo ao abrir -->
      <path class="vidro" d="M86,82 H234 M92,82 V162 a10,10 0 0 0 10,10 H218 a10,10 0 0 0 10,-10 V82" />
    {/if}

    {#if arrasto?.andou}<g class="fantasma">{@render tubo(arrasto.x, arrasto.y - 25, 50, 'claro')}</g>{/if}
  </svg>

  <p class="legenda mono">{#if mist?.candidato && feito}Q = {cient(mist.candidato.Q)} {mist.solido ? '>' : '<'} Kps = {cient(mist.candidato.Kps)} ({mist.candidato.formula}){:else}&nbsp;{/if}</p>
  <p class="legenda">Pares: {PARES.map(([p, q]) => `${solucao(p).formula} + ${solucao(q).formula}${b.tuboDoPar(p, q) ? ' ✓' : ''}`).join(' · ')}</p>
</div>

<svelte:window
  onpointermove={(e) => { if (arrasto) { const p = ler(e); arrasto = { id: arrasto.id, ...p, andou: arrasto.andou || Math.hypot(p.x - arrasto.x, p.y - arrasto.y) > 4 }; } }}
  onpointerup={soltar}
  onpointercancel={() => (arrasto = null)} />

<style>
  .grade-tubos { display: grid; gap: var(--espaco-1); width: 100%; min-width: 17rem; }
  .grade-tubos p { margin: 0; }
  .eq { min-height: 3em; }
  svg { display: block; width: 100%; height: auto; touch-action: pan-y; user-select: none; -webkit-user-select: none; }
  .sol { cursor: grab; }
  .sol:focus-visible { outline: none; }
  .alvo { fill: transparent; stroke: transparent; stroke-width: 1.5; }
  .opcao { stroke: var(--borda); }
  .sol:hover .alvo { fill: var(--destaque-suave); }
  .vez .alvo { stroke: var(--destaque); stroke-dasharray: 4 3; }
  .marcada .alvo, .sol:focus-visible .alvo { stroke: var(--destaque); fill: var(--destaque-suave); }
  .vidro { fill: none; stroke: var(--texto-secundario); stroke-width: 1.6; }
  .liq.claro { fill: var(--destaque); opacity: 0.16; }
  .liq.fraco { fill: var(--texto-secundario); opacity: 0.16; }
  .liq.turvo { fill: var(--texto-secundario); opacity: 0.55; }
  .nome { fill: var(--texto); font-family: var(--fonte-texto); font-size: 12px; font-weight: 600; }
  .ion { transition: transform 1.2s ease-in-out; }
  .pos { fill: var(--erro); }
  .neg { fill: var(--destaque); }
  .rot { fill: var(--superficie); font-family: var(--fonte-texto); font-size: 10px; font-weight: 700; }
  .fantasma { opacity: 0.8; pointer-events: none; }
  @media (prefers-reduced-motion: reduce) { .ion { transition: none; } }
</style>

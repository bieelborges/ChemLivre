<script lang="ts">
  // Cena 6: quiralidade fora do carbono (N, P, S) e eixo quiral. Só qualitativo: barreiras sem fonte conferida.
  // Desenho: molécula e reflexo; na amina o "guarda-chuva" vira sozinho depois da previsão.
  import { onDestroy } from 'svelte';
  import dados from '../../data/organica-03-estereoquimica.json';
  let { descricao }: { descricao: string } = $props();
  const ITENS = dados.outros_centros;
  const CURTO: Record<string, string> = { amina: 'Amina (N)', fosfina: 'Fosfina (P)', sulfoxido: 'Sulfóxido (S)', aleno: 'Aleno (eixo)' };
  const CENTRO: Record<string, string> = { amina: 'N', fosfina: 'P', sulfoxido: 'S' };
  const GRUPOS: Record<string, string[]> = { amina: ['R¹', 'R²', 'R³'], fosfina: ['R¹', 'R²', 'R³'], sulfoxido: ['O', 'R¹', 'R²'] };
  let i = $state(0);
  let previu = $state<boolean | null>(null);
  let u = $state(1); // altura do guarda-chuva: 1 = par em cima, −1 = invertido
  const x = $derived(ITENS[i]);
  const aleno = $derived(x.id === 'aleno');
  let raf = 0;
  const parar = () => { if (raf) cancelAnimationFrame(raf); raf = 0; u = 1; };
  function animar() {
    const t0 = performance.now();
    const passo = (t: number) => { u = Math.cos(((t - t0) / 1800) * Math.PI); raf = requestAnimationFrame(passo); };
    raf = requestAnimationFrame(passo);
  }
  function escolher(k: number) { i = k; previu = null; parar(); }
  function prever(v: boolean) {
    previu = v;
    const calmo = typeof matchMedia !== 'undefined' && matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (!x.estavel && !calmo) animar();
  }
  onDestroy(() => { if (raf) cancelAnimationFrame(raf); });
  const ativar = (e: KeyboardEvent, f: () => void) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); f(); } };

  // pirâmide: ligações para baixo (u = 1), par isolado em cima; espelho troca x
  function piramide(cx: number, esp: boolean, h: number) {
    const s = esp ? -1 : 1, cy = 135;
    return {
      cy,
      par: { x: cx, y: cy - 30 * h },
      ligs: [
        { x: cx - 44 * s, y: cy + 26 * h, tipo: 'cheia' },
        { x: cx + 44 * s, y: cy + 20 * h, tipo: 'tracejada' },
        { x: cx + 6 * s, y: cy + 50 * h, tipo: 'cunha' },
      ],
    };
  }
</script>

<section role="group" class="oc" data-area="estrutura" aria-label="Quiralidade em N, P, S e em eixos">
  <svg viewBox="0 0 360 262" role="group" aria-label={descricao}>
    {#each ITENS as y, k}
      <g class:marcada={i === k}><rect x={6 + k * 88} y="4" width="84" height="28" rx="6" class="ficha" /><text x={48 + k * 88} y="22" text-anchor="middle" class="mini forte">{CURTO[y.id] ?? y.nome}</text></g>
      <rect x={6 + k * 88} y="-4" width="84" height="46" class="toque" role="button" tabindex="0" aria-label={y.nome} aria-pressed={i === k} onclick={() => escolher(k)} onkeydown={(e) => ativar(e, () => escolher(k))} />
    {/each}

    <rect x="2" y="42" width="356" height="178" rx="8" class="palco" />
    <line x1="180" y1="56" x2="180" y2="208" class="espelho" />
    <text x="95" y="60" text-anchor="middle" class="tit">molécula</text>
    <text x="265" y="60" text-anchor="middle" class="tit">reflexo</text>

    {#each [false, true] as esp, n}
      {@const cx = 95 + n * 170}
      {#if aleno}
        <line x1={cx - 64} y1="135" x2={cx + 64} y2="135" class="eixo" />
        <line x1={cx - 34} y1="132" x2={cx + 34} y2="132" class="lig" /><line x1={cx - 34} y1="138" x2={cx + 34} y2="138" class="lig" />
        {#each [[-1, 'a', -26], [-1, 'b', 26]] as [lado, r, dy]}
          {@const ax = cx + (esp ? 34 : -34)}
          <line x1={ax} y1="135" x2={ax + (esp ? 22 : -22)} y2={135 + Number(dy)} class="lig" />
          <text x={ax + (esp ? 30 : -30)} y={139 + Number(dy)} text-anchor="middle" class="rot">{r}</text>
        {/each}
        {@const bx = cx + (esp ? -34 : 34)}
        <polygon points={`${bx},133 ${bx},137 ${bx + (esp ? -22 : 22)},${152}`} class="cunha" />
        <line x1={bx} y1="135" x2={bx + (esp ? -20 : 20)} y2="118" class="lig tracejada" />
        <text x={bx + (esp ? -30 : 30)} y="162" text-anchor="middle" class="rot">a</text>
        <text x={bx + (esp ? -28 : 28)} y="114" text-anchor="middle" class="rot">b</text>
        {#each [-34, 0, 34] as d}<circle cx={cx + d} cy="135" r="4" class="c" />{/each}
        <text x={cx} y="200" text-anchor="middle" class="mini">eixo quiral (C=C=C)</text>
      {:else}
        {@const h = n === 0 ? u : 1}
        {@const p = piramide(cx, esp, h)}
        {#each p.ligs as l, j}
          {#if l.tipo === 'cunha'}
            <polygon points={`${cx - 3},${p.cy} ${cx + 3},${p.cy} ${l.x},${l.y}`} class="cunha" />
          {:else}
            <line x1={cx} y1={p.cy} x2={l.x} y2={l.y} class="lig" class:tracejada={l.tipo === 'tracejada'} />
          {/if}
          <circle cx={l.x} cy={l.y} r="13" class="atomo" /><text x={l.x} y={l.y + 4} text-anchor="middle" class="rot">{GRUPOS[x.id][j]}</text>
        {/each}
        <ellipse cx={p.par.x} cy={(p.par.y + p.cy) / 2 - 4 * Math.sign(h || 1)} rx="10" ry={Math.max(2, 15 * Math.abs(h))} class="par" />
        <circle cx={cx} cy={p.cy} r="12" class="c" /><text x={cx} y={p.cy + 4} text-anchor="middle" class="rot claro">{CENTRO[x.id]}</text>
      {/if}
    {/each}

    {#if previu !== null}
      {#if x.estavel}
        <text x="180" y="214" text-anchor="middle" class="mini forte">não se interconvertem: dá para separar</text>
      {:else}
        <path d="M150 96 Q180 80 210 96" class="seta" /><path d="M210 174 Q180 190 150 174" class="seta" />
        <text x="180" y="214" text-anchor="middle" class="mini forte">o N vira o guarda-chuva: um vira o outro</text>
      {/if}
    {:else}
      <text x="10" y="250" class="mini">Dá para isolar um dos dois?</text>
      {#each [[true, 'Sim, isola'], [false, 'Não isola']] as [k, t], j}
        <rect x={190 + j * 86} y="234" width="80" height="26" rx="6" class="ficha" /><text x={230 + j * 86} y="251" text-anchor="middle" class="mini forte">{t}</text>
        <rect x={188 + j * 86} y="220" width="84" height="46" class="toque" role="button" tabindex="0" aria-label={`Prever: ${t}`} onclick={() => prever(k as boolean)} onkeydown={(e) => ativar(e, () => prever(k as boolean))} />
      {/each}
    {/if}
  </svg>

  <div class="resultado" role="status" aria-live="polite">
    {#if previu === null}
      <span><strong>{x.nome}.</strong> Compare a molécula e o reflexo; depois preveja embaixo.</span>
    {:else}
      <strong>{previu === x.estavel ? 'Acertou. ' : 'Não era isso. '}{x.estavel ? 'Dá para isolar.' : 'Em geral não dá para isolar.'}</strong>
      <span>{x.texto}</span>
      <span class="peq">Fonte: {x.fonte}.</span>
    {/if}
  </div>
</section>

<style>
  .oc { display: grid; gap: var(--espaco-3); min-width: 0; }
  svg { overflow: visible; width: 100%; height: auto; max-height: 440px; user-select: none; }
  .palco { fill: var(--area-suave); stroke: var(--area); stroke-width: 2; }
  .espelho { stroke: var(--texto-secundario); stroke-width: 2; stroke-dasharray: 2 5; }
  .eixo { stroke: var(--area); stroke-width: 1.5; stroke-dasharray: 6 4; }
  .lig { stroke: var(--texto); stroke-width: 3; }
  .lig.tracejada { stroke-dasharray: 4 3; stroke: var(--texto-secundario); }
  .cunha { fill: var(--texto); }
  .atomo { fill: var(--fundo); stroke: var(--area); stroke-width: 2.5; }
  .par { fill: var(--area); opacity: 0.35; }
  .c { fill: var(--texto); }
  .claro { fill: var(--fundo) !important; }
  .seta { fill: none; stroke: var(--area); stroke-width: 2.5; }
  .rot { font-size: 11px; font-weight: 600; fill: var(--texto); pointer-events: none; }
  .mini { font-size: 10px; fill: var(--texto-secundario); pointer-events: none; }
  .forte { font-weight: 600; fill: var(--texto); }
  .tit { font-size: 11px; fill: var(--texto-secundario); }
  .ficha { fill: var(--superficie); stroke: var(--texto-secundario); stroke-width: 1.5; }
  .marcada .ficha { fill: var(--area-suave); stroke: var(--area); stroke-width: 3; }
  .toque { fill: transparent; cursor: pointer; }
  .toque:focus-visible { outline: var(--contorno-foco, 2px) solid var(--destaque); outline-offset: -2px; }
  .peq { font-size: 0.85em; color: var(--texto-secundario); }
  .resultado { display: grid; gap: 4px; padding: var(--espaco-3); border: 2px solid var(--area); background: var(--area-suave); border-radius: var(--raio-md); font-size: var(--tamanho-rotulo); line-height: var(--linha-rotulo); }
</style>

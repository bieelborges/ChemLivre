<script lang="ts">
  // Cena 1: etano, eteno e etino lado a lado (Tab. 1.2, McMurry 7ª ed., p. 19).
  // A ligação C–C é desenhada com comprimento proporcional ao valor da tabela; as barras são a força da C–H.
  import dados from '../../data/organica-01-estrutura-e-ressonancia.json';
  import { inferirHibridizacao } from '../../lib/organica-01-estrutura-e-ressonancia';

  let { descricao }: { descricao: string } = $props();
  const MOL = [
    { id: 'etano', nome: 'Etano', n: 4, pi: 0, ch: 0, sup: 'sp³' },
    { id: 'eteno', nome: 'Eteno', n: 3, pi: 1, ch: 1, sup: 'sp²' },
    { id: 'etino', nome: 'Etino', n: 2, pi: 2, ch: 2, sup: 'sp' },
  ].map((m) => ({ ...m, ref: dados.hibridizacoes_referencia.find((x) => x.id === m.id)!, chl: dados.ligacoes_CH_por_hibridizacao[m.ch], h: inferirHibridizacao(m.n, m.pi) }));
  const MAISFORTE = MOL.reduce((a, b, k) => (b.chl.forca_kJ_mol > MOL[a].chl.forca_kJ_mol ? k : a), 0);
  let previu = $state<number | null>(null);
  let i = $state(0);
  const m = $derived(MOL[i]);
  const fmt = (x: number) => String(Math.round(x * 10) / 10).replace('.', ',');
  const CX = [62, 180, 298], CY = 78, BASE = 262;
  const meia = (pm: number) => (pm * 0.3) / 2;
  const alt = (kj: number) => (kj / 600) * 92;
  function tocar(k: number) { if (previu === null) previu = k; i = k; }
  const ativar = (e: KeyboardEvent, f: () => void) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); f(); } };
</script>

<section role="group" class="hib" data-area="estrutura" aria-label="Hibridização e geometria">
  <svg viewBox="0 0 360 300" role="group" aria-label={descricao}>
    <rect x="2" y="2" width="356" height="296" rx="8" class="palco" />
    {#each MOL as x, k}
      {@const cx = CX[k]}{@const d = meia(x.ref.comprimento_pm)}
      {@const a = cx - d}{@const b = cx + d}
      <g class:marcada={previu !== null && i === k}>
        <rect x={cx - 56} y="10" width="112" height="140" rx="8" class="cartao" />
        <text x={cx} y="28" text-anchor="middle" class="rot">{x.nome} · {x.ref.texto}</text>
        {#if x.id === 'etano'}
          {#each [[a, -1], [b, 1]] as [c, s]}
            <line x1={c} y1={CY} x2={c + s * 18} y2={CY - 26} class="lig" />
            <polygon points={`${c},${CY - 2} ${c},${CY + 2} ${c + s * 24},${CY + 16}`} class="cunha" />
            <line x1={c} y1={CY} x2={c + s * 6} y2={CY + 22} class="lig tracejada" />
            <text x={c + s * 22} y={CY - 28} text-anchor="middle" class="h">H</text>
            <text x={c + s * 30} y={CY + 22} text-anchor="middle" class="h">H</text>
            <text x={c + s * 8} y={CY + 34} text-anchor="middle" class="h">H</text>
          {/each}
          <line x1={a} y1={CY} x2={b} y2={CY} class="lig cc" />
        {:else if x.id === 'eteno'}
          {#each [[a, -1], [b, 1]] as [c, s]}
            {#each [-1, 1] as v}<line x1={c} y1={CY} x2={c + s * 20} y2={CY + v * 26} class="lig" /><text x={c + s * 25} y={CY + v * 30 + 4} text-anchor="middle" class="h">H</text>{/each}
          {/each}
          <line x1={a} y1={CY - 3} x2={b} y2={CY - 3} class="lig cc" /><line x1={a} y1={CY + 3} x2={b} y2={CY + 3} class="lig cc" />
        {:else}
          <line x1={a} y1={CY} x2={a - 24} y2={CY} class="lig" /><line x1={b} y1={CY} x2={b + 24} y2={CY} class="lig" />
          <text x={a - 30} y={CY + 4} text-anchor="middle" class="h">H</text><text x={b + 30} y={CY + 4} text-anchor="middle" class="h">H</text>
          {#each [-5, 0, 5] as dy}<line x1={a} y1={CY + dy} x2={b} y2={CY + dy} class="lig cc" />{/each}
        {/if}
        <circle cx={a} cy={CY} r="7" class="c" /><circle cx={b} cy={CY} r="7" class="c" />
        <text x={cx} y="130" text-anchor="middle" class="mini forte">{x.sup} · {fmt(x.ref.angulo_graus)}°</text>
        <text x={cx} y="143" text-anchor="middle" class="mini">C–C {x.ref.comprimento_pm} pm</text>
      </g>
      {#if previu !== null}
        {@const hb = alt(x.chl.forca_kJ_mol)}
        <rect x={cx - 18} y={BASE - hb} width="36" height={hb} rx="3" class="barra" class:forte={k === MAISFORTE} />
        <text x={cx} y={BASE - hb - 5} text-anchor="middle" class="mini forte">{x.chl.forca_kJ_mol}</text>
      {/if}
      <rect x={cx - 56} y="10" width="112" height="262" class="toque" role="button" tabindex="0" aria-label={`${x.nome}: ${previu === null ? 'prever que tem a C–H mais forte' : 'ver detalhes'}`} aria-pressed={previu !== null && i === k} onclick={() => tocar(k)} onkeydown={(e) => ativar(e, () => tocar(k))} />
    {/each}
    <line x1="14" y1={BASE} x2="346" y2={BASE} class="eixo" />
    {#if previu === null}
      <text x="180" y="200" text-anchor="middle" class="rot">Qual molécula tem a ligação C–H mais forte?</text>
      <text x="180" y="216" text-anchor="middle" class="mini">Toque nela para prever.</text>
    {:else}
      <text x="180" y="286" text-anchor="middle" class="mini">força da ligação C–H (kJ/mol)</text>
    {/if}
  </svg>

  <div class="resultado" role="status" aria-live="polite">
    {#if previu === null}
      <span>A ligação C–C de cada molécula está desenhada com o comprimento proporcional ao da tabela. Preveja antes de ver as barras.</span>
    {:else}
      <strong>{previu === MAISFORTE ? 'Acertou: ' : 'Não: '}a C–H do etino (sp, 50% de caráter s) é a mais forte e a mais curta ({MOL[MAISFORTE].chl.comprimento_pm} pm).</strong>
      <span>{m.nome}: carbono {m.h.hibridizacao}, {m.h.geometria}, {fmt(m.h.percentualCaraterS)}% de caráter s. Ligação {m.ref.ligacao}: {m.ref.comprimento_pm} pm e {m.ref.forca_kJ_mol} kJ/mol; C–H: {m.chl.comprimento_pm} pm e {m.chl.forca_kJ_mol} kJ/mol (McMurry, Tab. 1.2, p. 19).</span>
      <span>Mais caráter s puxa os elétrons para perto do núcleo: C–H mais forte e C–C mais curta. No etano, a cunha sai do plano para você e o tracejado vai para trás.</span>
    {/if}
  </div>
</section>

<style>
  .hib { display: grid; gap: var(--espaco-3); min-width: 0; }
  svg { width: 100%; height: auto; max-height: 440px; user-select: none; }
  .palco { fill: var(--area-suave); stroke: var(--area); stroke-width: 2; }
  .cartao { fill: var(--fundo); stroke: var(--texto-secundario); stroke-width: 1.5; }
  .marcada .cartao { stroke: var(--area); stroke-width: 3; }
  .lig { stroke: var(--texto); stroke-width: 2.5; }
  .lig.cc { stroke: var(--area); stroke-width: 2.5; }
  .lig.tracejada { stroke-dasharray: 3 3; stroke: var(--texto-secundario); }
  .cunha { fill: var(--texto); }
  .c { fill: var(--texto); }
  .h { font-size: 10px; font-weight: 600; fill: var(--texto); pointer-events: none; }
  .barra { fill: var(--texto-secundario); opacity: 0.6; }
  .barra.forte { fill: var(--area); opacity: 1; }
  .eixo { stroke: var(--texto-secundario); stroke-width: 1.5; }
  .rot { font-size: 11px; font-weight: 600; fill: var(--texto); pointer-events: none; }
  .mini { font-size: 10px; fill: var(--texto-secundario); pointer-events: none; }
  .forte { font-weight: 600; fill: var(--texto); }
  .toque { fill: transparent; cursor: pointer; }
  .toque:focus-visible { outline: var(--contorno-foco, 2px) solid var(--destaque); outline-offset: -2px; }
  .resultado { display: grid; gap: 4px; padding: var(--espaco-3); border: 2px solid var(--area); background: var(--area-suave); border-radius: var(--raio-md); font-size: var(--tamanho-rotulo); line-height: var(--linha-rotulo); }
  @media (prefers-reduced-motion: no-preference) { .barra { transition: height 0.4s ease, y 0.4s ease; } }
</style>

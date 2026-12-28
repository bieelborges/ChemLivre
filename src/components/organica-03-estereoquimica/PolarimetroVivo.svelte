<script lang="ts">
  // Cena 3: polarímetro desenhado. Frascos, concentração, tubo e proporção são escolhidos no próprio aparelho.
  // [α] da Tab. 9.1 (McMurry, 7ª ed., p. 296); α = [α] · l · c.
  import dados from '../../data/organica-03-estereoquimica.json';
  import { rotacaoObservada, misturaParaRotacao } from '../../lib/organica-03-estereoquimica';

  let { descricao }: { descricao: string } = $props();
  const SUBS = dados.rotacoes_especificas_tab_9_1.itens.filter((x) => ['lactico-mais', 'sacarose', 'cocaina', 'morfina'].includes(x.id));
  const CURTO: Record<string, string> = { 'lactico-mais': 'Láctico (+)', sacarose: 'Sacarose', cocaina: 'Cocaína', morfina: 'Morfina' };
  const CAMINHOS = [0.5, 1, 2];
  const CONCS = [0.05, 0.1, 0.2];
  const T0 = 92; // início do tubo
  const fimTubo = (l: number) => T0 + 30 + (l === 0.5 ? 0 : l === 1 ? 40 : 95);
  const BX0 = 50, BX1 = 310; // trilho da proporção

  let s = $state(0);
  let l = $state(1);
  let c = $state(0.1);
  let pct = $state(50);
  let previu = $state<'sim' | 'nao' | null>(null);
  const f = (x: number, d = 2) => x.toFixed(d).replace('.', ',');
  const n = (x: number) => String(x).replace('.', ',');
  const puro = $derived(SUBS[s].alfa_D);
  const alfaMistura = $derived(misturaParaRotacao(pct / 100, puro));
  const obs = $derived(rotacaoObservada(alfaMistura, l, c));
  const ee = $derived(Math.abs(2 * pct - 100));
  const ang = $derived(Math.max(-90, Math.min(90, obs)));
  const xTubo = $derived(fimTubo(l));
  const xBola = $derived(BX0 + (pct / 100) * (BX1 - BX0));

  let svgN: SVGSVGElement;
  let arrasto = $state<'tubo' | 'prop' | null>(null);
  const xSvg = (e: PointerEvent) => {
    const m = svgN.getScreenCTM();
    return m ? new DOMPoint(e.clientX, e.clientY).matrixTransform(m.inverse()).x : 0;
  };
  const baixo = (e: PointerEvent, qual: 'tubo' | 'prop') => {
    arrasto = qual;
    (e.currentTarget as Element).setPointerCapture(e.pointerId);
  };
  const move = (e: PointerEvent) => {
    if (!arrasto) return;
    const x = xSvg(e);
    if (arrasto === 'tubo') l = CAMINHOS.reduce((a, b) => (Math.abs(fimTubo(b) - x) < Math.abs(fimTubo(a) - x) ? b : a));
    else pct = Math.round(Math.max(0, Math.min(100, ((x - BX0) / (BX1 - BX0)) * 100)) / 5) * 5;
  };
  const solta = () => (arrasto = null);
  const setas = (e: KeyboardEvent, qual: 'tubo' | 'prop') => {
    const d = ['ArrowRight', 'ArrowUp'].includes(e.key) ? 1 : ['ArrowLeft', 'ArrowDown'].includes(e.key) ? -1 : 0;
    if (!d) return;
    e.preventDefault();
    if (qual === 'tubo') l = CAMINHOS[Math.max(0, Math.min(2, CAMINHOS.indexOf(l) + d))];
    else pct = Math.max(0, Math.min(100, pct + 5 * d));
  };
  const tecla = (e: KeyboardEvent, acao: () => void) => {
    if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); acao(); }
  };
  const marcas = [-90, -45, 0, 45, 90];
  const pol = (a: number, r: number) => [304 + r * Math.sin((a * Math.PI) / 180), 92 - r * Math.cos((a * Math.PI) / 180)];
</script>

<section role="group" class="pv" data-area="estrutura" aria-label="Polarímetro: rotação observada e excesso enantiomérico">
  <svg bind:this={svgN} viewBox="0 0 360 262" role="group" aria-label={descricao} onpointermove={move} onpointerup={solta} onpointercancel={solta}>
    <!-- caminho da luz -->
    <circle cx="20" cy="92" r="11" class="lampada" /><text x="4" y="122" class="rot">lâmpada</text>
    <text x="4" y="134" class="mini">(linha D do sódio)</text>
    <line x1="31" y1="92" x2={T0} y2="92" class="raio" />
    <ellipse cx="60" cy="92" rx="6" ry="22" class="disco" /><line x1="60" y1="74" x2="60" y2="110" class="plano" />
    <text x="60" y="62" text-anchor="middle" class="rot">polarizador</text>

    <rect x={T0} y="78" width={xTubo - T0} height="28" rx="4" class="tubo" />
    <rect x={T0 + 2} y="80" width={xTubo - T0 - 4} height="24" rx="3" class="liquido" style={`opacity:${c === 0.05 ? 0.35 : c === 0.1 ? 0.6 : 0.9}`} />
    <text x={(T0 + xTubo) / 2} y="70" text-anchor="middle" class="rot forte">tubo {n(l)} dm</text>
    <line x1={xTubo} y1="92" x2="238" y2="92" class="raio" />

    <!-- analisador com o plano girado -->
    <ellipse cx="238" cy="92" rx="6" ry="22" class="disco" />
    <g transform={`translate(238 92) rotate(${previu ? ang : 0})`}><line x1="0" y1="-18" x2="0" y2="18" class="plano sai" /></g>
    <text x="238" y="128" text-anchor="middle" class="rot">analisador</text>

    <!-- mostrador -->
    <circle cx="304" cy="92" r="36" class="mostrador" />
    {#each marcas as a}
      {@const [x1, y1] = pol(a, 30)}{@const [x2, y2] = pol(a, 36)}{@const [xt, yt] = pol(a, 44)}
      <line {x1} {y1} {x2} {y2} class="marca" /><text x={xt} y={yt + 3} text-anchor="middle" class="mini">{a > 0 ? '+' : ''}{a}</text>
    {/each}
    {#if previu}
      {@const [xp, yp] = pol(ang, 28)}
      <line x1="304" y1="92" x2={xp} y2={yp} class="ponteiro" /><circle cx="304" cy="92" r="3" class="eixo" />
      <text x="304" y="150" text-anchor="middle" class="rot forte">α = {f(obs)}°</text>
    {:else}
      <text x="304" y="100" text-anchor="middle" class="grande">?</text>
    {/if}

    <!-- frascos (substância) -->
    {#each SUBS as x, i}
      <g class:marcada={s === i}>
        <rect x={8 + i * 62} y="160" width="56" height="40" rx="6" class="ficha" />
        <text x={36 + i * 62} y="177" text-anchor="middle" class="mini forte">{CURTO[x.id]}</text>
        <text x={36 + i * 62} y="191" text-anchor="middle" class="mini">[α] {x.alfa_D > 0 ? '+' : ''}{n(x.alfa_D)}</text>
      </g>
      <rect x={8 + i * 62} y="158" width="56" height="44" class="toque" role="button" tabindex="0" aria-label={`Encher o tubo com ${x.nome}, [α] ${n(x.alfa_D)}`} aria-pressed={s === i} onclick={() => (s = i)} onkeydown={(e) => tecla(e, () => (s = i))} />
    {/each}

    <!-- concentração -->
    <text x="300" y="166" text-anchor="middle" class="mini">c (g/mL)</text>
    {#each CONCS as x, j}
      <g class:marcada={c === x}>
        <rect x={258 + j * 30} y="172" width="26" height="26" rx="5" class="ficha" />
        <text x={271 + j * 30} y="189" text-anchor="middle" class="mini">{n(x)}</text>
      </g>
      <rect x={[251, 286, 316][j]} y="158" width={[35, 30, 44][j]} height="45" class="toque" role="button" tabindex="0" aria-label={`Concentração ${n(x)} grama por mililitro`} aria-pressed={c === x} onclick={() => (c = x)} onkeydown={(e) => tecla(e, () => (c = x))} />
    {/each}

    <!-- proporção dos enantiômeros -->
    <line x1={BX0} y1="232" x2={BX1} y2="232" class="trilho" />
    <line x1={(BX0 + BX1) / 2} y1="225" x2={(BX0 + BX1) / 2} y2="239" class="marca" />
    <text x={BX0 - 10} y="254" class="mini">só o espelho</text>
    <text x={(BX0 + BX1) / 2} y="254" text-anchor="middle" class="mini">50:50</text>
    <text x={BX1 + 10} y="254" text-anchor="end" class="mini">só o da tabela</text>
    <text x={BX0} y="218" class="rot">proporção do enantiômero da tabela: {pct}%</text>
    <circle cx={xBola} cy="232" r="9" class="alca" />

    <!-- áreas de toque das alças, depois do desenho -->
    <circle cx={xTubo} cy="92" r="22.5" class="toque" class:preso={arrasto === 'tubo'}
      role="slider" tabindex="0" aria-label="Comprimento do tubo: arraste a ponta ou use as setas"
      aria-valuemin={0.5} aria-valuemax={2} aria-valuenow={l} aria-valuetext={`${n(l)} decímetro`}
      onpointerdown={(e) => baixo(e, 'tubo')} onkeydown={(e) => setas(e, 'tubo')} />
    <circle cx={xTubo} cy="92" r="5" class="alca pequena" />
    <circle cx={xBola} cy="232" r="22.5" class="toque"
      role="slider" tabindex="0" aria-label="Proporção do enantiômero da tabela: arraste ou use as setas"
      aria-valuemin={0} aria-valuemax={100} aria-valuenow={pct} aria-valuetext={`${pct} por cento do enantiômero da tabela e ${100 - pct} por cento do outro`}
      onpointerdown={(e) => baixo(e, 'prop')} onkeydown={(e) => setas(e, 'prop')} />

    {#if !previu}
      <g class="pergunta">
        <rect x="168" y="4" width="188" height="46" rx="6" class="balao" />
        <text x="262" y="16" text-anchor="middle" class="mini">Mistura 50:50 desvia a luz?</text>
        {#each [['sim', 'Desvia'], ['nao', 'Não desvia']] as [k, t], j}
          <rect x={176 + j * 90} y="22" width="82" height="24" rx="5" class="ficha" />
          <text x={217 + j * 90} y="38" text-anchor="middle" class="rot">{t}</text>
          <rect x={174 + j * 90} y="5" width="86" height="45" class="toque" role="button" tabindex="0" aria-label={`Prever: ${t}`} onclick={() => (previu = k as 'sim' | 'nao')} onkeydown={(e) => tecla(e, () => (previu = k as 'sim' | 'nao'))} />
        {/each}
      </g>
    {/if}
  </svg>

  <div class="resultado" role="status" aria-live="polite">
    {#if !previu}
      <span>Preveja na pergunta do desenho; o mostrador só aparece depois.</span>
    {:else}
      <strong>{previu === 'nao' ? 'Certo: ' : 'Não: '}a mistura 50:50 (racêmica) não gira a luz; cada enantiômero desvia o mesmo tanto para lados opostos.</strong>
      <span>α = [α] × l × c = {f(alfaMistura)} × {n(l)} × {n(c)} = <strong>{f(obs)}°</strong> (substância pura: [α] = {f(puro)}).</span>
      <span>Excesso enantiomérico: <strong>{ee}%</strong>{pct === 50 ? ' (racêmica)' : ''}. O sinal (+) ou (−) é medido e não diz se a molécula é R ou S.</span>
    {/if}
  </div>
</section>

<style>
  .pv { display: grid; gap: var(--espaco-3); min-width: 0; }
  svg { width: 100%; height: auto; max-height: 420px; touch-action: none; user-select: none; }
  .lampada { fill: var(--area-suave); stroke: var(--area); stroke-width: 2; }
  .raio { stroke: var(--texto-secundario); stroke-width: 2; stroke-dasharray: 4 3; }
  .disco { fill: var(--superficie); stroke: var(--texto-secundario); stroke-width: 1.5; }
  .plano { stroke: var(--texto-secundario); stroke-width: 3; }
  .plano.sai { stroke: var(--area); stroke-width: 3.5; }
  .tubo { fill: var(--superficie); stroke: var(--area); stroke-width: 2.5; }
  .liquido { fill: var(--area); }
  .mostrador { fill: var(--superficie); stroke: var(--texto-secundario); stroke-width: 2; }
  .marca { stroke: var(--texto-secundario); stroke-width: 1.5; }
  .ponteiro { stroke: var(--area); stroke-width: 3; stroke-linecap: round; }
  .eixo { fill: var(--area); }
  .trilho { stroke: var(--borda, var(--texto-secundario)); stroke-width: 4; stroke-linecap: round; }
  .alca { fill: var(--area); stroke: var(--superficie); stroke-width: 2; pointer-events: none; }
  .alca.pequena { fill: var(--superficie); stroke: var(--area); stroke-width: 2.5; }
  .ficha { fill: var(--superficie); stroke: var(--texto-secundario); stroke-width: 1.5; }
  .marcada .ficha { fill: var(--area-suave); stroke: var(--area); stroke-width: 3; }
  .balao { fill: var(--superficie-elevada, var(--superficie)); stroke: var(--area); stroke-width: 1.5; }
  .rot { font-size: 11px; fill: var(--texto); }
  .rot.forte, .mini.forte { font-weight: 600; fill: var(--texto); }
  .mini { font-size: 10px; fill: var(--texto-secundario); }
  .grande { font-size: 24px; font-weight: 700; fill: var(--texto-secundario); }
  .toque { fill: transparent; cursor: pointer; }
  [role='slider'].toque { cursor: grab; }
  .toque.preso { cursor: grabbing; }
  .toque:focus-visible { outline: var(--contorno-foco, 2px) solid var(--destaque); outline-offset: -2px; }
  .resultado { display: grid; gap: 4px; padding: var(--espaco-3); border: 2px solid var(--area); background: var(--area-suave); border-radius: var(--raio-md); font-size: var(--tamanho-rotulo); line-height: var(--linha-rotulo); }
  @media (prefers-reduced-motion: no-preference) { g[transform] line, .ponteiro { transition: all 0.3s ease; } }
</style>

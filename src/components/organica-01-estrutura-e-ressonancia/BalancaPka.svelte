<script lang="ts">
  // Cenas 5 e 6, numa escala de pKa desenhada (valores da Tab. 2.3 do McMurry, 7ª ed., p. 51, e notas do JSON).
  // modo="equilibrio": toque no ácido e depois na base (ânion); preveja; a balança pende para o lado favorecido.
  // modo="ario": o critério escolhido marca o par na escala; a linha de pH é arrastável.
  import dados from '../../data/organica-01-estrutura-e-ressonancia.json';
  import { calcularEquilibrioAcidoBase, fracaoIonizada } from '../../lib/organica-01-estrutura-e-ressonancia';

  let { descricao, modo = 'equilibrio' }: { descricao: string; modo?: 'equilibrio' | 'ario' } = $props();
  const ESC = dados.escala_pka;
  const por = (id: string | null) => ESC.find((x) => x.id === id);
  const n2 = (x: number) => String(Math.round(x * 100) / 100).replace('.', ',');
  const sci = (x: number): string => {
    if (x === 0) return '0';
    if (x < 0) return '−' + sci(-x);
    if (x >= 0.01 && x < 1000) return n2(x);
    const e = Math.floor(Math.log10(x));
    return `${(x / Math.pow(10, e)).toFixed(2).replace('.', ',')} × 10^${e}`;
  };
  const Y = (pka: number) => 28 + (pka + 8) * 5.6;
  // rótulos afastados no mínimo 15 unidades, na ordem do pKa
  const ROT = (() => {
    const ys: number[] = [];
    ESC.forEach((x, k) => { const y = Y(x.pka); ys.push(k && y - ys[k - 1] < 15 ? ys[k - 1] + 15 : y); });
    return ESC.map((x, k) => ({ ...x, yp: Y(x.pka), yr: ys[k] }));
  })();

  // equilíbrio
  let ac = $state<string | null>(null);
  let ba = $state<string | null>(null);
  let palpite = $state<boolean | null>(null);
  const a = $derived(por(ac));
  const b = $derived(por(ba));
  const eq = $derived(a && b ? calcularEquilibrioAcidoBase(a.pka, b.pka) : null);
  function tocar(id: string) {
    if (modo !== 'equilibrio') return;
    if (!ac || (ac && ba)) { ac = id; ba = null; } else if (id !== ac) ba = id;
    palpite = null;
  }
  const incl = $derived(eq && palpite !== null ? Math.max(-22, Math.min(22, (eq.favoreceProdutos ? 1 : -1) * Math.min(22, 4 + Math.abs(eq.deltaPka) * 1.5))) : 0);

  // ARIO
  const PARES = dados.pares_ario;
  let p = $state(0);
  const par = $derived(PARES[p]);
  const forte = $derived(por(par.acido_forte));
  const fraco = $derived(por(par.acido_fraco));
  let pH = $state(7);
  let svgN: SVGSVGElement;
  let arrastando = false;
  const yParaPh = (e: PointerEvent) => {
    const m = svgN.getScreenCTM();
    if (!m) return pH;
    const y = new DOMPoint(e.clientX, e.clientY).matrixTransform(m.inverse()).y;
    return Math.max(0, Math.min(14, Math.round(((y - 28) / 5.6 - 8) * 2) / 2));
  };
  const baixo = (e: PointerEvent) => { arrastando = true; svgN.setPointerCapture(e.pointerId); pH = yParaPh(e); };
  const move = (e: PointerEvent) => { if (arrastando) pH = yParaPh(e); };
  const solta = () => (arrastando = false);
  const setas = (e: KeyboardEvent) => {
    const d = e.key === 'ArrowDown' || e.key === 'ArrowRight' ? 0.5 : e.key === 'ArrowUp' || e.key === 'ArrowLeft' ? -0.5 : 0;
    if (d) { e.preventDefault(); pH = Math.max(0, Math.min(14, pH + d)); }
  };
  const ativar = (e: KeyboardEvent, f: () => void) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); f(); } };
  const marcado = (id: string) => (modo === 'equilibrio' ? (id === ac ? 'HA' : id === ba ? 'B⁻' : '') : id === par.acido_forte ? '↑ mais' : id === par.acido_fraco ? '↓ menos' : '');
</script>

<section role="group" class="bal" data-area="estrutura" aria-label={modo === 'ario' ? 'Por que um ácido é mais forte' : 'Balança de pKa'}>
  <svg bind:this={svgN} viewBox="0 0 360 300" role="group" aria-label={descricao} onpointermove={move} onpointerup={solta} onpointercancel={solta}>
    <rect x="2" y="2" width="356" height="296" rx="8" class="palco" />
    <!-- escala vertical de pKa: em cima, ácidos fortes -->
    <line x1="40" y1={Y(-8)} x2="40" y2={Y(38)} class="eixo" />
    {#each [-5, 0, 5, 10, 15, 20, 25, 30, 35] as t}<line x1="34" y1={Y(t)} x2="40" y2={Y(t)} class="eixo" /><text x="30" y={Y(t) + 3} text-anchor="end" class="mini">{t}</text>{/each}
    <text x="10" y="16" class="mini forte">pKa</text>
    <text x="48" y={Y(-8) - 6} class="mini">ácido mais forte ↑</text>
    {#if modo === 'ario' && forte && forte.pka < 15}
      <rect x="40" y={Y(0)} width="118" height={Y(14) - Y(0)} class="faixa" />
      <line x1="36" y1={Y(pH)} x2="160" y2={Y(pH)} class="linha-ph" />
      <text x="162" y={Y(pH) + 3} class="mini forte">pH {n2(pH)}</text>
      <rect x="36" y={Y(pH) - 22.5} width="160" height="45" class="toque" role="slider" tabindex="0" aria-label="Linha de pH: arraste ou use as setas" aria-valuemin={0} aria-valuemax={14} aria-valuenow={pH} aria-valuetext={`pH ${n2(pH)}`} onpointerdown={baixo} onkeydown={setas} />
    {/if}
    {#each ROT as x, i}
      {@const m = marcado(x.id)}
      <circle cx="40" cy={x.yp} r="4" class="ponto" class:on={!!m} />
      <line x1="44" y1={x.yp} x2="58" y2={x.yr} class="guia" />
      <g class:marcada={!!m}>
        <rect x="60" y={x.yr - 7} width="92" height="14" rx="4" class="ficha" />
        <text x="64" y={x.yr + 4} class="mini forte">{x.texto}</text>
        <text x="148" y={x.yr + 4} text-anchor="end" class="mini">{n2(x.pka)}</text>
      </g>
      {#if m}<text x="156" y={x.yr + 4} class="mini forte">{m}</text>{/if}
      {#if modo === 'equilibrio'}
        <!-- toque: metade do vão até cada rótulo vizinho (no máximo 44 px) -->
        {@const topo = Math.max(x.yr - 22.5, i ? (ROT[i - 1].yr + x.yr) / 2 : 0)}
        {@const fim = Math.min(x.yr + 22.5, i < ROT.length - 1 ? (x.yr + ROT[i + 1].yr) / 2 : 300)}
        <rect x="58" y={topo} width="96" height={fim - topo} class="toque" role="button" tabindex="0" aria-label={`${x.texto}, pKa ${n2(x.pka)}${m ? `, marcado como ${m}` : ''}`} onclick={() => tocar(x.id)} onkeydown={(e) => ativar(e, () => tocar(x.id))} />
      {/if}
    {/each}

    {#if modo === 'equilibrio'}
      <!-- balança -->
      <g transform="translate(272 112)">
        <polygon points="0,4 -14,60 14,60" class="suporte" />
        <g style={`transform: rotate(${incl}deg)`} class="braco"><line x1="-70" y1="0" x2="70" y2="0" class="viga" /></g>
        {#each [[-1, a ? a.texto : 'HA', 'reagentes'], [1, b ? b.texto : "HB", "produtos"]] as [s, t1, t2]}
          {@const ex = Number(s) * 62 * Math.cos((incl * Math.PI) / 180)}{@const ey = Number(s) * 62 * Math.sin((incl * Math.PI) / 180)}
          <g style={`transform: translate(${ex}px, ${ey}px)`} class="braco">
            <line x1="0" y1="0" x2="0" y2="22" class="fio" />
            <rect x="-36" y="22" width="72" height="30" rx="4" class="prato" />
            <text x="0" y="35" text-anchor="middle" class="mini forte">{t1}</text>
            <text x="0" y="47" text-anchor="middle" class="mini">{t2}</text>
          </g>
        {/each}
        <circle cx="0" cy="0" r="4" class="pino" />
      </g>
      <text x="272" y="196" text-anchor="middle" class="mini">{a && b ? `${a.texto} + base de ${b.texto}` : 'Toque no ácido e depois na base.'}</text>
      {#if eq && palpite === null}
        <text x="272" y="214" text-anchor="middle" class="mini forte">O equilíbrio favorece…</text>
        {#each [[true, 'Produtos'], [false, 'Reagentes']] as [v, t], j}
          <g><rect x={202 + j * 72} y="222" width="66" height="26" rx="6" class="ficha grande" /><text x={235 + j * 72} y="239" text-anchor="middle" class="mini forte">{t}</text></g>
          <rect x={200 + j * 72} y="214" width="70" height="45" class="toque" role="button" tabindex="0" aria-label={`Prever: ${t}`} onclick={() => (palpite = v as boolean)} onkeydown={(e) => ativar(e, () => (palpite = v as boolean))} />
        {/each}
      {:else if eq}
        <text x="272" y="216" text-anchor="middle" class="mini forte">ΔpKa = {n2(eq.deltaPka)} · Keq = {sci(eq.keq)}</text>
        <text x="272" y="232" text-anchor="middle" class="mini">o próton fica com o ácido mais fraco</text>
      {/if}
    {:else}
      {#each PARES as x, k}
        <g class:marcada={p === k}><rect x="200" y={30 + k * 40} width="152" height="32" rx="6" class="ficha grande" /><text x="276" y={50 + k * 40} text-anchor="middle" class="mini forte">{x.rotulo.replace(' da base conjugada', '').replace(' que carrega a carga', ' com a carga')}</text></g>
        <rect x="198" y={k === 0 ? 22 : 26 + k * 40} width="156" height={k === 0 || k === PARES.length - 1 ? 45 : 40} class="toque" role="button" tabindex="0" aria-label={`Critério: ${x.rotulo}`} aria-pressed={p === k} onclick={() => (p = k)} onkeydown={(e) => ativar(e, () => (p = k))} />
      {/each}
      {#if forte && fraco}
        <text x="276" y="212" text-anchor="middle" class="mini forte">{forte.texto} é {sci(Math.pow(10, fraco.pka - forte.pka))} vezes</text>
        <text x="276" y="226" text-anchor="middle" class="mini forte">mais ácido que {fraco.texto}</text>
      {/if}
      {#if forte && forte.pka < 15}
        <text x="276" y="252" text-anchor="middle" class="mini">Arraste a linha de pH:</text>
        <text x="276" y="266" text-anchor="middle" class="mini forte">{sci(fracaoIonizada(forte.pka, pH) * 100)}% de {forte.texto} como ânion</text>
      {/if}
    {/if}
  </svg>

  <div class="resultado" role="status" aria-live="polite">
    {#if modo === 'equilibrio'}
      {#if !eq}
        <span>Toque num ácido da escala e depois em outro: a base é o ânion desse segundo (B⁻). Valores acima de 16 vêm de escalas fora da água pura.</span>
      {:else if palpite === null}
        <span>{a?.texto} (pKa {n2(a?.pka ?? 0)}) + base de {b?.texto} (pKa do ácido conjugado {n2(b?.pka ?? 0)}). Preveja no desenho.</span>
      {:else}
        <strong>{palpite === eq.favoreceProdutos ? 'Acertou.' : 'Não era isso.'} ΔpKa = {n2(b?.pka ?? 0)} − ({n2(a?.pka ?? 0)}) = {n2(eq.deltaPka)}</strong>
        <span>Keq = 10^ΔpKa = {sci(eq.keq)} · ΔG° = {sci(eq.deltaG0_kJmol)} kJ/mol a 25 °C. O equilíbrio favorece {eq.favoreceProdutos ? 'os produtos' : 'os reagentes'}: o próton vai para o lado do ácido mais fraco.</span>
      {/if}
    {:else}
      <strong>{par.rotulo}</strong>
      {#if forte && fraco}<span>{forte.texto} (pKa {n2(forte.pka)}) é mais ácido que {fraco.texto} (pKa {n2(fraco.pka)}): {n2(Math.abs(fraco.pka - forte.pka))} unidades, ou {sci(Math.pow(10, fraco.pka - forte.pka))} vezes em Ka.</span>{/if}
      <span>{par.explicacao}</span>
    {/if}
  </div>
</section>

<style>
  .bal { display: grid; gap: var(--espaco-3); min-width: 0; }
  svg { width: 100%; height: auto; max-height: 480px; touch-action: none; user-select: none; }
  .palco { fill: var(--area-suave); stroke: var(--area); stroke-width: 2; }
  .eixo { stroke: var(--texto-secundario); stroke-width: 1.5; }
  .guia { stroke: var(--texto-secundario); stroke-width: 1; }
  .ponto { fill: var(--texto-secundario); }
  .ponto.on { fill: var(--area); }
  .faixa { fill: var(--area); opacity: 0.08; }
  .linha-ph { stroke: var(--area); stroke-width: 3; }
  .ficha { fill: var(--fundo); stroke: var(--texto-secundario); stroke-width: 1; }
  .ficha.grande { fill: var(--superficie); stroke-width: 1.5; }
  .marcada .ficha { fill: var(--area-suave); stroke: var(--area); stroke-width: 2.5; }
  .suporte { fill: var(--texto-secundario); opacity: 0.5; }
  .viga { stroke: var(--texto); stroke-width: 4; stroke-linecap: round; }
  .fio { stroke: var(--texto-secundario); stroke-width: 1.5; }
  .prato { fill: var(--fundo); stroke: var(--area); stroke-width: 2; }
  .pino { fill: var(--area); }
  .mini { font-size: 9.5px; fill: var(--texto-secundario); pointer-events: none; }
  .forte { font-weight: 600; fill: var(--texto); }
  .toque { fill: transparent; cursor: pointer; }
  [role='slider'].toque { cursor: ns-resize; }
  .toque:focus-visible { outline: var(--contorno-foco, 2px) solid var(--destaque); outline-offset: -2px; }
  .resultado { display: grid; gap: 4px; padding: var(--espaco-3); border: 2px solid var(--area); background: var(--area-suave); border-radius: var(--raio-md); font-size: var(--tamanho-rotulo); line-height: var(--linha-rotulo); }
  @media (prefers-reduced-motion: no-preference) { .braco { transition: transform 0.6s ease; } }
</style>

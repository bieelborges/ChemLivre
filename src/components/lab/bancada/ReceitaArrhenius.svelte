<script lang="ts">
  // ============================================================
  // ReceitaArrhenius.svelte — a mistura desenhada em duas provetas de 10 mL: arrastar o nível troca reagente por sal,
  // e o total (e a força iônica) não muda.
  // ============================================================
  import { fmt } from '../../../lab/formato';
  import { forcaIonica } from '../../../lab/modelos/cineticaArrhenius';
  import { SIM, type BancadaArrhenius, type Reagente } from '../../../lab/motor/cinetica-arrhenius.svelte';
  let { b, ocupado = false, aoPreparar }: { b: BancadaArrhenius; ocupado?: boolean; aoPreparar: () => void } = $props();
  const TUBOS: { r: Reagente; x: number; letra: string; nome: string; formula: string; sal: string }[] = [
    { r: 'I', x: 62, letra: 'A', nome: 'iodeto de potássio', formula: 'KI', sal: 'KCl' },
    { r: 'S', x: 206, letra: 'B', nome: 'persulfato de potássio', formula: 'K₂S₂O₈', sal: 'K₂SO₄' },
  ];
  const Y0 = 150, PX = 11; // fundo da proveta e pixels por mL
  const y = (v: number) => Y0 - v * PX;
  const de = (r: Reagente) => (r === 'I' ? b.receita.vI : b.receita.vS);
  const agua = $derived(b.receita.enche === 'agua');
  const mu = $derived(forcaIonica(b.receita));
  const V = SIM.V_opcoes_mL;
  let svg: SVGSVGElement;
  let pega = $state<Reagente | null>(null);
  const mL = (ev: PointerEvent) => { const c = svg.getBoundingClientRect(); return (Y0 - ((ev.clientY - c.top) / c.height) * 192) / PX; };
  function tecla(r: Reagente, ev: KeyboardEvent) {
    const d = { ArrowUp: 1, ArrowRight: 1, ArrowDown: -1, ArrowLeft: -1 }[ev.key];
    if (!d) return;
    ev.preventDefault();
    b.dosar(r, V[Math.min(V.length - 1, Math.max(0, V.indexOf(de(r)) + d))]);
  }
</script>

<div class="receita">
  <p><strong>A mistura</strong> · arraste o nível do reagente</p>
  <svg bind:this={svg} viewBox="0 0 300 192" role="group" aria-label="Duas provetas de 10 mL">
    {#each TUBOS as t}
      {@const v = de(t.r)}
      <text class="letra" x={t.x - 52} y="22">{t.letra}</text>
      <rect class={agua ? 'agua' : 'sal'} x={t.x - 24} y={y(10)} width="48" height={(10 - v) * PX} />
      <rect class={`reag ${t.r}`} x={t.x - 24} y={y(v)} width="48" height={v * PX} />
      <path class="vidro" d={`M${t.x - 28},${y(11)} L${t.x - 24},${y(10.7)} V${Y0} H${t.x + 24} V${y(10.7)} L${t.x + 28},${y(11)}`} />
      {#each V as k}<line class="risco" x1={t.x - 24} x2={t.x - 16} y1={y(k)} y2={y(k)} />{/each}
      {#if v < 10}<text class="t" x={t.x + 32} y={y((10 + v) / 2) + 4}>{fmt(10 - v, 1)} {agua ? 'água' : t.sal}</text>{/if}
      <text class="t forte" x={t.x + 32} y={y(v / 2) + 4}>{fmt(v, 1)} {t.formula}</text>
      <!-- svelte-ignore a11y_no_static_element_interactions -->
      <g class="alca" role="slider" tabindex="0" aria-orientation="vertical" aria-label={`Volume de ${t.nome}`} aria-valuemin={V[0]} aria-valuemax={10} aria-valuenow={v} aria-valuetext={`${fmt(v, 1)} mililitros, mais ${fmt(10 - v, 1)} de ${agua ? 'água' : 'sal'}`}
        onkeydown={(ev) => tecla(t.r, ev)}
        onpointerdown={(ev) => { pega = t.r; (ev.currentTarget as SVGGElement).setPointerCapture(ev.pointerId); }}
        onpointermove={(ev) => pega === t.r && b.dosar(t.r, mL(ev))}
        onpointerup={() => (pega = null)} onpointercancel={() => (pega = null)}>
        <rect class="alvo" x={t.x - 34} y={y(v) - 16} width="68" height="32" />
        <line x1={t.x - 30} x2={t.x + 30} y1={y(v)} y2={y(v)} />
        <circle cx={t.x - 30} cy={y(v)} r="7" />
      </g>
      <text class="t" x={t.x} y="166" text-anchor="middle">10 mL</text>
    {/each}
    <text class="t" x="150" y="187" text-anchor="middle">força iônica {fmt(mu, 2)} mol/L</text>
  </svg>
  <div class="linha" role="group" aria-label="Completar com">
    <span class="legenda">Completar com</span>
    <button type="button" class="mini" aria-pressed={!agua} onclick={() => b.completar('sal')}>sal</button>
    <button type="button" class="mini" aria-pressed={agua} onclick={() => b.completar('agua')}>água</button>
  </div>
  <div class="linha" role="group" aria-label="Tiossulfato em B">
    <span class="legenda">Tiossulfato em B</span>
    <button type="button" class="mini" aria-pressed={b.comTio} onclick={() => b.usarTio(true)}>5 mL</button>
    <button type="button" class="mini" aria-pressed={!b.comTio} onclick={() => b.usarTio(false)}>sem</button>
  </div>
  <button type="button" class="botao botao-principal" disabled={ocupado || !!b.corrida || !b.fichasLidas || b.pronto} onclick={aoPreparar}>{b.pronto ? 'Nos béqueres ✓' : 'Pôr nos béqueres'}</button>
</div>

<style>
  .receita { display: grid; gap: var(--espaco-1); justify-items: start; }
  .receita p { margin: 0; }
  svg { display: block; width: 100%; height: auto; user-select: none; -webkit-user-select: none; }
  .linha { display: flex; flex-wrap: wrap; align-items: center; gap: var(--espaco-1); }
  .mini { min-height: var(--altura-toque); padding: 0 var(--espaco-3); border: var(--borda-fina) solid var(--borda); border-radius: var(--raio-pilula); background: var(--superficie); color: var(--texto); font: inherit; font-size: var(--tamanho-rotulo); cursor: pointer; }
  .mini[aria-pressed='true'] { outline: var(--contorno-foco) solid var(--destaque); }
  .t, .letra { fill: var(--texto); font-family: var(--fonte-texto); font-size: 12px; }
  .forte, .letra { font-weight: 600; }
  .letra { font-size: 16px; }
  .vidro { fill: none; stroke: var(--texto-secundario); stroke-width: 1.8; }
  .risco { stroke: var(--texto-secundario); }
  .reag { fill: var(--destaque); opacity: 0.55; }
  .reag.S { fill: var(--aviso); }
  .sal { fill: var(--borda); opacity: 0.8; }
  .agua { fill: var(--destaque-suave); }
  .alca { cursor: ns-resize; touch-action: none; }
  .alca .alvo { fill: transparent; }
  .alca line { stroke: var(--texto); stroke-width: 2.4; }
  .alca circle { fill: var(--superficie); stroke: var(--texto); stroke-width: 2; }
  .alca:focus, .alca:focus-visible { outline: none !important; }
  .alca:focus-visible circle { stroke: var(--destaque); stroke-width: 4; }
</style>

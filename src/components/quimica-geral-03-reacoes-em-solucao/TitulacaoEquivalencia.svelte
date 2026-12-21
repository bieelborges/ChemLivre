<script lang="ts">
  // Cena 6: titulação com NaOH 0,1000 mol/L; compara os mols adicionados com os necessários.
  import dados from '../../data/quimica-geral-03-reacoes-em-solucao.json';
  import FichaSvg from '../visuais/FichaSvg.svelte';
  import { estadoTitulacao } from '../../lib/quimica-geral-03-reacoes-em-solucao';

  let { descricao }: { descricao: string } = $props();
  let id = $state('hcl');
  let v = $state(0);
  const t = $derived(dados.titulacoes.find((x) => x.id === id)!);
  const e = $derived(estadoTitulacao({ cTitulante_mol_L: dados.c_titulante_mol_L, vTitulante_mL: v, cAnalito_mol_L: t.c_analito_mol_L, vAnalito_mL: t.v_analito_mL, coefTitulante: t.coef_titulante, coefAnalito: t.coef_analito }));
  const fmt = (x: number, c = 2) => x.toLocaleString('pt-BR', { minimumFractionDigits: c, maximumFractionDigits: c });
  const pct = $derived(Math.min(100, (e.molsTitulante / e.molsTitulanteNecessarios) * 100));
  const mensagem = $derived(
    e.estado === 'antes' ? `Falta base: ainda há ácido sem reagir (faltam ${fmt(-e.excesso_mol * 1000)} mmol de NaOH).`
    : e.estado === 'equivalencia' ? 'Ponto de equivalência: a base adicionada reage exatamente com todo o ácido.'
    : `Passou: sobram ${fmt(e.excesso_mol * 1000)} mmol de NaOH sem reagir.`,
  );
  const VMAX = 50, Y0 = 30, H = 170; // bureta de 50 mL desenhada de Y0 a Y0+H
  function somar(d: number) { v = Math.max(0, Math.min(VMAX, Math.round((v + d) * 100) / 100)); }
  let svgN: SVGSVGElement;
  let preso = false;
  const yDe = (e: PointerEvent) => { const m = svgN.getScreenCTM(); return m ? new DOMPoint(e.clientX, e.clientY).matrixTransform(m.inverse()).y : 0; };
  const arrastar = (e: PointerEvent) => { if (!preso) return; v = Math.max(0, Math.min(VMAX, Math.round(((yDe(e) - Y0) / H) * VMAX * 10) / 10)); };
  const setas = (ev: KeyboardEvent) => {
    const passo = ev.shiftKey || ev.key.startsWith('Page') ? 1 : 0.1;
    const d = ev.key === 'ArrowDown' || ev.key === 'ArrowRight' || ev.key === 'PageDown' ? passo : ev.key === 'ArrowUp' || ev.key === 'ArrowLeft' || ev.key === 'PageUp' ? -passo : 0;
    if (ev.key === 'Home') { ev.preventDefault(); v = 0; return; }
    if (d) { ev.preventDefault(); somar(d); }
  };
  const ativar = (ev: KeyboardEvent, f: () => void) => { if (ev.key === 'Enter' || ev.key === ' ') { ev.preventDefault(); f(); } };
  const yMen = $derived(Y0 + (v / VMAX) * H);
  const yEq = $derived(Y0 + ((e.molsTitulanteNecessarios / dados.c_titulante_mol_L) * 1000 / VMAX) * H);
</script>

<section role="group" class="tit" data-area="solidos" aria-label="Titulação até o ponto de equivalência">
  <svg bind:this={svgN} viewBox="0 0 340 300" width="100%" role="group" aria-label={descricao} class="fig" onpointermove={arrastar} onpointerup={() => (preso = false)} onpointercancel={() => (preso = false)}>
    <text x="6" y="16" class="rot">no erlenmeyer</text>
    {#each dados.titulacoes as x, k (x.id)}
      <FichaSvg x={6} y={24 + k * 40} w={96} h={32} rotulo={x.analito} sub={`${fmt(x.v_analito_mL, 0)} mL`} aria={x.nome} ativa={id === x.id} onescolher={() => { id = x.id; v = 0; }} />
    {/each}
    <!-- bureta: graduação de 0 (alto) a 50 mL (baixo) -->
    <rect x="150" y={Y0} width="22" height={H} class="vidro" />
    <rect x="151" y={yMen} width="20" height={Y0 + H - yMen} class="base" />
    {#each Array(11) as _, k (k)}
      <line x1="150" y1={Y0 + (k * H) / 10} x2={k % 2 ? 158 : 162} y2={Y0 + (k * H) / 10} class="marca" />
      {#if k % 2 === 0}<text x="146" y={Y0 + (k * H) / 10 + 3} text-anchor="end" class="rot">{k * 5}</text>{/if}
    {/each}
    <line x1="172" y1={yEq} x2="186" y2={yEq} class="eq" /><text x="188" y={yEq + 3} class="rot">eq.</text>
    <path d={`M151 ${yMen} q10 5 20 0`} class="menisco" />
    <rect x="156" y={Y0 + H} width="10" height="14" class="vidro" />
    <rect x="146" y={Y0 + H + 4} width="30" height="7" rx="3" class="torneira" />
    <path d={`M161 ${Y0 + H + 14} v10`} class="vidro" />
    <!-- erlenmeyer -->
    <path d="M150 238 h22 v12 l26 40 h-74 l26 -40 z" class="vidro" />
    <path d="M136 268 h50 l12 22 h-74 z" class:passou={e.estado === 'depois'} class:ok={e.estado === 'equivalencia'} class="analito" />
    <text x="161" y="284" text-anchor="middle" class="rot forte">{t.analito}</text>
    <!-- leitura da bureta -->
    <text x="220" y="70" class="num">{fmt(v)} mL</text>
    <text x="220" y="86" class="rot">NaOH {fmt(dados.c_titulante_mol_L, 4)} mol L⁻¹</text>
    <rect x="220" y="104" width="110" height="12" rx="3" class="trilho" />
    <rect x="220" y="104" width={1.1 * pct} height="12" rx="3" class="cheio" class:ok={e.estado === 'equivalencia'} class:passou={e.estado === 'depois'} />
    <text x="220" y="130" class="rot">{fmt(pct, 0)} % da base necessária</text>
    <text x="220" y="156" class="rot">arraste o menisco ↕</text>
    <text x="220" y="168" class="rot">setas: 0,1 mL · Shift: 1 mL</text>
    <text x="220" y="180" class="rot">torneira: 1 gota (0,05 mL)</text>
    <rect x="140" y={yMen - 16} width="42" height="32" class="toque" role="slider" tabindex="0" aria-label="Volume de NaOH escoado da bureta" aria-valuemin={0} aria-valuemax={VMAX} aria-valuenow={v} aria-valuetext={`${fmt(v)} mL`} onpointerdown={(ev) => { preso = true; svgN.setPointerCapture(ev.pointerId); }} onkeydown={setas} />
    <rect x="136" y={Y0 + H + 1} width="50" height="20" class="toque" role="button" tabindex="0" aria-label="Abrir a torneira por uma gota (0,05 mL)" onclick={() => somar(0.05)} onkeydown={(ev) => ativar(ev, () => somar(0.05))} />
  </svg>
  <div class="resultado" role="status" aria-live="polite">
    <strong>Adicionado: {fmt(v)} mL ({fmt(e.molsTitulante * 1000)} mmol de NaOH; necessários {fmt(e.molsTitulanteNecessarios * 1000)} mmol).</strong>
    <span>{mensagem}</span>
  </div>
</section>

<style>
  .tit { display: grid; gap: var(--espaco-3); min-width: 0; }
  .dado { margin: 0; font-size: var(--tamanho-rotulo); color: var(--texto-secundario); }
.fig { max-width: 36rem; height: auto; touch-action: none; user-select: none; }
  .vidro { fill: var(--superficie); stroke: var(--texto); stroke-width: 1.5; }
  .base { fill: var(--area-suave); }
  .menisco { fill: none; stroke: var(--area); stroke-width: 2.5; }
  .marca { stroke: var(--texto); stroke-width: 1; }
  .eq { stroke: var(--area); stroke-width: 2; stroke-dasharray: 3 2; }
  .torneira { fill: var(--texto-secundario); stroke: var(--texto); stroke-width: 1; }
  .analito { fill: var(--area-suave); stroke: none; }
  .analito.ok { fill: var(--area); fill-opacity: 0.5; }
  .analito.passou { fill: var(--texto-secundario); fill-opacity: 0.5; }
  .trilho { fill: none; stroke: var(--area); stroke-width: 1.5; }
  .cheio { fill: var(--area); fill-opacity: 0.55; }
  .cheio.ok { fill-opacity: 1; }
  .cheio.passou { fill: var(--texto-secundario); fill-opacity: 1; }
  .rot { font-size: 9px; fill: var(--texto-secundario); }
  .forte { font-weight: 600; fill: var(--texto); }
  .num { font-size: 20px; font-weight: 700; fill: var(--texto); }
  .toque { fill: transparent; cursor: pointer; }
  .toque[role='slider'] { cursor: ns-resize; }
  .toque:focus-visible { outline: var(--contorno-foco, 2px) solid var(--destaque); }
  .resultado { display: grid; gap: 4px; padding: var(--espaco-3); border: 2px solid var(--area); background: var(--area-suave); border-radius: var(--raio-md); font-size: var(--tamanho-rotulo); line-height: var(--linha-rotulo); }
</style>

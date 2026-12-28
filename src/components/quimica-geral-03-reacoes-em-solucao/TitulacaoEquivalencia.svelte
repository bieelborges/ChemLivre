<script lang="ts">
  // Cena 6: titulação com NaOH 0,1000 mol/L; compara os mols adicionados com os necessários.
  import dados from '../../data/quimica-geral-03-reacoes-em-solucao.json';
  import FichaSvg from '../visuais/FichaSvg.svelte';
  import VidrariaSvg from '../visuais/VidrariaSvg.svelte';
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
  const VMAX = 50, Y0 = 30, H = 170, ESC = H / 175; // bureta de 50 mL: zero em Y0, 50 mL em Y0+H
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
  <svg bind:this={svgN} viewBox="0 0 340 350" width="100%" role="group" aria-label={descricao} class="fig" onpointermove={arrastar} onpointerup={() => (preso = false)} onpointercancel={() => (preso = false)}>
    <text x="6" y="16" class="rot">no erlenmeyer</text>
    {#each dados.titulacoes as x, k (x.id)}
      <FichaSvg x={6} y={24 + k * 40} w={96} h={32} rotulo={x.analito} sub={`${fmt(x.v_analito_mL, 0)} mL`} aria={x.nome} ativa={id === x.id} onescolher={() => { id = x.id; v = 0; }} />
    {/each}
    <!-- bureta: graduação de 0 (alto) a 50 mL (baixo) -->
    <VidrariaSvg tipo="bureta" x={161} y={Y0 + 242 * ESC} escala={ESC} volume={v} cor="var(--destaque)" opacidade={0.22} numeros numerosEsquerda />
    <line x1="172" y1={yEq} x2="186" y2={yEq} class="eq" /><text x="188" y={yEq + 3} class="rot">eq.</text>
    <!-- erlenmeyer -->
    <VidrariaSvg tipo="erlenmeyer" x={161} y={342} escala={0.35} volume={t.v_analito_mL + v} marcas={false}
      cor={e.estado === 'depois' ? 'var(--texto-secundario)' : 'var(--area)'} opacidade={e.estado === 'antes' ? 0.25 : 0.5} />
    <text x="204" y="330" class="rot forte">{t.analito}</text>
    <text x="204" y="342" class="rot">{fmt(t.v_analito_mL + v)} mL no frasco</text>
    <!-- leitura da bureta -->
    <text x="220" y="70" class="num">{fmt(v)} mL</text>
    <text x="220" y="86" class="rot">NaOH {fmt(dados.c_titulante_mol_L, 4)} mol L⁻¹</text>
    <rect x="220" y="104" width="110" height="12" rx="3" class="trilho" />
    <rect x="220" y="104" width={1.1 * pct} height="12" rx="3" class="cheio" class:ok={e.estado === 'equivalencia'} class:passou={e.estado === 'depois'} />
    <text x="220" y="130" class="rot">{fmt(pct, 0)} % da base necessária</text>
    <text x="220" y="156" class="rot">arraste o menisco ↕</text>
    <text x="220" y="168" class="rot">setas: 0,1 mL · Shift: 1 mL</text>
    <text x="220" y="180" class="rot">torneira: 1 gota (0,05 mL)</text>
    <rect x="139" y={yMen - 22} width="44" height="44" class="toque" role="slider" tabindex="0" aria-label="Volume de NaOH escoado da bureta" aria-valuemin={0} aria-valuemax={VMAX} aria-valuenow={v} aria-valuetext={`${fmt(v)} mL`} onpointerdown={(ev) => { preso = true; svgN.setPointerCapture(ev.pointerId); }} onkeydown={setas} />
    <rect x="136" y={Y0 + H + 23} width="60" height="44" class="toque" role="button" tabindex="0" aria-label="Abrir a torneira por uma gota (0,05 mL)" onclick={() => somar(0.05)} onkeydown={(ev) => ativar(ev, () => somar(0.05))} />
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
  .eq { stroke: var(--area); stroke-width: 2; stroke-dasharray: 3 2; }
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

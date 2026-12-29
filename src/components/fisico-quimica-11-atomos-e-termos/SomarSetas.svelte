<script lang="ts">
  // Âncora: somar os momentos de dois elétrons p. As setas só travam em alguns ângulos, e cada par de travas é um termo.
  import '../figura-viva/estilo.css';
  import Alca from '../figura-viva/Alca.svelte';
  import { lim } from '../figura-viva/gesto';
  import { angulo, comprimento, LETRAS, serie } from '../../lib/fisico-quimica-11-atomos-e-termos';
  let { descricao }: { descricao: string } = $props();
  const LS = serie(1, 1), SS = serie(0.5, 0.5), OL = { x: 88, y: 178 }, OS = { x: 268, y: 178 }, KL = 47, KS = 62, P = [2, 1, 0].flatMap((L) => [3, 1].map((m) => ({ L, m, id: `${m}${LETRAS[L]}` })));
  let iL = $state(1), iS = $state(1), viu = $state<string[]>(['1P']);
  const L = $derived(LS[iL]), S = $derived(SS[iS]), id = $derived(`${2 * S + 1}${LETRAS[L]}`), J = $derived(serie(L, S));
  const poe = () => { const k = `${2 * SS[iS] + 1}${LETRAS[LS[iL]]}`; if (!viu.includes(k)) viu = [...viu, k]; };
  // primeira seta para cima; a segunda gira na ponta dela
  const seta = (o: { x: number; y: number }, a: number, k: number, g: number) => { const l = comprimento(a) * k, m = { x: o.x, y: o.y - l }, r = (g * Math.PI) / 180; return { m, p: { x: m.x + l * Math.sin(r), y: m.y - l * Math.cos(r) } }; };
  const vL = $derived(seta(OL, 1, KL, angulo(1, 1, L))), vS = $derived(seta(OS, 0.5, KS, angulo(0.5, 0.5, S)));
  const perto = (s: { m: { x: number; y: number } }, p: { x: number; y: number }, a: number, op: number[]) => { const g = (Math.abs(Math.atan2(p.x - s.m.x, s.m.y - p.y)) * 180) / Math.PI; let b = 0; op.forEach((c, i) => { if (Math.abs(angulo(a, a, c) - g) < Math.abs(angulo(a, a, op[b]) - g)) b = i; }); return b; };
</script>

{#snippet arrow(a: { x: number; y: number }, b: { x: number; y: number }, c: string)}{@const g = (Math.atan2(b.y - a.y, b.x - a.x) * 180) / Math.PI}{#if Math.hypot(b.x - a.x, b.y - a.y) > 4}<path d={`M ${a.x} ${a.y} L ${b.x} ${b.y}`} class={'v ' + c} /><path d="M 0 0 L -13 -7 V 7 Z" class={'p ' + c} transform={`translate(${b.x} ${b.y}) rotate(${g})`} />{/if}{/snippet}
<section role="group" class="bloco fv" data-area="estrutura" aria-label="Somar setas">
  <svg viewBox="0 0 360 330" class="cena-svg" role="group" aria-label={descricao}>
    <text x="88" y="20" text-anchor="middle" class="rot-b">giro na órbita</text><text x="268" y="20" text-anchor="middle" class="rot-b">spin</text>
    {#each LS as c (c)}{@const q = seta(OL, 1, KL, angulo(1, 1, c)).p}<circle cx={q.x} cy={q.y} r="6" class="lugar" />{/each}{#each SS as c (c)}{@const q = seta(OS, 0.5, KS, angulo(0.5, 0.5, c)).p}<circle cx={q.x} cy={q.y} r="6" class="lugar" />{/each}
    {@render arrow(OL, vL.p, 'tot')}{@render arrow(OS, vS.p, 'tot')}{@render arrow(OL, vL.m, 'a')}{@render arrow(vL.m, vL.p, 'b')}{@render arrow(OS, vS.m, 'a')}{@render arrow(vS.m, vS.p, 'b')}{#if !L}<circle cx={OL.x} cy={OL.y} r="5" class="p tot" />{/if}{#if !S}<circle cx={OS.x} cy={OS.y} r="5" class="p tot" />{/if}
    <text x="88" y="206" text-anchor="middle" class="rot">L = {L}</text><text x="268" y="206" text-anchor="middle" class="rot">S = {S}</text>
    <text x="180" y="212" text-anchor="middle" class="termo"><tspan font-size="18" dy="-14">{2 * S + 1}</tspan><tspan dy="14">{LETRAS[L]}</tspan></text>
    <!-- gavetas -->
    {#each P as t, i (t.id)}<rect x={8 + i * 58} y="230" width="54" height="40" rx="7" class="gav" class:tem={viu.includes(t.id)} class:eu={t.id === id} />{#if viu.includes(t.id)}<text x={35 + i * 58} y="256" text-anchor="middle" class="rot-b"><tspan font-size="9" dy="-5">{t.m}</tspan><tspan dy="5">{LETRAS[t.L]}</tspan></text>{/if}{/each}
    <text x="180" y="296" text-anchor="middle" class="rot-b">J pode ser {J.join(', ')}</text><text x="180" y="318" text-anchor="middle" class="rot">cada J é um nível de energia</text>
    <g transform={`translate(${vL.p.x} ${vL.p.y})`}><circle r="12" class="pega" /></g><Alca x={vL.p.x} y={vL.p.y} rotulo="Giro na órbita do segundo elétron" min={0} max={2} valor={2 - iL} texto={`L igual a ${L}, termo ${id}`} aomover={(p) => { iL = perto(vL, p, 1, LS); poe(); }} aoseta={(d) => { iL = lim(iL - d, 0, 2); poe(); }} /><g transform={`translate(${vS.p.x} ${vS.p.y})`}><circle r="12" class="pega" /></g><Alca x={vS.p.x} y={vS.p.y} rotulo="Spin do segundo elétron" min={0} max={1} valor={1 - iS} texto={`S igual a ${S}, termo ${id}`} aomover={(p) => { iS = perto(vS, p, 0.5, SS); poe(); }} aoseta={(d) => { iS = lim(iS - d, 0, 1); poe(); }} />
  </svg>
  <p class="msg" role="status" aria-live="polite">
    {#if viu.length === 6}As seis gavetas cheias: tudo o que dois elétrons p, em camadas diferentes, podem formar. O de menor energia tem o maior S.
    {:else}{L === 2 ? 'Giros quase a favor: letra D.' : L === 1 ? 'Giros meio atravessados: letra P.' : 'Giros opostos se anulam: letra S.'} {S ? 'Spins paralelos: tripleto, índice 3.' : 'Spins opostos: singleto, índice 1.'} {viu.length === 5 ? 'Falta uma gaveta.' : `Faltam ${6 - viu.length} gavetas.`}{/if}
  </p>
</section>

<style>
  .v { fill: none; stroke-width: 5; stroke-linecap: round; } .v.a, .v.b { stroke: var(--redox); } .v.b { stroke: var(--destaque); } .v.tot { stroke: var(--aviso); stroke-width: 9; opacity: 0.55; } .p.a { fill: var(--redox); } .p.b { fill: var(--destaque); } .p.tot { fill: var(--aviso); } .termo { font-size: 38px; font-weight: 800; fill: var(--texto); } .pega { fill: var(--destaque); fill-opacity: 0.25; stroke: var(--destaque); stroke-width: 2.4; } .gav { fill: none; stroke: var(--texto-secundario); stroke-dasharray: 4 4; stroke-width: 1.4; } .gav.tem { fill: var(--superficie); stroke-dasharray: none; } .gav.eu { fill: var(--destaque-suave); stroke: var(--destaque); stroke-width: 2.6; }
</style>

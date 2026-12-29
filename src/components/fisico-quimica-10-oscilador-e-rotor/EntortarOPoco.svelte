<script lang="ts">
  // Cena 2: puxar a parede direita da parábola até a curva real do HCl: os degraus se apertam e a ligação pode romper.
  import '../figura-viva/estilo.css';
  import Alca from '../figura-viva/Alca.svelte';
  import { lim } from '../figura-viva/gesto';
  import { De, nivelMorse, potencial } from '../../lib/fisico-quimica-10-oscilador-e-rotor';
  let { descricao }: { descricao: string } = $props();
  let q = $state(0), foi = $state(false);
  const X = (p: number) => 78 + p * 1.02, Y = (e: number) => 292 - (e / 46000) * 262, XM = 250;
  const pts = $derived(Array.from({ length: 141 }, (_, i) => -52 + i * 2.3).map((p) => ({ p, e: potencial(p, q) })).filter((a) => a.e < 47000 && a.p <= XM));
  // níveis abaixo do topo: v até o máximo de Morse, ou até o alto do desenho
  const niv = $derived.by(() => { const r: { e: number; a: number; b: number }[] = []; for (let v = 0; v < 24; v++) { const e = nivelMorse(v, q); if (e > 45000 || (q > 0 && (r.length ? e <= r[r.length - 1].e : false)) || (q > 0.02 && e >= De / q)) break; const d = pts.filter((s) => s.e <= e); if (!d.length) break; r.push({ e, a: d[0].p, b: Math.min(XM, d[d.length - 1].p) }); } return r; });
  const fim = $derived(pts[pts.length - 1]), hx = $derived(X(Math.min(fim.p, XM))), hy = $derived(Y(fim.e));
  const muda = (v: number) => { q = lim(v, 0, 1); if (q > 0.96) { q = 1; foi = true; } };
</script>

<section role="group" class="bloco fv" data-area="estrutura" aria-label="Entortar o poço">
  <svg viewBox="0 0 360 330" class="cena-svg" role="group" aria-label={descricao}>
    <path d="M 16 292 H 346" class="eixo" /><text x="346" y="312" text-anchor="end" class="rot">distância H–Cl</text><text x="10" y="18" class="rot">energia</text>
    {#each niv as n, i (i)}<path d={`M ${X(n.a)} ${Y(n.e)} H ${X(n.b)}`} class="niv" />{/each}
    <polyline points={pts.map((a) => `${X(a.p)},${Y(a.e)}`).join(' ')} class="curva-e gros" />
    {#if q === 1}<path d={`M 120 ${Y(De)} H 346`} class="guia-c" /><text x="346" y={Y(De) - 24} text-anchor="end" class="rot-b">H + Cl separados</text>{/if}
    <circle cx={hx} cy={hy} r="12" class="alca" />
    <Alca x={hx} y={hy} w={60} h={60} rotulo="Parede direita do poço" min={0} max={100} valor={Math.round(q * 100)} texto={q === 1 ? 'curva real do HCl' : q === 0 ? 'parábola' : 'entre a parábola e a curva real'} cursor="ew-resize" aomover={(p) => muda(q + (p.x - hx) / 170)} aoseta={(d) => muda(q + d * 0.1)} />
    <text x="78" y="312" text-anchor="middle" class="rot">127 pm</text>
  </svg>
  <p class="msg" role="status" aria-live="polite">
    {#if q === 1}Esta é a curva do HCl. Os degraus encolhem até acabar, e no alto o poço se abre: com 428 kJ/mol, a ligação rompe.
    {:else if q > 0}A parede cedeu. Repare nos degraus de cima: já não são iguais. Continue puxando.
    {:else}{foi ? 'De volta à mola ideal.' : 'Uma mola perfeita: degraus iguais e paredes que sobem sem fim.'} Com ela, a ligação nunca romperia. Puxe a parede direita para fora.{/if}
  </p>
</section>

<style>
  .gros { stroke-width: 3.4; } .niv { stroke: var(--acidos); stroke-width: 1.8; }
</style>

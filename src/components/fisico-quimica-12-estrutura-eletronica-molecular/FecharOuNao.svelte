<script lang="ts">
  // Cena 6: dobrar uma cadeia até fechar o anel e ver os níveis de Hückel se moverem.
  import '../figura-viva/estilo.css';
  import Alca from '../figura-viva/Alca.svelte';
  import { lim } from '../figura-viva/gesto';
  import { ganho, niveis } from '../../lib/fisico-quimica-12-estrutura-eletronica-molecular';
  let { descricao }: { descricao: string } = $props();
  let n = $state(4), t = $state(0), viu4 = $state(false);
  const forma = (n: number, t: number) => { const L = n === 4 ? 48 : 36, f = (t * 2 * Math.PI) / n; let x = 0, y = 0, h = (-f * (n - 2)) / 2; const p = [{ x, y }]; for (let i = 1; i < n; i++) { x += L * Math.cos(h); y += L * Math.sin(h); h += f; p.push({ x, y }); } const mx = p.reduce((s, q) => s + q.x, 0) / n, my = p.reduce((s, q) => s + q.y, 0) / n; return p.map((q) => ({ x: 124 + q.x - mx, y: 124 + q.y - my })); };
  const P = $derived(forma(n, t)), u = $derived(P[n - 1]), L = $derived(n === 4 ? 48 : 36);
  // a ligação entre as pontas enfraquece com a distância
  const fecho = $derived(Math.max(0, (Math.exp(-1.8 * (Math.hypot(u.x - P[0].x, u.y - P[0].y) / L - 1)) - Math.exp(-1.8 * (n - 2))) / (1 - Math.exp(-1.8 * (n - 2))))), nv = $derived(niveis(n, fecho)), g = $derived(Math.max(0, Math.round(ganho(n, fecho)))), Y = (x: number) => 124 + x * 44;
  const desloc = $derived(nv.map((x, i) => (nv.some((z, j) => j < i && Math.abs(z - x) < 0.12) ? 1 : nv.some((z, j) => j > i && Math.abs(z - x) < 0.12) ? -1 : 0)));
  function puxa(p: { x: number; y: number }) { let m = 1e9, b = t; for (let i = 0; i <= 20; i++) { const q = forma(n, i / 20)[n - 1], d = Math.hypot(q.x - p.x, q.y - p.y); if (d < m) { m = d; b = i / 20; } } poe(b); }
  const poe = (v: number) => { t = lim(Math.round(v * 20) / 20, 0, 1); if (n === 4 && t === 1) viu4 = true; };
</script>

<section role="group" class="bloco fv" data-area="estrutura" aria-label="Fechar ou não fechar">
  <svg viewBox="0 0 360 312" class="cena-svg" role="group" aria-label={descricao}>
    <polyline points={P.map((p) => `${p.x},${p.y}`).join(' ')} class="lig" />{#if t > 0.5}<path d={`M ${P[0].x} ${P[0].y} L ${u.x} ${u.y}`} class="lig" stroke-opacity={fecho} />{/if}
    {#each P as p, i (i)}<circle cx={p.x} cy={p.y} r="17" class="p" />{/each}{#each P as p, i (i)}<circle cx={p.x} cy={p.y} r="8" class="c" class:pega={i === n - 1} />{/each}
    <path d="M 254 228 V 26 l -5 9 m 5 -9 l 5 9" class="eixo" /><text x="254" y="18" text-anchor="middle" class="rot">energia</text><path d={`M 262 ${Y(0)} H 352`} class="guia-c" />
    {#each nv as x, i (i)}{@const cx = 307 + desloc[i] * 22}<path d={`M ${cx - 18} ${Y(x)} h 36`} class="niv" class:ch={i < n / 2} />{#if i < n / 2}{#if n === 4 && t === 1 && i > 0}<circle {cx} cy={Y(x) - 8} r="5" class="el" />{:else}<circle cx={cx - 7} cy={Y(x) - 8} r="5" class="el" /><circle cx={cx + 7} cy={Y(x) - 8} r="5" class="el" />{/if}{:else if n === 4 && t === 1 && i === 2}<circle {cx} cy={Y(x) - 8} r="5" class="el" />{/if}{/each}
    <text x="20" y="262" class="rot">ganho por espalhar elétrons</text><text x="350" y="262" text-anchor="end" class="rot-b">{g} kJ/mol</text><rect x="20" y="272" width="330" height="16" rx="8" class="ca" /><rect x="20" y="272" width={(Math.min(g, 460) / 460) * 330} height="16" rx="8" class="ba" />
    <Alca x={u.x} y={u.y} w={56} h={56} rotulo="Ponta da cadeia" min={0} max={20} valor={Math.round(t * 20)} texto={t === 1 ? 'anel fechado' : `${Math.round(t * 100)}% dobrada`} aomover={puxa} aoseta={(d) => poe(t + d * 0.05)} />
  </svg>
  <p class="msg" role="status" aria-live="polite">
    {#if n === 4 && t === 1}Fechou e perdeu tudo: ganho zero, com dois elétrons sozinhos em níveis iguais. O ciclobutadieno é instável. E com seis carbonos?
    {:else if t === 1}460 kJ/mol! No anel de seis, os seis elétrons enchem justo os três níveis que desceram. É o benzeno.
    {:else if t > 0}Dobrando {Math.round(t * 100)}%: as pontas começam a se sentir. Olhe os níveis.
    {:else if n === 6}Cadeia de seis, com {g} kJ/mol. Aposte antes de fechar: ganha ou perde?
    {:else}Quatro carbonos em fila ganham cerca de 110 kJ/mol sobre duas duplas separadas. Puxe a ponta e feche o anel. Melhora?{/if}
  </p>
  {#if viu4}<button type="button" class="recomecar" onclick={() => { n = n === 4 ? 6 : 4; t = 0; }}>{n === 4 ? 'Com seis carbonos' : 'Voltar aos quatro'}</button>{/if}
</section>

<style>
  .p { fill: var(--destaque); fill-opacity: 0.25; } .c { fill: var(--superficie); stroke: var(--texto); stroke-width: 2.4; } .c.pega { fill: var(--destaque); stroke: var(--destaque); } .niv { stroke: var(--texto-secundario); stroke-width: 3; } .niv.ch { stroke: var(--texto); stroke-width: 4; } .el { fill: var(--acidos); } .ca { fill: none; stroke: var(--borda); stroke-width: 1.5; } .ba { fill: var(--acidos); }
</style>

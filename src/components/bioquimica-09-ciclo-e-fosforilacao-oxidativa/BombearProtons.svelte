<script lang="ts">
  // Cena 3: puxar um par de elétrons do NADH ou do succinato até o O₂ e contar os prótons bombeados.
  import '../figura-viva/estilo.css';
  import Alca from '../figura-viva/Alca.svelte';
  import { lim } from '../figura-viva/gesto';
  import { atpPor, dados } from '../../lib/bioquimica-09-ciclo-e-fosforilacao-oxidativa';
  let { descricao }: { descricao: string } = $props();
  const C = dados.cadeia, meio = [{ x: 128, y: 178, n: 'Q' }, { x: 178, y: 178, n: 'Complexo III', h: C.III }, { x: 228, y: 134, n: 'citocromo c' }, { x: 278, y: 178, n: 'Complexo IV', h: C.IV }, { x: 326, y: 262, n: 'O₂' }];
  type P = { x: number; y: number; n: string; h?: number };
  const V: { id: string; cor: string; p: P[] }[] = [{ id: 'NADH', cor: 'n', p: [{ x: 32, y: 262, n: 'NADH' }, { x: 60, y: 178, n: 'Complexo I', h: C.I }, ...meio] }, { id: 'succinato', cor: 's', p: [{ x: 108, y: 262, n: 'succinato' }, { x: 104, y: 214, n: 'Complexo II' }, ...meio] }];
  let k = $state([0, 0]), u = $state(-1);
  const h = (v: number) => V[v].p.slice(0, k[v] + 1).reduce((s, q) => s + (q.h ?? 0), 0);
  const H = $derived([h(0), h(1)]);
  function move(v: number, q: { x: number; y: number }) { u = v; const p = V[v].p, d = (i: number) => (p[i] ? Math.hypot(p[i].x - q.x, p[i].y - q.y) : 1e9); let i = k[v]; while (d(i + 1) < d(i)) i++; while (d(i - 1) < d(i)) i--; k[v] = i; }
  const n1 = (x: number) => String(x).replace('.', ',');
</script>

<section role="group" class="bloco fv" data-area="acidos" aria-label="Bombear prótons">
  <svg viewBox="0 0 360 330" class="cena-svg" role="group" aria-label={descricao}>
    <rect x="0" y="150" width="360" height="56" class="mem" /><text x="8" y="24" class="rot">lado de fora</text><text x="352" y="322" text-anchor="end" class="rot">matriz</text>
    <rect x="38" y="138" width="44" height="82" rx="14" class="cx" /><text x="60" y="236" text-anchor="middle" class="bola-t">I</text><rect x="88" y="196" width="32" height="34" rx="10" class="cx" /><text x="84" y="246" text-anchor="end" class="bola-t">{''}</text><text x="128" y="220" class="bola-t">II</text><circle cx="128" cy="178" r="11" class="mv" /><text x="128" y="160" text-anchor="middle" class="bola-t">Q</text><rect x="156" y="138" width="44" height="82" rx="14" class="cx" /><text x="178" y="236" text-anchor="middle" class="bola-t">III</text><circle cx="228" cy="134" r="12" class="mv" /><text x="228" y="116" text-anchor="middle" class="bola-t">cit c</text><rect x="256" y="138" width="44" height="82" rx="14" class="cx" /><text x="278" y="236" text-anchor="middle" class="bola-t">IV</text>
    <circle cx="326" cy="262" r="17" class="ox" /><text x="326" y="267" text-anchor="middle" class="bola-t">O₂</text>
    {#each V as v, i (v.id)}{#each Array.from({ length: H[i] }) as _, j (j)}<circle cx={96 + j * 15} cy={44 + i * 28} r="6.4" class={'pro ' + v.cor} />{/each}<text x="88" y={49 + i * 28} text-anchor="end" class="rot">{v.id}</text><text x="352" y={49 + i * 28} text-anchor="end" class="rot-b">{H[i]} H⁺</text>{#if k[i]}<polyline points={v.p.slice(0, k[i] + 1).map((q) => `${q.x},${q.y + i * 5}`).join(' ')} class={'rastro ' + v.cor} />{/if}{/each}
    {#each V as v, i (v.id)}{@const q = v.p[k[i]]}<circle cx={q.x} cy={q.y + i * 5} r="13" class={'par ' + v.cor} /><text x={q.x} y={q.y + i * 5 + 4} text-anchor="middle" class="bola-t">2e⁻</text>{#if !k[i]}<text x={q.x} y={q.y + 32} text-anchor="middle" class="rot">{v.id}</text>{/if}<Alca x={q.x} y={q.y + i * 5} w={50} h={50} rotulo={`Elétrons do ${v.id}`} min={0} max={6} valor={k[i]} texto={`em ${q.n}, ${H[i]} prótons bombeados`} aomover={(p) => move(i, p)} aoseta={(d) => { u = i; k[i] = lim(k[i] + d, 0, 6); }} />{/each}
  </svg>
  <p class="msg" role="status" aria-live="polite">
    {#if k[0] === 6 && k[1] === 6}NADH: 10 H⁺. Succinato: 6 H⁺, porque entrou depois da primeira bomba. A 4 H⁺ por ATP, dá {n1(atpPor(10))} contra {n1(atpPor(6))}.
    {:else if u >= 0 && k[u] === 6}Chegaram ao O₂, que vira água. O caminho bombeou {H[u]} H⁺. Agora puxe os elétrons do {V[1 - u].id}: mais ou menos?
    {:else if u >= 0 && k[u]}{V[u].p[k[u]].n}: {V[u].p[k[u]].h ? `mais ${V[u].p[k[u]].h} H⁺ para fora.` : 'passagem, sem bombear.'} Total de {H[u]}.
    {:else}Puxe os elétrons do NADH até o O₂. Cada bomba no caminho joga prótons para fora. Quantos?{/if}
  </p>
</section>

<style>
  .mem { fill: var(--borda); opacity: 0.45; } .cx { fill: var(--superficie); stroke: var(--texto-secundario); stroke-width: 2.2; } .mv { fill: var(--superficie); stroke: var(--texto); stroke-width: 2; } .ox { fill: var(--erro-suave); stroke: var(--erro); stroke-width: 2.2; } .pro { stroke: var(--superficie); stroke-width: 1; } .pro.n { fill: var(--destaque); } .pro.s { fill: var(--aviso); } .par { stroke-width: 2.6; } .par.n { fill: var(--destaque-suave); stroke: var(--destaque); } .par.s { fill: var(--aviso-suave); stroke: var(--aviso); } .rastro { fill: none; stroke-width: 3; stroke-dasharray: 5 4; } .rastro.n { stroke: var(--destaque); } .rastro.s { stroke: var(--aviso); }
</style>

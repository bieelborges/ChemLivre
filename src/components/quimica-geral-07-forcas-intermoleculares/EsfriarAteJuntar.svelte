<script lang="ts">
  // Âncora: seis gases esfriam juntos; cada um vira líquido na sua temperatura. A nuvem maior e mais mole gruda antes.
  import '../figura-viva/estilo.css';
  import Alca from '../figura-viva/Alca.svelte';
  import Peca from '../figura-viva/Peca.svelte';
  import { animar } from '../figura-viva/animar';
  import { lim } from '../figura-viva/gesto';
  import { dados, K } from '../../lib/quimica-geral-07-forcas-intermoleculares';
  let { descricao }: { descricao: string } = $props();
  const G = dados.gases.itens, R = [5, 6, 8, 9.5, 11, 8], T0 = 300, X = (k: number) => 36 + k * 57.6;
  let T = $state(300), min = $state(300), aposta = $state<number | null>(null);
  const liq = (k: number) => T <= K(G[k].pe_C), ja = $derived(G.map((g, k) => ({ k, t: K(g.pe_C) })).filter((g) => min <= g.t).sort((a, b) => b.t - a.t));
  const N = 5, sem = (k: number, i: number, j: number) => { const v = Math.sin(k * 71.3 + i * 13.7 + j * 5.1) * 9999; return v - Math.floor(v); };
  let at = $state(G.map((_, k) => Array.from({ length: N }, (_, i) => ({ x: (sem(k, i, 1) - 0.5) * 24, y: 34 + sem(k, i, 2) * 120, a: sem(k, i, 3) * 6.28, b: sem(k, i, 4) * 6.28 }))));
  let relogio = $state(0);
  $effect(() => animar((dt) => {
    relogio += dt;
    for (let k = 0; k < 6; k++) for (const p of at[k]) {
      const v = 26 + 0.36 * T, m = 21 - R[k]; if (liq(k)) continue;
      p.x += Math.cos(p.a) * v * dt; p.y += Math.sin(p.a) * v * dt;
      if (p.x < -m || p.x > m) { p.a = Math.PI - p.a; p.x = lim(p.x, -m, m); }
      if (p.y < 30 + R[k] || p.y > 178 - R[k]) { p.a = -p.a; p.y = lim(p.y, 30 + R[k], 178 - R[k]); }
    }
  }));
  const lugar = (k: number, i: number) => { const r = R[k], l = Math.floor(i / 2), c = i % 2 ? 1 : -1; return i === 4 ? { x: 0, y: 178 - r - 3.3 * r } : { x: c * r * 0.95, y: 178 - r - l * 1.75 * r }; };
  const muda = (t: number) => { T = lim(t, 2, T0); min = Math.min(min, T); };
  const tx = $derived(24 + (T / T0) * 312), nome = (k: number) => G[k].id;
</script>

<section role="group" class="bloco fv" data-area="solidos" aria-label="Esfriar até juntar">
  <svg viewBox="0 0 360 326" class="cena-svg" role="group" aria-label={descricao}>
    {#each G as g, k (g.id)}
      <rect x={X(k) - 24} y="28" width="48" height="152" rx="7" class="tubo" class:liq={liq(k)} />
      {#each at[k] as p, i (i)}{@const q = liq(k) ? lugar(k, i) : p}{@const d = Math.sin(relogio * 5 + p.b) * R[k] * 0.22}
        <g style={`transform: translate(${X(k) + q.x}px, ${q.y}px)`} class:cai={liq(k)}>
          {#if g.id === 'HCl'}<circle r={R[k]} class="nuvem" /><circle cx={R[k] * 0.8 * Math.cos(p.b)} cy={R[k] * 0.8 * Math.sin(p.b)} r="4" class="h" />
          {:else}<ellipse cx={d} rx={R[k] + Math.abs(d) * 0.4} ry={R[k] - Math.abs(d) * 0.3} class="nuvem" /><circle r="1.8" class="nuc" />{/if}
        </g>{/each}
      <text x={X(k)} y="198" text-anchor="middle" class="rot-b">{g.id}</text><text x={X(k)} y="214" text-anchor="middle" class="rot">{g.eletrons} e⁻</text>
      {#if min <= K(g.pe_C)}<text x={X(k)} y="20" text-anchor="middle" class="rot-b">{Math.round(K(g.pe_C))} K</text>{/if}
    {/each}
    <rect x="24" y="284" width="312" height="8" rx="4" class="trilho" /><rect x="24" y="284" width={tx - 24} height="8" rx="4" class="quente" />
    <circle cx={tx} cy="288" r="9" class="alca" /><text x="24" y="316" class="rot">0 K</text><text x="336" y="316" text-anchor="end" class="rot">300 K</text><text x={lim(tx, 44, 316)} y="273" text-anchor="middle" class="rot-b">{Math.round(T)} K</text>
    <Alca x={tx} y={288} w={48} h={44} rotulo="Temperatura dos seis tubos" min={2} max={T0} valor={Math.round(T)} texto={`${Math.round(T)} kelvin`} cursor="ew-resize" aomover={(p) => muda(((p.x - 24) / 312) * T0)} aoseta={(d) => muda(T + d * 6)} />
    {#if min > 200}<Peca casa={aposta === null ? { x: 180, y: 246 } : { x: X(aposta), y: 164 }} w={96} h={44} raio={60} alvos={G.map((g, k) => ({ id: String(k), x: X(k), y: 164, nome: g.id }))} rotulo="Aposta: quem vira líquido primeiro" aoencaixar={(q) => (aposta = +q)}><rect x={aposta === null ? -44 : -23} y="-12" width={aposta === null ? 88 : 46} height="24" rx="12" class="etiq-c" /><text y="4" text-anchor="middle" class="bola-t">{aposta === null ? 'o primeiro' : 'aposta'}</text></Peca>{/if}
  </svg>
  <p class="msg" role="status" aria-live="polite">
    {#if min <= 5}Até o hélio cedeu, a 4 K. Se não houvesse atração nenhuma, ele seria gás até o zero absoluto.
    {:else if ja.length >= 4}{nome(ja[ja.length - 1].k)} também. Entre os gases nobres, a ordem segue o tamanho da nuvem de elétrons. Continue até o hélio.
    {:else if ja.length}{aposta !== null && ja.length === 1 ? (aposta === ja[0].k ? 'Você acertou: ' : `Você apostou em ${nome(aposta)}, mas `) : ''}{ja.map((j) => nome(j.k)).join(', depois ')} {ja.length === 1 ? 'virou líquido. HCl e Ar têm 18 elétrons, mas o HCl também tem polos fixos.' : 'viraram líquido. Falta quem tem a nuvem menor.'}
    {:else}Seis gases a {Math.round(T)} K. Leve a aposta ao que você acha que vai virar líquido primeiro e esfrie.{/if}
  </p>
</section>

<style>
  .tubo { fill: none; stroke: var(--texto-secundario); stroke-width: 1.8; } .tubo.liq { fill: var(--destaque-suave); }
  .nuvem { fill: var(--redox-suave); stroke: var(--redox); stroke-width: 1.5; } .nuc { fill: var(--texto); } .h { fill: var(--superficie); stroke: var(--texto); stroke-width: 1.2; } .cai { transition: transform 0.5s ease-in; }
  .trilho { fill: var(--superficie); stroke: var(--texto-secundario); stroke-width: 1.2; } .quente { fill: var(--erro); }
  @media (prefers-reduced-motion: reduce) { .cai { transition: none; } }
</style>

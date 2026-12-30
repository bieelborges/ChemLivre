<script lang="ts">
  // Cena 3: quatro cadeias apolares. A água da casca fica presa em gaiola; onde duas cadeias se encostam, ela se solta.
  import '../figura-viva/estilo.css';
  import Alca from '../figura-viva/Alca.svelte';
  import { lim, semMovimento } from '../figura-viva/gesto';
  import { animar } from '../figura-viva/animar';
  import { aguasPresas, distSegmento, CASCA, ML, RAIO, POR_CADEIA } from '../../lib/bioquimica-01-figuras';
  let { descricao }: { descricao: string } = $props();
  const CASA = [{ x: 82, y: 50 }, { x: 278, y: 56 }, { x: 84, y: 178 }, { x: 276, y: 174 }], W = 360, H = 236, TOTAL = 4 * POR_CADEIA;
  let cs = $state(CASA.map((c) => ({ ...c }))), melhor = $state(0);
  const lug = $derived(aguasPresas(cs)), soltas = $derived(lug.filter((p) => !p).length);
  $effect(() => { if (soltas > melhor) melhor = soltas; });
  const sorte = (i: number) => ({ x: 20 + ((i * 0.6180339) % 1) * (W - 40), y: 16 + ((i * 0.7548777) % 1) * (H - 32) });
  let ag = $state.raw(aguasPresas(CASA).map((p, i) => ({ ...(p ?? sorte(i)), g: i * 40, vx: Math.cos(i * 2.4) * 42, vy: Math.sin(i * 2.4) * 42 })));
  const centro = (i: number) => cs[Math.floor(i / POR_CADEIA)];
  const giro = (i: number, p: { x: number; y: number }) => { const c = centro(i); return (Math.atan2(p.y - c.y, p.x - lim(p.x, c.x - ML, c.x + ML)) * 180) / Math.PI + 90; };
  function passo(dt: number) {
    const k = Math.min(1, dt * 9);
    ag = ag.map((a, i) => {
      const p = lug[i];
      if (p) { const dg = ((((giro(i, p) - a.g) % 360) + 540) % 360) - 180; return { ...a, x: a.x + (p.x - a.x) * k, y: a.y + (p.y - a.y) * k, g: a.g + dg * k }; }
      let { x, y, vx, vy } = a; x += vx * dt; y += vy * dt;
      if (x < 12 || x > W - 12) { vx = -vx; x = lim(x, 12, W - 12); } if (y < 12 || y > H - 12) { vy = -vy; y = lim(y, 12, H - 12); }
      for (const c of cs) if (distSegmento({ x, y }, c) < RAIO + 7) { const ex = x - lim(x, c.x - ML, c.x + ML), ey = y - c.y || 0.1, m = Math.hypot(ex, ey), v = Math.hypot(vx, vy); x += (ex / m) * 3; y += (ey / m) * 3; vx = (ex / m) * v; vy = (ey / m) * v; }
      return { x, y, vx, vy, g: a.g + 150 * dt };
    });
  }
  $effect(() => animar(passo));
  $effect(() => { if (semMovimento()) ag = lug.map((p, i) => ({ ...(p ?? sorte(i)), g: p ? giro(i, p) : i * 40, vx: 0, vy: 0 })); });
  function mover(i: number, q: { x: number; y: number }) {
    let x = lim(q.x, 62, W - 62), y = lim(q.y, 28, H - 28);
    for (let n = 0; n < 6; n++) for (const [j, o] of cs.entries()) {
      if (j === i) continue;
      const fx = 2 * (ML + RAIO) + 1 - Math.abs(x - o.x), fy = 2 * RAIO + 1 - Math.abs(y - o.y);
      if (fx > 0 && fy > 0) { if (fy <= fx) y += y >= o.y ? fy : -fy; else x += x >= o.x ? fx : -fx; }
    }
    const livre = x >= 50 && x <= W - 50 && y >= 16 && y <= H - 16 && cs.every((o, j) => j === i || Math.abs(x - o.x) >= 2 * (ML + RAIO) || Math.abs(y - o.y) >= 2 * RAIO);
    if (livre) cs[i] = { x, y };
  }
  // teclado: cada passo aproxima (ou afasta) a cadeia do centro
  const tecla = (i: number, d: number) => { const c = cs[i], alvo = { x: 180, y: 118 }, m = Math.hypot(alvo.x - c.x, alvo.y - c.y) || 1; mover(i, { x: c.x + ((alvo.x - c.x) / m) * 14 * d, y: c.y + ((alvo.y - c.y) / m) * 14 * d }); };
  // ai-design-check-ignore-next-line locale-number-format -- coordenadas SVG, não texto
  const n = (v: number) => v.toFixed(1);
  const pontos = (f: (i: number) => boolean) => ag.map((a, i) => (f(i) ? `M${n(a.x)} ${n(a.y)}h0` : '')).join('');
  const hs = (f: (i: number) => boolean) => ag.map((a, i) => (f(i) ? [52, -52].map((o) => { const g = ((a.g + o) * Math.PI) / 180; return `M${n(a.x)} ${n(a.y)}l${n(7 * Math.cos(g))} ${n(7 * Math.sin(g))}`; }).join('') : '')).join('');
</script>

<section role="group" class="bloco fv" data-area="acidos" aria-label="Cadeias apolares na água">
  <svg viewBox="0 0 360 284" class="cena-svg" role="group" aria-label={descricao}>
    <rect x="3" y="3" width="354" height={H - 6} rx="10" class="banho" />
    <path d={hs((i) => !!lug[i])} class="h" /><path d={pontos((i) => !!lug[i])} class="o presa" />
    <path d={hs((i) => !lug[i])} class="h" /><path d={pontos((i) => !lug[i])} class="o livre" />
    {#each cs as c, i (i)}
      <rect x={c.x - ML - RAIO} y={c.y - RAIO} width={2 * (ML + RAIO)} height={2 * RAIO} rx={RAIO} class="cadeia" />
      <path d={`M ${c.x - 35} ${c.y + 5} ${[0, 1, 2, 3, 4].map((k) => `l 14 ${k % 2 ? 10 : -10}`).join(' ')}`} class="lig" />{#each [0, 1, 2, 3, 4, 5] as k (k)}<circle cx={c.x - 35 + k * 14} cy={c.y + (k % 2 ? -5 : 5)} r="3.6" class="carb" />{/each}
    {/each}
    {#each cs as c, i (i)}<Alca x={c.x} y={c.y} w={100} h={46} rotulo={`Cadeia apolar ${i + 1} (seta para cima aproxima do centro)`} min={0} max={TOTAL} valor={soltas} texto={`${soltas} moléculas de água soltas`} aomover={(p) => mover(i, p)} aoseta={(d) => tecla(i, d)} />{/each}
    <!-- barra: águas presas e soltas -->
    <rect x="4" y="250" width="352" height="12" rx="6" class="barra" /><rect x="4" y="250" width={Math.max(0, (352 * soltas) / TOTAL)} height="12" rx="6" class="barra cheia" />
    <text x="4" y="278" class="rot-b">soltas {soltas}</text><text x="356" y="278" text-anchor="end" class="rot-b">em gaiola {TOTAL - soltas}</text>
  </svg>
  <p class="msg" role="status" aria-live="polite">
    {#if melhor === 0}Cada cadeia prende uma camada de água em volta. Arraste uma cadeia até encostar em outra. Para onde vai a água do meio?
    {:else if soltas === 0}Separadas de novo: a água voltou para as gaiolas. Desarrumar isso é o que paga o encontro das cadeias.
    {:else if soltas < 26}{soltas} moléculas de água saíram da gaiola e agora andam livres: a entropia da água subiu. Junte as quatro cadeias e tente soltar mais de 25.
    {:else}{soltas} águas soltas. As cadeias quase não se atraem: quem ganha com o encontro é a água. Assim nascem a micela e o miolo das proteínas.{/if}
  </p>
</section>

<style>
  .banho { fill: var(--destaque-suave); stroke: var(--borda); stroke-width: 1.5; }
  .o { fill: none; stroke-width: 9; stroke-linecap: round; } .o.presa { stroke: var(--destaque); } .o.livre { stroke: var(--aviso); } .h { fill: none; stroke: var(--texto-secundario); stroke-width: 2.6; stroke-linecap: round; }
  .cadeia { fill: var(--solidos-suave); stroke: var(--solidos); stroke-width: 2; } .carb { fill: var(--texto); }
  .barra { fill: var(--destaque); } .barra.cheia { fill: var(--aviso); }
</style>

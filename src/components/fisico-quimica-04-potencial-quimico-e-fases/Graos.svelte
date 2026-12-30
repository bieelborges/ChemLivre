<script lang="ts">
  // Moléculas numa caixa: rede no sólido, amontoadas e escorregando no líquido, soltas no gás. `n` são as visíveis; as que surgem nascem em `nasce`.
  import { animar } from '../figura-viva/animar';
  import { semMovimento } from '../figura-viva/gesto';
  import { sorte } from '../fisico-quimica-05-misturas/particulas.svelte';
  let { tipo, fase, x0, x1, y0, y1, n, total = n, r = 6, colunas = 6, aberta = false, agito = 1, nasce }: {
    tipo: 'agua' | 'co2' | 'benzeno'; fase: 'solido' | 'liquido' | 'gas' | 'supercritico'; x0: number; x1: number; y0: number; y1: number;
    n: number; total?: number; r?: number; colunas?: number; aberta?: boolean; agito?: number; nasce?: number;
  } = $props();
  interface G { x: number; y: number; vx: number; vy: number; a: number }
  // lugar na rede; `aberta` deixa buracos em hexágono, como no gelo
  function lugar(i: number) {
    const dx = (x1 - x0) / colunas, dy = (y1 - y0) / Math.ceil(n / colunas), l = Math.floor(i / colunas), c = i % colunas, s = (c + l) % 2 ? 1 : -1;
    return { x: x0 + (c + 0.5 + (aberta ? 0 : l % 2 ? 0.15 : -0.15)) * dx, y: y1 - (l + 0.5) * dy + (aberta ? s * dy * 0.18 : 0), a: tipo === 'co2' ? s * 0.6 : 0 };
  }
  // svelte-ignore state_referenced_locally
  let ps = $state.raw<G[]>(Array.from({ length: total }, (_, i) => {
    const l = lugar(i), a = sorte(i, 3) * 6.283, s = fase === 'solido';
    return { x: s ? l.x : x0 + r + sorte(i) * (x1 - x0 - 2 * r), y: s ? l.y : y0 + r + sorte(i, 2) * (y1 - y0 - 2 * r), vx: Math.cos(a), vy: Math.sin(a), a: s ? l.a : a };
  }));
  // svelte-ignore state_referenced_locally
  let vis = n;
  function passo(dt: number) {
    const q = ps.map((p) => ({ ...p })), v = fase === 'gas' ? 62 : fase === 'supercritico' ? 48 : 24;
    for (let i = vis; i < Math.min(n, total); i++) if (nasce !== undefined) { q[i]!.y = nasce; q[i]!.vy = -Math.abs(q[i]!.vy) - 0.2; }
    vis = n;
    if (fase === 'solido') q.forEach((p, i) => {
      const l = lugar(i), k = Math.min(1, 5 * dt), tr = 26 * agito * dt;
      p.x += (l.x - p.x) * k + (Math.random() - 0.5) * tr; p.y += (l.y - p.y) * k + (Math.random() - 0.5) * tr; p.a += (l.a - p.a) * k;
    });
    else {
      // no líquido, a distância de repouso faz as moléculas ocuparem o espaço todo
      const folga = Math.max(2 * r, Math.sqrt(((x1 - x0) * (y1 - y0)) / n) * (fase === 'liquido' ? 0.98 : 0.7));
      if (fase !== 'gas') for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) {
        const a = q[i]!, b = q[j]!, dx = b.x - a.x, dy = b.y - a.y, d = Math.hypot(dx, dy) || 0.1, falta = folga - d;
        if (falta > 0) { const f = (falta / d) * 0.25; a.x -= dx * f; a.y -= dy * f; b.x += dx * f; b.y += dy * f; }
      }
      q.forEach((p, i) => {
        p.x += p.vx * v * agito * dt; p.y += p.vy * v * agito * dt; p.a += (i % 2 ? 1 : -1) * agito * dt;
        if (p.x < x0 + r) { p.x = x0 + r; p.vx = Math.abs(p.vx); } else if (p.x > x1 - r) { p.x = x1 - r; p.vx = -Math.abs(p.vx); }
        if (p.y < y0 + r) { p.y += (y0 + r - p.y) * Math.min(1, 8 * dt); p.vy = Math.abs(p.vy); } else if (p.y > y1 - r) { p.y = y1 - r; p.vy = -Math.abs(p.vy); }
      });
    }
    ps = q;
  }
  $effect(() => animar(passo));
  // com movimento reduzido: só a posição final de cada situação
  $effect(() => { void fase; void n; void x0; void y0; void y1; if (semMovimento()) queueMicrotask(() => { for (let i = 0; i < 90; i++) passo(0.05); }); });
</script>

<g class="graos">
  {#each ps as p, i (i)}{#if i < n}
    <g transform={`translate(${p.x.toFixed(1)} ${p.y.toFixed(1)}) rotate(${((p.a * 180) / Math.PI).toFixed(0)}) scale(${r / 6})`}>
      {#if tipo === 'agua'}<circle cx="-4.200" cy="3.400" r="2.700" class="h" /><circle cx="4.200" cy="3.400" r="2.700" class="h" /><circle r="4.400" class="o" />
      {:else if tipo === 'co2'}<circle cx="-4" r="3" class="o" /><circle cx="4" r="3" class="o" /><circle r="3.400" class="c" />
      {:else}<path d="M 0 -5.600 L 4.850 -2.800 V 2.800 L 0 5.600 L -4.850 2.800 V -2.800 Z" class="b" /><circle r="2.500" class="b2" />{/if}
    </g>
  {/if}{/each}
</g>

<style>
  .graos { pointer-events: none; }
  .o { fill: var(--erro); } .c { fill: var(--texto); } .h { fill: var(--superficie); stroke: var(--texto-secundario); stroke-width: 1; }
  .b { fill: var(--redox-suave); stroke: var(--redox); stroke-width: 1.6; stroke-linejoin: round; } .b2 { fill: none; stroke: var(--redox); stroke-width: 1; }
</style>

<script lang="ts">
  // Cena 6: mesma concentração, dois ácidos. Ao pôr água, o fraco se separa cada vez mais.
  import '../figura-viva/estilo.css';
  import Alca from '../figura-viva/Alca.svelte';
  import { lim } from '../figura-viva/gesto';
  import { ionizado, pHforte } from '../../lib/quimica-geral-10-equilibrio-e-ph';
  let { descricao }: { descricao: string } = $props();
  let e = $state(0); // expoente: c = 10^-e
  const c = $derived(10 ** -e), a = $derived(ionizado(c)), n = $derived(Math.round(a * 20)), y = $derived(212 - (e / 5) * 118), pF = $derived(pHforte(c)), pA = $derived(-Math.log10(c * a)), n1 = (x: number) => Math.max(0, x).toFixed(1).replace('.', ','), pc = $derived(a < 0.1 ? (a * 100).toFixed(1).replace('.', ',') : String(Math.round(a * 100)));
  const muda = (v: number) => (e = lim(Math.round(v * 4) / 4, 0, 5)), brilho = (s: number) => lim(1 + (Math.log10(s) + 1) / 5, 0.04, 1);
  const POS = Array.from({ length: 20 }, (_, i) => ({ x: 22 + (i % 5) * 26 + (Math.floor(i / 5) % 2) * 8, k: Math.floor(i / 5) }));
</script>

<section role="group" class="bloco fv" data-area="solidos" aria-label="Forte e fraco">
  <svg viewBox="0 0 360 330" class="cena-svg" role="group" aria-label={descricao}>
    {#each [{ x: 6, nome: 'HCl', f: 20, s: c, p: pF }, { x: 184, nome: 'ácido acético', f: n, s: c * a, p: pA }] as v (v.nome)}<g transform={`translate(${v.x} 0)`}><circle cx="75" cy="26" r="17" class="lamp" /><circle cx="75" cy="26" r="17" class="luz" style={`opacity:${brilho(v.s)}`} /><path d="M 58 34 H 40 V 236 M 92 34 H 110 V 236" class="fio" /><path d="M 4 74 V 262 H 146 V 74" class="lig" /><rect x="6" y={y} width="138" height={260 - y} class="agua" />
        {#each POS as p, i (i)}{@const yy = y + 14 + (p.k + 0.35) * ((246 - y) / 4)}{#if (i * 7) % 20 < v.f}<circle cx={p.x - 5} cy={yy - 5} r="4.4" class="h" /><circle cx={p.x + 6} cy={yy + 5} r="6.6" class="an" />{:else}<circle cx={p.x + 6} cy={yy} r="6.6" class="ac" /><circle cx={p.x - 3} cy={yy} r="4.4" class="h" />{/if}{/each}
        <text x="75" y="282" text-anchor="middle" class="rot-b">{v.nome}</text><text x="75" y="300" text-anchor="middle" class="rot">{v.f === 20 && v.nome === 'HCl' ? '100' : pc}% separado</text><text x="75" y="320" text-anchor="middle" class="rot-b">pH {n1(v.p)}</text></g>{/each}
    <circle cx="170" cy={y} r="12" class="alca" /><Alca x={170} y={y} w={56} h={56} rotulo="Nível da água" min={0} max={5} valor={e} texto={`${pc}% do ácido acético separado`} cursor="ns-resize" aomover={(p) => muda(((212 - p.y) / 118) * 5)} aoseta={(d) => muda(e - d * 0.25)} />
  </svg>
  <p class="msg" role="status" aria-live="polite">
    {#if e >= 4.75}Cem mil vezes mais diluído: {pc}% das moléculas do fraco se separaram, e os dois pH quase se encontram. Forte e fraco são diferença de grau.
    {:else if e >= 1}Com mais água, o fraco se separa mais: {pc}%. Mesmo assim o pH sobe, porque tudo ficou mais ralo. Continue.
    {:else if e > 0}Mais água: {pc}% separado no ácido acético, 100% no HCl.
    {:else}Mesma quantidade dos dois ácidos, a 1 mol/L, e lâmpadas bem diferentes. Suba o nível da água: a do fraco melhora em relação à outra?{/if}
  </p>
</section>

<style>
  .lamp { fill: var(--superficie); stroke: var(--texto-secundario); stroke-width: 2; } .luz { fill: var(--aviso); } .fio { fill: none; stroke: var(--texto-secundario); stroke-width: 3; } .agua { fill: var(--destaque-suave); opacity: 0.55; } .h { fill: var(--erro); } .an { fill: var(--acidos); } .ac { fill: var(--texto-secundario); }
</style>

<script lang="ts">
  // Cena 2: três gases, uma gangorra. O lado que pesa é o que está em excesso em relação ao equilíbrio: RT ln(Q/K).
  import '../figura-viva/estilo.css';
  import Alca from '../figura-viva/Alca.svelte';
  import { lim, semMovimento } from '../figura-viva/gesto';
  import { animar } from '../figura-viva/animar';
  import { dados, Qnh3, R, reagir, type P3 } from '../../lib/fisico-quimica-07-equilibrio';
  let { descricao }: { descricao: string } = $props();

  const Kq = dados.amonia.K500, MAX = 6;
  let p = $state<P3>({ n: 2, h: 5, a: 0.3 }), alvo = $state<P3 | null>(null), vezes = $state(0), era = $state('');
  const q = $derived(Qnh3(p)), dG = $derived(R * 500 * Math.log(q / Kq)), eq = $derived(Math.abs(dG) < 0.05), tomba = $derived(lim(dG * 1.5, -17, 17));
  const G3 = [{ k: 'n', nome: 'N₂', x: 60 }, { k: 'h', nome: 'H₂', x: 140 }, { k: 'a', nome: 'NH₃', x: 280 }] as const;
  const Y = (v: number) => 138 - (v / MAX) * 104;
  const f = (v: number) => (v < 0.1 ? v.toFixed(2) : v.toFixed(1)).replace('.', ','), num = (v: number) => (v >= 1000 ? 'mais de mil' : v >= 10 ? String(Math.round(v)) : v < 0.001 ? 'quase zero' : v.toPrecision(2).replace('.', ','));
  function deixar() { era = dG < 0 ? 'direita' : 'esquerda'; alvo = reagir({ ...p }); vezes++; }
  $effect(() => { if (!alvo) return; const a = alvo; if (semMovimento()) { p = { ...a }; alvo = null; return; } return animar((dt) => { const t = Math.min(1, dt * 2.6), n = { n: p.n + (a.n - p.n) * t, h: p.h + (a.h - p.h) * t, a: p.a + (a.a - p.a) * t }; if (Math.abs(a.a - p.a) < 0.006) { p = { ...a }; alvo = null; } else p = n; }); });
  const muda = (k: 'n' | 'h' | 'a', v: number) => { alvo = null; p = { ...p, [k]: lim(v, 0.1, MAX) }; };
</script>

<section role="group" class="bloco fv" data-area="solidos" aria-label="Q contra K">
  <svg viewBox="0 0 360 300" class="cena-svg" role="group" aria-label={descricao}>
    {#each G3 as g (g.k)}
      <rect x={g.x - 22} y="30" width="44" height="110" rx="6" class="vidro-c" /><rect x={g.x - 20} y={Y(p[g.k])} width="40" height={138 - Y(p[g.k])} class="gas" class:prod={g.k === 'a'} />
      <rect x={g.x - 24} y={Y(p[g.k]) - 4} width="48" height="6" rx="2" class="alca" /><text x={g.x} y="22" text-anchor="middle" class="rot-b">{g.nome}</text><text x={g.x} y="156" text-anchor="middle" class="rot">{f(p[g.k])} bar</text>
    {/each}
    <text x="100" y="94" text-anchor="middle" class="rot-b">+</text><text x="212" y="94" text-anchor="middle" class="simb">⇌</text>
    <!-- gangorra -->
    <path d="M 180 226 l -16 34 h 32 Z" class="apoio" /><g transform={`rotate(${tomba} 180 224)`}><line x1="60" x2="300" y1="224" y2="224" class="viga" /><rect x="62" y="196" width="76" height="26" rx="5" class="cx" /><text x="100" y="214" text-anchor="middle" class="rot-b">reagentes</text><rect x="222" y="196" width="76" height="26" rx="5" class="cx prod" /><text x="260" y="214" text-anchor="middle" class="rot-b">produto</text></g>
    <text x="24" y="290" class="rot-b">Q = {num(q)}</text><text x="180" y="290" text-anchor="middle" class="rot-b">K = 0,18</text><text x="336" y="290" text-anchor="end" class="rot-b">{eq ? 'equilíbrio' : dG < 0 ? 'anda para →' : '← anda para'}</text>
    {#each G3 as g (g.k)}<Alca x={g.x} y={Y(p[g.k])} w={60} rotulo={`Pressão de ${g.nome}`} min={0} max={MAX} valor={Math.round(p[g.k] * 10) / 10} texto={`${f(p[g.k])} bar`} cursor="ns-resize" aomover={(z) => muda(g.k, ((138 - z.y) / 104) * MAX)} aoseta={(d) => muda(g.k, p[g.k] + d * 0.4)} />{/each}
  </svg>
  <p class="msg" role="status" aria-live="polite">
    {#if alvo}Os gases reagem para a {era} até a viga nivelar.
    {:else if eq}Viga nivelada: Q = K e Δ<sub>r</sub>G = 0. {vezes < 2 ? 'Suba ou desça uma das colunas. Para que lado ela vai pender, e quem vai reagir?' : 'As pressões são outras, mas a razão Q é sempre 0,18 a 500 K.'}
    {:else if dG < 0}Q menor que K: faltam produtos. Δ<sub>r</sub>G = {dG.toFixed(1).replace('.', ',').replace('-', '−')} kJ/mol, e a reação anda para NH₃. {vezes ? '' : 'Mexa nas colunas ou deixe reagir.'}
    {:else}Q maior que K: há NH₃ demais. Δ<sub>r</sub>G = +{dG.toFixed(1).replace('.', ',')} kJ/mol, e a reação volta para N₂ e H₂.{/if}
  </p>
  <button type="button" class="recomecar" disabled={eq || !!alvo} onclick={deixar}>Deixar reagir</button>
</section>

<style>
  .gas { fill: var(--destaque-suave); stroke: var(--destaque); } .prod { fill: var(--redox-suave); stroke: var(--redox); } .apoio { fill: var(--texto); } .viga { stroke: var(--texto); stroke-width: 5; stroke-linecap: round; } .cx { fill: var(--destaque-suave); stroke: var(--destaque); } .cx.prod { fill: var(--redox-suave); stroke: var(--redox); }
  button:disabled { opacity: 0.45; cursor: default; }
</style>

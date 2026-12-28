<script lang="ts">
  // ============================================================
  // LupaGlicina.svelte — lupa do béquer, dirigida pelo modelo: de cada 20 moléculas de glicina, quantas estão
  // em cada forma no pH de agora. Os traços e as cargas são da estrutura; as cores marcam só o sinal.
  // ============================================================
  import { fmt } from '../../../lab/formato';
  import { fracoes } from '../../../lab/modelos/titulacao-glicina';
  let { ph }: { ph: number | null } = $props();
  const N = 20;
  const FORMAS = [
    { n: 'H₃N', c: '+', o: 'COOH', oc: '', carga: '+1' },
    { n: 'H₃N', c: '+', o: 'COO', oc: '−', carga: '0' },
    { n: 'H₂N', c: '', o: 'COO', oc: '−', carga: '−1' },
  ];
  const f = $derived(ph === null ? [0, 0, 0] : fracoes(ph));
  // arredonda as 20 bolinhas sem perder a soma (maiores restos)
  const conta = $derived.by(() => {
    if (ph === null) return [0, 0, 0];
    const base = f.map((x) => Math.floor(x * N));
    const ordem = [0, 1, 2].sort((i, j) => f[j] * N - base[j] - (f[i] * N - base[i]));
    for (let k = 0; base[0] + base[1] + base[2] < N; k++) base[ordem[k % 3]]++;
    return base;
  });
  const pct = (x: number) => (x > 0 && x < 0.001 ? '< 0,1%' : `${fmt(x * 100, 1)}%`);
</script>

<div class="lupa">
  <p class="legenda"><strong>Lupa: 20 moléculas de glicina</strong>{ph === null ? '. Pipete a glicina para ver.' : ` em pH ${fmt(ph, 2)}`}</p>
  <svg viewBox="0 0 320 150" role="img" aria-label={ph === null ? 'Béquer vazio' : `Em pH ${fmt(ph, 2)}: ${pct(f[0])} com carga +1, ${pct(f[1])} zwitterion, ${pct(f[2])} com carga −1`}>
    {#each FORMAS as m, i}
      {@const x = 4 + i * 106}
      <rect class="caixa" class:cheia={conta[i] > 0} {x} y="2" width="100" height="146" rx="8" />
      <g transform={`translate(${x + 50} 26)`}>
        <text class="atomo" y="4" text-anchor="middle">{m.n}–CH₂–{m.o}</text>
        {#if m.c}<circle class="pos" cx="-36" cy="-14" r="6" /><path class="sinal" d="M-39.5,-14 h7 M-36,-17.5 v7" />{/if}
        {#if m.oc}<circle class="neg" cx="36" cy="-14" r="6" /><path class="sinal" d="M32.5,-14 h7" />{/if}
      </g>
      {#each Array(conta[i]) as _, k}
        <circle class={`mol m${i}`} cx={x + 14 + (k % 5) * 18} cy={48 + Math.floor(k / 5) * 17} r="6.5" />
      {/each}
      <text class="marca" x={x + 50} y="128" text-anchor="middle">{ph === null ? '—' : pct(f[i])}</text>
      <text class="marca" x={x + 50} y="142" text-anchor="middle">carga {m.carga}</text>
    {/each}
  </svg>
</div>

<style>
  .lupa { display: grid; gap: var(--espaco-1); }
  .lupa p { margin: 0; }
  svg { display: block; width: 100%; height: auto; }
  .caixa { fill: none; stroke: var(--borda); }
  .caixa.cheia { stroke: var(--destaque); }
  .atomo { fill: var(--texto); font-family: var(--fonte-texto); font-size: 11.5px; }
  .marca { fill: var(--texto-secundario); font-family: var(--fonte-mono); font-size: 11px; }
  .pos, .m0 { fill: var(--erro); }
  .neg, .m2 { fill: var(--destaque); }
  .m1 { fill: var(--texto-secundario); }
  .sinal { stroke: var(--superficie); stroke-width: 1.8; }
</style>

<script lang="ts">
  // ============================================================
  // LupaClae.svelte — lupa molecular presa à coluna C18, DIRIGIDA PELO MODELO:
  // de cada 12 moléculas de um composto, quantas estão presas às cadeias C18 e quantas seguem na fase móvel
  // (fração retida = k/(1 + k), com k de φ e do pH). Desenho esquemático; escala: 12 moléculas ilustram uma proporção.
  // ============================================================
  import { posicoes } from '../../../lab/modelos/clae-analgesicos';
  import { type BancadaClae } from '../../../lab/motor/clae-analgesicos.svelte';

  let { b }: { b: BancadaClae } = $props();
  const fmt = (x: number, c: number) => x.toFixed(c).replace('.', ',').replace('-', '−');
  const N = 12;
  const linhas = $derived(
    posicoes(b.condicoes).map((p, i) => {
      const retida = p.k / (1 + p.k);
      return { ...p, retida, presas: Math.round(N * retida), y: 10 + i * 40 };
    }),
  );
</script>

<div class="lupa">
  <p class="legenda"><strong>Lupa: a coluna C18.</strong> φ = {fmt(b.phi * 100, 0)}% de acetonitrila · pH {b.ph === null ? '--' : fmt(b.ph, 1)}. Cada linha é um composto; em cima, a fase móvel; embaixo, as cadeias C18.</p>
  <svg viewBox="0 0 280 136" role="img" aria-label={linhas.map((l) => `${l.nome}: ${l.presas} de ${N} moléculas presas na C18`).join('; ')}>
    {#each linhas as l}
      <rect x="4" y={l.y} width="272" height="18" fill="none" stroke="currentColor" opacity="0.25" />
      <rect x="4" y={l.y + 18} width="272" height="14" fill="currentColor" opacity="0.1" />
      {#each Array(22) as _, c}<line x1={12 + c * 12} y1={l.y + 32} x2={12 + c * 12} y2={l.y + 19} stroke="currentColor" opacity="0.35" />{/each}
      {#each Array(N) as _, i}
        <circle cx={18 + i * 21} cy={i < l.presas ? l.y + 26 : l.y + 9} r="4.6" fill={l.cor} />
      {/each}
      <text class="marca" x="6" y={l.y - 1}>{l.nome} · k = {fmt(l.k, 2)} · {l.presas}/{N} presas{l.id === 'aas' ? ` · ${fmt(l.fracaoNeutra * 100, 0)}% neutro` : ''}</text>
    {/each}
  </svg>
  <p class="legenda">Mais acetonitrila empurra as moléculas para cima (k cai); com pH acima do pKa o AAS vira ânion e desce menos nas cadeias.</p>
</div>

<style>
  .lupa {
    display: grid;
    gap: var(--espaco-1);
  }
  .lupa p {
    margin: 0;
  }
  svg {
    width: 100%;
    height: auto;
    color: var(--texto-secundario);
  }
  .marca {
    fill: var(--texto-secundario);
    font-family: var(--fonte-mono);
    font-size: 8px;
  }
</style>

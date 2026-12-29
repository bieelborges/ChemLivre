<script lang="ts">
  // LupaCroma.svelte — a mesma subida vista de perto: duas moléculas dividem o tempo entre a água presa na celulose e o eluente.
  import { AA } from '../../../lab/modelos/cromatografia-papel';
  import type { BancadaCroma } from '../../../lab/motor/cromatografia-aminoacidos.svelte';
  let { b }: { b: BancadaCroma } = $props();
  const u = $derived(b.frente / 10);
  const DOIS = [AA[0], AA[4]].map((a, k) => ({ ...a, y0: 44 + k * 52, cor: k ? '#b56a00' : '#1f66a8' }));
  /** fração do tempo no eluente = Rf; a posição avança só nesse tempo */
  const passo = (rf: number) => { const n = u * 9, i = Math.floor(n), f = n - i; return { x: 30 + ((i + Math.min(1, f / rf)) / 9) * 230 * rf, solta: f < rf && u < 1 && u > 0 }; };
</script>

<div class="lupa-cr">
  <p><strong>Lupa: água presa, butanol passando</strong></p>
  <svg viewBox="0 0 304 136" role="img" aria-label="A lisina passa a maior parte do tempo na água presa ao papel; a leucina, no eluente que se move.">
    <rect class="meio" x="2" y="2" width="300" height="132" rx="8" />
    {#each DOIS as a}
      {@const p = passo(a.rf)}
      <rect class="agua" x="8" y={a.y0 + 8} width="288" height="14" /><rect class="fibra" x="8" y={a.y0 + 22} width="288" height="5" />
      <line class="trilha" x1="30" x2={30 + 230 * a.rf * Math.min(1, u)} y1={a.y0 - 13} y2={a.y0 - 13} style:stroke={a.cor} />
      <circle cx={Math.min(p.x, 30 + 230 * a.rf)} cy={a.y0 + (p.solta ? -2 : 14)} r="9" style:fill={a.cor} /><text class="b" x={Math.min(p.x, 30 + 230 * a.rf)} y={a.y0 + (p.solta ? 1 : 17)} text-anchor="middle">{a.sigla}</text>
      <text x="294" y={a.y0 - 18} text-anchor="end">{a.id === 'lys' ? 'mais tempo na água' : 'mais tempo no butanol'}</text>
    {/each}
  </svg>
  <p class="legenda">Na faixa azul, presa ao papel, ninguém anda. A lisina, com carga, fica ali; a leucina quase não para. Esquema, fora de escala.</p>
</div>

<style>
  .lupa-cr { display: grid; gap: var(--espaco-1); }
  .lupa-cr p { margin: 0; }
  svg { display: block; width: 100%; max-width: 26rem; height: auto; }
  .meio { fill: var(--fundo); stroke: var(--borda); }
  .agua { fill: var(--destaque); opacity: 0.28; }
  .fibra { fill: #a98a5a; }
  .trilha { stroke-width: 3; }
  circle { stroke: var(--texto); }
  text { font-family: var(--fonte-texto); font-size: 11px; fill: var(--texto); }
  .b { fill: #fff; font-size: 8.5px; font-weight: 700; }
</style>

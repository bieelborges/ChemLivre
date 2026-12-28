<script lang="ts">
  // LupaCrioscopia.svelte — dentro do tubo: o cristal cresce só com cicloexano e empurra o soluto para o líquido.
  // Ao lado, as linhas de μ do sólido e do líquido, que se cruzam no ponto de congelamento.
  import { fmt } from '../../../lab/formato';
  import { TF0, molalidade, queda } from '../../../lab/modelos/crioscopia';
  import { M_REAL, NOMES, SIM, type BancadaCrioscopia } from '../../../lab/motor/crioscopia.svelte';
  let { b }: { b: BancadaCrioscopia } = $props();
  const COL = 8, LIN = 6;
  const s = $derived(b.noTubo);
  const fs = $derived(b.solido);
  /** colunas já cristalizadas, a partir da parede (à esquerda) */
  const cristal = $derived(Math.min(COL - 1, Math.round(fs * COL)));
  const T = $derived(b.curvaVisivel.at(-1)?.T ?? null);
  const b0 = $derived(s && b.solvente ? molalidade(s.m * (s.parede ? 1 - SIM.parede_fracao : 1), M_REAL[s.tipo], b.solvente) : 0);
  const dT = $derived(s ? Math.min(4.5, queda(b0 / (1 - fs))) : 0);
  const casa = (i: number) => ({ c: Math.floor(i / LIN), l: i % LIN });
  /** o soluto fica sempre no líquido: ocupa as colunas livres, da direita para a esquerda */
  const solutos = $derived(s ? [{ k: 0, l: 1 }, { k: 1, l: 4 }, { k: 2, l: 0 }, { k: 0, l: 3 }].map(({ k, l }) => ({ c: COL - 1 - Math.round((k / 3) * (COL - 1 - cristal)), l })) : []);
  const temSoluto = (c: number, l: number) => solutos.some((q) => q.c === c && q.l === l);
  const x = (c: number, l: number) => 14 + c * 19 + (c < cristal ? 0 : 3 * Math.sin(l * 5 + c * 3));
  const y = (c: number, l: number) => 16 + l * 19 + (c < cristal ? 0 : 3 * Math.cos(l * 3 + c * 7));
  // diagrama de μ (esquema): T de 1 a 10 °C
  const gx = (t: number) => 190 + ((t - 1) / 9) * 104;
  const sol = (t: number) => 62 + (t - TF0) * 3.2;
  const liq = (t: number) => 62 + (t - TF0) * 8;
  const desce = $derived(dT * 4.8);
</script>

<div class="lupa-c">
  <p><strong>Lupa: dentro do tubo</strong>{T !== null ? ` · ${fmt(T, 1)} °C` : ''}</p>
  <svg viewBox="0 0 304 142" role="img" aria-label={`${cristal} de ${COL} colunas em cristal, só com cicloexano${s ? '; o soluto está todo no líquido' : ''}. Ao lado, os potenciais químicos do sólido e do líquido se cruzam ${dT > 0.05 ? `${fmt(dT, 1)} graus abaixo do solvente puro` : 'no ponto do solvente puro'}`}>
    {#if cristal}<rect class="gelo" x="3" y="4" width={cristal * 19 + 1} height="118" rx="4" />{/if}
    {#each { length: COL * LIN } as _, i}
      {@const p = casa(i)}
      {#if temSoluto(p.c, p.l)}
        <g class="soluto"><ellipse cx={x(p.c, p.l)} cy={y(p.c, p.l)} rx="9.5" ry="6" /></g>
      {:else}
        <path class="ciclo" class:solido={p.c < cristal} transform={`translate(${x(p.c, p.l)},${y(p.c, p.l)}) rotate(${p.c < cristal ? 0 : (i * 47) % 60})`} d="M0,-7 L6.1,-3.5 V3.5 L0,7 L-6.1,3.5 V-3.5 Z" />
      {/if}
    {/each}
    <text class="t" x="4" y="136">{cristal ? 'cristal' : ''}</text><text class="t" x="164" y="136" text-anchor="end">líquido</text>
    <!-- μ × T -->
    <line class="eixo" x1="186" x2="298" y1="122" y2="122" /><line class="eixo" x1="186" x2="186" y1="12" y2="122" />
    <text class="t" x="190" y="12">μ</text><text class="t" x="298" y="136" text-anchor="end">T</text>
    <line class="ls" x1={gx(1)} x2={gx(10)} y1={sol(1)} y2={sol(10)} />
    <line class="ll" class:apagada={!!s} x1={gx(1)} x2={gx(10)} y1={liq(1)} y2={liq(10)} />
    {#if s}<line class="ll" x1={gx(1)} x2={gx(10)} y1={liq(1) + desce} y2={liq(10) + desce} /><line class="guia" x1={gx(TF0 - dT)} x2={gx(TF0 - dT)} y1={sol(TF0 - dT)} y2="122" /><circle class="ponto" cx={gx(TF0 - dT)} cy={sol(TF0 - dT)} r="3.6" />{/if}
    <line class="guia" x1={gx(TF0)} x2={gx(TF0)} y1="62" y2="122" /><circle class="ponto" class:vazio={!!s} cx={gx(TF0)} cy="62" r="3.6" />
    <text class="t" x="298" y="64" text-anchor="end">sólido</text><text class="t" x={gx(1) + 4} y="22">líquido</text>
  </svg>
  <p class="legenda">
    {#if s && cristal}O cristal só aceita cicloexano. O {NOMES[s.tipo]} fica no líquido, cada vez mais concentrado, e o cruzamento anda para a esquerda.
    {:else if s}O soluto baixa a linha do líquido; a do sólido fica onde estava. Elas se cruzam {fmt(dT, 1)} K mais à esquerda.
    {:else if cristal}Só cicloexano, dos dois lados: o cruzamento não sai do lugar, e a temperatura fica parada.
    {:else}Solvente puro, ainda líquido. Onde as linhas se cruzam, ele congela.{/if}
    Desenho fora de escala.
  </p>
</div>

<style>
  .lupa-c { display: grid; gap: var(--espaco-1); }
  .lupa-c p { margin: 0; }
  svg { display: block; width: 100%; height: auto; }
  .t { fill: var(--texto); font-family: var(--fonte-texto); font-size: 11px; }
  .gelo { fill: var(--destaque-suave); }
  .ciclo { fill: var(--superficie); stroke: var(--texto-secundario); stroke-width: 1.4; transition: transform 0.4s; }
  .ciclo.solido { stroke: var(--destaque); }
  .soluto ellipse { fill: var(--aviso); stroke: var(--texto); }
  .eixo { stroke: var(--texto-secundario); stroke-width: 1.2; }
  .ls { stroke: var(--destaque); stroke-width: 2.4; }
  .ll { stroke: var(--aviso); stroke-width: 2.4; }
  .ll.apagada { stroke-dasharray: 3 4; stroke-width: 1.6; }
  .guia { stroke: var(--texto-secundario); stroke-dasharray: 2 3; }
  .ponto { fill: var(--texto); }
  .ponto.vazio { fill: var(--superficie); stroke: var(--texto); }
  @media (prefers-reduced-motion: reduce) { .ciclo { transition: none; } }
</style>

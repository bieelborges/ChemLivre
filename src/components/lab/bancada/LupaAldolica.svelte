<script lang="ts">
  // LupaAldolica.svelte — uma molécula de acetona do começo ao fim: enolato, ataque, perda de água, e de novo do outro lado.
  // Avança com o relógio da reação; depois dos primeiros minutos, dá para tocar em cada passo.
  import type { BancadaAldolica } from '../../../lab/motor/aldolica-cruzada.svelte';
  let { b }: { b: BancadaAldolica } = $props();
  const PASSOS = [
    { nome: 'acetona', t: 'Dois CH₃ iguais, um de cada lado.' },
    { nome: 'enolato', t: 'A base tira um H⁺. O carbono fica negativo e procura um carbono positivo: o da carbonila do benzaldeído.' },
    { nome: 'álcool', t: 'Ligou. O O do benzaldeído virou OH.' },
    { nome: 'benzalacetona', t: 'Saiu água e nasceu uma C=C, conjugada com o anel e a C=O. O outro lado ainda está livre.' },
    { nome: 'dibenzalacetona', t: 'O outro lado fez o mesmo. As duplas alternam de ponta a ponta: é daí que vem o amarelo.' },
  ];
  const vistos = $derived(!b.metades ? 0 : b.min1 < 0.8 ? 1 : b.min1 < 1.6 ? 2 : b.min1 < 5 ? 3 : 4);
  let escolha = $state<number | null>(null);
  $effect(() => { void vistos; escolha = null; });
  const i = $derived(escolha ?? vistos);
  const lados = $derived([Math.min(i, 3), i === 4 ? 3 : 0]);
  const X = (x: number, l: number) => (l ? 304 - x : x);
  const anel = (cx: number, cy: number, l: number) => Array.from({ length: 6 }, (_, k) => `${X(cx + 20 * Math.cos(((60 * k + 30) * Math.PI) / 180), l).toFixed(1)},${(cy + 20 * Math.sin(((60 * k + 30) * Math.PI) / 180)).toFixed(1)}`).join(' ');
  const falta = $derived(b.erros.includes('acetona') && vistos === 4);
</script>

<div class="lupa-ald">
  <p><strong>Lupa: {PASSOS[i].nome}</strong></p>
  <svg viewBox="0 0 304 138" role="img" aria-label={`${PASSOS[i].nome}: ${PASSOS[i].t}`}>
    <rect class="meio" x="2" y="2" width="300" height="134" rx="8" />
    <path class="lig" d="M149.5 34 V62 M154.5 34 V62" /><text class="o" x="152" y="28" text-anchor="middle">O</text>
    {#each lados as e, l}
      {@const longe = e < 2 ? 16 : 0}
      <line class="lig" x1={152} y1="64" x2={X(126, l)} y2="79" />
      {#if e === 0}<text class="t" x={X(118, l)} y="94" text-anchor="middle">CH₃</text>
      {:else if e === 1}<text class="t" x={X(118, l)} y="94" text-anchor="middle">CH₂</text><circle class="neg" cx={X(136, l)} cy="98" r="7" /><text class="s" x={X(136, l)} y="102" text-anchor="middle">−</text>
      {:else}
        <line class="lig" x1={X(126, l)} y1="79" x2={X(100, l)} y2="64" />
        {#if e === 3}<line class="lig" x1={X(123, l)} y1="83.5" x2={X(97, l)} y2="68.5" />{/if}
      {/if}
      {#if e > 0}
        <g class:solto={e < 2} style:transform={`translate(${l ? longe : -longe}px, ${e < 2 ? 18 : 0}px)`}>
          <line class="lig" x1={X(100, l)} y1="64" x2={X(71.3, l)} y2="79" />
          <polygon class="anel" points={anel(54, 89, l)} /><circle class="anel" cx={X(54, l)} cy="89" r="11" />
          {#if e === 1}<path class="lig" d={`M${X(97.5, l)} 62 V44 M${X(102.5, l)} 62 V44`} /><text class="o" x={X(100, l)} y="40" text-anchor="middle">O</text><text class="pos" x={X(112, l)} y="62" text-anchor="middle">δ+</text>
          {:else if e === 2}<line class="lig" x1={X(100, l)} y1="64" x2={X(100, l)} y2="46" /><text class="o" x={X(100, l)} y="41" text-anchor="middle">OH</text>{/if}
        </g>
      {/if}
    {/each}
    {#if i >= 3}<text class="agua" x="152" y="126" text-anchor="middle">{i === 3 ? '+ H₂O' : '+ 2 H₂O'}</text>{/if}
  </svg>
  <div class="passos" role="group" aria-label="Passos da reação">
    {#each PASSOS as p, k}<button type="button" class="ponto" aria-pressed={i === k} aria-label={p.nome} disabled={k > vistos} onclick={() => (escolha = k)}>{k + 1}</button>{/each}
  </div>
  <p class="legenda">{b.metades ? PASSOS[i].t : 'Sem a base, nada muda. Os passos aparecem quando a mistura entrar.'}{#if falta} Na sua mistura faltou benzaldeído: muitas pararam no passo 4.{/if}</p>
</div>

<style>
  .lupa-ald { display: grid; gap: var(--espaco-1); }
  .lupa-ald p { margin: 0; }
  svg { display: block; width: 100%; max-width: 26rem; height: auto; }
  .meio { fill: var(--fundo); stroke: var(--borda); }
  .lig { stroke: var(--texto); stroke-width: 2; fill: none; stroke-linecap: round; }
  .anel { fill: none; stroke: var(--texto); stroke-width: 2; stroke-linejoin: round; }
  .solto { opacity: 0.75; }
  g { transition: transform 0.7s ease; }
  text { font-family: var(--fonte-texto); font-size: 13px; font-weight: 600; fill: var(--texto); }
  .o { fill: var(--erro); }
  .pos { fill: var(--erro); font-size: 11px; }
  .neg { fill: var(--destaque); }
  .s { fill: var(--superficie); }
  .agua { fill: var(--destaque); }
  .passos { display: flex; gap: var(--espaco-1); }
  .ponto { min-width: 2rem; min-height: 2rem; border: 1px solid var(--borda); border-radius: 999px; background: var(--superficie); color: var(--texto); font: inherit; cursor: pointer; }
  .ponto[aria-pressed='true'] { background: var(--destaque); color: var(--sobre-destaque, var(--superficie)); border-color: var(--destaque); }
  .ponto:disabled { opacity: 0.45; cursor: default; }
  @media (prefers-reduced-motion: reduce) { g { transition: none; } }
</style>

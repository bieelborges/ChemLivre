<script lang="ts">
  // LupaAas.svelte — lupa molecular presa ao Erlenmeyer da bancada O-2.
  // Mostra 10 moléculas: quantas já trocaram o –OH do fenol por –OCOCH₃
  // (fração `progresso`, vinda do motor) e o mecanismo em 3 quadros.
  // Esquema: não é escala real nem quantidade real de moléculas.
  let { progresso = 0 }: { progresso: number } = $props();

  const N = 10;
  const feitas = $derived(Math.round(Math.min(1, Math.max(0, progresso)) * N));
  const fmt = (x: number) => (x * 100).toFixed(0);
  let passo = $state(0);
  const PASSOS = [
    { t: '1. O H⁺ protona a C=O do anidrido', d: 'A carbonila fica mais positiva e atrai o oxigênio do fenol.' },
    { t: '2. O –OH do fenol ataca', d: 'Forma-se um intermediário tetraédrico (carbono com 4 ligações).' },
    { t: '3. Sai o acetato', d: 'O intermediário se desfaz: fica o éster (AAS) e sai ácido acético.' },
  ];
</script>

<div class="lupa">
  <p class="legenda"><strong>Lupa:</strong> {feitas} de {N} moléculas já viraram AAS ({fmt(progresso)}%).</p>
  <svg viewBox="0 0 250 64" role="img" aria-label={`${feitas} de ${N} moléculas de ácido salicílico já acetiladas`}>
    {#each Array(N) as _, i}
      {@const x = 13 + (i % 5) * 50}
      {@const y = i < 5 ? 18 : 48}
      <polygon class="anel" points={[0, 1, 2, 3, 4, 5].map((k) => `${x + 9 * Math.cos((Math.PI / 3) * k)},${y + 9 * Math.sin((Math.PI / 3) * k)}`).join(' ')} />
      {#if i < feitas}
        <line class="lig" x1={x + 9} y1={y} x2={x + 17} y2={y} />
        <circle class="ester" cx={x + 21} cy={y} r="4.5" />
        <text class="rot" x={x + 21} y={y + 3}>Ac</text>
      {:else}
        <line class="lig" x1={x + 9} y1={y} x2={x + 16} y2={y} />
        <text class="oh" x={x + 22} y={y + 3}>OH</text>
      {/if}
    {/each}
  </svg>
  <div class="passos" role="group" aria-label="Mecanismo em três quadros">
    {#each PASSOS as p, k}
      <button type="button" class="mini" aria-pressed={passo === k} onclick={() => (passo = k)}>{k + 1}</button>
    {/each}
  </div>
  <p class="legenda"><strong>{PASSOS[passo].t}.</strong> {PASSOS[passo].d}</p>
  <p class="legenda">Esquema fora de escala; a fração vem do modelo didático da bancada.</p>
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
  }
  .anel {
    fill: none;
    stroke: var(--texto);
    stroke-width: 1.4;
  }
  .lig {
    stroke: var(--texto);
    stroke-width: 1.4;
  }
  .ester {
    fill: var(--destaque-suave);
    stroke: var(--destaque);
    stroke-width: 1.2;
  }
  .rot,
  .oh {
    font-family: var(--fonte-mono);
    font-size: 6.5px;
    text-anchor: middle;
    fill: var(--texto);
  }
  .oh {
    fill: var(--erro);
    font-weight: 700;
  }
  .passos {
    display: flex;
    gap: var(--espaco-1);
  }
  .mini {
    min-width: var(--altura-toque);
    min-height: var(--altura-toque);
    border: var(--borda-fina) solid var(--borda);
    border-radius: var(--raio-pilula);
    background: var(--superficie);
    color: var(--texto);
    font: inherit;
    cursor: pointer;
  }
  .mini[aria-pressed='true'] {
    outline: var(--contorno-foco) solid var(--destaque);
  }
</style>

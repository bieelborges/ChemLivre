<script lang="ts">
  // EspectroIvAas.svelte — espectro IV esquemático (%T × número de onda) da bancada O-2.
  // Recebe os pontos já calculados (modelo sintese-aas.ts). Tocar numa faixa
  // diagnóstica mostra o grupo e a fonte. O eixo x vai de 4000 a 650 cm⁻¹ (como no livro).
  import dados from '../../../data/lab/sintese-aas-bancada.json';
  type P = { nu: number; T: number };
  let { espectro = null, padrao = null }: { espectro: P[] | null; padrao: P[] | null } = $props();

  const G = { L: 320, H: 190, e: 34, d: 10, t: 12, b: 30 };
  const gx = (nu: number) => G.e + ((4000 - nu) / (4000 - 650)) * (G.L - G.e - G.d);
  const gy = (T: number) => G.t + ((100 - T) / 100) * (G.H - G.t - G.b);
  const caminho = (e: P[]) => e.map((p, k) => `${k ? 'L' : 'M'}${gx(p.nu).toFixed(1)},${gy(p.T).toFixed(1)}`).join(' ');
  const bandas = dados.infravermelho.bandas.filter((b) => b.id === 'co-ester' || b.id === 'oh-fenol');
  let marcada = $state<string | null>(null);
  const info = $derived(bandas.find((b) => b.id === marcada) ?? null);
</script>

<div class="esp">
  <svg viewBox={`0 0 ${G.L} ${G.H}`} role="img" aria-label={espectro ? 'Espectro IV do produto' + (padrao ? ' e do padrão de ácido salicílico' : '') : 'Espectro IV ainda não registrado'}>
    <line class="eixo" x1={G.e} y1={G.H - G.b} x2={G.L - G.d} y2={G.H - G.b} />
    <line class="eixo" x1={G.e} y1={G.t} x2={G.e} y2={G.H - G.b} />
    {#each [4000, 3000, 2000, 1500, 1000] as nu}<text class="marca" x={gx(nu)} y={G.H - G.b + 13} text-anchor="middle">{nu}</text>{/each}
    <text class="marca" x={(G.L + G.e) / 2} y={G.H - 3} text-anchor="middle">número de onda (cm⁻¹)</text>
    <text class="marca" x="2" y={G.t + 4}>%T</text>
    {#each bandas as b}
      <rect
        class="faixa"
        class:ativa={marcada === b.id}
        x={gx(b.centro_cm + b.largura_cm) - 2}
        y={G.t}
        width={Math.max(10, gx(b.centro_cm - b.largura_cm) - gx(b.centro_cm + b.largura_cm) + 4)}
        height={G.H - G.t - G.b}
        role="button"
        tabindex="0"
        aria-label={`Faixa: ${b.nome}`}
        onclick={() => (marcada = marcada === b.id ? null : b.id)}
        onkeydown={(ev) => { if (ev.key === 'Enter' || ev.key === ' ') { ev.preventDefault(); marcada = marcada === b.id ? null : b.id; } }}
      />
    {/each}
    {#if padrao}<path class="padrao" d={caminho(padrao)} />{/if}
    {#if espectro}<path class="linha" d={caminho(espectro)} />{/if}
  </svg>
  <p class="legenda">
    {#if info}<strong>{info.nome}</strong>: {info.faixa}. Fonte: {info.fonte}.
    {:else}Toque numa faixa sombreada. Linha cheia: seu produto{#if padrao}; tracejada: padrão de ácido salicílico{/if}.{/if}
  </p>
  <p class="legenda">Espectro esquemático (faixas típicas de grupo), não um espectro medido.</p>
</div>

<style>
  .esp {
    display: grid;
    gap: var(--espaco-1);
    min-width: 0;
  }
  .esp p {
    margin: 0;
  }
  svg {
    width: 100%;
    height: auto;
    max-height: 220px;
  }
  .eixo {
    stroke: var(--texto-secundario);
    stroke-width: 1.5;
  }
  .marca {
    fill: var(--texto-secundario);
    font-family: var(--fonte-mono);
    font-size: 9px;
  }
  .faixa {
    fill: var(--destaque-suave);
    opacity: 0.55;
    cursor: pointer;
  }
  .faixa.ativa,
  .faixa:focus-visible {
    opacity: 0.95;
    outline: var(--contorno-foco) solid var(--destaque);
  }
  .linha {
    fill: none;
    stroke: var(--destaque);
    stroke-width: 1.6;
  }
  .padrao {
    fill: none;
    stroke: var(--texto-secundario);
    stroke-width: 1.2;
    stroke-dasharray: 4 3;
  }
</style>

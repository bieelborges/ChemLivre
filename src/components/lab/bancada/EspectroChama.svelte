<script lang="ts">
  // ============================================================
  // EspectroChama.svelte — espectroscópio interativo (380–780 nm):
  // mostra linhas atômicas finas e faixas moleculares largas da amostra na chama,
  // sobreposição de padrão para identificação e efeito do vidro azul de cobalto.
  // ============================================================
  import {
    ELEMENTOS,
    composicaoAmostra,
    elemento,
    energiaFoton,
    type IdElemento,
  } from '../../../lab/modelos/espectro-chama';
  import { corDoComprimentoDeOnda, hex } from '../../../lab/modelos/cor';
  import { fmt } from '../../../lab/formato';
  import type { BancadaChama } from '../../../lab/motor/teste-de-chama.svelte';

  let { b, compacto = false }: { b: BancadaChama; compacto?: boolean } = $props();
  let padrao = $state<IdElemento | ''>('');

  const W = 520;
  const H = 132;
  const xDe = (nm: number) => 20 + ((nm - 380) / 400) * (W - 40);

  const curva = $derived(b.curvaAtual);
  const maxI = $derived(Math.max(100, ...curva.map((p) => p.intensidade)));
  const elPadrao = $derived(padrao ? elemento(padrao) : null);

  const picosAtivos = $derived.by(() => {
    if (!b.gasLigado || !b.alcaNaChama || !b.amostraNaAlca) return [];
    const comp = composicaoAmostra(b.amostraNaAlca);
    return comp.flatMap(({ id }) => {
      const el = elemento(id);
      return [
        ...el.linhas.map((l) => ({ nm: l.nm, especie: l.especie, tipo: 'linha' as const, ev: energiaFoton(l.nm).ev })),
        ...el.faixas.slice(0, 2).map((f) => ({ nm: f.nm, especie: f.especie, tipo: 'faixa' as const, ev: energiaFoton(f.nm).ev })),
      ];
    });
  });

  const marcas = [400, 450, 500, 550, 600, 650, 700, 750];
</script>

<div class="espectro-box" class:compacto>
  <div class="cabeca">
    <strong>Espectroscópio (380–780 nm)</strong>
    <div class="controles">
      <label class="sel-padrao">
        Comparar padrão:
        <select bind:value={padrao} aria-label="Sobrepor padrão de elemento">
          <option value="">nenhum</option>
          {#each ELEMENTOS as el}
            <option value={el.id}>{el.simbolo} ({el.cor_nome})</option>
          {/each}
        </select>
      </label>
      <button type="button" class="botao botao-secundario btn-mini" aria-pressed={b.vidroCobalto} onclick={() => b.usarCobalto(!b.vidroCobalto)}>
        {b.vidroCobalto ? 'Tirar vidro azul' : 'Vidro azul de cobalto'}
      </button>
    </div>
  </div>

  <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label="Espectro de emissão da chama de 380 a 780 nanômetros">
    <rect x="20" y="10" width={W - 40} height="86" rx="4" fill="#090d16" stroke="#334155" />

    <!-- Faixa espectral medida (linhas finas + faixas moleculares) -->
    {#each curva as p}
      {#if p.intensidade > 0.6}
        {@const h = Math.min(82, (p.intensidade / maxI) * 82)}
        {@const op = Math.min(1, 0.15 + (p.intensidade / maxI) * 0.85)}
        <rect
          x={xDe(p.nm) - 1.3}
          y={96 - h}
          width="2.6"
          height={h}
          fill={hex(corDoComprimentoDeOnda(p.nm))}
          opacity={op}
        />
      {/if}
    {/each}

    <!-- Marcação do padrão escolhido (setinhas no topo) -->
    {#if elPadrao}
      {#each elPadrao.linhas as l}
        <line x1={xDe(l.nm)} y1="10" x2={xDe(l.nm)} y2="96" stroke="#ffffff" stroke-dasharray="3 3" stroke-width="1.2" opacity="0.85" />
        <text x={xDe(l.nm)} y="22" text-anchor="middle" fill="#ffffff" font-size="9" font-family="monospace">{Math.round(l.nm)}</text>
      {/each}
      {#each elPadrao.faixas as f}
        <rect x={xDe(f.nm - f.largura * 0.5)} y="10" width={xDe(f.nm + f.largura * 0.5) - xDe(f.nm - f.largura * 0.5)} height="86" fill="none" stroke="#94a3b8" stroke-dasharray="2 2" stroke-width="1" />
      {/each}
    {/if}

    <!-- Escala em nm -->
    {#each marcas as m}
      <line x1={xDe(m)} y1="96" x2={xDe(m)} y2="102" stroke="#64748b" />
      <text x={xDe(m)} y="116" text-anchor="middle" fill="currentColor" font-size="10" font-family="monospace">{m}</text>
    {/each}
    <text x={W - 18} y="128" text-anchor="end" fill="currentColor" font-size="9">λ (nm)</text>
  </svg>

  <p class="legenda-espectro" aria-live="polite">
    {#if !b.gasLigado}
      Bico apagado. Acenda a chama e leve uma amostra com a alça.
    {:else if b.ar < 0.7}
      Fundo contínuo amarelo (ar fechado): abra o anel de ar para revelar as linhas.
    {:else if b.alcaNaChama && b.alcaSuja}
      Contaminação por Na⁺: dubleto forte em 589,00 / 589,59 nm escondendo a amostra.
    {:else if picosAtivos.length > 0}
      Principais emissões: {picosAtivos.slice(0, 4).map((p) => `${p.especie} ${fmt(p.nm, 1)} nm (${fmt(p.ev, 2)} eV)`).join(' · ')}.
    {:else}
      Chama azul pronta (sem amostra na alça).
    {/if}
  </p>
</div>

<style>
  .espectro-box { display: grid; gap: var(--espaco-2); }
  .cabeca { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: var(--espaco-2); font-size: var(--tamanho-rotulo); }
  .controles { display: flex; flex-wrap: wrap; align-items: center; gap: var(--espaco-2); }
  .sel-padrao { display: inline-flex; align-items: center; gap: 6px; font-size: var(--tamanho-legenda); }
  .sel-padrao select { font: inherit; padding: 4px 8px; border-radius: var(--raio-sm); border: 1px solid var(--borda); background: var(--superficie); color: var(--texto); }
  .btn-mini { min-height: 34px; padding: 4px 10px; font-size: var(--tamanho-legenda); }
  svg { width: 100%; height: auto; display: block; color: var(--texto-secundario); }
  .legenda-espectro { margin: 0; font-size: var(--tamanho-legenda); color: var(--texto-secundario); }
</style>

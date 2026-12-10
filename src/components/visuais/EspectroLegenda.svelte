<script lang="ts">
  // ============================================================
  // EspectroLegenda.svelte — a legenda de cor como UM ESPECTRO: as faixas coladas numa barra só, com os valores
  // escritos nos limites (menor à esquerda, maior à direita), a unidade ao lado e "sem dado" separado.
  // Pedido do Gabriel (09/12/2026): mais limpa que uma lista de faixas. Serve a toda figura que pinta valores
  // (tabela periódica, grade de diatômicas, mapas dos módulos 5, 8, 14...).
  // As faixas vêm do modelo (`legendaDaEscala` em src/lib/estrutura-atomica.ts): { de, ate, fundo }.
  // ============================================================
  import { formatar } from '../../lib/estrutura-atomica';

  interface Faixa {
    de: number;
    ate: number;
    fundo: string;
  }
  interface Props {
    faixas: Faixa[];
    /** casas decimais dos números dos limites */
    casas?: number;
    /** unidade escrita ao lado da barra (ex.: "pm", "eV") */
    unidade?: string;
    /** mostra a amostra tracejada "sem dado" */
    comSemDado?: boolean;
  }
  let { faixas, casas = 0, unidade = '', comSemDado = true }: Props = $props();

  const limites = $derived(faixas.length ? [...faixas.map((f) => f.de), faixas[faixas.length - 1].ate] : []);
</script>

{#if faixas.length}
  <div
    class="espectro"
    role="img"
    aria-label={`Escala de cor de ${formatar(limites[0], casas)} a ${formatar(limites[limites.length - 1], casas)}${unidade ? ` ${unidade}` : ''}, do mais fraco ao mais forte`}
  >
    <div class="barra" aria-hidden="true">
      {#each faixas as f}<span style={`background: ${f.fundo}`}></span>{/each}
    </div>
    <div class="marcas" aria-hidden="true">
      {#each limites as v, k}
        <span class:impar={k % 2 === 1 && k !== limites.length - 1} style={`left: ${(k / faixas.length) * 100}%`}>{formatar(v, casas)}</span>
      {/each}
    </div>
    <span class="unidade" aria-hidden="true">{unidade}</span>
    {#if comSemDado}<span class="sem-dado"><span class="amostra"></span>sem dado</span>{/if}
  </div>
{/if}

<style>
  .espectro {
    display: grid;
    grid-template-columns: minmax(12rem, 28rem) auto;
    grid-template-areas: 'barra unidade' 'marcas sem';
    align-items: start;
    column-gap: var(--espaco-3);
    row-gap: var(--espaco-1);
    margin-bottom: var(--espaco-1);
  }
  .barra {
    grid-area: barra;
    display: flex;
    height: var(--espaco-3);
    border: var(--borda-fina) solid var(--borda);
    border-radius: var(--raio-pilula);
    overflow: hidden;
  }
  .barra span {
    flex: 1;
  }
  .marcas {
    grid-area: marcas;
    position: relative;
    height: 1.25rem;
    margin-inline: 0.75rem; /* folga para os números dos extremos não saírem da barra */
    font-family: var(--fonte-mono);
  }
  .marcas span {
    position: absolute;
    top: 0;
    transform: translateX(-50%);
    white-space: nowrap;
  }
  /* Celular: com muitas faixas os números se encostam; mostra um limite sim, outro não (as pontas ficam sempre). */
  @media (max-width: 640px) {
    .marcas span.impar {
      visibility: hidden;
    }
  }
  .unidade {
    grid-area: unidade;
    align-self: center;
    font-family: var(--fonte-mono);
  }
  .sem-dado {
    grid-area: sem;
    display: inline-flex;
    align-items: center;
    gap: var(--espaco-1);
  }
  .amostra {
    width: var(--espaco-3);
    height: var(--espaco-3);
    border: var(--borda-fina) dashed var(--texto-secundario);
    border-radius: 4px;
    background: repeating-linear-gradient(135deg, var(--fundo) 0 3px, var(--superficie) 3px 6px);
  }
</style>

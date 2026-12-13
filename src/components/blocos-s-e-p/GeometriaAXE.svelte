<script lang="ts">
  // ============================================================
  // GeometriaAXE.svelte — desenho (SVG) de uma espécie AXₙEₘ: o átomo central, os ligantes e os pares isolados,
  // nas direções do VSEPR do módulo 2 (arranjoVSEPR), vistas um pouco de lado (projeção em src/lib/blocos-s-e-p-b-figuras.ts).
  // Serve a GasesNobres e InterHalogenios. Quem está mais perto de quem olha é desenhado por último e maior.
  // Os pares isolados são "gotas" com contorno tracejado (forma + traço, não só cor).
  // Props:
  //   descricao (obrigatório) texto para leitor de tela
  //   n, E       ligantes e pares isolados
  //   central    símbolo do átomo central
  //   ligante    símbolo dos ligantes (um tipo só)
  // ============================================================
  import { arranjo2D, type Proj } from '../../lib/blocos-s-e-p-b-figuras';

  interface Props {
    descricao: string;
    n: number;
    E: number;
    central: string;
    ligante: string;
  }
  let { descricao, n, E, central, ligante }: Props = $props();

  const R = 1.15; // comprimento da ligação no desenho
  const arr = $derived(arranjo2D(n, E, R));
  type Item = { tipo: 'lig' | 'par'; p: Proj };
  // ordem de pintura: de trás (prof menor) para a frente; o central fica no meio da pilha (prof 0)
  const itens = $derived(
    arr ? [...arr.ligantes.map((p) => ({ tipo: 'lig', p }) as Item), ...arr.isolados.map((p) => ({ tipo: 'par', p }) as Item)].sort((a, b) => a.p.prof - b.p.prof) : [],
  );
  const atras = $derived(itens.filter((i) => i.p.prof < 0));
  const frente = $derived(itens.filter((i) => i.p.prof >= 0));
  const escala = (p: Proj) => 1 + 0.12 * p.prof; // perto = um pouco maior
  /** ângulo (graus) da direção do par isolado, para girar a gota */
  const ang = (p: Proj) => (Math.atan2(p.y, p.x) * 180) / Math.PI;
</script>

{#snippet desenhar(i: Item)}
  {#if i.tipo === 'lig'}
    <line class="lig" x1="0" y1="0" x2={i.p.x} y2={i.p.y} />
    <g transform={`translate(${i.p.x} ${i.p.y}) scale(${escala(i.p)})`}>
      <circle class="at" r="0.25" />
      <text class="rot" y="0.085">{ligante}</text>
    </g>
  {:else}
    <!-- a gota fica no meio do caminho da direção projetada: encurta quando aponta para quem olha (perspectiva) -->
    <g transform={`translate(${i.p.x * 0.58} ${i.p.y * 0.58}) rotate(${ang(i.p)}) scale(${escala(i.p)})`}>
      <ellipse class="par" cx="0" cy="0" rx="0.36" ry="0.2" />
      <circle class="eletron" cx="0.06" cy="-0.07" r="0.035" />
      <circle class="eletron" cx="0.06" cy="0.07" r="0.035" />
    </g>
  {/if}
{/snippet}

{#if arr}
  <svg class="axe" viewBox="-1.75 -1.75 3.5 3.5" role="img" aria-label={descricao}>
    {#each atras as i, k (k)}{@render desenhar(i)}{/each}
    <circle class="at central" r="0.34" />
    <text class="rot central-t" y="0.11">{central}</text>
    {#each frente as i, k (k)}{@render desenhar(i)}{/each}
  </svg>
{:else}
  <p class="sem">Sem desenho: o VSEPR simples do módulo 2 vai até 6 domínios.</p>
{/if}

<style>
  .axe {
    width: 100%;
    max-width: 15rem;
    height: auto;
    display: block;
    margin-inline: auto;
  }
  .lig {
    stroke: var(--texto-secundario);
    stroke-width: 0.06;
  }
  .at {
    fill: var(--superficie);
    stroke: var(--texto);
    stroke-width: 0.04;
  }
  .central {
    fill: var(--area-suave);
    stroke: var(--area);
    stroke-width: 0.06;
  }
  .rot {
    font-family: var(--fonte-mono);
    font-size: 0.24px;
    text-anchor: middle;
    fill: var(--texto);
  }
  .central-t {
    font-size: 0.3px;
    font-weight: 700;
    fill: var(--area);
  }
  .par {
    fill: var(--area-suave);
    stroke: var(--area);
    stroke-width: 0.035;
    stroke-dasharray: 0.08 0.05;
  }
  .eletron {
    fill: var(--area);
  }
  .sem {
    margin: 0;
    color: var(--texto-secundario);
    font-size: var(--tamanho-rotulo);
  }
</style>

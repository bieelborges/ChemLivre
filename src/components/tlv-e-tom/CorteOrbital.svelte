<script lang="ts">
  // ============================================================
  // CorteOrbital.svelte — miniatura (≈120 px) do CORTE de um orbital, para cartões e legendas.
  // Mesmo desenho da versão leve do Orbital3D (contorno de |ψ| constante no plano que contém os lóbulos),
  // calculado por src/lib/tom-orbitais.ts (funções hidrogenoides, Z = 1). Forma qualitativa.
  // Fase: cor + sinal escrito (+/−) + traço (cheio = +, tracejado = −): a cor nunca é a única pista.
  // ============================================================
  import { corte, caminhoSVG, orbital } from '../../lib/tom-orbitais';

  interface Props {
    /** id do catálogo (σ2p, π*2p, 2pz...) */
    tipo: string;
    /** largura em px */
    tamanho?: number;
    /** texto para leitor de tela */
    descricao: string;
  }
  let { tipo, tamanho = 120, descricao }: Props = $props();

  const o = $derived(orbital(tipo));
  const c = $derived(corte(tipo, 80)); // grade mais grossa: é miniatura
  const escala = $derived(100 / c.L);
</script>

<svg class="corte" viewBox="-108 -108 216 216" width={tamanho} height={tamanho} role="img" aria-label={`${descricao} ${o.nos}`}>
  <line x1="-104" y1="0" x2="104" y2="0" class="eixo" />
  {#each c.fases as f}
    <path d={caminhoSVG(f, escala)} class={f.sinal > 0 ? 'mais' : 'menos'} fill-rule="evenodd" />
  {/each}
  {#each c.nucleos as [u, v]}
    <circle cx={u * escala} cy={-v * escala} r="4" class="nucleo" />
  {/each}
  {#each c.marcas as mk}
    <text x={mk.u * escala} y={-mk.v * escala} class="sinal" text-anchor="middle" dominant-baseline="central">{mk.sinal > 0 ? '+' : '−'}</text>
  {/each}
</svg>

<style>
  .corte {
    display: block;
    flex: none;
  }
  .eixo {
    stroke: var(--borda);
    stroke-width: 1.5;
  }
  .mais {
    fill: var(--destaque);
    fill-opacity: 0.3;
    stroke: var(--destaque);
    stroke-width: 2.5;
  }
  .menos {
    fill: var(--texto-secundario);
    fill-opacity: 0.2;
    stroke: var(--texto-secundario);
    stroke-width: 2.5;
    stroke-dasharray: 8 5;
  }
  .nucleo {
    fill: var(--texto);
  }
  .sinal {
    fill: var(--texto);
    font-family: var(--fonte-mono);
    font-size: 30px;
    font-weight: 700;
  }
</style>

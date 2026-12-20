<script lang="ts">
  import Regua from '../visuais/Regua.svelte';
  // ============================================================
  // EigenWilkins.svelte — cena "Eigen–Wilkins": pré-equilíbrio de par iônico + troca.
  //
  // A curva k_obs × K₁[X⁻] sai da forma k_obs = k₂K₁[Y]/(1 + K₁[Y]), DERIVADA da lei do livro
  // (Miessler 5ª ed., p. 436; o Miessler não a escreve assim; o nome "Eigen–Wilkins" e a mesma forma estão no
  // Housecroft, 2ª ed., p. 772–773). A figura diz isso: "modelo derivado, não são medidas".
  // Números: só as constantes limites do Problema 12.7 (p. 463): k₂ de NO₂⁻, Cl⁻ e SCN⁻ (este ≈, estimado no
  // livro) e a troca de DMSO. O livro NÃO dá K₁, então o eixo x é o produto adimensional K₁[X⁻]: nenhum
  // ponto intermediário é inventado.
  // Todos os patamares ficam ABAIXO da troca de DMSO (linha tracejada); o que isso indica é pergunta aberta do Problema 12.7.
  //
  // Interação: controle deslizante de K₁[X⁻] (setas do teclado) e botões para destacar um ânion; "Retas-limite"
  // mostra a 2ª ordem (k₂K₁[X⁻]) e o patamar (k₂) do ânion destacado.
  // Props: descricao (obrigatório).
  // ============================================================
  import { PROBLEMA_12_7, eigenWilkins, num, quimico, regimeEigenWilkins } from '../../lib/mecanismos';

  interface Props {
    descricao: string;
  }
  let { descricao }: Props = $props();

  const X_MAX = 20;
  const ESCALA = 1e-5; // eixo y em 10⁻⁵ s⁻¹
  const Y_MAX = 34;
  const limites = PROBLEMA_12_7.limites;
  const TRACOS = ['', '7 4', '2 4']; // cheio, tracejado, pontilhado: cor não é a única pista

  let x = $state(1);
  let destaque = $state(1); // Cl⁻
  let mostrarRetas = $state(false);

  // ---------- escala ----------
  const ALT = 270;
  const M = { esq: 44, dir: 64, topo: 14, baixo: 40 };
  let largura = $state(0);
  const W = $derived(Math.max(320, largura));
  const gx = (v: number) => M.esq + (v / X_MAX) * (W - M.esq - M.dir);
  const gy = (k: number) => M.topo + ((Y_MAX - k / ESCALA) / Y_MAX) * (ALT - M.topo - M.baixo);
  const XS = Array.from({ length: 201 }, (_, i) => (i / 200) * X_MAX);
  const caminho = (k2: number) => XS.map((v, i) => `${i ? 'L' : 'M'}${gx(v).toFixed(1)} ${gy(eigenWilkins(k2, v)).toFixed(1)}`).join(' ');

  const REGIME = { 'segunda-ordem': '2ª ordem (K₁[X⁻] ≪ 1)', transicao: 'transição', saturacao: 'saturação (K₁[X⁻] ≫ 1)' } as const;
  const k2Dest = $derived(limites[destaque].k2);
</script>

<section class="ew cartao" data-area="coordenacao" aria-label={descricao}>
  <div class="barra">
    <div role="group" aria-label="Ânion destacado" class="grupo">
      {#each limites as l, i}
        <button type="button" class="botao chip" aria-pressed={destaque === i} onclick={() => (destaque = i)}>{quimico(l.X)}</button>
      {/each}
    </div>
    <button type="button" class="botao chip" aria-pressed={mostrarRetas} onclick={() => (mostrarRetas = !mostrarRetas)}>Retas-limite</button>
    <span class="etiqueta-modelo">Modelo derivado, não são medidas</span>
  </div>

  <div class="desenho" bind:clientWidth={largura}>
    {#if largura > 0}
      <svg width={W} height={ALT} viewBox={`0 0 ${W} ${ALT}`} role="img" aria-label={`Curvas-modelo de k observado em função de K1 vezes a concentração de X: saturam em ${limites.map((l) => num(l.k2 / ESCALA, 1)).join(', ')} vezes 10 elevado a menos 5 por segundo (nitrito, cloreto, tiocianato), todas abaixo da troca de DMSO, 30`}>
        {#each [0, 10, 20, 30] as v}
          <line class="grade" x1={M.esq} x2={W - M.dir} y1={gy(v * ESCALA)} y2={gy(v * ESCALA)} />
          <text class="marca" x={M.esq - 6} y={gy(v * ESCALA)} text-anchor="end" dominant-baseline="middle">{v}</text>
        {/each}
        {#each [0, 5, 10, 15, 20] as v}
          <text class="marca" x={gx(v)} y={ALT - M.baixo + 16} text-anchor="middle">{v}</text>
        {/each}
        <text class="marca" x={(M.esq + W - M.dir) / 2} y={ALT - 6} text-anchor="middle">K₁[X⁻] (adimensional)</text>
        <text class="marca" transform={`translate(12 ${(M.topo + ALT - M.baixo) / 2}) rotate(-90)`} text-anchor="middle">k_obs / 10⁻⁵ s⁻¹</text>

        <!-- troca de DMSO: o teto que nenhum patamar alcança -->
        <line class="dmso" x1={M.esq} x2={W - M.dir} y1={gy(PROBLEMA_12_7.trocaDMSO)} y2={gy(PROBLEMA_12_7.trocaDMSO)} />
        <text class="marca" x={W - M.dir + 4} y={gy(PROBLEMA_12_7.trocaDMSO)} dominant-baseline="middle">DMSO</text>

        <!-- meia saturação: K₁[X⁻] = 1 -->
        <line class="meia" x1={gx(1)} x2={gx(1)} y1={M.topo} y2={ALT - M.baixo} />

        {#if mostrarRetas}
          <line class="reta" x1={gx(0)} y1={gy(0)} x2={gx(Math.min(X_MAX, (Y_MAX * ESCALA) / k2Dest))} y2={gy(Math.min(X_MAX, (Y_MAX * ESCALA) / k2Dest) * k2Dest)} />
          <line class="reta" x1={M.esq} x2={W - M.dir} y1={gy(k2Dest)} y2={gy(k2Dest)} />
        {/if}

        {#each limites as l, i}
          <path class="curva" class:fraca={destaque !== i} d={caminho(l.k2)} stroke-dasharray={TRACOS[i]} />
          <text class="rot-curva" class:fraca={destaque !== i} x={W - M.dir + 4} y={gy(eigenWilkins(l.k2, X_MAX))} dominant-baseline="middle">{quimico(l.X)}</text>
        {/each}

        <line class="cursor" x1={gx(x)} x2={gx(x)} y1={M.topo} y2={ALT - M.baixo} />
        <circle class="no-cursor" cx={gx(x)} cy={gy(eigenWilkins(k2Dest, x))} r="5" />
      </svg>
    {/if}
  </div>

  <div class="deslizar">
    <span class="sec">K₁[X⁻] = <span class="mono">{num(x, 1)}</span></span>
    <Regua bind:valor={x} min={0} max={X_MAX} passo={0.1} rotulo="K₁[X⁻]" falado={(v) => `K1 X igual a ${num(v, 1)}, ${REGIME[regimeEigenWilkins(v)]}`} />
  </div>
  <p class="leitura" aria-live="polite">
    {quimico(limites[destaque].X)}: k_obs = <span class="mono">{num(eigenWilkins(k2Dest, x) / ESCALA, 2)}</span> × 10⁻⁵ s⁻¹ ·
    {num((100 * eigenWilkins(k2Dest, x)) / k2Dest, 0)}% do patamar · <strong>{REGIME[regimeEigenWilkins(x)]}</strong>
  </p>
  <p class="sec legenda-mini">
    Patamares k₂ (Problema 12.7, Miessler p. 463){limites.some((l) => l.aproximado) ? '; SCN⁻ ≈ 1, estimado no livro' : ''}. Linha vertical: K₁[X⁻] = 1, metade do patamar.
    Lei: Miessler, p. 436 (aqui dividida por [M]₀); nome do mecanismo: Housecroft, p. 772.
  </p>
</section>

<style>
  .ew {
    display: grid;
    gap: var(--espaco-3);
    min-width: 0;
  }
  .barra,
  .grupo {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: var(--espaco-2);
  }
  .chip {
    min-width: 4.5rem;
    padding: var(--espaco-1) var(--espaco-3);
    background: var(--superficie);
    color: var(--texto);
    border: var(--borda-fina) solid var(--borda);
  }
  .chip[aria-pressed='true'] {
    background: var(--area-suave);
    color: var(--area);
    border-color: var(--area);
  }
  .etiqueta-modelo {
    margin-left: auto;
    padding: var(--espaco-1) var(--espaco-2);
    border: var(--borda-fina) dashed var(--borda);
    border-radius: var(--raio-sm);
    color: var(--texto-secundario);
    font-size: var(--tamanho-rotulo);
  }
  .desenho {
    min-width: 0;
  }
  svg {
    display: block;
  }
  .grade {
    stroke: var(--borda);
  }
  .marca,
  .rot-curva {
    fill: var(--texto-secundario);
    font-family: var(--fonte-texto);
    font-size: 13px;
  }
  .rot-curva {
    fill: var(--texto);
    font-weight: 600;
  }
  .rot-curva.fraca {
    fill: var(--texto-secundario);
    font-weight: 400;
  }
  .curva {
    fill: none;
    stroke: var(--area);
    stroke-width: 3;
  }
  .curva.fraca {
    stroke: var(--texto-secundario);
    stroke-width: 1.5;
  }
  .dmso {
    stroke: var(--texto);
    stroke-width: 1.5;
    stroke-dasharray: 8 4;
  }
  .meia {
    stroke: var(--borda);
    stroke-dasharray: 3 3;
  }
  .reta {
    stroke: var(--destaque);
    stroke-width: 1.5;
    stroke-dasharray: 4 3;
  }
  .cursor {
    stroke: var(--destaque);
    stroke-width: 1.5;
  }
  .no-cursor {
    fill: var(--destaque);
    stroke: var(--superficie);
    stroke-width: 2;
  }
  .deslizar {
    display: grid;
    grid-template-columns: 9rem 1fr;
    align-items: center;
    gap: var(--espaco-3);
  }
  .deslizar input {
    width: 100%;
    min-height: var(--altura-toque);
    accent-color: var(--destaque);
  }
  .leitura {
    margin: 0;
    min-height: 3em;
  }
  .legenda-mini {
    margin: 0;
  }
  .mono {
    font-family: var(--fonte-mono);
  }
  .sec {
    color: var(--texto-secundario);
    font-size: var(--tamanho-rotulo);
  }
  @media (prefers-reduced-motion: no-preference) {
    .cursor,
    .no-cursor {
      transition: all 100ms ease-out;
    }
  }
</style>

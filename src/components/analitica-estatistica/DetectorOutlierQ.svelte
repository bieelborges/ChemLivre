<script lang="ts">
  // ============================================================
  // DetectorOutlierQ.svelte — o teste Q de Dixon numa régua de dispersão.
  //
  // Série da calcita (Skoog, Exemplo 7.11, p. 171): 55,95 · 56,00 · 56,04 · 56,08 · 56,23 % CaO. O aluno TOCA num dos dois
  // extremos; a figura marca a lacuna |x_q − x_n| (até o vizinho) e a amplitude total w, e o medidor embaixo compara
  // Q = lacuna ÷ w com a zona de rejeição (Q > Q crítico, Tab. 7.5). Níveis de 90, 95 e 99 %.
  // "E se o último valor fosse…": o último ponto pode ser trocado por valores hipotéticos (só o 56,23 é do livro).
  // Química: qDoExtremo / qCritico (src/lib/analitica-estatistica.ts). Teclado: Tab chega aos dois extremos; Enter/espaço escolhem.
  // Props: descricao (obrigatório)
  // ============================================================
  import { CASOS, fmt, qDoExtremo, type Nivel } from '../../lib/analitica-estatistica';
  import FichaSvg from '../visuais/FichaSvg.svelte';

  interface Props {
    descricao: string;
  }
  let { descricao }: Props = $props();

  const BASE = CASOS.calcita.valores; // 5 valores; o último é o suspeito do livro
  const ULTIMOS = [56.1, 56.15, 56.23, 56.3, 56.4, 56.5];
  const NIVEIS: Nivel[] = [90, 95, 99];
  const D0 = 55.85;
  const D1 = 56.6;

  let iUltimo = $state(2);
  let nivel = $state<Nivel>(95);
  let lado = $state<'alto' | 'baixo' | null>(null);

  const xs = $derived([...BASE.slice(0, 4), ULTIMOS[iUltimo]]);
  const ord = $derived([...xs].sort((a, b) => a - b));
  const q = $derived(lado ? qDoExtremo(xs, lado, nivel) : null);

  let largura = $state(600);
  const W = $derived(Math.max(280, largura));
  const ML = 16;
  const MR = 16;
  const x = (v: number) => ML + ((v - D0) / (D1 - D0)) * (W - ML - MR);
  const Y_REGUA = 70;
  const marcas = $derived(W < 480 ? [55.9, 56.1, 56.3, 56.5] : [55.9, 56.0, 56.1, 56.2, 56.3, 56.4, 56.5, 56.6]);
  const qx = (v: number) => ML + v * (W - ML - MR); // medidor de Q: 0 a 1

  const veredito = $derived(
    q
      ? q.rejeitar
        ? `Q = ${fmt(q.lacuna, 2)} ÷ ${fmt(q.amplitude, 2)} = ${fmt(q.qExp, 2)} é MAIOR que ${fmt(q.qCrit, 3)} (${nivel}%): o ponto ${fmt(q.valor, 2)} pode ser descartado.`
        : `Q = ${fmt(q.lacuna, 2)} ÷ ${fmt(q.amplitude, 2)} = ${fmt(q.qExp, 2)} NÃO passa de ${fmt(q.qCrit, 3)} (${nivel}%): o ponto ${fmt(q.valor, 2)} deve ser conservado.`
      : 'Toque no ponto que parece fora da curva (um dos dois extremos).',
  );
  const descricaoDesenho = $derived(
    `${descricao} Agora: série ${ord.map((v) => fmt(v, 2)).join('; ')}. ${veredito}`,
  );
  const escolher = (l: 'alto' | 'baixo') => (lado = l);
</script>

<section class="detector" data-area="quimiometria" aria-label="Teste Q de Dixon">
  <div class="regua" bind:clientWidth={largura}>
    <svg width={W} height="334" viewBox={`0 0 ${W} 334`} role="group" aria-label={descricaoDesenho}>
      <line x1={ML} x2={W - ML} y1={Y_REGUA} y2={Y_REGUA} class="eixo-linha" />
      {#each marcas as m (m)}
        <line x1={x(m)} x2={x(m)} y1={Y_REGUA} y2={Y_REGUA + 5} class="eixo-linha" />
        <text x={x(m)} y={Y_REGUA + 26} class="eixo" text-anchor="middle">{fmt(m, 1)}</text>
      {/each}
      <text x={W - ML} y={Y_REGUA + 40} class="rotulo-eixo" text-anchor="end">% de CaO</text>
      {#each ord as v, i (i)}
        <circle cx={x(v)} cy={Y_REGUA} r="6" class="ponto" />
      {/each}
      {#if q}
        <!-- amplitude w (embaixo) e lacuna até o vizinho (em cima) -->
        <line x1={x(ord[0])} x2={x(ord[ord.length - 1])} y1={Y_REGUA + 56} y2={Y_REGUA + 56} class="colchete" />
        <line x1={x(ord[0])} x2={x(ord[0])} y1={Y_REGUA + 50} y2={Y_REGUA + 62} class="colchete" />
        <line x1={x(ord[ord.length - 1])} x2={x(ord[ord.length - 1])} y1={Y_REGUA + 50} y2={Y_REGUA + 62} class="colchete" />
        <text x={(x(ord[0]) + x(ord[ord.length - 1])) / 2} y={Y_REGUA + 76} class="rotulo" text-anchor="middle">amplitude w</text>
        <line x1={x(q.valor)} x2={x(q.vizinho)} y1={Y_REGUA - 26} y2={Y_REGUA - 26} class="colchete forte" />
        <line x1={x(q.valor)} x2={x(q.valor)} y1={Y_REGUA - 32} y2={Y_REGUA - 20} class="colchete forte" />
        <line x1={x(q.vizinho)} x2={x(q.vizinho)} y1={Y_REGUA - 32} y2={Y_REGUA - 20} class="colchete forte" />
        <text x={(x(q.valor) + x(q.vizinho)) / 2} y={Y_REGUA - 38} class="rotulo" text-anchor="middle">lacuna</text>
      {/if}
      <!-- medidor de Q: 0 a 1; zona de rejeição a partir de Q crítico -->
      {#if q}
        {@const zonaX = qx(q.qCrit)}
        <rect x={zonaX} y="164" width={qx(1) - zonaX} height="14" class="zona" />
        <rect x={ML} y="164" width={qx(1) - ML} height="14" class="medidor" />
        <text x={zonaX + 4} y="175" class="rotulo-zona">rejeita</text>
        <polygon points={`${qx(q.qExp)},180 ${qx(q.qExp) - 6},192 ${qx(q.qExp) + 6},192`} class="marca-q" />
        <text x={ML} y="158" class="rotulo-eixo">Q: de 0 a 1</text>
      {:else}
        <rect x={ML} y="164" width={qx(1) - ML} height="14" class="medidor" />
        <text x={ML} y="158" class="rotulo-eixo">Q: de 0 a 1</text>
      {/if}
      <!-- nível de confiança -->
      <text x={ML} y="218" class="rotulo-eixo">Confiança</text>
      {#each NIVEIS as n, i (n)}
        <FichaSvg x={ML + 80 + i * 78} y={202} w={70} h={30} rotulo={`${n}%`} aria={`Nível de confiança ${n}%`} ativa={nivel === n} onescolher={() => (nivel = n)} />
      {/each}
      <!-- último valor hipotético -->
      <text x={ML} y="262" class="rotulo-eixo">E se o último valor fosse…</text>
      {#each ULTIMOS as u, i (u)}
        {@const fw = (W - ML - MR - 5 * 6) / 6}
        <FichaSvg x={ML + i * (fw + 6)} y={272} w={fw} h={44} rotulo={fmt(u, 2)} sub={i === 2 ? 'livro' : ''} aria={`Último valor ${fmt(u, 2)}${i === 2 ? ' (do livro)' : ''}`} ativa={iUltimo === i} onescolher={() => (iUltimo = i)} />
      {/each}
    </svg>
    <!-- botões reais sobre os dois extremos: foco, toque e teclado de graça -->
    {#each [{ v: ord[0], l: 'baixo' as const, nome: 'menor' }, { v: ord[ord.length - 1], l: 'alto' as const, nome: 'maior' }] as b (b.l)}
      <button
        type="button"
        class="alvo-toque"
        class:escolhido={lado === b.l}
        style:left={`${x(b.v) - 22}px`}
        style:top={`${Y_REGUA - 22}px`}
        aria-pressed={lado === b.l}
        aria-label={`Testar o ${b.nome} valor, ${fmt(b.v, 2)}`}
        onclick={() => escolher(b.l)}
      ></button>
    {/each}
  </div>

  <p class="leitura" aria-live="polite">{veredito}</p>

</section>

<style>
  .detector {
    display: grid;
    gap: var(--espaco-3);
    min-width: 0;
  }
  .regua {
    position: relative;
    min-width: 0;
  }
  svg {
    display: block;
    overflow: visible;
  }
  .eixo-linha {
    stroke: var(--texto-secundario);
    stroke-width: 1;
  }
  .eixo,
  .rotulo,
  .rotulo-eixo,
  .rotulo-zona {
    font-size: 12px;
    fill: var(--texto);
  }
  .eixo {
    font-family: var(--fonte-mono);
  }
  .rotulo-eixo {
    fill: var(--texto-secundario);
  }
  .ponto {
    fill: var(--area);
    stroke: var(--superficie);
    stroke-width: 2;
  }
  .colchete {
    stroke: var(--texto-secundario);
    stroke-width: 1.5;
  }
  .colchete.forte {
    stroke: var(--area);
    stroke-width: 2.5;
  }
  .medidor {
    fill: none;
    stroke: var(--borda);
    stroke-width: 1;
  }
  .zona {
    fill: var(--area-suave);
    stroke: var(--area);
    stroke-width: 1.5;
  }
  .marca-q {
    fill: var(--texto);
  }
  .alvo-toque {
    position: absolute;
    width: 32px;
    height: 32px;
    padding: 0;
    background: transparent;
    border: 2px dashed var(--texto-secundario);
    border-radius: 50%;
    cursor: pointer;
    min-width: 44px;
    min-height: 44px;
  }
  .alvo-toque.escolhido {
    border: 3px solid var(--texto);
  }
  .alvo-toque:focus-visible,
  .botao:focus-visible {
    outline: var(--contorno-foco, 2px) solid var(--destaque);
    outline-offset: 2px;
  }
  .leitura {
    margin: 0;
    min-height: 3.5em;
    font-size: var(--tamanho-rotulo);
    line-height: var(--linha-rotulo);
    color: var(--texto);
  }
  .controles {
    display: grid;
    gap: var(--espaco-2);
    max-width: 34rem;
  }
  .niveis {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: var(--espaco-2);
  }
  .nome {
    min-width: 6.5rem;
    font-size: var(--tamanho-rotulo);
    color: var(--texto-corpo);
  }
  .botao[aria-pressed='true'] {
    background: var(--area-suave);
    color: var(--area);
    outline: 2px solid var(--area);
    outline-offset: 1px;
  }
</style>

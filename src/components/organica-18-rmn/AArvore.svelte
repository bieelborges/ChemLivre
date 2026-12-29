<script lang="ts">
  // Cena 4: árvore de acoplamento com dois J. Casar com o sinal do H do carbono 2 do cinamaldeído.
  import '../figura-viva/estilo.css';
  import Alca from '../figura-viva/Alca.svelte';
  import { lim } from '../figura-viva/gesto';
  import { dados, linhas } from '../../lib/organica-18-rmn';
  let { descricao }: { descricao: string } = $props();
  const { J12, J23 } = dados.cinamaldeido, P = 8, ALVO = linhas([J23, J12]);
  let a = $state(4), b = $state(0), mexeu = $state(false), tri = $state(false);
  const X = (h: number) => 180 + h * P, ls = $derived(linhas([a, b].filter((j) => j > 0))), certo = $derived((a === J23 && b === J12) || (a === J12 && b === J23));
  const pa = (v: number) => { a = lim(Math.round(v), 1, 14); mexeu = true; if (a === b) tri = true; }, pb = (v: number) => { b = lim(Math.round(v), 0, 14); mexeu = true; if (a === b) tri = true; };
</script>

<section role="group" class="bloco fv" data-area="estrutura" aria-label="A árvore">
  <svg viewBox="0 0 360 330" class="cena-svg" role="group" aria-label={descricao}>
    <path d="M 180 10 V 34" class="tr" />{#each [-1, 1] as s (s)}<path d={`M 180 34 L ${X((s * a) / 2)} 62 V 92`} class="tr u" />{#each [-1, 1] as t (t)}<path d={`M ${X((s * a) / 2)} 92 L ${X((s * a) / 2 + (t * b) / 2)} 122 V 152`} class="tr d" />{/each}{/each}
    <circle cx={X(a / 2)} cy="76" r="11" class="pega u" /><circle cx={X(a / 2 + b / 2)} cy="138" r="11" class="pega d" /><text x="14" y="82" class="rot-b u">J = {a} Hz</text><text x="14" y="144" class="rot-b d">J = {b} Hz</text>
    <path d="M 30 250 H 330" class="eixo" />{#each ls as [p, i] (p)}<path d={`M ${X(p)} 250 V ${250 - (i * 76) / 2 ** 1.2}`} class="pico" class:ok={certo} />{/each}
    <path d="M 30 316 H 330" class="eixo" />{#each ALVO as [p] (p)}<path d={`M ${X(p)} 316 V 282`} class="alvo" />{/each}<text x="14" y="282" class="rot">medido</text><text x="14" y="190" class="rot">seu</text>
    <Alca x={X(a / 2)} y={76} rotulo="Primeiro acoplamento" min={1} max={14} valor={a} texto={`${a} hertz`} cursor="ew-resize" aomover={(q) => pa(((q.x - 180) / P) * 2)} aoseta={(d) => pa(a + d)} /><Alca x={X(a / 2 + b / 2)} y={138} rotulo="Segundo acoplamento" min={0} max={14} valor={b} texto={`${b} hertz`} cursor="ew-resize" aomover={(q) => pb(((q.x - 180) / P) * 2 - a)} aoseta={(d) => pb(b + d)} />
  </svg>
  <p class="msg" role="status" aria-live="polite">
    {#if certo}Casou: {J23} e {J12} Hz. Este hidrogênio do cinamaldeído tem dois vizinhos diferentes, e por isso mostra quatro linhas. {tri ? '' : 'Agora iguale os dois J.'}
    {:else if a === b}J iguais: as linhas do meio caem juntas, e surge um tripleto. É a regra de contar vizinhos.
    {:else if b === 0}{mexeu ? `Só um vizinho, com ${a} Hz: duas linhas.` : 'Um vizinho abre o sinal em dois.'} Abra também o segundo galho.
    {:else}{a} e {b} Hz: quatro linhas de mesma altura. Ajuste os galhos até casar com o sinal medido.{/if}
  </p>
</section>

<style>
  .tr { fill: none; stroke: var(--texto-secundario); stroke-width: 3; stroke-linejoin: round; } .tr.u { stroke: var(--destaque); } .tr.d { stroke: var(--erro); } .pega.u { fill: var(--destaque); } .pega.d { fill: var(--erro); } text.u { fill: var(--destaque); } text.d { fill: var(--erro); } .pico { stroke: var(--texto); stroke-width: 5; } .pico.ok { stroke: var(--acidos); } .alvo { stroke: var(--texto-secundario); stroke-width: 4; }
</style>

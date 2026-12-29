<script lang="ts">
  // Cena 4: prever onde cada ligação absorve no infravermelho. Soltar o marcador revela a banda, e a ligação vibra.
  import '../figura-viva/estilo.css';
  import Alca from '../figura-viva/Alca.svelte';
  import { animar } from '../figura-viva/animar';
  import { lim } from '../figura-viva/gesto';
  import { dados, transmitancia } from '../../lib/organica-17-uv-iv-e-massas';
  let { descricao }: { descricao: string } = $props();
  const X = (v: number) => 28 + ((4000 - v) / 3500) * 318, Y = (t: number) => 252 - t * 1.05, Ms = dados.iv.moleculas;
  let k = $state(0), v = $state(2500), achou = $state<string[]>([]), ult = $state(''), errou = $state(0), fase = $state(0);
  const m = $derived(Ms[k]), falta = $derived(m.bandas.find((b) => !achou.includes(b.id))), viva = $derived(m.bandas.find((b) => b.id === ult && v >= b.faixa[0] && v <= b.faixa[1])), w = $derived(viva ? 4 * Math.sin(fase) : 0);
  const curva = $derived.by(() => { const bs = m.bandas.filter((b) => achou.includes(b.id)); return Array.from({ length: 176 }, (_, i) => 4000 - i * 20).map((q) => `${X(q).toFixed(1)},${Y(transmitancia(q, bs)).toFixed(1)}`).join(' '); });
  $effect(() => { if (viva) return animar((dt) => { fase += dt * 14; }); });
  const muda = (q: number) => { v = lim(Math.round(q / 10) * 10, 600, 3900); ult = ''; errou = 0; };
  function solta() { const b = m.bandas.find((q) => v >= q.faixa[0] && v <= q.faixa[1]); if (b) { ult = b.id; if (!achou.includes(b.id)) achou = [...achou, b.id]; } else errou = v > (falta?.v ?? 0) ? 1 : -1; }
  // átomos: [rótulo, x, y]; ligações: [a, b, ordem, banda]
  const D = [{ a: [['H', 40, 60], ['C', 82, 60], ['C', 136, 60], ['CH₂', 186, 60], ['C', 236, 60], ['O', 236, 22], ['OCH₃', 296, 60]], l: [[0, 1, 1, 'ch3'], [1, 2, 3, 'cc'], [2, 3, 1, ''], [3, 4, 1, ''], [4, 5, 2, 'co'], [4, 6, 1, '']] }, { a: [['H', 70, 40], ['CH', 110, 62], ['CH', 164, 62], ['CH₂', 214, 62], ['O', 262, 62], ['H', 300, 40]], l: [[0, 1, 1, 'ch2'], [1, 2, 2, 'c2'], [2, 3, 1, ''], [3, 4, 1, ''], [4, 5, 1, 'oh']] }] as { a: [string, number, number][]; l: [number, number, number, string][] }[];
  const pos = (i: number) => { const p = D[k].a[i], l = D[k].l.find((q) => q[3] && q[3] === viva?.id && (q[0] === i || q[1] === i)); if (!l) return viva?.id === 'ch' && i === 3 ? [p[1], p[2] + w] : [p[1], p[2]]; const o = D[k].a[l[0] === i ? l[1] : l[0]], d = Math.hypot(p[1] - o[1], p[2] - o[2]); return [p[1] + ((p[1] - o[1]) / d) * w, p[2] + ((p[2] - o[2]) / d) * w]; };
</script>

<section role="group" class="bloco fv" data-area="estrutura" aria-label="Onde a ligação vibra">
  <svg viewBox="0 0 360 316" class="cena-svg" role="group" aria-label={descricao}>
    {#each D[k].l as [a, b, o, id] (a + '-' + b)}{@const p = pos(a)}{@const q = pos(b)}{@const d = Math.hypot(q[0] - p[0], q[1] - p[1])}{#each Array.from({ length: o }, (_, j) => (j - (o - 1) / 2) * 7) as s (s)}<path d={`M ${p[0] - ((q[1] - p[1]) / d) * s} ${p[1] + ((q[0] - p[0]) / d) * s} L ${q[0] - ((q[1] - p[1]) / d) * s} ${q[1] + ((q[0] - p[0]) / d) * s}`} class="li" class:viva={!!id && viva?.id === id} class:foi={!!id && achou.includes(id)} />{/each}{/each}
    {#each D[k].a as [t], i (i)}{@const p = pos(i)}<rect x={p[0] - (t.length > 2 ? 20 : 12)} y={p[1] - 12} width={t.length > 2 ? 40 : 24} height="24" rx="11" class="at" class:viva={viva?.id === 'ch' && i === 3} /><text x={p[0]} y={p[1] + 5} text-anchor="middle" class="bola-t">{t}</text>{/each}
    <path d="M 28 146 V 252 H 346" class="eixo" /><polyline points={curva} class="ir" />{#each m.bandas.filter((b) => achou.includes(b.id)) as b (b.id)}<text x={X(b.v) + 7} y={Y(transmitancia(b.v, m.bandas)) + 2} class="rot-b">{b.l}</text>{/each}{#each [3500, 2500, 1500] as q (q)}<text x={X(q)} y="306" text-anchor="middle" class="rot">{q}</text>{/each}<text x="346" y="306" text-anchor="end" class="rot">cm⁻¹</text>
    <path d={`M ${X(v)} 136 V 252`} class="cur" /><circle cx={X(v)} cy="266" r="13" class="pega" /><Alca x={X(v)} y={266} rotulo="Marcador do espectro" min={600} max={3900} valor={v} texto={`${v} por centímetro`} cursor="ew-resize" aomover={(p) => muda(4000 - ((p.x - 28) / 318) * 3500)} aoseta={(d) => muda(v - d * 50)} aosoltar={solta} /><text x={X(v)} y="130" text-anchor="middle" class="rot-b">{v}</text>
  </svg>
  <p class="msg" role="status" aria-live="polite">
    {#if !falta}{k ? 'Pronto. A O–H é larga e inconfundível; é a primeira coisa que se procura.' : 'Quatro bandas, quatro ligações. H leve vibra rápido; tripla vibra mais rápido que dupla.'} Abaixo de 1500, tudo se mistura: é a impressão digital.
    {:else if viva}{viva.l} em {viva.v} cm⁻¹. Agora procure a {falta.l}.
    {:else if errou}Nada em {v}. A {falta.l} absorve mais {errou > 0 ? 'à direita, em número menor' : 'à esquerda, em número maior'}.
    {:else if ult === '' && v !== 2500}Solte em {v} para testar. Procurada: {falta.l}.
    {:else}O espectro ainda está em branco. Onde vai absorver a {falta.l}? Leve o marcador até lá e solte.{/if}
  </p>
  {#if !falta}<button type="button" class="recomecar" onclick={() => { k = 1 - k; achou = []; ult = ''; v = 2500; errou = 0; }}>{k ? 'Recomeçar' : 'Outra molécula'}</button>{/if}
</section>

<style>
  .li { stroke: var(--texto); stroke-width: 3; } .li.foi { stroke: var(--acidos); } .li.viva { stroke: var(--erro); stroke-width: 4.4; } .at { fill: var(--superficie); stroke: var(--texto-secundario); stroke-width: 1.8; } .at.viva { stroke: var(--erro); stroke-width: 3; } .ir { fill: none; stroke: var(--erro); stroke-width: 2.6; } .cur { stroke: var(--destaque); stroke-width: 2; stroke-dasharray: 4 4; } .pega { fill: var(--destaque); }
</style>

<script lang="ts">
  // Cena 6: Langmuir–Hinshelwood. Dois gases disputam o mesmo piso; a velocidade depende de haver vizinhos A e B.
  import '../figura-viva/estilo.css';
  import Alca from '../figura-viva/Alca.svelte';
  import { lim } from '../figura-viva/gesto';
  import { disputa } from '../../lib/fisico-quimica-14-dinamica-eyring-e-catalise';
  let { descricao }: { descricao: string } = $props();
  const BS = [2, 5], M = 12;
  let k = $state(0), a = $state(0), pts = $state<number[]>([]), achou = $state(false);
  const b = $derived(BS[k]), o = $derived(1 + b), s = $derived(disputa(a, b)), top = $derived(disputa(o, b).v), rel = $derived(s.v / top);
  const nA = $derived(Math.round(s.A * 30)), nB = $derived(Math.min(30 - nA, Math.round(s.B * 30))), X = (v: number) => 208 + (v / M) * 138, Y = (v: number) => 268 - (v / top) * 74;
  const piso = $derived(Array.from({ length: 30 }, (_, i) => { const u = (i * 11) % 30; return u < nA ? 'a' : u < nA + nB ? 'b' : ''; }));
  const pares = $derived.by(() => { const l: [number, number][] = [], us = new Set<number>(); piso.forEach((q, i) => { if (!q || us.has(i)) return; for (const j of [i % 10 < 9 ? i + 1 : -1, i + 10]) if (j >= 0 && j < 30 && piso[j] && piso[j] !== q && !us.has(j)) { l.push([i, j]); us.add(i); us.add(j); break; } }); return l; });
  const cx = (i: number) => 26 + (i % 10) * 34, cy = (i: number) => 40 + Math.floor(i / 10) * 34;
  const poe = (v: number) => { a = lim(Math.round(v * 4) / 4, 0, M); }, solta = () => { if (!pts.includes(a)) pts = [...pts.slice(-9), a]; if (a > 0 && rel > 0.985) achou = true; };
</script>

<section role="group" class="bloco fv" data-area="estrutura" aria-label="A disputa pelo piso">
  <svg viewBox="0 0 360 310" class="cena-svg" role="group" aria-label={descricao}>
    <rect x="6" y="20" width="348" height="110" rx="10" class="piso" />{#each pares as [i, j] (i)}<path d={`M ${cx(i)} ${cy(i)} L ${cx(j)} ${cy(j)}`} class="par-l" />{/each}{#each piso as q, i (i)}<circle cx={cx(i)} cy={cy(i)} r="11.5" class={'l ' + q} />{#if q}<text x={cx(i)} y={cy(i) + 5} text-anchor="middle" class="bola-t">{q.toUpperCase()}</text>{/if}{/each}
    <path d="M 40 168 V 276 H 84 V 168" class="vidro-c" /><rect x="42" y={274 - (a / M) * 100} width="40" height={(a / M) * 100} class="ga" /><circle cx="62" cy={274 - (a / M) * 100} r="11" class="pega" /><path d="M 116 168 V 276 H 160 V 168" class="vidro-c" /><rect x="118" y={274 - (b / M) * 100} width="40" height={(b / M) * 100} class="gb" /><text x="62" y="298" text-anchor="middle" class="rot">gás A</text><text x="138" y="298" text-anchor="middle" class="rot">gás B, fixo</text>
    <path d="M 208 180 V 268 H 350" class="eixo" />{#if achou}<polyline points={Array.from({ length: 49 }, (_, i) => `${X(i / 4)},${Y(disputa(i / 4, b).v)}`).join(' ')} class="curva-e" />{/if}{#each pts as v (v)}<circle cx={X(v)} cy={Y(disputa(v, b).v)} r="4" class="med" />{/each}<circle cx={X(a)} cy={Y(s.v)} r="6.5" class="ponto" /><text x="212" y="166" class="rot">velocidade</text><text x="350" y="288" text-anchor="end" class="rot">pressão de A</text>
    <Alca x={62} y={274 - (a / M) * 100} w={56} h={46} rotulo="Pressão de A" min={0} max={M} valor={a} texto={`${nA} lugares com A, ${nB} com B, velocidade ${Math.round(rel * 100)}% da maior`} cursor="ns-resize" aomover={(p) => poe(((274 - p.y) / 100) * M)} aoseta={(d) => { poe(a + d * 0.5); }} aosoltar={solta} />
  </svg>
  <p class="msg" role="status" aria-live="polite">
    {#if achou && k}De novo no equilíbrio entre os dois. Com mais B, é preciso mais A para dividir o piso.
    {:else if achou && rel > 0.985}Aqui a velocidade é a maior: A e B ocupam {nA} e {nB} lugares, os dois dividem o piso, e há o maior número de vizinhos.
    {:else if achou}Velocidade em {Math.round(rel * 100)}% da maior. Pôr mais reagente nem sempre acelera.
    {:else if a === 0}Só B no piso, e nada acontece: a reação pede A e B vizinhos. Aumente o gás A. Quanto mais, melhor?
    {:else if a > o}A tomou o piso: {nA} lugares contra {nB} de B. Velocidade em {Math.round(rel * 100)}% da maior. Passou do ponto?
    {:else}{nA} {nA === 1 ? 'lugar' : 'lugares'} com A, {nB} com B. Velocidade em {Math.round(rel * 100)}% da maior. Procure o topo.{/if}
  </p>
  {#if achou}<button type="button" class="recomecar" onclick={() => { k = 1 - k; a = 0; pts = []; achou = false; }}>{k ? 'Voltar a menos B' : 'Pôr mais B'}</button>{/if}
</section>

<style>
  .piso { fill: var(--superficie); stroke: var(--texto-secundario); stroke-width: 2; } .l { fill: none; stroke: var(--borda); stroke-width: 1.8; } .l.a { fill: var(--redox-suave); stroke: var(--redox); stroke-width: 2.4; } .l.b { fill: var(--acidos-suave); stroke: var(--acidos); stroke-width: 2.4; } .par-l { stroke: var(--aviso); stroke-width: 9; stroke-linecap: round; } .ga { fill: var(--redox); opacity: 0.45; } .gb { fill: var(--acidos); opacity: 0.45; } .pega { fill: var(--destaque); } .med { fill: var(--superficie); stroke: var(--texto); stroke-width: 1.8; }
</style>

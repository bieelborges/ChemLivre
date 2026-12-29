<script lang="ts">
  // Cena 2: trocar os dois vizinhos da carbonila e ver quantas moléculas viram hidrato na água.
  import '../figura-viva/estilo.css';
  import Peca from '../figura-viva/Peca.svelte';
  import { hidrato } from '../../lib/organica-10-aldeidos-e-cetonas';
  let { descricao }: { descricao: string } = $props();
  const G: Record<string, { t: string; nome: string; r: number }> = { h: { t: 'H', nome: 'hidrogênio', r: 13 }, me: { t: 'CH₃', nome: 'metila', r: 22 }, cl: { t: 'CCl₃', nome: 'triclorometila', r: 25 } };
  let g = $state(['me', 'me']), vistos = $state<string[]>(['mm']);
  const h = $derived(hidrato(g[0], g[1])), f = $derived(h ? (h.hidrato ?? (h.id === 'hc' ? 98 : 50)) : 0), n = $derived(h?.id === 'hh' ? 40 : h?.id === 'mm' ? 0 : Math.round(f * 0.4));
  function poe(k: string, onde: string) { const i = +onde; g = g.map((q, j) => (j === i ? k : q)); const x = hidrato(g[0], g[1]); if (x && !vistos.includes(x.id)) vistos = [...vistos, x.id]; }
  const POS = [{ x: 104, y: 122 }, { x: 196, y: 122 }];
</script>

<section role="group" class="bloco fv" data-area="estrutura" aria-label="Mergulhar na água">
  <svg viewBox="0 0 360 330" class="cena-svg" role="group" aria-label={descricao}>
    <path d="M 150 88 L 104 122 M 150 88 L 196 122" class="lig" /><path d="M 146 88 V 44 M 154 88 V 44" class="lig" /><circle cx="150" cy="34" r="17" class="oo" /><text x="150" y="39" text-anchor="middle" class="simb">O</text><circle cx="150" cy="90" r="13" class="cc" /><text x="150" y="95" text-anchor="middle" class="bola-t">C</text>
    {#each g as q, i (i)}<circle cx={POS[i].x} cy={POS[i].y} r={G[q].r} class="gr" class:cl={q === 'cl'} /><text x={POS[i].x} y={POS[i].y + 4} text-anchor="middle" class="bola-t">{G[q].t}</text>{/each}<text x="20" y="28" class="rot-b">{h ? h.nome : 'não testado'}</text>
    <!-- amostra de 40 moléculas -->
    <rect x="20" y="164" width="320" height="82" rx="10" class="agua" />{#each Array.from({ length: 40 }) as _, i (i)}{@const x = 38 + (i % 10) * 31.5}{@const y = 178 + Math.floor(i / 10) * 18}{#if h && (i * 17) % 40 < n}<path d={`M ${x - 7} ${y + 5} L ${x} ${y} L ${x + 7} ${y + 5} M ${x} ${y} L ${x - 5} ${y - 6} M ${x} ${y} L ${x + 5} ${y - 6}`} class="hid" />{:else}<path d={`M ${x - 7} ${y + 5} L ${x} ${y} L ${x + 7} ${y + 5} M ${x - 2} ${y} V ${y - 8} M ${x + 2} ${y} V ${y - 8}`} class="livre" />{/if}{/each}
    <text x="20" y="264" class="rot">C=O livre em cinza, hidrato em verde</text><text x="340" y="264" text-anchor="end" class="rot-b">{h ? (h.hidrato !== null ? `${String(h.hidrato).replace('.', ',')}%` : h.texto) : '?'}</text>
    {#each Object.keys(G) as k, i (k)}<Peca casa={{ x: [256, 316, 300][i], y: [36, 46, 118][i] }} w={52} h={52} raio={36} alvos={POS.map((p, j) => ({ id: String(j), ...p, nome: j ? 'vizinho da direita' : 'vizinho da esquerda' }))} rotulo={`Grupo ${G[k].nome}`} aoencaixar={(o) => poe(k, o)}><circle r={G[k].r} class="gr" class:cl={k === 'cl'} /><text y="4" text-anchor="middle" class="bola-t">{G[k].t}</text></Peca>{/each}
  </svg>
  <p class="msg" role="status" aria-live="polite">
    {#if !h}Essa combinação não está no livro. Tente com pelo menos um H, ou com duas metilas.
    {:else if h.id === 'mm'}Acetona em água: só 1 molécula em 1000 vira hidrato, C(OH)₂. Troque as metilas por H. Mais ou menos hidrato?
    {:else if h.id === 'hh'}Formaldeído: 999 em cada 1000 viram hidrato. Sem grupos volumosos nem doadores, o carbono fica exposto e muito positivo.
    {:else if h.id === 'hc'}Cloral: quase todo hidratado. Três cloros puxam elétrons e deixam o carbono faminto.
    {:else}Um H e uma metila: acetaldeído, no meio do caminho. Aldeídos reagem mais que cetonas.{/if}
  </p>
</section>

<style>
  .oo { fill: var(--erro-suave); stroke: var(--erro); stroke-width: 2.4; } .cc { fill: var(--superficie); stroke: var(--texto); stroke-width: 2.2; } .gr { fill: var(--superficie); stroke: var(--texto-secundario); stroke-width: 2.2; } .gr.cl { fill: var(--aviso-suave); stroke: var(--aviso); } .agua { fill: var(--destaque-suave); opacity: 0.6; } .livre { fill: none; stroke: var(--texto-secundario); stroke-width: 1.6; stroke-linecap: round; } .hid { fill: none; stroke: var(--acidos); stroke-width: 2.6; stroke-linecap: round; }
</style>

<script lang="ts">
  // Cena 2: aldólica mista: grade doador × receptor; escolher o par que dá um produto só.
  import '../figura-viva/estilo.css';
  import Peca from '../figura-viva/Peca.svelte';
  import { dados, produtos } from '../../lib/organica-14-condensacoes-e-michael';
  let { descricao }: { descricao: string } = $props();
  const Q = dados.mista.lista, PX = [56, 138, 220, 304], NM = ['acetaldeído', 'propanal', 'benzaldeído', 'cetona'], SL = [{ id: '0', x: 60, y: 62 }, { id: '1', x: 60, y: 130 }];
  let s = $state<(number | null)[]>([null, null]), viu4 = $state(false);
  const cheio = $derived(s[0] !== null && s[1] !== null), n = $derived(cheio ? produtos(Q[s[0]!], Q[s[1]!]) : 0);
  const poe = (i: number, k: string) => { const j = +k; if (s[1 - j] === i) s[1 - j] = null; s[j] = i; if (s[0] !== null && s[1] !== null && produtos(Q[s[0]], Q[s[1]]) === 4) viu4 = true; };
</script>

{#snippet mol(i: number)}<rect x="-37" y="-21" width="74" height="42" rx="12" class={'m m' + i} /><text y="5" text-anchor="middle" class="bola-t f">{Q[i].f}</text>{/snippet}
<section role="group" class="bloco fv" data-area="estrutura" aria-label="Quantos produtos">
  <svg viewBox="0 0 360 312" class="cena-svg" role="group" aria-label={descricao}>
    <path d="M 14 24 V 158 Q 14 170 26 170 H 94 Q 106 170 106 158 V 24" class="vidro-c" />{#each SL as l, j (l.id)}{#if s[j] === null}<rect x={l.x - 37} y={l.y - 21} width="74" height="42" rx="12" class="lugar" />{:else}<g transform={`translate(${l.x} ${l.y})`}>{@render mol(s[j]!)}</g>{/if}{/each}
    <text x="262" y="16" text-anchor="middle" class="rot">quem recebe</text><text x="150" y="16" text-anchor="middle" class="rot">quem doa</text>
    {#each [0, 1] as c (c)}{#if s[c] !== null}<text x={224 + c * 78} y="38" text-anchor="middle" class="mini">{Q[s[c]!].f}</text>{/if}{/each}
    {#each [0, 1] as l (l)}{#if s[l] !== null}<text x="150" y={82 + l * 68} text-anchor="middle" class="mini">{Q[s[l]!].f}</text>{/if}{#each [0, 1] as c (c)}{@const ok = cheio && Q[s[l]!].doa && Q[s[c]!].recebe}<rect x={188 + c * 78} y={48 + l * 68} width="72" height="60" rx="10" class="cel" class:ok />{#if ok}<path d={`M ${206 + c * 78} ${84 + l * 68} l 12 -10 l 12 10 l 12 -10`} class="lig" />{:else if cheio}<path d={`M ${214 + c * 78} ${68 + l * 68} l 20 20 m 0 -20 l -20 20`} class="xis" />{/if}{/each}{/each}
    {#if cheio}<text x="262" y="206" text-anchor="middle" class="rot-b">{n} {n === 1 ? 'produto' : 'produtos'}</text>{/if}
    {#each Q as q, i (q.id)}<Peca casa={{ x: PX[i], y: 252 }} w={78} h={50} raio={46} mostrarLugares={false} alvos={SL.map((l) => ({ ...l, nome: `lugar ${+l.id + 1} do frasco` }))} rotulo={q.id} aoencaixar={(k) => poe(i, k)}>{@render mol(i)}</Peca><text x={PX[i]} y="292" text-anchor="middle" class="mini">{NM[i]}</text>{/each}
  </svg>
  <p class="msg" role="status" aria-live="polite">
    {#if cheio && n === 1}Um só! O benzaldeído não tem H vizinho, então só recebe. A cetona doa bem e recebe mal. No livro, 78% de rendimento.
    {:else if cheio && n === 4}Quatro produtos misturados: os dois doam e os dois recebem. Troque um deles.
    {:else if cheio && n === 2}Dois produtos: {s.includes(2) ? 'o benzaldeído só recebe, mas o outro ainda reage consigo mesmo' : 'a cetona só doa, mas o outro ainda reage consigo mesmo'}. Dá para chegar a um?
    {:else if s[0] !== null || s[1] !== null}Falta outra carbonila no frasco.
    {:else}Leve duas carbonilas ao frasco, com base. Cada casa é um par: linha doa, coluna recebe. Procure o par que dá um produto só.{/if}
  </p>
</section>

<style>
  .m { stroke-width: 2.4; } .m0 { fill: var(--aviso-suave); stroke: var(--aviso); } .m1 { fill: var(--destaque-suave); stroke: var(--destaque); } .m2 { fill: var(--redox-suave); stroke: var(--redox); } .m3 { fill: var(--acidos-suave); stroke: var(--acidos); } .f { font-size: 12px; } .mini { font-size: 11px; font-weight: 700; fill: var(--texto); } .cel { fill: none; stroke: var(--borda); stroke-width: 1.8; } .cel.ok { fill: var(--acidos-suave); stroke: var(--acidos); } .xis { stroke: var(--texto-secundario); stroke-width: 2.4; }
</style>

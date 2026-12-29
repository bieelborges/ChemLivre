<script lang="ts">
  // Cena 5: quatro reações, cada uma parada por um didesoxi. No gel, o mais curto desce mais; lê-se de baixo para cima.
  import '../figura-viva/estilo.css';
  import Peca from '../figura-viva/Peca.svelte';
  import { complementar, dados, faixas, type Base } from '../../lib/bioquimica-06-acidos-nucleicos';
  let { descricao }: { descricao: string } = $props();

  const SEQ = dados.gel.sequencia, N = SEQ.length, L: Base[] = ['A', 'C', 'G', 'T'], X = (k: number) => 52 + k * 46, Y = (n: number) => 254 - (n - 1) * 21;
  let corridas = $state<Base[]>([]), lido = $state(0), aviso = $state('');
  const todas = $derived(corridas.length === 4), fim = $derived(lido === N);
  function tocar(n: number) {
    if (!todas) { aviso = 'Aplique primeiro os quatro tubos.'; return; }
    if (n <= lido) return;
    if (n === lido + 1) { lido = n; aviso = ''; } else aviso = !lido ? `Essa faixa tem ${n} letras. Comece pela mais baixa de todas: o pedaço mais curto corre mais.` : `Essa faixa tem ${n} letras. Falta a de ${lido + 1}, logo acima da última lida: o pedaço mais curto corre mais.`;
  }
</script>

<section role="group" class="bloco fv" data-area="acidos" aria-label="Ler o gel">
  <svg viewBox="0 0 360 340" class="cena-svg" role="group" aria-label={descricao}>
    <rect x="24" y="42" width="196" height="226" rx="8" class="gel" />
    {#each L as b, k (b)}<rect x={X(k) - 16} y="48" width="32" height="9" rx="2" class="poco" /><text x={X(k)} y="32" text-anchor="middle" class="rot-b">{b}</text>
      {#if corridas.includes(b)}{#each faixas(SEQ, b) as n (n)}<rect x={X(k) - 16} y={Y(n) - 4} width="32" height="8" rx="4" class="faixa" class:lida={n <= lido} />{/each}{/if}{/each}
    <path d="M 12 70 V 256 m -5 -8 l 5 9 l 5 -9" class="corre" />
    <!-- pedaços -->
    <text x="236" y="34" class="rot">pedaços lidos</text>
    {#each Array(lido) as _, i (i)}{@const n = i + 1}<g>{#each [...SEQ.slice(0, n)] as c, j (j)}<text x={236 + j * 12.6} y={Y(n) + 5} class="let" class:ult={j === n - 1}>{c}</text>{/each}</g>{/each}
    {#each L as b, k (b)}{#if corridas.includes(b)}{#each faixas(SEQ, b) as n (n)}<rect x={X(k) - 23} y={Y(n) - 22} width="46" height="44" class="toque" role="button" tabindex="0" aria-label={`Faixa de ${b}, ${n} letras${n <= lido ? ', lida' : ''}`} onclick={() => tocar(n)} onkeydown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); tocar(n); } }} />{/each}{/if}{/each}
    {#each L as b, k (b)}{#if !corridas.includes(b)}<Peca casa={{ x: 50 + k * 80, y: 304 }} raio={60} alvos={[{ id: b, x: X(k), y: 52, nome: `poço ${b}` }]} rotulo={`Tubo com didesoxi ${b}`} aoencaixar={() => (corridas = [...corridas, b])}><path d="M -12 -20 H 12 V 6 L 0 22 L -12 6 Z" class="tubo" /><text y="3" text-anchor="middle" class="bola-t">{b}</text></Peca><text x={50 + k * 80} y="338" text-anchor="middle" class="rot">para em {b}</text>{/if}{/each}
    {#if fim}<text x="24" y="296" class="rot-b">5′ {[...SEQ].join(' ')} 3′</text><text x="24" y="318" class="rot">molde: 3′ {[...complementar(SEQ)].join(' ')} 5′</text>{/if}
  </svg>
  <p class="msg" role="status" aria-live="polite">
    {#if aviso}{aviso}
    {:else if fim}Lido: {SEQ}. É a fita copiada; o DNA que serviu de molde tem as letras complementares.
    {:else if todas}{lido ? `Letra ${lido}: ${SEQ[lido - 1]}. Suba um degrau.` : 'O pedaço mais curto desceu mais. Toque nas faixas em ordem, do mais curto ao mais longo.'}
    {:else if corridas.length}As faixas são os pedaços que pararam em {corridas.at(-1)}. Aplique os outros tubos.
    {:else}Em cada tubo, a cópia do DNA para ao acaso numa letra: A, C, G ou T. Leve cada tubo ao seu poço e deixe correr.{/if}
  </p>
  {#if corridas.length}<button type="button" class="recomecar" onclick={() => { corridas = []; lido = 0; aviso = ''; }}>Gel novo</button>{/if}
</section>

<style>
  .gel { fill: var(--destaque-suave); stroke: var(--borda); } .poco { fill: var(--superficie); stroke: var(--texto-secundario); } .faixa { fill: var(--texto); } .lida { fill: var(--destaque); } .corre { stroke: var(--texto-secundario); stroke-width: 2; fill: none; } .let { font-size: 13px; fill: var(--texto-secundario); } .ult { fill: var(--destaque); font-weight: 700; } .tubo { fill: var(--superficie); stroke: var(--texto); stroke-width: 2; }
</style>

<script lang="ts">
  // Cena 5: o diazônio procura um anel rico em elétrons; a ponte N=N liga os dois anéis e nasce cor.
  import '../figura-viva/estilo.css';
  import Peca from '../figura-viva/Peca.svelte';
  import { corDoComprimentoDeOnda, hex } from '../../lab/modelos/cor';
  let { descricao }: { descricao: string } = $props();
  const PZ = [{ id: 'benzeno', t: '', x: 60, ok: 0 }, { id: 'fenol', t: 'OH', x: 140, ok: 600 }, { id: 'nitrobenzeno', t: 'NO₂', x: 220, ok: 0 }, { id: 'dimetilanilina', t: 'N(CH₃)₂', x: 300, ok: 582 }];
  let f = $state<string[]>([]), m = $state('');
  const at = $derived(PZ.find((p) => p.id === m)), cor = (nm: number) => hex(corDoComprimentoDeOnda(nm));
</script>

{#snippet anel(r: number)}<path d={`M 0 ${-r} L ${r * 0.87} ${-r / 2} V ${r / 2} L 0 ${r} L ${-r * 0.87} ${r / 2} V ${-r / 2} Z M 0 ${-r * 0.74} L ${r * 0.64} ${-r * 0.37} M ${r * 0.64} ${r * 0.37} L 0 ${r * 0.74} M ${-r * 0.64} ${r * 0.37} V ${-r * 0.37}`} class="lig" />{/snippet}
<section role="group" class="bloco fv" data-area="estrutura" aria-label="Fazer um corante">
  <svg viewBox="0 0 360 330" class="cena-svg" role="group" aria-label={descricao}>
    {#if at?.ok}<rect x="20" y="18" width="320" height="92" rx="14" class="pano" style={`fill:${cor(at.ok)}`} /><g transform="translate(78 64)">{@render anel(24)}<path d="M 21 0 L 46 0 M 60 -3 H 82 M 60 3 H 82 M 96 0 H 121" class="lig" /><text x="53" y="5" text-anchor="middle" class="simb">N</text><text x="89" y="5" text-anchor="middle" class="simb">N</text><g transform="translate(142 0)">{@render anel(24)}<path d="M 21 0 H 38" class="lig" /><text x="42" y="5" class="simb">{at.t}</text></g></g><rect x="20" y="18" width="320" height="92" rx="14" class="moldura" />{:else}<rect x="20" y="18" width="320" height="92" rx="14" class="moldura vazia" /><text x="180" y="70" text-anchor="middle" class="rot">pano sem cor</text>{/if}
    {#each PZ as p (p.id)}<g transform={`translate(${p.x} 168)`} class:usado={f.includes(p.id)}>{@render anel(22)}{#if p.t}<path d="M 0 22 V 34" class="lig" /><text y="47" text-anchor="middle" class="mini">{p.t}</text>{/if}</g><text x={p.x} y={p.id === 'nitrobenzeno' || p.id === 'dimetilanilina' ? 240 : 232} text-anchor="middle" class="rot p">{p.id === 'dimetilanilina' ? 'dimetilanilina' : p.id}</text>{/each}
    <Peca casa={{ x: 170, y: 286 }} w={120} h={58} raio={40} mostrarLugares={false} alvos={PZ.map((p) => ({ id: p.id, x: p.x, y: 168, nome: p.id }))} rotulo="Sal de diazônio" aoencaixar={(k) => { m = k; if (!f.includes(k)) f = [...f, k]; }}><g transform="translate(-28 0)">{@render anel(20)}</g><path d="M -10 0 H 6" class="lig" /><rect x="6" y="-15" width="42" height="30" rx="15" class="dz" /><text x="27" y="5" text-anchor="middle" class="bola-t">N₂⁺</text></Peca>
  </svg>
  <p class="msg" role="status" aria-live="polite">
    {#if m === 'fenol'}Colou no lugar oposto ao OH e ficou laranja. A ponte N=N liga os dois anéis num só caminho de elétrons. {f.includes('dimetilanilina') ? '' : 'Há outro parceiro.'}
    {:else if m === 'dimetilanilina'}Amarelo vivo, também no lugar oposto. Já coloriu margarina, uso que foi abandonado. {f.includes('fenol') ? '' : 'Há outro parceiro.'}
    {:else if m === 'benzeno'}Nada: o N₂⁺ é um eletrófilo fraco, e o benzeno puro não é rico o bastante. Procure um anel que doe mais.
    {:else if m}Nada: o NO₂ rouba elétrons do anel, e o diazônio procura o contrário.
    {:else}O sal de diazônio quer elétrons. Leve-o ao anel que tenha de sobra e tinja o pano.{/if}
  </p>
</section>

<style>
  .pano { opacity: 0.55; } .moldura { fill: none; stroke: var(--texto-secundario); stroke-width: 2; } .moldura.vazia { stroke-dasharray: 5 5; } .dz { fill: var(--destaque-suave); stroke: var(--destaque); stroke-width: 2.4; } .mini { font-size: 11px; font-weight: 800; fill: var(--texto); } .usado { opacity: 0.6; } .p { font-size: 11px; }
</style>

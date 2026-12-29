<script lang="ts">
  // Cena 5: cortar o éter terc-butil metílico de um lado ou do outro e tentar refazê-lo por Williamson.
  import '../figura-viva/estilo.css';
  import Peca from '../figura-viva/Peca.svelte';
  import { williamson } from '../../lib/organica-09-alcoois-e-epoxidos';
  let { descricao }: { descricao: string } = $props();
  let corte = $state<'' | 'esq' | 'dir'>(''), fim = $state(''), sabe = $state(false);
  // corte à direita: terc-butóxido + iodometano; à esquerda: metóxido + cloreto de terc-butila
  const junta = () => { fim = williamson(corte === 'dir' ? 'CH3' : 'terc'); if (fim === 'éter') sabe = true; };
  const teclas = (e: KeyboardEvent, c: 'esq' | 'dir') => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); corte = c; } };
</script>

{#snippet tbu(x: number, y: number)}<path d={`M ${x} ${y} L ${x - 30} ${y - 34} M ${x} ${y} L ${x - 40} ${y + 6} M ${x} ${y} L ${x - 14} ${y + 40}`} class="lig" /><circle cx={x - 34} cy={y - 38} r="19" class="me" /><circle cx={x - 46} cy={y + 7} r="19" class="me" /><circle cx={x - 16} cy={y + 46} r="19" class="me" />{#each [[-34, -34], [-46, 11], [-16, 50]] as [a, b], i (i)}<text x={x + a} y={y + b} text-anchor="middle" class="bola-t peq">CH₃</text>{/each}<circle cx={x} cy={y} r="13" class="cc" /><text {x} y={y + 5} text-anchor="middle" class="bola-t">C</text>{/snippet}
<section role="group" class="bloco fv" data-area="estrutura" aria-label="Onde cortar o éter">
  <svg viewBox="0 0 360 310" class="cena-svg" role="group" aria-label={descricao}>
    {#if !corte}
      {@render tbu(128, 130)}<path d="M 141 130 H 186 M 214 130 H 262" class="lig" /><circle cx="200" cy="130" r="16" class="oo" /><text x="200" y="135" text-anchor="middle" class="bola-t">O</text><circle cx="280" cy="130" r="20" class="me" /><text x="280" y="135" text-anchor="middle" class="bola-t peq">CH₃</text>
      {#each [['esq', 164], ['dir', 238]] as const as [c, x] (c)}<path d={`M ${x} 98 V 162`} class="corte" /><path d={`M ${x - 9} 88 l 9 12 l 9 -12`} class="tes" /><rect x={x - 24} y="82" width="48" height="96" class="toque" role="button" tabindex="0" aria-label={c === 'esq' ? 'Cortar entre o carbono terciário e o oxigênio' : 'Cortar entre o oxigênio e o CH₃'} onclick={() => (corte = c)} onkeydown={(e) => teclas(e, c)} />{/each}
      <text x="180" y="222" text-anchor="middle" class="rot-b">éter terc-butil metílico</text>
    {:else if fim === 'éter'}
      {@render tbu(128, 130)}<path d="M 141 130 H 186" class="lig" /><path d="M 214 130 H 262" class="lig nova" /><circle cx="200" cy="130" r="16" class="oo" /><text x="200" y="135" text-anchor="middle" class="bola-t">O</text><circle cx="280" cy="130" r="20" class="me" /><text x="280" y="135" text-anchor="middle" class="bola-t peq">CH₃</text><text x="180" y="222" text-anchor="middle" class="rot-b">éter + I⁻</text>
    {:else if fim}
      <path d="M 122 126 L 176 126 M 122 134 L 176 134" class="lig" /><path d="M 116 124 L 90 96 M 116 136 L 90 166 M 184 124 L 208 98 M 184 136 L 208 164" class="lig" /><circle cx="84" cy="90" r="19" class="me" /><circle cx="84" cy="172" r="19" class="me" /><text x="84" y="94" text-anchor="middle" class="bola-t peq">CH₃</text><text x="84" y="176" text-anchor="middle" class="bola-t peq">CH₃</text><text x="216" y="96" class="simb">H</text><text x="216" y="174" class="simb">H</text><circle cx="118" cy="130" r="13" class="cc" /><circle cx="180" cy="130" r="13" class="cc" /><text x="118" y="135" text-anchor="middle" class="bola-t">C</text><text x="180" y="135" text-anchor="middle" class="bola-t">C</text><text x="180" y="222" text-anchor="middle" class="rot-b">2-metilpropeno + CH₃OH + Cl⁻</text>
    {:else if corte === 'dir'}
      <circle cx="238" cy="110" r="22" class="me" /><path d="M 260 110 H 288" class="lig" /><circle cx="308" cy="110" r="22" class="hal" /><text x="238" y="114" text-anchor="middle" class="bola-t peq">CH₃</text><text x="308" y="115" text-anchor="middle" class="bola-t">I</text><text x="272" y="160" text-anchor="middle" class="rot-b">iodometano</text><text x="84" y="298" text-anchor="middle" class="rot-b">terc-butóxido</text>
    {:else}
      {@render tbu(238, 108)}<path d="M 251 108 H 286" class="lig" /><circle cx="306" cy="108" r="21" class="hal" /><text x="306" y="113" text-anchor="middle" class="bola-t">Cl</text><text x="262" y="196" text-anchor="middle" class="rot-b">cloreto de terc-butila</text><text x="70" y="286" text-anchor="middle" class="rot-b">metóxido</text>
    {/if}
    {#if corte && !fim}<Peca casa={{ x: 84, y: 226 }} w={corte === 'dir' ? 124 : 104} h={corte === 'dir' ? 116 : 60} raio={70} alvos={[{ id: 'c', x: corte === 'dir' ? 186 : 176, y: corte === 'dir' ? 110 : 108, nome: 'costas do carbono' }]} rotulo={corte === 'dir' ? 'Terc-butóxido' : 'Metóxido'} aoencaixar={junta}>{#if corte === 'dir'}<g transform="scale(.8)">{@render tbu(4, 0)}<path d="M 17 0 H 40" class="lig" /></g><circle cx="44" r="16" class="oo" /><text x="44" y="5" text-anchor="middle" class="bola-t">O⁻</text>{:else}<path d="M -12 0 H 14" class="lig" /><circle cx="-28" r="19" class="me" /><text x="-28" y="4" text-anchor="middle" class="bola-t peq">CH₃</text><circle cx="28" r="16" class="oo" /><text x="28" y="5" text-anchor="middle" class="bola-t">O⁻</text>{/if}</Peca>{/if}
  </svg>
  <p class="msg" role="status" aria-live="polite">
    {#if fim === 'éter'}Fez o éter. O CH₃ não tem nada em volta, e o oxigênio volumoso não atrapalha quando é ele que ataca.
    {:else if fim}Não deu éter: o carbono cercado por três CH₃ não deixa ninguém entrar. O metóxido pegou um H da borda e formou um alqueno. {sabe ? '' : 'Recomece e corte do outro lado.'}
    {:else if corte}Agora refaça a ligação: leve o alcóxido às costas do carbono com halogênio.
    {:else}Para fazer este éter, primeiro imagine-o cortado. Um pedaço será o alcóxido; o outro, o haleto. Toque numa tesoura: de que lado cortar?{/if}
  </p>
  <button type="button" class="recomecar" onclick={() => { corte = ''; fim = ''; }}>Recomeçar</button>
</section>

<style>
  .me { fill: var(--superficie); stroke: var(--texto); stroke-width: 2; } .cc { fill: var(--borda); stroke: var(--texto); stroke-width: 2; } .oo { fill: var(--erro-suave); stroke: var(--erro); stroke-width: 2.2; } .hal { fill: var(--acidos-suave); stroke: var(--acidos); stroke-width: 2.2; } .peq { font-size: 11.5px; } .corte { stroke: var(--destaque); stroke-width: 2.4; stroke-dasharray: 5 4; } .tes { fill: none; stroke: var(--destaque); stroke-width: 3; } .nova { stroke: var(--acidos); stroke-width: 4; }
</style>

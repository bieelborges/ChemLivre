<script lang="ts">
  // Cena 6: C perde NH₃ e vira U. Num DNA com T, o U é um intruso; num DNA com U, ele se confunde com os outros.
  import '../figura-viva/estilo.css';
  import Peca from '../figura-viva/Peca.svelte';
  let { descricao }: { descricao: string } = $props();

  type M = 't' | 'u';
  const SEQ = 'GCTACTGA'; // com U no lugar de T no segundo caso
  let modo = $state<M>('t'), dano = $state(-1), achou = $state<boolean | null>(null), visto = $state<M[]>([]);
  const letra = $derived((i: number) => (i === dano ? 'U' : SEQ[i] === 'T' && modo === 'u' ? 'U' : SEQ[i]));
  const X = (i: number) => 36 + i * 41, cs = [...SEQ].flatMap((c, i) => (c === 'C' ? [i] : []));
  function agua(id: string) { dano = +id; achou = null; }
  function apontar(id: string) { const i = +id; if (letra(i) !== 'U') { achou = null; return; } achou = i === dano; if (!visto.includes(modo)) visto = [...visto, modo]; }
  const trocar = () => { modo = modo === 't' ? 'u' : 't'; dano = -1; achou = null; };
</script>

<section role="group" class="bloco fv" data-area="acidos" aria-label="Por que timina">
  <svg viewBox="0 0 360 310" class="cena-svg" role="group" aria-label={descricao}>
    <text x="180" y="20" text-anchor="middle" class="rot-b">{modo === 't' ? 'DNA como ele é: A, C, G e T' : 'um DNA imaginário: A, C, G e U'}</text>
    <!-- citosina e uracila -->
    {#each [{ x: 100, u: false }, { x: 252, u: true }] as m (m.x)}<path d={`M ${m.x} 54 l 24 14 v 28 l -24 14 l -24 -14 v -28 Z`} class="anel" /><text x={m.x + 27} y="73" text-anchor="middle" class="rot-b at">N</text><text x={m.x} y="116" text-anchor="middle" class="rot-b at">N</text><text x={m.x + 44} y="108" text-anchor="middle" class="rot-b">O</text><line x1={m.x + 24} y1="96" x2={m.x + 36} y2="102" class="lig" /><line x1={m.x} y1="54" x2={m.x} y2="46" class="lig" /><text x={m.x} y="42" text-anchor="middle" class="rot-b muda">{m.u ? 'O' : 'NH₂'}</text><text x={m.x} y="140" text-anchor="middle" class="rot">{m.u ? 'uracila, U' : 'citosina, C'}</text>{/each}
    <path d="M 156 84 H 206 m -8 -5 l 9 5 l -9 5" class="corre" /><text x="180" y="74" text-anchor="middle" class="rot">+ H₂O</text><text x="180" y="104" text-anchor="middle" class="rot">− NH₃</text>
    <!-- fita -->
    <line x1="16" x2="344" y1="206" y2="206" class="esq" />{#each SEQ as _, i (i)}<rect x={X(i) - 15} y="166" width="30" height="36" rx="6" class={`base ${letra(i)}`} class:achado={achou !== null && i === dano} /><text x={X(i)} y="190" text-anchor="middle" class="simb">{letra(i)}</text>{/each}
    {#if dano < 0}<Peca casa={{ x: 180, y: 262 }} raio={60} alvos={cs.map((i) => ({ id: String(i), x: X(i), y: 184, nome: `citosina ${i + 1}` }))} rotulo="Molécula de água" aoencaixar={agua}><circle r="15" class="ox" /><circle cx="-13" cy="10" r="8" class="hi" /><circle cx="13" cy="10" r="8" class="hi" /></Peca><text x="180" y="300" text-anchor="middle" class="rot">água</text>
    {:else if achou === null || achou === false}<Peca casa={{ x: 180, y: 262 }} raio={44} alvos={[...SEQ].map((_, i) => ({ id: String(i), x: X(i), y: 184, nome: `letra ${letra(i)}, posição ${i + 1}` }))} rotulo="Enzima de reparo" aoencaixar={apontar}><path d="M -26 14 C -30 -14 -12 -22 -8 -8 Q 0 4 8 -8 C 12 -22 30 -14 26 14 Q 0 28 -26 14 Z" class="enz" /></Peca><text x="180" y="304" text-anchor="middle" class="rot">enzima de reparo</text>{/if}
  </svg>
  <p class="msg" role="status" aria-live="polite">
    {#if achou === true && modo === 't'}Achou: U não pertence ao DNA, então só pode ser uma C estragada. A enzima troca por C. {visto.length < 2 ? 'E se o DNA usasse U desde o começo?' : ''}
    {:else if achou === true}Você viu qual era; a enzima, não. Para ela, todos os U deste DNA são iguais, e nada marca o errado.
    {:else if achou === false}Esse U era legítimo: a enzima acaba de criar outro erro. Sem o T, não há como saber qual U veio de uma C.
    {:else if dano >= 0}Essa C perdeu NH₃ e virou U. A enzima de reparo chega depois, sem ter visto. Só pela fita, dá para saber qual letra está errada? Leve-a até um U.
    {:else}De vez em quando a água arranca o NH₂ de uma citosina. Leve a água a uma C.{/if}
  </p>
  {#if achou !== null || visto.length}<button type="button" class="recomecar" onclick={trocar}>{modo === 't' ? 'Usar U no lugar de T' : 'Voltar ao DNA com T'}</button>{/if}
</section>

<style>
  .anel { fill: var(--superficie); stroke: var(--texto); stroke-width: 2; } .at { paint-order: stroke; stroke: var(--superficie); stroke-width: 6; } .muda { fill: var(--erro); } .corre { stroke: var(--texto-secundario); stroke-width: 2; fill: none; } .esq { stroke: var(--texto-secundario); stroke-width: 7; stroke-linecap: round; }
  .base { stroke-width: 1.8; } .A { fill: var(--acidos-suave); stroke: var(--acidos); } .T { fill: var(--erro-suave); stroke: var(--erro); } .U { fill: var(--quimiometria-suave); stroke: var(--quimiometria); } .G { fill: var(--solidos-suave); stroke: var(--solidos); } .C { fill: var(--redox-suave); stroke: var(--redox); } .achado { stroke: var(--destaque); stroke-width: 4; }
  .ox { fill: var(--erro-suave); stroke: var(--erro); stroke-width: 1.6; } .hi { fill: var(--superficie); stroke: var(--texto); } .enz { fill: var(--acidos-suave); stroke: var(--acidos); stroke-width: 2; }
</style>

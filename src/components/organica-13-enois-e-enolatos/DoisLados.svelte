<script lang="ts">
  // Âncora: a 2-metilciclo-hexanona tem dois lados. Base larga e fria: lado livre. Base pequena e morna: o mais estável.
  import '../figura-viva/estilo.css';
  import Peca from '../figura-viva/Peca.svelte';
  import { vert } from '../figura-viva/Anel.svelte';
  import { correr } from '../figura-viva/animar';
  let { descricao }: { descricao: string } = $props();
  const A = { x: 180, y: 122 }, V = (k: number, r = 50) => vert(A.x, A.y, r, k), pts = [0, 1, 2, 3, 4, 5].map((k) => V(k)).map((p) => `${p.x},${p.y}`).join(' ');
  let base = $state(''), lado = $state(0), t = $state(-1), met = $state(false), bate = $state(false), feitos = $state<number[]>([]);
  // lado: 5 = esquerda (livre), 1 = direita (com CH₃), 0 = ainda cetona
  $effect(() => { if (t >= 0) return correr((dt) => { t += dt; if (t > 2.4) { lado = 1; t = -1; } else lado = Math.floor(t * 3) % 2 ? 1 : 5; }); });
  function poe(b: string, k: string) { bate = false; if (b === 'LDA') { if (k === 'd') { bate = true; return; } base = b; lado = 5; } else { base = b; lado = 5; t = 0; } }
  function metila() { met = true; if (!feitos.includes(lado)) feitos = [...feitos, lado]; }
  const zera = () => { base = ''; lado = 0; t = -1; met = false; bate = false; };
  const dupla = $derived.by(() => { if (!lado || met) return ''; const a = V(0, 41), b = V(lado, 41); return `M ${a.x + (b.x - a.x) * 0.1} ${a.y + (b.y - a.y) * 0.1} L ${b.x - (b.x - a.x) * 0.1} ${b.y - (b.y - a.y) * 0.1}`; });
  const e = V(5), d = V(1);
</script>

{#snippet gr(x: number, y: number, tx: string, k: string)}<circle cx={x} cy={y} r="16" class={'g ' + k} /><text {x} y={y + 4} text-anchor="middle" class="bola-t">{tx}</text>{/snippet}
<section role="group" class="bloco fv" data-area="estrutura" aria-label="Os dois lados">
  <svg viewBox="0 0 360 330" class="cena-svg" role="group" aria-label={descricao}>
    <polygon points={pts} class="lig" /><path d={dupla} class="dup" /><path d={lado && !met ? `M 180 72 V 42` : `M 176 72 V 42 M 184 72 V 42`} class="lig" />{@render gr(180, 30, lado && !met ? 'O⁻' : 'O', 'o')}
    <path d={`M ${d.x} ${d.y} L ${d.x + 34} ${d.y - 4}`} class="lig" />{@render gr(d.x + 46, d.y - 5, 'CH₃', 'm')}
    {#if lado !== 1}<path d={`M ${d.x} ${d.y} L ${d.x + 18} ${d.y - 28}`} class="lig fin" />{@render gr(d.x + 22, d.y - 38, 'H', 'h')}{/if}
    <path d={`M ${e.x} ${e.y} L ${e.x - 34} ${e.y - 4}`} class="lig fin" />{@render gr(e.x - 46, e.y - 5, 'H', 'h')}{#if lado !== 5}<path d={`M ${e.x} ${e.y} L ${e.x - 18} ${e.y - 28}`} class="lig fin" />{@render gr(e.x - 22, e.y - 38, 'H', 'h')}{/if}
    {#if met}{#if lado === 5}<path d={`M ${e.x} ${e.y} L ${e.x - 18} ${e.y - 28}`} class="lig" />{@render gr(e.x - 22, e.y - 38, 'CH₃', 'n')}{:else}<path d={`M ${d.x} ${d.y} L ${d.x + 18} ${d.y - 28}`} class="lig" />{@render gr(d.x + 22, d.y - 38, 'CH₃', 'n')}{/if}<text x="180" y="212" text-anchor="middle" class="rot-b">{lado === 5 ? '2,6-dimetil' : '2,2-dimetil'}ciclo-hexanona</text>{/if}
    {#if !lado}<Peca casa={{ x: 96, y: 262 }} w={96} h={64} raio={46} mostrarLugares={false} alvos={[{ id: 'e', x: 90, y: 84, nome: 'lado esquerdo' }, { id: 'd', x: 270, y: 84, nome: 'lado direito, com CH₃' }]} rotulo="LDA, base larga" aoencaixar={(k) => poe('LDA', k)}><path d="M -44 -14 q 10 -14 24 0 q 20 -10 40 0 q 14 -14 24 0 q 8 14 -4 26 q -40 12 -80 0 q -12 -12 -4 -26 Z" class="b1" /><text y="6" text-anchor="middle" class="rot-b">LDA</text></Peca><text x="96" y="312" text-anchor="middle" class="rot">larga, a −78 °C</text>
      <Peca casa={{ x: 264, y: 262 }} w={60} h={60} raio={46} mostrarLugares={false} alvos={[{ id: 'e', x: 90, y: 84, nome: 'lado esquerdo' }, { id: 'd', x: 270, y: 84, nome: 'lado direito, com CH₃' }]} rotulo="Etóxido, base pequena" aoencaixar={(k) => poe('EtO⁻', k)}><circle r="21" class="b2" /><text y="5" text-anchor="middle" class="bola-t">EtO⁻</text></Peca><text x="264" y="312" text-anchor="middle" class="rot">pequena, a 25 °C</text>
    {:else if t < 0 && !met}<Peca casa={{ x: 180, y: 262 }} w={84} h={56} raio={70} mostrarLugares={false} alvos={[{ id: 'a', x: 180, y: 110, nome: 'enolato' }]} rotulo="Iodometano" aoencaixar={metila}><path d="M -14 0 H 14" class="lig" /><circle cx="-22" cy="0" r="17" class="g n" /><text x="-22" y="4" text-anchor="middle" class="bola-t">CH₃</text><circle cx="22" cy="0" r="17" class="g i" /><text x="22" y="4" text-anchor="middle" class="bola-t">I</text></Peca>{/if}
  </svg>
  <p class="msg" role="status" aria-live="polite">
    {#if met && feitos.length === 2}Mesma cetona, dois produtos. Frio e base larga fixam o que se forma mais depressa; morno e base pequena deixam chegar ao mais estável.
    {:else if met}O CH₃ novo entrou {lado === 5 ? 'no lado livre' : 'no lado que já tinha CH₃'}. Agora faça o outro produto.
    {:else if t >= 0}O H sai e volta, ora de um lado, ora do outro…
    {:else if bate}Não coube: a LDA é larga e esbarra no CH₃. Tente o outro lado.
    {:else if lado === 5}Arrancou do lado livre e parou: a frio, o H não volta. É o enolato cinético. Traga o CH₃–I.
    {:else if lado === 1}Acabou na dupla com mais carbonos em volta, a mais estável: enolato termodinâmico. Traga o CH₃–I.
    {:else}Os H vizinhos da carbonila podem sair, à esquerda ou à direita. Leve uma base a um dos lados.{/if}
  </p>
  {#if lado}<button type="button" class="recomecar" onclick={zera}>Recomeçar</button>{/if}
</section>

<style>
  .g { fill: var(--superficie); stroke: var(--texto); stroke-width: 2.2; } .g.o { fill: var(--erro-suave); stroke: var(--erro); } .g.h { stroke: var(--texto-secundario); } .g.m { stroke: var(--texto); } .g.n { fill: var(--acidos-suave); stroke: var(--acidos); } .g.i { fill: var(--redox-suave); stroke: var(--redox); } .fin { stroke-width: 1.6; } .dup { fill: none; stroke: var(--destaque); stroke-width: 4; } .b1, .b2 { fill: var(--destaque-suave); stroke: var(--destaque); stroke-width: 2.4; }
</style>

<script lang="ts">
  // Cena 3: o OH em 2′ do RNA ataca o fósforo vizinho e corta a cadeia. O DNA não tem esse OH.
  import '../figura-viva/estilo.css';
  import Peca from '../figura-viva/Peca.svelte';
  let { descricao }: { descricao: string } = $props();

  let fase = $state<0 | 1 | 2>(0), dna = $state(false);
  const RX = 92, DX = 268;
  function base(q: string) { if (q === 'dna') dna = true; else fase = 1; }
</script>

{#snippet acucar(x: number, y: number, oh: boolean)}<path d={`M ${x - 22} ${y - 4} L ${x} ${y - 20} L ${x + 22} ${y - 4} L ${x + 14} ${y + 18} L ${x - 14} ${y + 18} Z`} class="ac" /><text {x} y={y - 15} text-anchor="middle" class="rot-b">O</text>
  <line x1={x + 22} y1={y - 4} x2={x + 40} y2={y - 14} class="lig" /><rect x={x + 38} y={y - 28} width="30" height="22" rx="5" class="bs" /><text x={x + 53} y={y - 12} text-anchor="middle" class="bola-t">base</text>
  {#if !oh}<line x1={x + 14} y1={y + 18} x2={x + 22} y2={y + 34} class="lig" /><text x={x + 26} y={y + 46} text-anchor="middle" class="rot-b">H</text>{/if}{/snippet}

<section role="group" class="bloco fv" data-area="acidos" aria-label="O OH que corta">
  <svg viewBox="0 0 360 330" class="cena-svg" role="group" aria-label={descricao}>
    <text x={RX} y="20" text-anchor="middle" class="rot-b">RNA</text><text x={DX} y="20" text-anchor="middle" class="rot-b">DNA</text>
    {#each [{ x: RX, r: true }, { x: DX, r: false }] as c (c.x)}{@const q = c.r && fase === 2 ? 26 : 0}
      <line x1={c.x - 22} y1="48" x2={c.x - 34} y2="30" class="lig" />
      {@render acucar(c.x, 58, c.r)}
      <text x={c.x + 4} y="70" text-anchor="middle" class="rot">{c.r ? '2′' : '2′'}</text>
      <!-- ligação 3′–O–P -->
      <path d={`M ${c.x - 14} 76 L ${c.x - 24} 96`} class="lig" /><text x={c.x - 30} y="111" text-anchor="middle" class="rot-b">O</text><line x1={c.x - 28} y1="116" x2={c.x - 22} y2="134" class="lig" />
      <circle cx={c.x - 18} cy="146" r="14" class="fos" /><text x={c.x - 18} y="151" text-anchor="middle" class="bola-t">P</text><text x={c.x - 50} y="150" text-anchor="middle" class="rot">O⁻</text><line x1={c.x - 42} y1="146" x2={c.x - 32} y2="146" class="lig" />
      <!-- parte de baixo, que cai quando a cadeia se parte -->
      <g class="baixo" style={`transform: translateY(${q}px)`}>{#if !q}<line x1={c.x - 18} y1="160" x2={c.x - 20} y2="172" class="lig" />{/if}<text x={c.x - 22} y="187" text-anchor="middle" class="rot-b">{q ? 'HO' : 'O'}</text><line x1={c.x - 22} y1="191" x2={c.x - 22} y2="214" class="lig" />{@render acucar(c.x, 222, false)}</g>
    {/each}
    <!-- 2′-OH do RNA -->
    {#if fase === 2}<path d={`M ${RX + 14} 76 L ${RX + 18} 98 M ${RX + 14} 114 L ${RX - 6} 138`} class="lig nova" /><text x={RX + 18} y="112" text-anchor="middle" class="rot-b">O</text>
    {:else if fase === 0}<line x1={RX + 14} y1="76" x2={RX + 24} y2="98" class="lig" /><text x={RX + 32} y="113" text-anchor="middle" class="rot-b oh">OH</text>{:else}<line x1={RX + 14} y1="76" x2={RX + 24} y2="98" class="lig" />{/if}
    {#if fase === 1}<Peca casa={{ x: RX + 28, y: 109 }} raio={34} alvos={[{ id: 'p', x: RX - 18, y: 146, nome: 'fósforo' }]} rotulo="Oxigênio negativo do carbono 2" aoencaixar={() => (fase = 2)}><circle r="14" class="neg" /><text y="5" text-anchor="middle" class="bola-t">O⁻</text></Peca>
    {:else if fase === 0 || !dna}<Peca casa={{ x: 180, y: 296 }} raio={44} alvos={[...(fase === 0 ? [{ id: 'rna', x: RX + 34, y: 110, nome: 'OH do RNA' }] : []), ...(dna ? [] : [{ id: 'dna', x: DX + 26, y: 102, nome: 'carbono 2 do DNA' }])]} rotulo="Íon hidróxido" aoencaixar={base}><circle r="17" class="neg" /><text y="5" text-anchor="middle" class="bola-t">HO⁻</text></Peca>{/if}
  </svg>
  <p class="msg" role="status" aria-live="polite">
    {#if fase === 1}O HO⁻ levou o H, e o oxigênio ficou negativo, a um passo do fósforo. Arraste-o até o P.
    {:else if fase === 2}A cadeia se partiu. O oxigênio 2′ atacou o fósforo da própria cadeia e fechou um anel; o pedaço de baixo saiu. {dna ? 'O DNA continua inteiro.' : 'Leve outro HO⁻ ao DNA.'}
    {:else if dna}No DNA não há OH no carbono 2′, só H. A base não tem o que arrancar, e a cadeia fica inteira. Tente no RNA.
    {:else}Duas cadeias quase iguais numa solução básica. Compare o carbono 2′ de cada uma. Qual se parte? Leve o HO⁻ até ela.{/if}
  </p>
  {#if fase || dna}<button type="button" class="recomecar" onclick={() => { fase = 0; dna = false; }}>Recomeçar</button>{/if}
</section>

<style>
  .ac { fill: var(--solidos-suave); stroke: var(--texto); stroke-width: 2; } .bs { fill: var(--redox-suave); stroke: var(--redox); } .fos { fill: var(--quimiometria-suave); stroke: var(--quimiometria); stroke-width: 2; } .neg { fill: var(--erro-suave); stroke: var(--erro); stroke-width: 1.8; } .oh { fill: var(--erro); } .nova { stroke: var(--erro); fill: none; }
  .baixo { transition: transform 0.6s; } @media (prefers-reduced-motion: reduce) { .baixo { transition: none; } }
</style>

<script lang="ts">
  // Cena 1 (âncora): a forma da molécula decide o agregado. Cunhas fecham esfera; cilindros fazem lâmina dupla, que se fecha em vesícula.
  import '../figura-viva/estilo.css';
  import Peca from '../figura-viva/Peca.svelte';
  let { descricao }: { descricao: string } = $props();

  type Tipo = 'uma' | 'duas';
  let tipo = $state<Tipo | null>(null), n = $state(0), aviso = $state(''), feitos = $state<string[]>([]);
  const MAX = 24, POR = 4;
  function soltar(t: Tipo) {
    if (tipo && tipo !== t) { aviso = 'Um tipo de cada vez: troque a água para usar o outro.'; return; }
    aviso = ''; tipo = t; n = Math.min(MAX, n + POR);
    if (n === MAX && !feitos.includes(t)) feitos = [...feitos, t];
  }
  const CX = 180, CY = 104;
  // posição e giro de cada lipídeo (cabeça em 0,0; cauda para +y local)
  function lugar(k: number) {
    if (tipo === 'uma') { const N = Math.max(n, 6), a = (2 * Math.PI * k) / N, r = 22 + n * 1.35; return { x: CX + r * Math.sin(a), y: CY - r * Math.cos(a), g: (a * 180) / Math.PI }; }
    if (n < MAX) { const fora = k % 2 === 0, i = Math.floor(k / 2), N = Math.ceil(n / 2); return { x: CX + (i - (N - 1) / 2) * 17, y: CY + (fora ? -33 : 33), g: fora ? 0 : 180 }; }
    const ext = k < 16, i = ext ? k : k - 16, N = ext ? 16 : 8, a = (2 * Math.PI * i) / N, r = ext ? 82 : 25; return { x: CX + r * Math.sin(a), y: CY - r * Math.cos(a), g: (a * 180) / Math.PI + (ext ? 0 : 180) };
  }
  const trocar = () => { tipo = null; n = 0; aviso = ''; };
</script>

{#snippet lipideo(t: Tipo, l: number)}
  {#if t === 'uma'}<path d={`M 0 4 q 3 ${l / 4} 0 ${l / 2} t 0 ${l / 2}`} class="cauda" />{:else}<path d={`M -3 4 q 2 ${l / 4} 0 ${l / 2} t 0 ${l / 2} M 3 4 q 2 ${l / 4} 0 ${l / 2} t 0 ${l / 2}`} class="cauda" />{/if}
  <circle r="7" class="cabeca" />
{/snippet}

<section role="group" class="bloco fv" data-area="estrutura" aria-label="Lipídeos que se juntam sozinhos">
  <svg viewBox="0 0 360 290" class="cena-svg" role="group" aria-label={descricao}>
    <path d="M 40 4 V 194 q 0 12 12 12 H 308 q 12 0 12 -12 V 4" class="vidro-c" /><path d="M 42 12 V 194 q 0 10 10 10 H 308 q 10 0 10 -10 V 12 Z" class="agua" />
    {#if tipo === 'duas' && n === MAX}<circle cx={CX} cy={CY} r="16" class="agua dentro" /><text x={CX} y={CY + 4} text-anchor="middle" class="rot">água</text>{/if}
    {#each Array(n) as _, k (k)}{@const p = lugar(k)}<g class="mol" style={`transform: translate(${p.x}px, ${p.y}px) rotate(${p.g}deg)`}>{@render lipideo(tipo!, tipo === 'uma' ? 20 + n * 1.1 : 24)}</g>{/each}
    {#if tipo === 'duas' && n > 0 && n < MAX}{#each [-1, 1] as s (s)}<path d={`M ${CX + s * (Math.ceil(n / 2) * 8.5 + 6)} ${CY - 14} v 28`} class="borda-ruim" />{/each}{/if}
    <Peca casa={{ x: 110, y: 238 }} w={70} h={60} raio={150} alvos={[{ id: 'uma', x: 180, y: 100, nome: 'água' }]} mostrarLugares={false} rotulo="Lipídeos de uma cauda" aoencaixar={() => soltar('uma')}>{#each [-20, 0, 20] as x (x)}<g transform={`translate(${x} -14)`}>{@render lipideo('uma', 26)}</g>{/each}</Peca>
    <Peca casa={{ x: 250, y: 238 }} w={70} h={60} raio={150} alvos={[{ id: 'duas', x: 180, y: 100, nome: 'água' }]} mostrarLugares={false} rotulo="Lipídeos de duas caudas" aoencaixar={() => soltar('duas')}>{#each [-20, 0, 20] as x (x)}<g transform={`translate(${x} -14)`}>{@render lipideo('duas', 26)}</g>{/each}</Peca>
    <text x="110" y="284" text-anchor="middle" class="rot">uma cauda</text><text x="250" y="284" text-anchor="middle" class="rot">duas caudas</text>
  </svg>
  <p class="msg" role="status" aria-live="polite">
    {#if aviso}{aviso}
    {:else if !tipo}Solte lipídeos na água. Que forma você espera de cada tipo quando houver muitos?
    {:else if tipo === 'uma' && n < MAX}As cabeças ficam na água e as caudas se escondem dela. A molécula é uma cunha, larga na cabeça: a superfície se curva. Solte mais.
    {:else if tipo === 'uma'}Micela: uma esfera cheia de caudas, sem água dentro. {feitos.length < 2 ? 'Troque a água e teste os de duas caudas.' : ''}
    {:else if n < MAX}Duas caudas fazem um cilindro, que se alinha em lâmina dupla. Nas bordas em vermelho, as caudas ainda tocam a água. Solte mais.
    {:else}Sem bordas: a lâmina se fechou numa vesícula, com água dentro e fora. É assim que uma célula separa o que é dela. {feitos.length < 2 ? 'Troque a água e teste os de uma cauda.' : ''}{/if}
  </p>
  <button type="button" class="recomecar" onclick={trocar}>Trocar a água</button>
</section>

<style>
  .agua { fill: var(--destaque-suave); } .dentro { opacity: 1; } .cabeca { fill: var(--redox); stroke: var(--superficie); stroke-width: 1; } .cauda { fill: none; stroke: var(--solidos); stroke-width: 2.4; stroke-linecap: round; }
  .mol { transition: transform 0.6s ease; } .borda-ruim { stroke: var(--erro); stroke-width: 3; stroke-dasharray: 3 3; } @media (prefers-reduced-motion: reduce) { .mol { transition: none; } }
</style>

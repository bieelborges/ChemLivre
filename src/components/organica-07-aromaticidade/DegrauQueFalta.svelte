<script lang="ts">
  // Cena 2: três anéis descem até o ciclo-hexano. O aluno marca onde o benzeno deveria estar; o H₂ mostra onde está.
  import '../figura-viva/estilo.css';
  import Peca from '../figura-viva/Peca.svelte';
  import Alca from '../figura-viva/Alca.svelte';
  import { lim } from '../figura-viva/gesto';
  import { dados, esperadoTrieno } from '../../lib/organica-07-aromaticidade';
  let { descricao }: { descricao: string } = $props();

  const H = dados.hidrogenacao_kJ_mol, base = 236, ESC = 0.55, y = (kj: number) => base - kj * ESC;
  const A = [{ id: 'a', nome: 'ciclo-hexeno', d: 1, E: H.ciclo_hexeno, x: 62 }, { id: 'b', nome: 'ciclo-hexadieno', d: 2, E: H.ciclo_hexadieno, x: 158 }, { id: 'c', nome: 'benzeno', d: 3, E: H.benzeno, x: 256 }];
  let feito = $state<string[]>([]), chute = $state(280), ultimo = $state('');
  function hidrogenar(id: string) { if (!feito.includes(id)) feito = [...feito, id]; ultimo = id; }
  const v = (k: number, r = 17) => { const a = (Math.PI / 3) * k - Math.PI / 2; return [r * Math.cos(a), r * Math.sin(a)]; };
  const hex = [0, 1, 2, 3, 4, 5].map((k) => v(k).join(',')).join(' ');
  const dupla = (k: number) => { const [a, b] = [v(k, 12), v(k + 1, 12)]; return `M ${a} L ${b}`; };
  const visivel = (id: string) => id !== 'c' || feito.includes('c');
</script>

<section role="group" class="bloco fv" data-area="estrutura" aria-label="O degrau que falta">
  <svg viewBox="0 0 360 310" class="cena-svg" role="group" aria-label={descricao}>
    <line x1="20" x2="340" y1={base} y2={base} class="lig" /><text x="340" y={base + 34} text-anchor="end" class="rot">embaixo: ciclo-hexano</text>
    {#each A as a (a.id)}{@const topo = visivel(a.id) ? y(a.E) : y(chute)}
      {#if visivel(a.id)}<line x1={a.x - 36} x2={a.x + 36} y1={topo} y2={topo} class="lig" />{/if}
      <g class="vai" style={`transform: translate(${a.x}px, ${topo - 24}px)`}><polygon points={hex} class="hex" class:duv={!visivel(a.id)} />{#each Array(a.d) as _, k (k)}<path d={dupla(k * 2)} class="lig fina" />{/each}</g>
      <text x={a.x} y={base + 15} text-anchor="middle" class="rot">{a.nome}</text>
      {#if feito.includes(a.id)}<path d={`M ${a.x} ${topo + 4} V ${base - 4} m -5 -7 l 5 7 l 5 -7`} class="calor" /><text x={a.x + 8} y={(topo + base) / 2 + 4} class="rot-b">{a.E}</text>{/if}
    {/each}
    {#if feito.includes('c')}<line x1="214" x2="304" y1={y(esperadoTrieno)} y2={y(esperadoTrieno)} class="guia-c" /><text x="306" y={y(esperadoTrieno) + 4} class="rot">3 × 118</text><path d={`M 300 ${y(esperadoTrieno) + 4} V ${y(H.benzeno) - 4}`} class="falta" /><text x="306" y={(y(esperadoTrieno) + y(H.benzeno)) / 2 + 4} class="rot-b">≈ 150</text>
    {:else}<line x1="218" x2="300" y1={y(chute)} y2={y(chute)} class="guia-c" /><path d={`M 304 ${y(chute)} l 13 -8 v 16 Z`} class="alca vazia" /><text x="326" y={y(chute) + 4} class="rot">{Math.round(chute)}</text>
      <Alca x={312} y={y(chute)} rotulo="Previsão: energia do benzeno acima do ciclo-hexano" min={100} max={380} valor={Math.round(chute)} texto={`${Math.round(chute)} quilojoules por mol`} cursor="ns-resize" aomover={(p) => (chute = lim((base - p.y) / ESC, 100, 380))} aoseta={(d) => (chute = lim(chute + d * 10, 100, 380))} />{/if}
    <Peca casa={{ x: 60, y: 288 }} w={64} h={44} raio={60} alvos={A.map((a) => ({ id: a.id, x: a.x, y: visivel(a.id) ? y(a.E) - 24 : y(chute) - 24, nome: a.nome }))} rotulo="Hidrogênio com catalisador" aoencaixar={hidrogenar}><circle cx="-13" r="14" class="hid" /><circle cx="13" r="14" class="hid" /><text x="-13" y="5" text-anchor="middle" class="bola-t">H</text><text x="13" y="5" text-anchor="middle" class="bola-t">H</text></Peca>
  </svg>
  <p class="msg" role="status" aria-live="polite">
    {#if !ultimo}Cada anel acaba no mesmo ciclo-hexano. Leve H₂ ao ciclo-hexeno e ao ciclo-hexadieno e leia o calor que sai. Depois marque a altura do benzeno, com três duplas.
    {:else if ultimo === 'c'}O benzeno solta só {H.benzeno} kJ/mol; você marcou {Math.round(chute)}. Ele já começa uns 150 mais baixo do que três duplas isoladas. Essa folga é a estabilidade aromática.
    {:else if feito.length === 1}{ultimo === 'a' ? 'Uma dupla: 118 kJ/mol.' : 'Duas duplas vizinhas: 230 kJ/mol.'} Agora o outro.
    {:else}Uma dupla, 118; duas, 230, um pouco menos que o dobro. E três? Arraste a seta e depois leve H₂ ao benzeno.{/if}
  </p>
  {#if feito.length}<button type="button" class="recomecar" onclick={() => { feito = []; ultimo = ''; }}>Recomeçar</button>{/if}
</section>

<style>
  .hex { fill: var(--superficie); stroke: var(--texto); stroke-width: 2; } .duv { stroke-dasharray: 4 3; } .fina { stroke-width: 2; } .calor { stroke: var(--erro); stroke-width: 2.4; fill: none; } .falta { stroke: var(--acidos); stroke-width: 5; }
  .hid { fill: var(--destaque-suave); stroke: var(--destaque); stroke-width: 1.4; } .vai { transition: transform 0.6s; } @media (prefers-reduced-motion: reduce) { .vai { transition: none; } }
</style>

<script lang="ts">
  // Cena 5: diluições de dez em dez. O pH sobe um a cada tubo, até a própria água assumir.
  import '../figura-viva/estilo.css';
  import Peca from '../figura-viva/Peca.svelte';
  import { pHforte } from '../../lib/quimica-geral-10-equilibrio-e-ph';
  let { descricao }: { descricao: string } = $props();
  let n = $state(1); // tubos cheios; o tubo i tem 10^-i mol/L
  const X = (i: number) => 22 + (i - 1) * 39.5, ph = (i: number) => pHforte(10 ** -i), Y = (p: number) => 118 - p * 11, n1 = (x: number, d = 1) => x.toFixed(d).replace('.', ','), SUP = ['', '⁻¹', '⁻²', '⁻³', '⁻⁴', '⁻⁵', '⁻⁶', '⁻⁷', '⁻⁸', '⁻⁹'];
  const cor = (p: number) => `color-mix(in srgb, var(--erro) ${Math.round(((7 - Math.min(7, p)) / 6) * 100)}%, var(--acidos))`;
</script>

<section role="group" class="bloco fv" data-area="solidos" aria-label="Dez vezes menos">
  <svg viewBox="0 0 360 318" class="cena-svg" role="group" aria-label={descricao}>
    <path d="M 16 118 H 350" class="eixo" /><path d={`M 16 ${Y(7)} H 350`} class="guia-c" /><text x="8" y={Y(7) - 6} class="rot-b">pH 7</text>
    {#each Array.from({ length: n }) as _, k (k)}{@const p = ph(k + 1)}<path d={`M ${X(k + 1)} 118 V ${Y(p)}`} class="barra" /><circle cx={X(k + 1)} cy={Y(p)} r="5" style={`fill:${cor(p)}`} /><text x={X(k + 1)} y={Y(p) - (k >= 6 ? -20 : 9)} text-anchor="middle" class="mini">{n1(p, k >= 5 ? 2 : 1)}</text>{/each}{#if n >= 8}<path d={`M ${X(6)} ${Y(6)} L ${X(9)} ${Y(9)}`} class="err" /><text x={X(9) + 2} y={Y(9) - 6} text-anchor="end" class="rot e">se fosse só dividir</text>{/if}
    {#each Array.from({ length: 9 }) as _, k (k)}{@const i = k + 1}<path d={`M ${X(i) - 13} 146 V 222 a 13 13 0 0 0 26 0 V 146`} class="tubo" /><path d={`M ${X(i) - 11} 168 V 222 a 11 11 0 0 0 22 0 V 168 Z`} style={i <= n ? `fill:${cor(ph(i))}` : ''} class={i <= n ? 'cheio' : 'agua'} /><text x={X(i)} y="254" text-anchor="middle" class="mini">10{SUP[i]}</text>{/each}
    <text x="180" y="312" text-anchor="middle" class="rot">HCl em mol/L; 1 parte do anterior, 9 de água</text>
    {#if n < 9}<Peca casa={{ x: X(n), y: 190 }} w={44} h={64} raio={24} alvos={[{ id: 'p', x: X(n + 1), y: 190, nome: `tubo ${n + 1}` }]} rotulo={`Um pouco do tubo ${n}`} aoencaixar={() => n++}><path d="M 0 -13 Q 13 3 0 12 Q -13 3 0 -13 Z" class="gota" /></Peca>{/if}
  </svg>
  <p class="msg" role="status" aria-live="polite">
    {#if n === 9}Nem no nono tubo passa de 7: {n1(ph(9), 2)}. Ácido diluído vira água, nunca base. A água fornece os seus próprios H₃O⁺.
    {:else if n === 8}pH {n1(ph(8), 2)}, e não 8! Restou tão pouco ácido que quem manda agora é a água. Mais um.
    {:else if n >= 6}Tubo {n}: pH {n1(ph(n), 2)}. {n === 7 ? 'Já não foi um inteiro. E no próximo: 8?' : 'Quase neutro. O que virá depois do 7?'}
    {:else if n > 1}Tubo {n}, dez vezes mais diluído: pH {n1(ph(n))}. Uma unidade a mais por tubo. Continue.
    {:else}Ácido clorídrico 0,1 mol/L, pH 1. Leve uma gota ao tubo seguinte, que tem água. O que acontece com o pH?{/if}
  </p>
  {#if n > 1}<button type="button" class="recomecar" onclick={() => (n = 1)}>Recomeçar</button>{/if}
</section>

<style>
  .tubo { fill: none; stroke: var(--texto-secundario); stroke-width: 2; } .agua { fill: var(--destaque-suave); opacity: 0.6; } .barra { stroke: var(--borda); stroke-width: 5; } .mini { font-size: 11px; font-weight: 600; fill: var(--texto); } .gota { fill: var(--destaque); stroke: var(--superficie); stroke-width: 1.6; } .err { stroke: var(--erro); stroke-width: 2; stroke-dasharray: 4 4; } .e { fill: var(--erro); }
</style>

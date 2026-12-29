<script lang="ts">
  // Cena 5: balança de filme. A barreira fica em pé sobre o eixo da área; o ponto do gráfico fica logo abaixo dela.
  import '../figura-viva/estilo.css';
  import Alca from '../figura-viva/Alca.svelte';
  import { lim } from '../figura-viva/gesto';
  import { dados, interpola } from '../../lib/fisico-quimica-16-superficies-e-coloides';
  let { descricao }: { descricao: string } = $props();
  const X = (a: number) => 40 + a * 296, Y = (p: number) => 288 - p * 2.3, N = 7;
  const M = [{ n: 'ácido esteárico', d: dados.filme['esteárico'], lim: 0.185 }, { n: 'fosfato de tricresila', d: dados.filme.cresil, lim: 0.4 }];
  let m = $state(0), a = $state(0.9), min = $state([0.9, 0.9]);
  const f = $derived(M[m]), p = $derived(interpola(f.d, a)), caiu = $derived(a < f.lim - 0.004), dx = $derived((a * 296) / N), incl = $derived(m ? 0 : lim((a - 0.2) / 0.35, 0, 1) * 74);
  const muda = (v: number) => { a = lim(v, 0.12, 1); min[m] = Math.min(min[m], a); };
  const linha = (d: number[][], ate: number) => d.filter((q) => q[0] > ate).map((q) => `${X(q[0])},${Y(q[1])}`).concat(`${X(ate)},${Y(interpola(d, ate))}`).join(' ');
</script>

<section role="group" class="bloco fv" data-area="estrutura" aria-label="Apertar uma camada">
  <svg viewBox="0 0 360 324" class="cena-svg" role="group" aria-label={descricao}>
    <text x="14" y="20" class="rot-b">{f.n}</text><rect x="26" y="112" width="326" height="42" class="agua" /><path d="M 26 100 V 154 H 352 V 100" class="cuba" /><rect x="32" y="88" width="8" height="34" class="boia" />
    <clipPath id="cuba-lim"><rect x="40" y="30" width={X(a) - 40} height="130" /></clipPath><g clip-path="url(#cuba-lim)">{#each Array.from({ length: N }, (_, i) => i) as i (i)}{@const sobe = caiu && i % 3 === 1}<g transform={`translate(${X(0) + dx * (i + 0.5)} ${sobe ? 74 : 110}) rotate(${sobe ? 25 : incl})`}>{#if m}<path d="M 0 0 L -11 -20 M 0 0 L 11 -20 M 0 0 V -24" class="cau b" /><circle r="5" class="cab" />{:else}<path d="M 0 0 l 3 -8 l -5 -8 l 5 -8 l -5 -8 l 5 -8" class="cau" /><circle r="4" class="cab" />{/if}</g>{/each}</g>
    <rect x={X(a)} y="60" width="10" height="70" rx="3" class="barra" /><path d={`M ${X(a) + 5} 134 V ${Y(p)}`} class="prumo" />
    <path d="M 40 182 V 288 H 344" class="eixo" />{#each M as q, i (q.n)}{#if min[i] < 0.88}<polyline points={linha(q.d, min[i])} class={'cv c' + i} opacity={i === m ? 1 : 0.4} />{/if}{/each}<circle cx={X(a)} cy={Y(p)} r="7" class="bol" />{#each [0.2, 0.4, 0.6, 0.8, 1] as q (q)}<text x={X(q)} y="305" text-anchor="middle" class="rot">{String(q).replace('.', ',')}</text>{/each}<text x="344" y="322" text-anchor="end" class="rot">área por molécula, nm²</text><text x="344" y="196" text-anchor="end" class="rot-b">pressão: {p.toFixed(p < 10 ? 1 : 0).replace('.', ',')} mN/m</text>
    <Alca x={X(a) + 5} y={95} h={80} rotulo="Barreira" min={0.12} max={1} valor={Math.round(a * 100) / 100} texto={`${a.toFixed(2).replace('.', ',')} nm² por molécula`} cursor="ew-resize" aomover={(q) => muda((q.x - 45) / 296)} aoseta={(d) => muda(a + d * 0.04)} />
  </svg>
  <p class="msg" role="status" aria-live="polite">
    {#if caiu && min[0] < 0.18 && min[1] < 0.39}Varas finas empacotam e resistem; arbustos largos ocupam mais e cedem logo. A forma da molécula apareceu na curva.
    {:else if caiu}A camada dobrou: moléculas subiram umas nas outras. Este é o limite dela. {min[1 - m] > 0.4 ? 'Troque a molécula e compare.' : ''}
    {:else if m === 0 && a < 0.26}Agora estão em pé, lado a lado, e a pressão dispara. Cada uma ocupa cerca de 0,2 nm².
    {:else if m && a < 0.75}Moléculas largas já se esbarram, mas a curva sobe devagar: o filme é macio.
    {:else if a < 0.88}{m ? 'Já há alguma pressão com a cuba quase toda livre.' : 'Quase nenhuma pressão: ainda sobra espaço, e as caudas estão deitadas.'}
    {:else}Uma única camada de {m ? 'moléculas largas' : 'moléculas compridas'} boia na água. Empurre a barreira. Em que ponto elas vão resistir?{/if}
  </p>
  <button type="button" class="recomecar" onclick={() => { m = 1 - m; a = 0.9; }}>Trocar a molécula</button>
</section>

<style>
  .rot-b { paint-order: stroke; stroke: var(--superficie); stroke-width: 5; } .agua { fill: var(--destaque-suave); } .cuba { fill: none; stroke: var(--texto-secundario); stroke-width: 2.6; } .boia { fill: var(--texto-secundario); } .barra { fill: var(--aviso); } .cau { fill: none; stroke: var(--texto); stroke-width: 2.4; } .cau.b { stroke: var(--acidos); stroke-width: 4; stroke-linecap: round; } .cab { fill: var(--erro); } .prumo { stroke: var(--texto-secundario); stroke-dasharray: 2 5; } .cv { fill: none; stroke-width: 3; } .c0 { stroke: var(--redox); } .c1 { stroke: var(--acidos); } .bol { fill: var(--aviso); stroke: var(--texto); stroke-width: 1.6; }
</style>

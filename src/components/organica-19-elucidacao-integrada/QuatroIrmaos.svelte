<script lang="ts">
  // Cena 5: quatro isômeros C5H10O e quatro fichas de espectro desenhadas; levar cada molécula ao seu espectro.
  import '../figura-viva/estilo.css';
  import Peca from '../figura-viva/Peca.svelte';
  import { dados } from '../../lib/organica-19-elucidacao-integrada';
  let { descricao }: { descricao: string } = $props();
  const I = dados.irmaos.itens, C = [[94, 56], [266, 56], [94, 162], [266, 162]], O = ['pre', 'iva', 'mbo', 'piv'];
  const NO: Record<string, string> = { piv: 'aldeído com três CH₃', mbo: 'cetona', pre: 'álcool com C=C', iva: 'aldeído com CH₂' };
  const D: Record<string, { d: string; t: [string, number, number][] }> = {
    piv: { d: 'M -24 4 H 6 M -10 -16 V 22 M 6 4 L 20 -8 M 9 7 L 22 -4', t: [['O', 28, -8]] },
    mbo: { d: 'M -28 10 L -12 0 L 4 10 L 20 0 M -12 0 V -16 M 1 11 V 24 M 7 11 V 24', t: [['O', 4, 38]] },
    pre: { d: 'M -32 10 L -18 0 L -4 10 L 10 0 M -18 0 V -18 M -16 5 L -5 13', t: [['OH', 24, 6]] },
    iva: { d: 'M -32 10 L -18 0 L -4 10 L 10 0 L 22 8 M -18 0 V -18 M 12 -4 L 25 5', t: [['O', 30, 16]] }
  };
  const XH = (d: number) => 68 - d * 13.6, XC = (d: number) => 66 - d * 0.62;
  let ok = $state<string[]>([]), erro = $state<[string, string] | null>(null), ult = $state('');
  const P: Record<string, string> = { piv: 'hidrogênio de aldeído em 9,7 e um simpleto de 9H', mbo: 'banda de C=O e nenhum hidrogênio de aldeído', pre: 'banda larga em 3400, de OH', iva: 'um CH em 202, a carbonila de aldeído, e um CH₂' };
  function poe(m: string, e: string) { if (m === e) { ok = [...ok, m]; ult = m; erro = null; } else erro = [m, e]; }
</script>

{#snippet mol(id: string)}<path d={D[id].d} class="es" />{#each D[id].t as [t, x, y] (t)}<text {x} {y} dy="5" text-anchor="middle" class="rot-b">{t}</text>{/each}{/snippet}
<section role="group" class="bloco fv" data-area="estrutura" aria-label="Quatro irmãos de massa 86">
  <svg viewBox="0 0 360 330" class="cena-svg" role="group" aria-label={descricao}>
    {#each I as it, i (it.id)}<g transform={`translate(${C[i][0]} ${C[i][1]})`}><rect x="-82" y="-50" width="164" height="98" rx="10" class="qd" class:ok={ok.includes(it.id)} class:er={erro?.[1] === it.id} /><text x="-74" y="-34" class="rot">IV {it.iv}{it.iv === 3400 ? ' larga' : ''}</text>
      {#if ok.includes(it.id)}<g transform="translate(0 4)">{@render mol(it.id)}</g>{:else}<path d="M -74 30 H 74" class="eixo" />{#each it.h as [d, n], j (j)}<path d={`M ${XH(d)} 30 v ${-6 - n * 4}`} class="pk h" />{#if !(it.id === 'pre' && (j === 2 || j === 4))}<text x={XH(d) + (it.id === 'mbo' ? [-13, -9, 6][j] : it.id === 'pre' ? [0, -4, 0, -6][j] : 0)} y={it.id === 'mbo' ? [14, -2, -12][j] : 18 - n * 4} text-anchor="middle" class="rot">{n}H</text>{/if}{/each}{#each it.c as [d, t], j (j)}<path d={`M ${XC(d as number) + (j === 2 ? -3 : j === 3 ? 3 : 0)} 30 v -26`} class="pk c" /><text x={XC(d as number) + (j === 2 ? -6 : j === 3 ? 14 : j === 1 ? -9 : 2)} y={j === 2 ? -14 : 0} text-anchor="middle" class="rot">{String(t).replace('2', '₂').replace('3', '₃')}</text>{/each}<text x="-74" y="44" class="rot">{it.h.length ? '¹H' : '¹³C'}</text>{/if}</g>{/each}
    {#each O as id, i (id)}{#if !ok.includes(id)}<Peca casa={{ x: 50 + i * 87, y: 262 }} w={80} h={76} raio={72} mostrarLugares={false} alvos={I.map((it, j) => ({ id: it.id, x: C[j][0], y: C[j][1], nome: `espectro ${j + 1}` })).filter((a) => !ok.includes(a.id))} rotulo={`Molécula: ${NO[id]}`} aoencaixar={(e) => poe(id, e)}><rect x="-40" y="-34" width="80" height="80" rx="10" class="pc" />{@render mol(id)}</Peca>{/if}{/each}
  </svg>
  <p class="msg" role="status" aria-live="polite">
    {#if ok.length === 4}Quatro moléculas, a mesma fórmula C₅H₁₀O e a mesma massa. A balança não as separa; os espectros, sim.
    {:else if erro}Não combina. Esse espectro mostra {P[erro[1]]}.
    {:else if ult}Certo: {P[ult]}. {ok.length === 3 ? 'Falta um.' : `Faltam ${4 - ok.length}.`}
    {:else}Quatro moléculas de massa 86 e quatro espectros. Leve cada uma ao seu.{/if}
  </p>
  {#if ok.length}<button type="button" class="recomecar" onclick={() => { ok = []; erro = null; ult = ''; }}>Recomeçar</button>{/if}
</section>

<style>
  .qd { fill: var(--superficie); stroke: var(--borda); stroke-width: 2; } .qd.ok { stroke: var(--acidos); stroke-width: 4; } .qd.er { stroke: var(--aviso); stroke-width: 4; } .pk { stroke-width: 4; } .pk.h { stroke: var(--destaque); } .pk.c { stroke: var(--redox); } .es { fill: none; stroke: var(--texto); stroke-width: 3; stroke-linejoin: round; stroke-linecap: round; } .pc { fill: var(--superficie); stroke: var(--destaque); stroke-width: 2.4; }
</style>

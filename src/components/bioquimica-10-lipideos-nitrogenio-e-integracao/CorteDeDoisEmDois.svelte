<script lang="ts">
  // Âncora: β-oxidação. A primeira volta é passo a passo; as outras, puxando a cadeia. O carbono 3 é o alvo.
  import '../figura-viva/estilo.css';
  import Alca from '../figura-viva/Alca.svelte';
  import Peca from '../figura-viva/Peca.svelte';
  import { lim } from '../figura-viva/gesto';
  import { acetis, atp, dados, PASSOS } from '../../lib/bioquimica-10-lipideos-nitrogenio-e-integracao';
  let { descricao }: { descricao: string } = $props();
  const N = dados.palmitato.carbonos, D = 17.4, X = (i: number) => 306 - (i - 1) * D, Y = (i: number) => (i % 2 ? 78 : 96), CX = [{ id: 'H₂O', x: 52 }, { id: 'CoA–SH', x: 136 }, { id: 'FAD', x: 222 }, { id: 'NAD⁺', x: 306 }];
  let k = $state(0), c = $state(0), erro = $state('');
  const n = $derived(N - 2 * c), usa = (id: string) => { if (id === PASSOS[k]) { erro = ''; if (k === 3) { c = 1; k = 0; } else k++; } else erro = id; };
  const ac = $derived(c === 7 ? 8 : c), E: Record<string, string> = { 'H₂O': 'A água precisa de uma ligação dupla para entrar.', 'CoA–SH': 'O enxofre do CoA só ataca se o carbono 3 for um C=O.', FAD: 'O FAD tira hidrogênios de uma cadeia simples, e isso já foi feito.', 'NAD⁺': 'O NAD⁺ precisa de um OH no carbono 3 para oxidar.' };
</script>

<section role="group" class="bloco fv" data-area="acidos" aria-label="Cortes de dois em dois">
  <svg viewBox="0 0 360 312" class="cena-svg" role="group" aria-label={descricao}>
    <text x="8" y="24" class="rot-b">{c === 7 ? 'cadeia acabou' : `${n} carbonos`}</text><text x="352" y="24" text-anchor="end" class="rot-b">{c ? `${ac * 10 + c * 4} ATP` : ''}</text>
    {#if c < 7}
      <path d={Array.from({ length: n }, (_, i) => `${i ? 'L' : 'M'} ${X(i + 1)} ${Y(i + 1)}`).join(' ')} class="lig" />{#if k === 1}<path d={`M ${X(3) + 1} ${Y(3) + 7} L ${X(2) + 2} ${Y(2) + 7}`} class="lig nova" />{/if}<path d={`M ${X(1) - 3} 72 V 50 M ${X(1) + 3} 72 V 50 M ${X(1)} 78 L 332 92`} class="lig" /><text x={X(1)} y="46" text-anchor="middle" class="simb o">O</text><circle cx="338" cy="96" r="17" class="coa" /><text x="338" y="100" text-anchor="middle" class="mini">CoA</text>
      {#if k === 2}<path d={`M ${X(3)} 72 V 52`} class="lig nova" /><text x={X(3)} y="47" text-anchor="middle" class="simb o">OH</text>{:else if k === 3}<path d={`M ${X(3) - 3} 72 V 52 M ${X(3) + 3} 72 V 52`} class="lig nova" /><text x={X(3)} y="47" text-anchor="middle" class="simb o">O</text>{/if}
      {#each Array.from({ length: n }) as _, i (i)}<circle cx={X(i + 1)} cy={Y(i + 1)} r={i === 2 ? 10 : 6} class="ca" class:beta={i === 2} />{/each}{#if n > 2}<text x={X(3)} y={Y(3) + 4} text-anchor="middle" class="mini">3</text>{/if}
    {/if}
    <text x="8" y="146" class="rot">acetil-CoA: {ac}</text>{#each Array.from({ length: ac }) as _, i (i)}<g transform={`translate(${26 + i * 43} 172)`}><path d="M -11 0 H 4" class="lig" /><circle cx="-11" r="6" class="ca" /><circle cx="2" r="6" class="ca" /><circle cx="15" r="8" class="coa" /></g>{/each}
    {#if c === 0}<circle cx={X(3)} cy={Y(3)} r="17" class="alvo" />{#each CX as q (q.id)}<Peca casa={{ x: q.x, y: 252 }} w={74} h={48} raio={38} mostrarLugares={false} alvos={[{ id: 'b', x: X(3), y: Y(3), nome: 'carbono 3' }]} rotulo={q.id} aoencaixar={() => usa(q.id)}><rect x="-35" y="-19" width="70" height="38" rx="19" class="aj" class:mal={erro === q.id} /><text y="5" text-anchor="middle" class="rot-b">{q.id}</text></Peca>{/each}<text x="180" y="300" text-anchor="middle" class="rot">leve ao carbono 3, um por vez</text>
    {:else}<path d="M 50 248 H 310" class="eixo" />{#each [1, 2, 3, 4, 5, 6, 7] as v (v)}<path d={`M ${50 + (v - 1) * 43.3} 240 v 16`} class="eixo" />{/each}<circle cx={50 + (c - 1) * 43.3} cy="248" r="16" class="pux" /><Alca x={50 + (c - 1) * 43.3} y={248} rotulo="Voltas da oxidação" min={1} max={7} valor={c} texto={`${c} cortes, ${ac} acetil-CoA`} aomover={(p) => (c = lim(Math.round((p.x - 50) / 43.3) + 1, 1, 7))} aoseta={(d) => (c = lim(c + d, 1, 7))} /><text x="180" y="294" text-anchor="middle" class="rot">puxe para dar mais voltas: {c} {c > 1 ? 'cortes' : 'corte'}</text>{/if}
  </svg>
  <p class="msg" role="status" aria-live="polite">
    {#if c === 7}Sete cortes, oito acetil-CoA: o último rende dois. São {atp(N)} ATP, menos 2 da ativação.
    {:else if c > 1}{c} cortes. {c < 5 ? 'Quantos ainda faltam? Aposte antes de puxar.' : 'Quase no fim: olhe bem o último pedaço.'}
    {:else if c}Cortou: saíram dois carbonos presos ao CoA, e a cadeia de {n} já pode repetir tudo. Cada volta rende 4 ATP, e cada acetil, 10.
    {:else if erro}{E[erro]}
    {:else}{['Uma cadeia de CH₂ é difícil de quebrar. Comece tirando hidrogênios: quem os aceita?', 'Surgiu uma dupla entre os carbonos 2 e 3. O que se soma a ela?', 'Agora há um OH no carbono 3. Quem o oxida a C=O?', 'C=O no carbono 3, outro no 1: a ligação entre eles ficou fraca. Quem corta?'][k]}{/if}
  </p>
  {#if c || k}<button type="button" class="recomecar" onclick={() => { c = 0; k = 0; erro = ''; }}>Recomeçar</button>{/if}
</section>

<style>
  .ca { fill: var(--superficie); stroke: var(--texto); stroke-width: 2; } .ca.beta { fill: var(--aviso-suave); stroke: var(--aviso); stroke-width: 2.8; } .coa { fill: var(--redox-suave); stroke: var(--redox); stroke-width: 2.2; } .nova { stroke: var(--erro); stroke-width: 3; } .o { fill: var(--erro); } .mini { font-size: 10px; font-weight: 800; fill: var(--texto); } .alvo { fill: none; stroke: var(--destaque); stroke-width: 2; stroke-dasharray: 4 4; } .aj { fill: var(--destaque-suave); stroke: var(--destaque); stroke-width: 2.2; } .aj.mal { stroke: var(--erro); } .pux { fill: var(--destaque); }
</style>

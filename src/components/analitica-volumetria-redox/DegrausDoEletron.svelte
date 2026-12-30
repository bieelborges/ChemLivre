<script lang="ts">
  // Cena 5: o elétron do Fe²⁺ cai até a prateleira de cada oxidante (E cresce para baixo). No iodo ele teria de subir.
  import '../figura-viva/estilo.css';
  import Peca from '../figura-viva/Peca.svelte';
  import { num as fmt } from '../figura-viva/num';
  import { linear } from '../fisico-quimica-01-gases-reais/grafico';
  import { OXIDANTES } from '../../lib/analitica-volumetria-redox';
  let { descricao }: { descricao: string } = $props();
  const F = 0.771, T: Record<string, { n: string; p: string; c: string; cor: string }> = { i2: { n: 'I₂', p: 'I⁻', c: 'Serve só para redutores fortes.', cor: '#8a4b1f' }, k2cr2o7: { n: 'Cr₂O₇²⁻', p: 'Cr³⁺', c: 'Padrão primário estável, mas o Cr(VI) é cancerígeno.', cor: '#e2801e' }, ce4: { n: 'Ce⁴⁺', p: 'Ce³⁺', c: 'Dura meses em H₂SO₄ e pede indicador, como a ferroína.', cor: '#e8c22e' }, kbro3: { n: 'BrO₃⁻', p: 'Br⁻', c: 'É usado como fonte de bromo.', cor: '#c9d3da' }, kmno4: { n: 'MnO₄⁻', p: 'Mn²⁺', c: 'É o próprio indicador. Guarde no escuro e longe de orgânicos.', cor: '#8e2f8a' } };
  const O = ['i2', 'k2cr2o7', 'ce4', 'kbro3', 'kmno4'].map((id, i) => ({ id, E: OXIDANTES.find((o) => o.id === id)!.e, x: 112 + i * 62, ...T[id]! }));
  const fy = linear(0.4, 1.6, 30, 262);
  let foi = $state<string[]>([]), ult = $state<string | null>(null);
  const u = $derived(O.find((o) => o.id === ult));
</script>

<section role="group" class="bloco fv" data-area="redox" aria-label="Os degraus do elétron">
  <svg viewBox="0 0 400 330" class="cena-svg" role="group" aria-label={descricao}>
    <path d="M 34 22 V 270" class="eixo" />{#each [0.4, 0.8, 1.2, 1.6] as q (q)}<text x="28" y={fy(q) + 4} text-anchor="end" class="rot">{fmt(q, 1)}</text>{/each}<text x="38" y="20" class="rot">E / V</text>
    <path d={`M 44 ${fy(F)} H 84`} class="pf" /><text x="64" y={fy(F) + 18} text-anchor="middle" class="rot-b">Fe²⁺</text><path d={`M 88 ${fy(F)} H 392`} class="guia-c" />
    {#each O as o (o.id)}{@const y = fy(o.E)}<path d={`M ${o.x - 26} ${y} H ${o.x + 26} V 278 H ${o.x - 26} Z`} fill={o.cor} fill-opacity={foi.includes(o.id) ? 0.12 : 0.6} class="pr" /><text x={o.x} y="296" text-anchor="middle" class="rot-b">{foi.includes(o.id) ? o.p : o.n}</text><text x={o.x} y="312" text-anchor="middle" class="rot">{fmt(o.E)}</text>
      {#if foi.includes(o.id)}<path d={`M ${o.x} ${fy(F) + 4} V ${y - 19} m -5 -7 l 5 7 l 5 -7`} class="que" /><circle cx={o.x} cy={y - 9} r="9" class="el" /><text x={o.x} y={y - 5} text-anchor="middle" class="bola-t cl">e⁻</text>{/if}{/each}
    <Peca casa={{ x: 64, y: fy(F) - 14 }} alvos={O.filter((o) => !foi.includes(o.id)).map((o) => ({ id: o.id, x: o.x, y: fy(o.E) - 12, nome: o.n }))} raio={46} rotulo="Elétron do Fe²⁺" aoencaixar={(id) => { ult = id; if (id !== 'i2') foi = [...foi, id]; }}>{#snippet children()}<circle r="12" class="el" /><text y="4" text-anchor="middle" class="bola-t cl">e⁻</text>{/snippet}</Peca>
  </svg>
  <p class="msg" role="status" aria-live="polite">
    {#if !u}Leve o elétron do Fe²⁺ até cada oxidante. Quanto maior o E, mais fundo ele cai.
    {:else if u.id === 'i2'}Para o iodo ({fmt(u.E, 3)} V) o elétron teria de subir: ele volta, e o I₂ não oxida o Fe²⁺ por completo. {u.c}
    {:else}Caiu {fmt(u.E - F)} V até virar {u.p}. {u.c}{/if}
  </p>
  <button type="button" class="recomecar" onclick={() => { foi = []; ult = null; }}>Recomeçar</button>
</section>

<style>.pf { stroke: var(--acidos); stroke-width: 5; } .pr { stroke: var(--texto-secundario); stroke-width: 1.4; } .el { fill: var(--destaque); stroke: var(--superficie); stroke-width: 1.4; } .cl { fill: var(--superficie); } .que { fill: none; stroke: var(--destaque); stroke-width: 2.2; stroke-dasharray: 5 3; }</style>

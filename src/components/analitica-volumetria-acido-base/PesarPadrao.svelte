<script lang="ts">
  // Cena 6b: para os mesmos prótons (0,400 mmol), três padrões pedem massas diferentes; a balança treme sempre 0,1 mg.
  import '../figura-viva/estilo.css';
  import Peca from '../figura-viva/Peca.svelte';
  import { sorte } from '../fisico-quimica-05-misturas/particulas.svelte';
  import { num as fmt } from '../figura-viva/num';
  import { PADROES, massaDePadrao, rsdDaPesagem } from '../../lib/analitica-volumetria-acido-base';
  let { descricao }: { descricao: string } = $props();
  const P = PADROES.itens.map((p) => { const m = massaDePadrao(p.massa_por_proton, 20, 0.02); return { ...p, m, r: rsdDaPesagem(m) }; });
  let sel = $state<number | null>(null), ja = $state<number[]>([]);
  const p = $derived(sel === null ? null : P[sel]!), n = $derived(p ? Math.round(p.m * 1000) : 0);
  const graos = $derived(Array.from({ length: n }, (_, i) => { const l = Math.floor(Math.sqrt(sorte(i, 7)) * 8); return { x: 200 + (sorte(i, 8) - 0.5) * (30 + l * 11) * Math.sqrt(n / 60), y: 150 - (8 - l) * 4.4 * Math.sqrt(n / 60) }; }));
</script>

<section role="group" class="bloco fv" data-area="acidos" aria-label="Pesar o padrão primário">
  <svg viewBox="0 0 400 296" class="cena-svg" role="group" aria-label={descricao}>
    <path d="M 122 40 H 278 V 156 H 122 Z" class="capela" />{#each graos as g, i (i)}<rect x={g.x - 2.2} y={g.y - 2.2} width="4.400" height="4.400" class="gr" />{/each}<rect x="140" y="152" width="120" height="6" rx="3" class="pr" /><path d="M 110 160 H 290 L 300 204 H 100 Z" class="corpo" /><rect x="142" y="170" width="116" height="26" rx="4" class="visor" /><text x="200" y="189" text-anchor="middle" class="simb">{p ? `${fmt(p.m, 4)} g` : '0,0000 g'}</text>
    {#each P as q, i (q.id)}{@const x = 80 + i * 120}<text {x} y="272" text-anchor="middle" class="rot-b">{q.rotulo}</text>{#if ja.includes(i)}<text {x} y="289" text-anchor="middle" class="rot">erro {fmt(q.r)} %</text>{/if}
      {#if sel !== i}<Peca casa={{ x, y: 238 }} alvos={[{ id: 'b', x: 200, y: 120, nome: 'balança' }]} raio={110} rotulo={q.rotulo} mostrarLugares={false} aoencaixar={() => { sel = i; if (!ja.includes(i)) ja = [...ja, i]; }}>{#snippet children()}<path d="M -13 -10 H 13 V 14 Q 13 18 9 18 H -9 Q -13 18 -13 14 Z" class="fr" /><rect x="-12" y="0" width="24" height="16" class="po" /><rect x="-11" y="-17" width="22" height="8" rx="2" class="tp" />{/snippet}</Peca>{/if}{/each}
  </svg>
  <p class="msg" role="status" aria-live="polite">{#if !p}Quanto de cada padrão para gastar 20,00 mL de solução 0,020 mol/L? Leve os frascos à balança.{:else}{fmt(p.m * 1000, 1)} mg de {p.rotulo} para os mesmos prótons. O último dígito balança 0,1 mg: {fmt(p.r)} % da massa. {ja.length === 3 ? 'Quem pesa mais por próton esconde melhor o tremor da balança.' : 'Compare com outro.'}{/if}</p>
  <button type="button" class="recomecar" onclick={() => { sel = null; ja = []; }}>Recomeçar</button>
</section>

<style>.capela { fill: var(--superficie); stroke: var(--texto-secundario); stroke-width: 1.8; } .gr { fill: var(--fundo); stroke: var(--texto-secundario); stroke-width: 0.9; } .pr { fill: var(--texto-secundario); } .corpo { fill: var(--borda); stroke: var(--texto-secundario); stroke-width: 2; stroke-linejoin: round; } .visor { fill: var(--superficie); stroke: var(--texto-secundario); } .fr { fill: var(--superficie); stroke: var(--texto); stroke-width: 1.8; } .po { fill: var(--borda); } .tp { fill: var(--acidos); }</style>

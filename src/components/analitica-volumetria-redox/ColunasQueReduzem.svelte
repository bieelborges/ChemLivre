<script lang="ts">
  // Cena 4: despeje cada íon em uma das colunas e veja o que sai embaixo.
  import '../figura-viva/estilo.css';
  import Peca from '../figura-viva/Peca.svelte';
  import { correr } from '../figura-viva/animar';
  import { num as fmt } from '../figura-viva/num';
  import { especieReduzivel, mmolPermanganato, type Reagente } from '../../lib/analitica-volumetria-redox';
  let { descricao }: { descricao: string } = $props();
  const L = ['fe', 'ti', 'v', 'cr'] as const, X: Record<Reagente, number> = { walden: 118, jones: 282 }, G = ['walden', 'jones'] as const;
  let cai = $state<{ id: string; c: Reagente; t: number } | null>(null), dentro = $state<Record<Reagente, string[]>>({ walden: [], jones: [] }), ult = $state<{ id: string; c: Reagente } | null>(null);
  $effect(() => { if (cai) return correr((dt) => { if (!cai) return; cai.t += dt * 0.55; if (cai.t >= 1) { const { id, c } = cai; dentro[c] = [...dentro[c], id]; ult = { id, c }; cai = null; } }); });
  const nome = (id: string, c: Reagente) => especieReduzivel(id)[c].produto ?? especieReduzivel(id).rotulo, mn = $derived({ walden: mmolPermanganato(dentro.walden, 'walden'), jones: mmolPermanganato(dentro.jones, 'jones') });
</script>

<section role="group" class="bloco fv" data-area="redox" aria-label="As colunas que reduzem">
  <svg viewBox="0 0 400 392" class="cena-svg" role="group" aria-label={descricao}>
    {#each G as c (c)}{@const x = X[c]}<g>
      <text {x} y="96" text-anchor="middle" class="rot-b">{c === 'walden' ? 'Walden: Ag em HCl' : 'Jones: Zn(Hg)'}</text><path d={`M ${x - 26} 104 V 226 L ${x - 5} 242 V 256 M ${x + 26} 104 V 226 L ${x + 5} 242 V 256`} class="vidro-c" />{#each Array(45) as _, i (i)}<circle cx={x - 20 + (i % 5) * 10} cy={136 + Math.floor(i / 5) * 10} r="4.700" class={c} />{/each}
      <path d={`M ${x - 46} 268 V 338 Q ${x - 46} 346 ${x - 38} 346 H ${x + 38} Q ${x + 46} 346 ${x + 46} 338 V 268`} class="vidro-c" />{#if dentro[c].length}<rect x={x - 45} y="284" width="90" height="61" class="liq" />{/if}
      {#each dentro[c] as id, i (i)}<g transform={`translate(${x - 21 + (i % 2) * 42} ${300 + Math.floor(i / 2) * 29})`}><rect x="-20" y="-12" width="40" height="24" rx="12" class={especieReduzivel(id)[c].e ? 'red' : 'nao'} /><text y="4" text-anchor="middle" class="bola-t">{nome(id, c)}</text></g>{/each}
      <text {x} y="366" text-anchor="middle" class="rot">MnO₄⁻ para titular</text><text {x} y="384" text-anchor="middle" class="rot-b">{fmt(mn[c], 1)} mmol</text></g>{/each}
    {#if cai}<g transform={`translate(${X[cai.c]} ${112 + cai.t * 178})`}><rect x="-20" y="-12" width="40" height="24" rx="12" class={cai.t > 0.5 && especieReduzivel(cai.id)[cai.c].e ? 'red' : 'nao'} /><text y="4" text-anchor="middle" class="bola-t">{cai.t > 0.5 ? nome(cai.id, cai.c) : especieReduzivel(cai.id).rotulo}</text></g>{/if}
    {#each L as id, i (id)}<Peca casa={{ x: 56 + i * 96, y: 40 }} alvos={G.map((c) => ({ id: c, x: X[c], y: 130, nome: c === 'walden' ? 'coluna de Walden' : 'coluna de Jones' }))} raio={96} w={70} rotulo={`1 mmol de ${especieReduzivel(id).rotulo}`} aoencaixar={(c) => { const g = c as Reagente; if (!cai && !dentro[g].includes(id)) cai = { id, c: g, t: 0 }; }}>{#snippet children()}<rect x="-31" y="-16" width="62" height="32" rx="16" class="nao" /><text y="5" text-anchor="middle" class="rot-b">{especieReduzivel(id).rotulo}</text>{/snippet}</Peca>{/each}
  </svg>
  <p class="msg" role="status" aria-live="polite">
    {#if cai}Descendo pela coluna…
    {:else if !ult}Despeje Fe³⁺ na coluna de prata, depois na de zinco. Faça o mesmo com o TiO²⁺.
    {:else}{@const p = especieReduzivel(ult.id)[ult.c]}{p.e ? `Saiu ${p.produto}, com ${p.e} elétron${p.e > 1 ? 's' : ''} a mais por íon.` : `O ${especieReduzivel(ult.id).rotulo} passou intacto: a prata é um redutor mais fraco.`} {'fe ti'.includes(ult.id) && dentro.walden.includes('fe') && dentro.walden.includes('ti') && dentro.jones.includes('fe') && dentro.jones.includes('ti') ? 'No Walden, o permanganato conta só o ferro; no Jones, o titânio entra na conta.' : ''}{/if}
  </p>
  <button type="button" class="recomecar" onclick={() => { dentro = { walden: [], jones: [] }; ult = null; cai = null; }}>Recomeçar</button>
</section>

<style>.walden { fill: var(--borda); stroke: var(--texto-secundario); stroke-width: 1; } .jones { fill: var(--texto-secundario); stroke: var(--texto); stroke-width: 1; } .nao { fill: var(--superficie); stroke: var(--redox); stroke-width: 2.2; } .red { fill: var(--acidos-suave); stroke: var(--acidos); stroke-width: 2.4; } .liq { fill: var(--destaque-suave); }</style>

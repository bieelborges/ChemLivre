<script lang="ts">
  // Cena 4: a maré é o log K que o pH ainda exige (K' ≥ 10⁸). Subir o pH baixa a água; o que fica de fora dela, o EDTA agarra.
  import '../figura-viva/estilo.css';
  import Alca from '../figura-viva/Alca.svelte';
  import { num as fmt } from '../figura-viva/num';
  import { lim } from '../figura-viva/gesto';
  import { linear } from '../fisico-quimica-01-gases-reais/grafico';
  import { alfa4Edta, cation } from '../../lib/analitica-volumetria-complexacao';
  let { descricao }: { descricao: string } = $props();
  const I = [['Fe3', 58], ['Cu', 101], ['Pb', 144], ['Zn', 187], ['Al', 232], ['Mn', 278], ['Ca', 232], ['Mg', 278], ['Ba', 187]] as const;
  const M = [{ q: 'só o Fe³⁺', ok: ['Fe3'] }, { q: 'o Zn²⁺, sem pegar o Ca²⁺', tem: 'Zn', sem: 'Ca' }, { q: 'o Ca²⁺', tem: 'Ca' }, { q: 'o Ca²⁺ sem o Mg²⁺', tem: 'Ca', sem: 'Mg' }];
  let pH = $state(0.4), m = $state(0), segura = $state(false);
  const fy = linear(4, 28, 296, 24), nivel = $derived(8 - Math.log10(alfa4Edta(pH))), y = $derived(Math.max(26, fy(nivel))), fora = $derived(I.filter(([c]) => cation(c).logK >= nivel).map(([c]) => c as string));
  const bate = (h: number, i: number) => { const L = 8 - Math.log10(alfa4Edta(h)), f = I.filter(([c]) => cation(c).logK >= L).map(([c]) => c as string), a = M[i]!; return a.ok ? f.length === 1 && f[0] === 'Fe3' : f.includes(a.tem!) && !(a.sem && f.includes(a.sem)); };
  const certo = $derived(m < 4 && bate(pH, m)), py = $derived(296 - ((pH) / 12) * 262);
  const mv = (h: number) => { pH = lim(h, 0, 12); };
</script>

<section role="group" class="bloco fv" data-area="coordenacao" aria-label="A maré do pH">
  <svg viewBox="0 0 400 330" class="cena-svg" role="group" aria-label={descricao}>
    <text x="30" y="16" class="rot">log K com EDTA</text>{#each [8, 16, 24] as q (q)}<text x="26" y={fy(q) + 4} text-anchor="end" class="rot">{q}</text><path d={`M 32 ${fy(q)} H 306`} class="gr" />{/each}
    {#each I as [c, x] (c)}{@const s = cation(c)}{@const cy = fy(s.logK)}{@const f = fora.includes(c)}<path d={`M ${x} ${cy} V 300`} class="haste" />{#if f}<path d={`M ${x - 17} ${cy + 10} Q ${x - 24} ${cy - 20} ${x} ${cy - 21} Q ${x + 24} ${cy - 20} ${x + 17} ${cy + 10}`} class="garra" />{/if}<circle cx={x} {cy} r="14" class={f ? 'me fora' : 'me'} /><text {x} y={cy + 4} text-anchor="middle" class="bola-t">{s.simbolo}</text>{/each}
    <path d={`M 32 ${y} Q 66 ${y - 5} 100 ${y} T 168 ${y} T 236 ${y} T 306 ${y} V 300 H 32 Z`} class="mar" />
    <rect x="352" y="34" width="8" height="262" rx="4" class="trilho" />{#each [0, 4, 8, 12] as q (q)}<text x="380" y={300 - (q / 12) * 262} text-anchor="middle" class="rot">{q}</text>{/each}<text x="356" y="324" text-anchor="middle" class="rot-b">pH {fmt(pH, 1)}</text>
    <circle cx="356" cy={py} r="12" class="alca" /><Alca x={356} y={py} rotulo="pH da solução" min={0} max={12} valor={Math.round(pH * 10) / 10} texto={`pH ${fmt(pH, 1)}; o EDTA titula ${fora.length} cátions`} cursor="ns-resize" aomover={(q) => { segura = true; mv(((296 - q.y) / 262) * 12); }} aoseta={(d) => mv(pH + d * 0.2)} aosoltar={() => (segura = false)} />
  </svg>
  <p class="msg" role="status" aria-live="polite">
    {#if m >= 3}Ca²⁺ sem Mg²⁺: {bate(pH, 3) ? 'por este critério há uma fresta, mas os dois log K diferem só 2 unidades e a titulação pega um pouco do Mg²⁺. É por isso que a dureza soma os dois.' : 'procure a fresta entre os dois.'}
    {:else if certo}Em pH {fmt(pH, 1)}, conseguiu {M[m]!.q}. {m === 0 ? 'Os outros esperam, protegidos pela acidez.' : 'Só o pH fez a separação.'}
    {:else}Suba o pH: a água baixa e o EDTA agarra o que fica de fora. Titule {M[m]!.q}.{/if}
  </p>
  <div class="linha">{#if certo && !segura}<button type="button" class="recomecar" onclick={() => m++}>Próximo pedido</button>{/if}<button type="button" class="recomecar" onclick={() => { pH = 0.4; m = 0; }}>Recomeçar</button></div>
</section>

<style>.gr { stroke: var(--borda); stroke-width: 1; } .haste { stroke: var(--borda); stroke-width: 3; } .me { fill: var(--superficie); stroke: var(--coordenacao); stroke-width: 2; } .fora { fill: var(--coordenacao-suave); } .garra { fill: none; stroke: var(--redox); stroke-width: 4; stroke-linecap: round; } .mar { fill: var(--destaque); opacity: 0.22; } .trilho { fill: var(--borda); }</style>

<script lang="ts">
  // Cena 2: quatro grupos cobertos e três chaves; abrir só o que a tarefa pede.
  import '../figura-viva/estilo.css';
  import Peca from '../figura-viva/Peca.svelte';
  import { abrir, dados, type Chave } from '../../lib/organica-16-protecao-e-retrossintese';
  let { descricao }: { descricao: string } = $props();
  const G = dados.capuzes.lista, X = [54, 138, 222, 306];
  const T = [{ t: 'Descubra só o álcool', q: [false, true, true, true] }, { t: 'Descubra só o ácido', q: [true, true, true, false] }, { t: 'Descubra todos', q: [false, false, false, false] }];
  const CH: { id: Chave; t: string; n: string }[] = [{ id: 'F', t: 'F⁻', n: 'Fluoreto' }, { id: 'H', t: 'H₃O⁺', n: 'Ácido forte' }, { id: 'OH', t: 'NaOH', n: 'Base' }];
  let k = $state(0), e = $state([true, true, true, true]), ult = $state('');
  const ok = $derived(e.every((v, i) => v === T[k].q[i])), passou = $derived(e.some((v, i) => !v && T[k].q[i]));
  const usa = (c: Chave) => { if (ok || passou) return; e = abrir(e, c); ult = c; };
</script>

<section role="group" class="bloco fv" data-area="estrutura" aria-label="Cada capuz, uma chave">
  <svg viewBox="0 0 360 290" class="cena-svg" role="group" aria-label={descricao}>
    <text x="180" y="24" text-anchor="middle" class="rot-b">{T[k].t}</text><path d="M 14 140 L 54 118 L 96 140 L 138 118 L 180 140 L 222 118 L 264 140 L 306 118 L 346 140" class="cad" />
    {#each G as g, i (g.id)}<path d={`M ${X[i]} 118 V 96`} class="cad" /><rect x={X[i] - 26} y="64" width="52" height="32" rx="10" class={'gr g' + i} /><text x={X[i]} y="85" text-anchor="middle" class="bola-t">{g.livre}</text>{#if e[i]}<path d={`M ${X[i] - 36} 102 V 78 C ${X[i] - 36} 34 ${X[i] + 36} 34 ${X[i] + 36} 78 V 102 Z`} class={'cap c' + i} /><text x={X[i]} y="82" text-anchor="middle" class="bola-t">{g.capuz}</text>{/if}<text x={X[i]} y="162" text-anchor="middle" class="rot">{['álcool', 'cetona', 'amina', 'ácido'][i]}</text>{/each}
    {#each CH as c, i (c.id)}<Peca casa={{ x: 72 + i * 108, y: 226 }} w={92} h={54} raio={110} mostrarLugares={false} alvos={[{ id: 'm', x: 180, y: 110, nome: 'molécula' }]} rotulo={c.n} aoencaixar={() => usa(c.id)}><circle cx="-30" r="14" class={'cv ' + c.id} /><circle cx="-30" r="5" class="fu" /><path d="M -16 0 H 38 M 24 0 V 11 M 34 0 V 9" class={'hv ' + c.id} /><text x="10" y="-9" text-anchor="middle" class="bola-t">{c.t}</text></Peca><text x={72 + i * 108} y="272" text-anchor="middle" class="rot">{['fluoreto', 'ácido', 'base'][i]}</text>{/each}
  </svg>
  <p class="msg" role="status" aria-live="polite">
    {#if ok && k === 2}Duas chaves bastaram: o ácido abre três, a base abre o que sobrou. Um bom plano escolhe capuzes que não se abrem juntos.
    {:else if ok}Certo: {k ? 'a base corta o éster e deixa os outros em paz.' : 'o fluoreto só se liga ao silício. Os outros nem percebem.'}
    {:else if passou}O {ult === 'H' ? 'ácido' : ult === 'F' ? 'fluoreto' : 'reagente'} abriu {e.filter((v) => !v).length === 1 ? 'o capuz errado' : `${e.filter((v) => !v).length} capuzes de uma vez`}. Recomece com outra chave.
    {:else if ult}Bom começo. Ainda há {e.filter(Boolean).length === 1 ? 'um capuz' : `${e.filter(Boolean).length} capuzes`} por abrir.
    {:else if k === 2}Agora descubra os quatro grupos com o menor número de chaves.
    {:else}Quatro grupos cobertos, três chaves. Leve à molécula a chave que faz a tarefa sem abrir o resto.{/if}
  </p>
  {#if ok || passou}<button type="button" class="recomecar" onclick={() => { if (ok) k = (k + 1) % 3; e = [true, true, true, true]; ult = ''; }}>{ok ? (k === 2 ? 'Recomeçar' : 'Próxima tarefa') : 'Cobrir de novo'}</button>{/if}
</section>

<style>
  .cad { fill: none; stroke: var(--texto); stroke-width: 3; } .gr { fill: var(--superficie); stroke: var(--texto); stroke-width: 2.4; } .cap { stroke-width: 3; } .c0 { fill: var(--redox-suave); stroke: var(--redox); } .c1, .c2 { fill: var(--erro-suave); stroke: var(--erro); } .c3 { fill: var(--destaque-suave); stroke: var(--destaque); } .cv { stroke-width: 3; fill: var(--superficie); } .hv { fill: none; stroke-width: 6; stroke-linecap: round; } .cv.F, .hv.F { stroke: var(--redox); } .cv.H, .hv.H { stroke: var(--erro); } .cv.OH, .hv.OH { stroke: var(--destaque); } .fu { fill: var(--texto-secundario); } .bola-t { font-size: 12px; }
</style>

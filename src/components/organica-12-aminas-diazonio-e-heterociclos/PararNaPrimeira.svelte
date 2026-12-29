<script lang="ts">
  // Cena 3: a amônia não para na primeira alquilação; a azida para. Depois, reduzir.
  import '../figura-viva/estilo.css';
  import Peca from '../figura-viva/Peca.svelte';
  let { descricao }: { descricao: string } = $props();
  // proporção do livro (45% e 43%): de quatro cadeias, duas viram primária e duas uma secundária
  const SEQ = [0, 1, 0, 2], PE = [{ x: 46, y: 96 }, { x: 128, y: 96 }, { x: 46, y: 176 }, { x: 128, y: 176 }];
  let a = $state(0), z = $state(0), red = $state(false), ult = $state('');
  const na = $derived([0, 1, 2, 3].map((i) => SEQ.slice(0, a).filter((x) => x === i).length)), nz = $derived([0, 1, 2, 3].map((i) => (i < z ? 1 : 0)));
  const poe = (k: string) => { if (k === 'a' && a < 4) { a++; ult = 'a'; } if (k === 'z' && z < 4) { z++; ult = 'z'; } };
</script>

{#snippet rabo(d: number)}<path d={d ? 'M 12 6 l 8 6 l 7 -6 l 7 6' : 'M -12 6 l -8 6 l -7 -6 l -7 6'} class="rabo" />{/snippet}
<section role="group" class="bloco fv" data-area="estrutura" aria-label="Parar na primeira">
  <svg viewBox="0 0 360 330" class="cena-svg" role="group" aria-label={descricao}>
    {#each [0, 1] as f (f)}<path d={`M ${10 + f * 180} 40 V 206 Q ${10 + f * 180} 218 ${22 + f * 180} 218 H ${152 + f * 180} Q ${164 + f * 180} 218 ${164 + f * 180} 206 V 40`} class="vidro-c" /><text x={87 + f * 180} y="28" text-anchor="middle" class="rot-b">{f ? (red ? 'depois de reduzir' : 'azida, N₃⁻') : 'amônia, NH₃'}</text>
      {#each PE as p, i (i)}{@const n = f ? nz[i] : na[i]}<g transform={`translate(${p.x + f * 180} ${p.y})`}>{#if n > 0}{@render rabo(1)}{/if}{#if n > 1}{@render rabo(0)}{/if}{#if f && !red}<rect x="-20" y="-12" width="40" height="22" rx="11" class="az" /><text y="4" text-anchor="middle" class="mini">N₃</text>{:else}<circle r="14" class="n" class:dup={n > 1} class:um={n === 1} /><text y="4" text-anchor="middle" class="mini">{n === 0 ? 'NH₃' : n === 1 ? 'NH₂' : 'NH'}</text>{/if}</g>{/each}{/each}
    {#if a < 4 || z < 4}<Peca casa={{ x: 96, y: 274 }} w={92} h={48} raio={80} mostrarLugares={false} alvos={[{ id: 'a', x: 87, y: 130, nome: 'frasco de amônia' }, { id: 'z', x: 267, y: 130, nome: 'frasco de azida' }]} rotulo="Cadeia com bromo" aoencaixar={poe}><path d="M -40 5 l 9 -10 l 9 10 l 9 -10 l 9 10 l 12 -8" class="rabo" /><circle cx="22" cy="-4" r="14" class="br" /><text x="22" y="0" text-anchor="middle" class="mini">Br</text></Peca><text x="96" y="318" text-anchor="middle" class="rot">quatro para cada frasco</text>{/if}
    {#if z === 4 && !red}<Peca casa={{ x: 270, y: 274 }} w={88} h={48} raio={80} mostrarLugares={false} alvos={[{ id: 'z', x: 267, y: 130, nome: 'frasco de azida' }]} rotulo="Redutor" aoencaixar={() => { red = true; ult = 'r'; }}><rect x="-40" y="-16" width="80" height="32" rx="16" class="redu" /><text y="5" text-anchor="middle" class="rot-b">LiAlH₄</text></Peca>{/if}
  </svg>
  <p class="msg" role="status" aria-live="polite">
    {#if red && a === 4}À esquerda, mistura: duas primárias e uma secundária. À direita, quatro primárias iguais. A azida só ataca uma vez.
    {:else if red}Quatro aminas primárias, todas iguais. Compare com o frasco de amônia.
    {:else if ult === 'a' && a === 3}Entrou num nitrogênio que já tinha cadeia! A amina formada ataca tão bem quanto a amônia, e não dá para pedir que pare.
    {:else if ult === 'a' && a === 4}Resultado: duas primárias e uma secundária. No livro, 45% e 43%. {z < 4 ? 'Tente a azida.' : ''}
    {:else if ult === 'z' && z === 4}Cada uma no seu N₃, sem repetir: a azida já ligada não é nucleófila. Falta transformar N₃ em NH₂.
    {:else if ult}{ult === 'a' ? 'A amônia atacou o carbono do bromo e ganhou uma cadeia. Ponha mais.' : 'A azida expulsou o bromo. Ponha mais.'}
    {:else}Queremos amina com uma cadeia só. Leve cadeias aos dois frascos e veja qual deles sabe parar.{/if}
  </p>
  {#if a || z}<button type="button" class="recomecar" onclick={() => { a = 0; z = 0; red = false; ult = ''; }}>Recomeçar</button>{/if}
</section>

<style>
  .rabo { fill: none; stroke: var(--texto); stroke-width: 3; stroke-linejoin: round; } .n { fill: var(--superficie); stroke: var(--texto-secundario); stroke-width: 2.2; } .n.um { fill: var(--acidos-suave); stroke: var(--acidos); } .n.dup { fill: var(--erro-suave); stroke: var(--erro); } .az { fill: var(--redox-suave); stroke: var(--redox); stroke-width: 2.2; } .br { fill: var(--aviso-suave); stroke: var(--aviso); stroke-width: 2.4; } .redu { fill: var(--destaque-suave); stroke: var(--destaque); stroke-width: 2.2; } .mini { font-size: 10px; font-weight: 800; fill: var(--texto); }
</style>

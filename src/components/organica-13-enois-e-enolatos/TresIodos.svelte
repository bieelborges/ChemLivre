<script lang="ts">
  // Cena 6: teste do iodofórmio: cada I facilita o próximo; o CI₃ sai e vira sólido amarelo.
  import '../figura-viva/estilo.css';
  import Peca from '../figura-viva/Peca.svelte';
  import { TUBOS } from '../../lib/organica-13-enois-e-enolatos';
  let { descricao }: { descricao: string } = $props();
  const I = [{ x: 262, y: 44 }, { x: 306, y: 84 }, { x: 262, y: 124 }], X = (i: number) => 64 + i * 116;
  let n = $state(0), q = $state(false), tb = $state<string[]>([]), u = $state(''), fase = $state(0);
  const t = $derived(TUBOS.find((x) => x.id === u));
</script>

<section role="group" class="bloco fv" data-area="estrutura" aria-label="Três iodos e um sólido amarelo">
  <svg viewBox="0 0 360 316" class="cena-svg" role="group" aria-label={descricao}>
    {#if fase === 0}<path d="M 96 100 L 150 84" class="lig" /><path d="M 146 84 V 40 M 154 84 V 40" class="lig" />{#if !q}<path d="M 150 84 H 246" class="lig" />{:else}<path d="M 150 84 L 192 108" class="lig" /><circle cx="198" cy="112" r="16" class="g o" /><text x="198" y="117" text-anchor="middle" class="bola-t">O⁻</text>{/if}<circle cx="90" cy="102" r="17" class="g" /><text x="90" y="107" text-anchor="middle" class="bola-t">R</text><circle cx="150" cy="84" r="14" class="g" /><text x="150" y="89" text-anchor="middle" class="bola-t">C</text><circle cx="150" cy="32" r="15" class="g o" /><text x="150" y="37" text-anchor="middle" class="bola-t">O</text>
      <g transform={q ? 'translate(4 96)' : ''}>{#each I as p, i (i)}<path d={`M 262 84 L ${p.x} ${p.y}`} class="lig" /><circle cx={p.x} cy={p.y} r={i < n ? 17 : 13} class="g" class:io={i < n} /><text x={p.x} y={p.y + 5} text-anchor="middle" class="bola-t">{i < n ? 'I' : 'H'}</text>{/each}<circle cx="262" cy="84" r="14" class="g" /><text x="262" y="89" text-anchor="middle" class="bola-t">C</text>{#if q}<rect x="206" y="20" width="126" height="128" rx="16" class="po" />{/if}</g>
      {#if n < 3}<Peca casa={{ x: 90, y: 252 }} w={56} h={56} raio={54} mostrarLugares={false} alvos={[{ id: 'c', x: 262, y: 84, nome: 'grupo CH₃' }]} rotulo="Iodo" aoencaixar={() => n++}><circle r="21" class="g io" /><text y="5" text-anchor="middle" class="bola-t">I₂</text></Peca>{/if}
      {#if !q}<Peca casa={{ x: 180, y: 252 }} w={56} h={56} raio={42} mostrarLugares={false} alvos={[{ id: 'c', x: 150, y: 84, nome: 'carbono da carbonila' }]} rotulo="Hidróxido" aoencaixar={() => { if (n === 3) q = true; else u = 'cedo'; }}><circle r="21" class="g oh" /><text y="5" text-anchor="middle" class="bola-t">OH⁻</text></Peca>{/if}
    {:else}{#each TUBOS as x, i (x.id)}<path d={`M ${X(i) - 26} 40 V 146 a 26 26 0 0 0 52 0 V 40`} class="vidro-c" />{#if tb.includes(x.id) && x.ok}<path d={`M ${X(i) - 24} 134 h 48 v 12 a 24 24 0 0 1 -48 0 Z`} class="ama" />{:else}<path d={`M ${X(i) - 24} 80 h 48 v 66 a 24 24 0 0 1 -48 0 Z`} class="lim" class:mar={tb.includes(x.id)} />{/if}<text x={X(i)} y="194" text-anchor="middle" class="rot-b">{x.id}</text><text x={X(i)} y="212" text-anchor="middle" class="mini">{x.f[0]}–CO–{x.f[1]}</text>{/each}
      {#if tb.length < 3}<Peca casa={{ x: 180, y: 268 }} w={92} h={56} raio={46} mostrarLugares={false} alvos={TUBOS.filter((x) => !tb.includes(x.id)).map((x) => ({ id: x.id, x: X(TUBOS.indexOf(x)), y: 100, nome: x.id }))} rotulo="Iodo com hidróxido" aoencaixar={(k) => { tb = [...tb, k]; u = k; }}><rect x="-42" y="-20" width="84" height="40" rx="20" class="g io" /><text y="5" text-anchor="middle" class="bola-t">I₂ + OH⁻</text></Peca>{/if}{/if}
  </svg>
  <p class="msg" role="status" aria-live="polite">
    {#if fase && tb.length === 3}Só dá amarelo quem tem CH₃ colado na carbonila. Era assim que se reconhecia uma metilcetona antes dos aparelhos.
    {:else if fase && t}{t.ok ? 'Sólido amarelo: há um CH₃ ao lado da carbonila.' : 'Nada amarelo: ao lado da carbonila há CH₂ com cadeia, que não junta três iodos.'} Próximo.
    {:else if fase}Três cetonas. Aposte quais dão o sólido amarelo e pingue o reagente.
    {:else if q}O CI₃ saiu, pegou um H e virou iodofórmio, CHI₃, sólido amarelo. A cetona ficou com um carbono a menos, como carboxilato.
    {:else if n === 3}Três iodos. Agora este carbono aguenta sair com a carga. Traga o OH⁻ à carbonila.
    {:else if u === 'cedo'}O OH⁻ entrou e saiu: {n ? 'com poucos iodos' : 'com três H'}, o carbono é péssimo de sair. Ponha mais iodo.
    {:else if n}{n === 1 ? 'Um' : 'Dois'}. O iodo puxa elétrons e deixa os H que sobraram ainda mais fáceis de tirar: o próximo entra mais depressa.
    {:else}Uma metilcetona em meio básico. Leve iodo ao grupo CH₃ e veja se dá para parar no primeiro.{/if}
  </p>
  {#if q && !fase}<button type="button" class="recomecar" onclick={() => { fase = 1; u = ''; }}>Testar três cetonas</button>{:else if fase}<button type="button" class="recomecar" onclick={() => { fase = 0; n = 0; q = false; tb = []; u = ''; }}>Recomeçar</button>{/if}
</section>

<style>
  .g { fill: var(--superficie); stroke: var(--texto); stroke-width: 2.2; } .g.o { fill: var(--erro-suave); stroke: var(--erro); } .g.io { fill: var(--redox-suave); stroke: var(--redox); } .g.oh { fill: var(--destaque-suave); stroke: var(--destaque); } .po { fill: var(--aviso); fill-opacity: 0.18; stroke: var(--aviso); stroke-width: 2.4; } .ama { fill: var(--aviso); fill-opacity: 0.85; } .lim { fill: var(--destaque); fill-opacity: 0.1; } .lim.mar { fill: var(--redox); fill-opacity: 0.25; } .mini { font-size: 11px; fill: var(--texto-secundario); }
</style>

<script lang="ts">
  // Cena 4: a bandeja traz todos os pares de valência. O aluno os reparte entre ligações e átomos até as camadas fecharem.
  import '../figura-viva/estilo.css';
  import Peca from '../figura-viva/Peca.svelte';
  import { alvoDe, cargaFormal, eletronsEmVolta, MOLECULAS, paresTotais, paresUsados, situacao, vazia } from '../../lib/quimica-geral-06-ligacoes';
  let { descricao }: { descricao: string } = $props();

  let n = $state(0);
  const m = $derived(MOLECULAS[n]);
  let g = $state(vazia(MOLECULAS[0]));
  let aviso = $state('');
  const Y = 100;
  const xs = $derived(m.atomos.length === 3 ? [78, 180, 282] : [122, 238]);
  const xl = $derived(m.ligacoes.map(([a, b]) => (xs[a] + xs[b]) / 2));
  const restam = $derived(paresTotais(m) - paresUsados(g));
  const sit = $derived(situacao(m, g));
  const alvos = $derived([
    ...m.ligacoes.map(([a, b], k) => ({ id: `l${k}`, x: xl[k], y: Y, nome: `ligação ${k + 1}, entre ${m.atomos[a].el} e ${m.atomos[b].el}` })),
    ...m.atomos.map((a, i) => ({ id: `a${i}`, x: xs[i], y: Y - 34, nome: `par livre no ${a.el} ${i + 1}` })),
  ]);
  // lugares dos pares livres em volta do átomo (graus); a ligação ocupa os lados
  const LUG = (i: number) => (i === 0 ? [90, 270, 180] : i === xs.length - 1 ? [90, 270, 0] : [90, 270, 45, 135]);
  const pos = (i: number, k: number) => { const a = (LUG(i)[k] * Math.PI) / 180; return { x: xs[i] + Math.cos(a) * 31, y: Y - Math.sin(a) * 31, g: 90 - LUG(i)[k] }; };
  function por(id: string) {
    const k = Number(id.slice(1)); aviso = '';
    if (id[0] === 'l') { if (g.ligs[k] >= 3) { aviso = 'Entre dois destes átomos cabem até três pares.'; return; } g.ligs[k]++; }
    else {
      if (m.atomos[k].el === 'H') { aviso = 'O hidrogênio só comporta 2 elétrons, e o par da ligação já os dá.'; return; }
      if (g.livres[k] >= LUG(k).length) { aviso = 'Não cabe mais par livre neste átomo.'; return; }
      g.livres[k]++;
    }
  }
  function tirar(onde: 'l' | 'a', k: number) { aviso = ''; if (onde === 'l') { if (g.ligs[k]) g.ligs[k]--; } else if (g.livres[k]) g.livres[k]--; }
  function ir(k: number) { n = k; g = vazia(MOLECULAS[k]); aviso = ''; }
  const tecla = (e: KeyboardEvent, f: () => void) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); f(); } };
  const falta = $derived(m.atomos.map((a, i) => ({ el: a.el, tem: eletronsEmVolta(m, g, i), quer: alvoDe(a.el) })).find((a) => a.tem !== a.quer));
  const cargas = $derived(m.atomos.map((_, i) => cargaFormal(m, g, i)));
</script>

<section role="group" class="bloco fv" data-area="estrutura" aria-label="Fechar os octetos">
  <svg viewBox="0 0 360 250" class="cena-svg" role="group" aria-label={descricao}>
    <text x="180" y="18" text-anchor="middle" class="rot-b">{m.formula}: {paresTotais(m) * 2} elétrons de valência</text>
    {#each m.ligacoes as l, k (k)}
      {#if g.ligs[k] === 0}<line x1={xs[l[0]] + 24} y1={Y} x2={xs[l[1]] - 24} y2={Y} class="vaga" />{/if}
      {#each Array(g.ligs[k]) as _, j (j)}
        {@const yy = Y + (j - (g.ligs[k] - 1) / 2) * 13}
        <line x1={xs[l[0]] + 22} y1={yy} x2={xs[l[1]] - 22} y2={yy} class="lig" /><circle cx={xl[k] - 6} cy={yy} r="4" class="eletron" /><circle cx={xl[k] + 6} cy={yy} r="4" class="eletron" />
      {/each}
    {/each}
    {#each m.atomos as a, i (i)}
      {@const tem = eletronsEmVolta(m, g, i)}
      {@const cheio = tem === alvoDe(a.el)}
      <circle cx={xs[i]} cy={Y} r="20" class="bola at" class:cheio class:passou={tem > alvoDe(a.el)} /><text x={xs[i]} y={Y + 6} text-anchor="middle" class="simb">{a.el}</text>
      {#each Array(g.livres[i]) as _, k (k)}
        {@const p = pos(i, k)}
        <g transform={`translate(${p.x} ${p.y}) rotate(${p.g})`}><circle cx="-6" r="4" class="eletron" /><circle cx="6" r="4" class="eletron" /></g>
      {/each}
      <text x={xs[i]} y={Y + 58} text-anchor="middle" class="rot" class:ok={cheio}>{tem} de {alvoDe(a.el)}{cheio ? ' ✓' : ''}</text>
      {#if sit === 'cargas separadas' && cargas[i]}<text x={xs[i] + 26} y={Y - 22} class="cf">{cargas[i] > 0 ? '+' : '−'}{Math.abs(cargas[i])}</text>{/if}
    {/each}
    <!-- tocar num par já colocado devolve à bandeja -->
    {#each m.ligacoes as _, k (k)}{#if g.ligs[k]}<rect x={xl[k] - 22} y={Y - 24} width="44" height="48" class="toque" role="button" tabindex="0" aria-label={`Tirar um par da ligação ${k + 1}`} onclick={() => tirar('l', k)} onkeydown={(e) => tecla(e, () => tirar('l', k))} />{/if}{/each}
    {#each m.atomos as a, i (i)}{#if g.livres[i]}<rect x={xs[i] - 24} y={Y - 46} width="48" height="92" class="toque" role="button" tabindex="0" aria-label={`Tirar um par livre do ${a.el} ${i + 1}`} onclick={() => tirar('a', i)} onkeydown={(e) => tecla(e, () => tirar('a', i))} />{/if}{/each}
    <!-- bandeja -->
    <path d="M 40 196 v 34 q 0 8 8 8 h 264 q 8 0 8 -8 v -34" class="bandeja" />
    {#each Array(Math.max(0, restam - 1)) as _, k (k)}<g transform={`translate(${64 + ((k + 1) % 8) * 33} 218)`}><circle cx="-6" r="4.5" class="eletron" /><circle cx="6" r="4.5" class="eletron" /></g>{/each}
    {#if restam > 0}
      {#key `${n}-${restam}`}
        <Peca casa={{ x: 64, y: 218 }} {alvos} raio={40} rotulo={`Par de elétrons, restam ${restam}`} aoencaixar={por}>
          <rect x="-15" y="-10" width="30" height="20" rx="10" class="cap" /><circle cx="-6" r="4.5" class="eletron" /><circle cx="6" r="4.5" class="eletron" />
        </Peca>
      {/key}
    {/if}
  </svg>
  <p class="msg" role="status" aria-live="polite">
    {#if aviso}{aviso}
    {:else if sit === 'pronta'}Estrutura de {m.formula} pronta: todas as camadas fechadas{m.id === 'co2' ? ', com duas ligações duplas' : m.id === 'n2' ? ', com uma ligação tripla' : ', com dois pares livres no oxigênio'}.
    {:else if sit === 'cargas separadas'}As camadas fecharam, mas os átomos ficaram com cargas formais. Existe uma divisão sem carga nenhuma: toque num par para devolvê-lo.
    {:else if sit === 'camada incompleta'}Acabaram os pares e o {falta?.el} está com {falta?.tem} de {falta?.quer}. Toque num par livre de um vizinho e use-o como mais uma ligação.
    {:else if sit === 'sem ligação'}Acabaram os pares e há átomos soltos. Toque num par livre para devolvê-lo e ponha-o numa ligação.
    {:else if restam === paresTotais(m)}Arraste os pares da bandeja. Entre dois átomos, o par conta para os dois; em cima de um átomo, só para ele.
    {:else}Restam {restam} {restam === 1 ? 'par' : 'pares'}. O hidrogênio fecha com 2; os outros, com 8.{/if}
  </p>
  <div class="linha">
    {#if sit === 'pronta' && n < MOLECULAS.length - 1}<button type="button" class="recomecar" onclick={() => ir(n + 1)}>Próxima molécula</button>{/if}
    <button type="button" class="recomecar" onclick={() => ir(sit === 'pronta' && n === MOLECULAS.length - 1 ? 0 : n)}>Recomeçar</button>
  </div>
</section>

<style>
  .linha { display: flex; gap: var(--espaco-2); flex-wrap: wrap; }
  .at { fill: var(--superficie); } .at.cheio { fill: var(--acidos-suave); stroke: var(--acidos); } .at.passou { fill: var(--erro-suave); stroke: var(--erro); }
  .simb { font-size: 17px; font-weight: 700; fill: var(--texto); pointer-events: none; }
  .eletron { fill: var(--quimiometria); stroke: var(--superficie); stroke-width: 1; pointer-events: none; }
  .vaga { stroke: var(--texto-secundario); stroke-width: 1.5; stroke-dasharray: 3 5; }
  .ok { fill: var(--acidos); font-weight: 600; }
  .cf { font-size: 14px; font-weight: 700; fill: var(--erro); }
  .bandeja { fill: none; stroke: var(--texto); stroke-width: 2; }
  .cap { fill: var(--superficie); stroke: var(--destaque); stroke-width: 1.8; }
</style>

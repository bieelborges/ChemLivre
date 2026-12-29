<script lang="ts">
  // Cena 2: dois frascos põem o OH em carbonos diferentes; depois o H do oxigênio muda de lugar e o enol vira carbonila.
  import '../figura-viva/estilo.css';
  import Peca from '../figura-viva/Peca.svelte';
  import { hidratar, type Via } from '../../lib/organica-06-alquinos-radicais';
  let { descricao }: { descricao: string } = $props();

  let chute = $state<number | null>(null), via = $state<Via | null>(null), ceto = $state(false), aviso = $state('');
  let vistos = $state<string[]>([]);
  const X = { 2: 158, 1: 244 } as Record<number, number>, Y = 120;
  const p = $derived(via ? hidratar(via) : null);
  const co = $derived(p?.carbono ?? 0), viz = $derived(3 - co);
  // o carbono da ponta tem um H; o vizinho do C–O ganha outro H do reagente
  const hs = (c: number) => (c === 1 ? 1 : 0) + (via && c === viz ? 1 : 0) + (ceto && c === viz ? 1 : 0);
  function derramar(v: Via) { if (chute === null) { aviso = 'Primeiro a previsão: leve a etiqueta OH? ao carbono em que o oxigênio vai entrar.'; return; } via = v; aviso = ''; }
  function virar() { ceto = true; if (p && !vistos.includes(p.produto)) vistos = [...vistos, p.produto]; }
  const deNovo = () => { via = null; ceto = false; chute = null; aviso = ''; };
  const VAGA = (c: number) => (c === 1 ? [[38, 26], [38, -26], [0, 44]] : [[-16, 42], [16, 42], [0, 46]]);
</script>

<section role="group" class="bloco fv" data-area="estrutura" aria-label="O enol que vira">
  <svg viewBox="0 0 360 290" class="cena-svg" role="group" aria-label={descricao}>
    <text x="180" y="18" text-anchor="middle" class="rot-b">{!via ? '1-hexino' : ceto ? p!.nome : 'enol'}</text>
    <line x1="80" y1={Y} x2={X[2]} y2={Y} class="lig" /><rect x="40" y={Y - 16} width="52" height="32" rx="16" class="bola grupo" /><text x="66" y={Y + 5} text-anchor="middle" class="bola-t">C₄H₉</text>
    {#each !via ? [-7, 0, 7] : ceto ? [0] : [-4, 4] as d (d)}<line x1={X[2]} y1={Y + d} x2={X[1]} y2={Y + d} class="lig" />{/each}
    {#each [2, 1] as c (c)}
      {#each Array(hs(c)) as _, k (k)}{@const v = !via && c === 1 ? [46, 0] : VAGA(c)[k]}<line x1={X[c]} y1={Y} x2={X[c] + v[0]} y2={Y + v[1]} class="lig" /><circle cx={X[c] + v[0]} cy={Y + v[1]} r="10" class="bola" class:novo={via && c === viz && k === hs(c) - 1} /><text x={X[c] + v[0]} y={Y + v[1] + 4} text-anchor="middle" class="bola-t">H</text>{/each}
    {/each}
    {#if via}
      {#each ceto ? [-4, 4] : [0] as d (d)}<line x1={X[co] + d} y1={Y} x2={X[co] + d} y2={Y - 52} class="lig" />{/each}
      {#if !ceto}<line x1={X[co]} y1={Y - 58} x2={X[co] + (co === 1 ? -30 : 30)} y2={Y - 76} class="lig" />{/if}
      <circle cx={X[co]} cy={Y - 58} r="15" class="bola ox" /><text x={X[co]} y={Y - 53} text-anchor="middle" class="bola-t">O</text>
    {/if}
    {#each [2, 1] as c (c)}<circle cx={X[c]} cy={Y} r="13" class="bola carb" /><text x={X[c]} y={Y + 4} text-anchor="middle" class="bola-t claro">C</text>{/each}
    {#if chute}<text x={X[chute]} y={Y + 78} text-anchor="middle" class="rot">previsão</text><path d={`M ${X[chute]} ${Y + 66}  v -10 m -4 4 l 4 -5 l 4 5`} class="lig" />{/if}
    {#if !via}
      {#each [{ v: 'mercurio' as Via, x: 86, t: 'H₂O, H⁺, Hg²⁺' }, { v: 'borano' as Via, x: 274, t: 'BH₃, depois H₂O₂' }] as f (f.v)}
        <Peca casa={{ x: f.x, y: 246 }} w={60} h={62} raio={70} alvos={[{ id: 'm', x: 201, y: Y, nome: 'ligação tripla' }]} rotulo={`Frasco: ${f.t}`} aoencaixar={() => derramar(f.v)}>
          <path d="M -9 -28 V -14 L -24 16 Q -26 22 -18 22 H 18 Q 26 22 24 16 L 9 -14 V -28 Z" class="frasco {f.v}" />
        </Peca>
        <text x={f.x} y="285" text-anchor="middle" class="rot">{f.t}</text>
      {/each}
      {#if chute === null}<Peca casa={{ x: 180, y: 218 }} w={60} raio={60} alvos={[2, 1].map((c) => ({ id: `${c}`, x: X[c], y: Y + 58, nome: c === 1 ? 'carbono da ponta' : 'carbono de dentro' }))} rotulo="Previsão: etiqueta do OH" aoencaixar={(i) => { chute = Number(i); aviso = ''; }}><rect x="-24" y="-13" width="48" height="26" rx="13" class="etiq-c" /><text y="4" text-anchor="middle" class="bola-t">OH?</text></Peca>{/if}
    {:else if !ceto}
      <Peca casa={{ x: X[co] + (co === 1 ? -34 : 34), y: Y - 78 }} raio={46} alvos={[{ id: 'c', x: X[viz], y: Y - 30, nome: 'o outro carbono da dupla' }]} rotulo="Hidrogênio do OH" aoencaixar={virar}><circle r="12" class="bola novo" /><text y="4" text-anchor="middle" class="bola-t">H</text></Peca>
    {/if}
  </svg>
  <p class="msg" role="status" aria-live="polite">
    {#if aviso}{aviso}
    {:else if !via && chute === null}Leve a etiqueta OH? ao carbono em que você acha que o oxigênio entra. Depois arraste um dos frascos até a tripla.
    {:else if !via}Agora derrame um frasco na tripla.
    {:else if !ceto}O OH entrou no carbono {co === 1 ? 'da ponta, porque o boro, volumoso, prefere o lado livre' : 'de dentro, como em Markovnikov'}. {chute === co ? 'Foi a sua previsão.' : 'Você previu o outro.'} Mas um enol quase nunca fica assim: puxe o H do oxigênio até o outro carbono.
    {:else}A dupla passou de C=C para C=O: o enol virou {p!.produto}, {p!.nome}. {vistos.length < 2 ? 'Volte e teste o outro frasco.' : 'Mesmo alcino, uma cetona ou um aldeído.'}{/if}
  </p>
  {#if via}<button type="button" class="recomecar" onclick={deNovo}>Voltar ao alcino</button>{/if}
</section>

<style>
  .carb { fill: var(--texto-secundario); } .claro { fill: var(--superficie); } .grupo { fill: var(--borda); } .bola { fill: var(--superficie); }
  .carb.bola { fill: var(--texto-secundario); } .grupo.bola { fill: var(--borda); }
  .novo.bola { fill: var(--destaque-suave); stroke: var(--destaque); } .ox.bola { fill: var(--erro-suave); stroke: var(--erro); }
  .frasco { stroke: var(--texto); stroke-width: 2; fill: var(--borda); } .mercurio { fill: var(--redox-suave); } .borano { fill: var(--acidos-suave); }
</style>

<script lang="ts">
  // Cena 5: 1) passeie com uma molécula em volta da outra e pinte a zona onde o centro não entra; 2) junte vizinhas e conte os puxões.
  import '../figura-viva/estilo.css';
  import Alca from '../figura-viva/Alca.svelte';
  import { lim } from '../figura-viva/gesto';
  import { num as fmt } from '../figura-viva/num';
  import Peca from '../figura-viva/Peca.svelte';
  import { sorte } from '../fisico-quimica-05-misturas/particulas.svelte';
  let { descricao }: { descricao: string } = $props();
  const A = { x: 104, y: 134 }, r = 30, N = 24;
  let m = $state({ x: 186, y: 60 }), setor = $state<boolean[]>(Array(N).fill(false)), n = $state(1);
  const feito = $derived(setor.filter(Boolean).length >= N - 2);
  function ir(q: { x: number; y: number }) {
    let dx = q.x - A.x, dy = q.y - A.y; const d = Math.hypot(dx, dy) || 1; if (d < 2 * r) { dx *= (2 * r) / d; dy *= (2 * r) / d; }
    m = { x: lim(A.x + dx, 14, 196), y: lim(A.y + dy, 34, 234) };
    if (d < 2 * r + 8) { const k = Math.floor(((Math.atan2(dy, dx) + Math.PI) / (2 * Math.PI)) * N) % N; if (!setor[k]) setor[k] = true; }
  }
  const fatia = (k: number) => { const a = (k / N) * 2 * Math.PI - Math.PI, b = ((k + 1) / N) * 2 * Math.PI - Math.PI; return `M ${A.x} ${A.y} L ${A.x + 2 * r * Math.cos(a)} ${A.y + 2 * r * Math.sin(a)} A ${2 * r} ${2 * r} 0 0 1 ${A.x + 2 * r * Math.cos(b)} ${A.y + 2 * r * Math.sin(b)} Z`; };
  // n moléculas batendo na parede e n vizinhas atrás: n × n puxões
  const bat = $derived(Array.from({ length: n }, (_, i) => ({ x: 366, y: 134 + (i - (n - 1) / 2) * 34 }))), viz = $derived(Array.from({ length: n }, (_, i) => ({ x: 272 + sorte(i, 5) * 16, y: 134 + (i - (n - 1) / 2) * 34 })));
  const giro = (d: number) => { const a = Math.atan2(m.y - A.y, m.x - A.x) - (d * 2 * Math.PI) / N; ir({ x: A.x + 2 * r * Math.cos(a), y: A.y + 2 * r * Math.sin(a) }); };
</script>

<section role="group" class="bloco fv" data-area="redox" aria-label="Tamanho e atração">
  <svg viewBox="0 0 400 334" class="cena-svg" role="group" aria-label={descricao}>
    <text x="104" y="18" text-anchor="middle" class="rot-b">tamanho: b</text><text x="312" y="18" text-anchor="middle" class="rot-b">atração: a</text><path d="M 212 26 V 260" class="guia-c" />
    {#each setor as s, k (k)}{#if s}<path d={fatia(k)} class="proib" />{/if}{/each}
    <circle cx={A.x} cy={A.y} r={r} class="mol" /><circle cx={A.x} cy={A.y} r="2.500" class="cen" />{#if feito}<circle cx={A.x} cy={A.y} r={2 * r} class="borda" /><path d={`M ${A.x} ${A.y} L ${A.x - 42} ${A.y - 42}`} class="eixo" /><text x={A.x - 48} y={A.y - 48} text-anchor="middle" class="rot-b">2r</text>{/if}
    <circle cx={m.x} cy={m.y} r={r} class="mol b" /><circle cx={m.x} cy={m.y} r="5" class="cen" /><Alca x={m.x} y={m.y} rotulo="Segunda molécula" min={0} max={N} valor={setor.filter(Boolean).length} texto={`${setor.filter(Boolean).length} de ${N} partes da volta`} cursor="grab" aomover={ir} aoseta={giro} />
    <!-- parede -->
    <path d="M 386 44 V 232" class="parede" />{#each bat as b, i (i)}{#each viz as v, j (j)}<path d={`M ${b.x - 11} ${b.y} L ${v.x + 11} ${v.y}`} class="puxao" />{/each}{/each}
    {#each viz as v, i (i)}<circle cx={v.x} cy={v.y} r="11" class="mol v" />{/each}{#each bat as b, i (i)}<circle cx={b.x} cy={b.y} r="11" class="mol v" />{/each}
    <text x="318" y="254" text-anchor="middle" class="simb">{n * n} {n > 1 ? 'puxões' : 'puxão'}</text>
    {#if n < 5}<text x="312" y="326" text-anchor="middle" class="rot">mais um par</text><Peca casa={{ x: 312, y: 294 }} alvos={[{ id: 'g', x: 318, y: 150, nome: 'junto da parede' }]} raio={90} w={70} h={44} rotulo="Par de moléculas" mostrarLugares={false} aoencaixar={() => n++}>{#snippet children()}<circle cx="-14" r="11" class="mol v" /><circle cx="14" r="11" class="mol v" />{/snippet}</Peca>{/if}
    <text x="104" y="254" text-anchor="middle" class="rot">centro proibido na zona pintada</text>
  </svg>
  <p class="msg" role="status" aria-live="polite">
    {#if !feito && n === 1}Encoste a molécula solta na outra e dê a volta toda, sempre encostada. O centro dela pinta onde não consegue entrar.
    {:else if !feito}{n} pares: {n * n} puxões para longe da parede. Dê também a volta na molécula da esquerda.
    {:else if n < 3}A zona proibida tem raio 2r: oito vezes o volume de uma molécula, quatro para cada uma do par. É o b. Agora leve mais pares para junto da parede.
    {:else}Com {n} vezes mais moléculas, {n * n} vezes mais puxões: há mais gente batendo e mais gente segurando. Por isso a pressão perde a/V², com o volume ao quadrado.{/if}
  </p>
  <button type="button" class="recomecar" onclick={() => { m = { x: 186, y: 60 }; setor = Array(N).fill(false); n = 1; }}>Recomeçar</button>
</section>

<style>
  .proib { fill: var(--solidos-suave); stroke: none; } .borda { fill: none; stroke: var(--solidos); stroke-width: 2.4; stroke-dasharray: 5 4; } .mol { fill: var(--redox-suave); stroke: var(--redox); stroke-width: 2.4; pointer-events: none; } .mol.b { fill: var(--destaque-suave); stroke: var(--destaque); fill-opacity: 0.8; } .mol.v { stroke-width: 2; } .cen { fill: var(--texto); pointer-events: none; } .parede { stroke: var(--texto); stroke-width: 8; } .puxao { stroke: var(--redox); stroke-width: 1.8; stroke-dasharray: 4 3; }
</style>

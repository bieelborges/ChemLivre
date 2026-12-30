<script lang="ts">
  // Cena 3: ligue o C=O de um resíduo ao N–H certo; a hélice se prende. Depois puxe a ponta e cresça a hélice, 1,5 Å por resíduo.
  import '../figura-viva/estilo.css';
  import Alca from '../figura-viva/Alca.svelte';
  import Peca from '../figura-viva/Peca.svelte';
  import { lim } from '../figura-viva/gesto';
  import { correr } from '../figura-viva/animar';
  import { comprimentoHelice_A, HELICE, pontesH } from '../../lib/bioquimica-02-estrutura-proteinas';
  import { helice, type V } from '../../lib/bioquimica-02-figuras';
  import { fmt } from '../fisico-quimica-01-gases-reais/grafico';
  let { descricao }: { descricao: string } = $props();
  const I = 3;
  let n = $state(12), preso = $state(false), erro = $state(0), giro = $state(0.4), mola = $state(1.25);
  $effect(() => { const a = preso ? 1 : 1.25; if (Math.abs(mola - a) > 0.004) return correr((dt) => (mola += (a - mola) * Math.min(1, 5 * dt))); });
  const Z = 13.4, pr = (v: V) => { const x = v[0] * Math.cos(giro) - v[1] * Math.sin(giro), y = v[0] * Math.sin(giro) + v[1] * Math.cos(giro); return { x: 40 + v[2] * Z * (n > 12 ? 1 : mola), y: 120 - x * 17, z: y }; };
  const at = $derived(Array.from({ length: n }, (_, i) => { const h = helice(i); return { i, CA: pr(h.CA), C: pr(h.C), O: pr(h.O), N: pr(h.N), H: pr(h.H), R: pr(h.R) }; }));
  type P2 = { x: number; y: number; z: number };
  const pecas = $derived(at.flatMap((r, k) => {
    const l = (a: P2, b: P2, c: string) => ({ t: 'l', a, b, c, z: (a.z + b.z) / 2 - 0.1, i: k }), b = (a: P2, c: string) => ({ t: 'b', a, b: a, c, z: a.z, i: k });
    return [l(r.N, r.CA, 'es'), l(r.CA, r.C, 'es'), l(r.C, r.O, 'co'), l(r.N, r.H, 'nh'), l(r.CA, r.R, 'r'), ...(at[k + 1] ? [l(r.C, at[k + 1]!.N, 'es')] : []), b(r.CA, 'c'), b(r.C, 'c'), b(r.N, 'n'), b(r.O, 'o'), b(r.H, 'h'), b(r.R, 'rr')];
  }).sort((a, b) => a.z - b.z));
  const RAIO: Record<string, number> = { c: 5, n: 6, o: 6.5, h: 3.6, rr: 6 };
  const candidatos = $derived([2, 3, 4, 5].map((d) => ({ id: String(d), x: at[I - 1 + d]!.H.x, y: at[I - 1 + d]!.H.y, nome: `N–H do resíduo ${I + d}` })));
  const L = $derived(comprimentoHelice_A(n)), xf = $derived(40 + n * 1.5 * Z);
  const larg = $derived(Math.max(400, xf + 40));
</script>

<section role="group" class="bloco fv" data-area="acidos" aria-label="Hélice alfa e suas pontes de hidrogênio">
  <svg viewBox="0 0 400 270" class="cena-svg" role="group" aria-label={descricao}>
    <g transform={`scale(${400 / larg})`} style="transform-origin: 0 120px">
      {#each pecas as p, k (k)}{#if p.t === 'l'}<line x1={p.a.x} y1={p.a.y} x2={p.b.x} y2={p.b.y} class={p.c} />{:else}<circle cx={p.a.x} cy={p.a.y} r={RAIO[p.c]! * (1 + p.z * 0.06)} class={`a-${p.c}`} />{/if}{/each}
      {#if preso}{#each at as r (r.i)}{#if at[r.i + 4]}<line x1={r.O.x} y1={r.O.y} x2={at[r.i + 4]!.H.x} y2={at[r.i + 4]!.H.y} class="ponte" opacity={r.O.z > -0.5 ? 1 : 0.35} />{/if}{/each}{/if}
      {#if !preso}{#each candidatos as c, k (c.id)}<circle cx={c.x} cy={c.y} r="9" class="lugar vivo" /><path d={`M ${c.x} ${c.y + 9} V ${196 + (k % 2) * 16}`} class="guia-c" /><text x={c.x} y={208 + (k % 2) * 16} text-anchor="middle" class="rot">N–H {I + +c.id}</text>{/each}
        {#if erro}<line x1={at[I - 1]!.O.x} y1={at[I - 1]!.O.y} x2={at[I - 1 + erro]!.H.x} y2={at[I - 1 + erro]!.H.y} class="ponte ruim" />{/if}
        <text x={at[I - 1]!.O.x} y="42" text-anchor="middle" class="rot-b">C=O do 3</text><path d={`M ${at[I - 1]!.O.x} 47 V ${at[I - 1]!.O.y - 10}`} class="guia-c" />
        <Peca casa={{ x: at[I - 1]!.O.x, y: at[I - 1]!.O.y }} alvos={candidatos} raio={26} w={48} h={48} rotulo="Oxigênio do C=O do resíduo 3" aoencaixar={(id) => { if (id === '4') { preso = true; erro = 0; } else erro = +id; }}>{#snippet children()}<circle r="11" class="alca" /><text y="4" text-anchor="middle" class="bola-t cl">O</text>{/snippet}</Peca>
      {/if}
    </g>
    {#if preso}
      <!-- régua -->
      <path d={`M ${40 * (400 / larg)} 214 H ${xf * (400 / larg)}`} class="regua" />{#each Array(Math.floor(n / 3.6) + 1) as _, k (k)}<path d={`M ${(40 + k * 5.4 * Z) * (400 / larg)} 208 v 12`} class="eixo" />{/each}
      <text x={Math.max(70, (xf * 200) / larg + 20)} y="240" text-anchor="middle" class="rot-b">{n} resíduos: {fmt(L, 1)} Å</text>
      <circle cx={xf * (400 / larg)} cy="214" r="11" class="alca" />
      <Alca x={xf * (400 / larg)} y={214} rotulo="Ponta da hélice: puxe para crescer" min={8} max={40} valor={n} texto={`${n} resíduos, ${fmt(L, 1)} ångströns, ${pontesH(n)} pontes de hidrogênio`} cursor="ew-resize" aomover={(q) => { const x = q.x; n = lim(Math.round(x >= 385 ? n + 1 : (x * (larg / 400) - 40) / (1.5 * Z)), 8, 40); }} aoseta={(d) => (n = lim(n + d, 8, 40))} />
    {/if}
    <Alca x={200} y={120} w={preso ? 330 : 1} h={preso ? 110 : 1} rotulo="Girar a hélice em volta do eixo" min={0} max={360} valor={Math.round(((giro * 180) / Math.PI) % 360)} texto={`${Math.round(((giro * 180) / Math.PI) % 360)} graus`} aomover={(q) => { if (preso) giro = 0.4 + (q.y - 120) * 0.03 + 6.283; }} aoseta={(d) => (giro += d * 0.2)} />
  </svg>
  <p class="msg" role="status" aria-live="polite">
    {#if !preso}{#if erro}{erro < 4 ? 'Perto demais: o ângulo não deixa a ponte se formar, e a cadeia ficaria torcida demais.' : 'Longe demais: este N–H já passou do alcance.'} Tente outro.{:else}A cadeia já está enrolada, mas solta. Puxe o oxigênio do resíduo 3 até o N–H que o prende.{/if}
    {:else if n === 12}Do 3 ao 7: quatro resíduos adiante. Todos os outros fazem igual, e a mola fecha com {pontesH(n)} pontes. Puxe a ponta da régua para a hélice crescer.
    {:else}Cada resíduo soma {fmt(HELICE.avanco_por_residuo_A, 1)} Å, e cada marca da régua é uma volta de {fmt(HELICE.avanco_por_volta_A, 1)} Å. São {pontesH(n)} pontes: os quatro N–H do começo ficam sem par.{/if}
  </p>
  <button type="button" class="recomecar" onclick={() => { n = 12; preso = false; erro = 0; mola = 1.25; giro = 0.4; }}>Recomeçar</button>
</section>

<style>
  .es { stroke: var(--texto); stroke-width: 4; stroke-linecap: round; } .co, .nh { stroke: var(--texto-secundario); stroke-width: 3; } .r { stroke: var(--acidos); stroke-width: 2.4; }
  .a-c { fill: var(--texto-secundario); } .a-n { fill: var(--destaque); } .a-o { fill: var(--erro); } .a-h { fill: var(--superficie); stroke: var(--texto); stroke-width: 1.2; } .a-rr { fill: var(--acidos-suave); stroke: var(--acidos); stroke-width: 1.6; }
  .ponte { stroke: var(--elementos); stroke-width: 3; stroke-dasharray: 3 3; } .ponte.ruim { stroke: var(--erro); } .regua { stroke: var(--texto); stroke-width: 3; } .cl { fill: var(--superficie); }
</style>

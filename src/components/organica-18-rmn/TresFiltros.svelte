<script lang="ts">
  // Cena 5: três espectros do mesmo álcool; carimbar cada pico como C, CH, CH2 ou CH3.
  import '../figura-viva/estilo.css';
  import Peca from '../figura-viva/Peca.svelte';
  import { dados, dept, type Tipo } from '../../lib/organica-18-rmn';
  let { descricao }: { descricao: string } = $props();
  const PI = dados.dept.picos as { d: number; t: Tipo }[], X = (i: number) => 34 + i * 42, Y = [122, 166, 226], NO = ['comum', 'DEPT-90', 'DEPT-135'], TI: Tipo[] = ['C', 'CH', 'CH2', 'CH3'], TX = { C: 'C', CH: 'CH', CH2: 'CH₂', CH3: 'CH₃' }, COR = { C: 'var(--texto)', CH: 'var(--erro)', CH2: 'var(--destaque)', CH3: 'var(--acidos)' };
  // Carbonos do 6-metil-5-hepten-2-ol, em zigue-zague.
  const C: [number, number, Tipo][] = [[70, 20, 'CH3'], [36, 62, 'CH3'], [76, 48, 'C'], [116, 62, 'CH'], [156, 48, 'CH2'], [196, 62, 'CH2'], [236, 48, 'CH'], [276, 62, 'CH3']];
  let ok = $state<number[]>([]), erro = $state<{ i: number; t: Tipo } | null>(null), ult = $state(-1);
  const prontos = $derived(TI.filter((t) => PI.every((p, i) => p.t !== t || ok.includes(i)))), livres = $derived(PI.map((p, i) => ({ id: String(i), x: X(i), y: 268, nome: `sinal em ${p.d}` })).filter((_, i) => !ok.includes(i)));
  function poe(t: Tipo, id: string) { const i = Number(id); if (PI[i].t === t) { ok = [...ok, i]; ult = i; erro = null; } else erro = { i, t }; }
  const pista = $derived(!erro ? '' : { C: 'some no DEPT-135, então não tem hidrogênio', CH: 'aparece no DEPT-90', CH2: 'aponta para baixo no DEPT-135', CH3: 'falta no DEPT-90, mas aponta para cima no DEPT-135' }[PI[erro.i].t]);
</script>

<section role="group" class="bloco fv" data-area="estrutura" aria-label="Três filtros">
  <svg viewBox="0 0 360 358" class="cena-svg" role="group" aria-label={descricao}>
    <path d="M 70 20 L 76 48 M 36 62 L 76 48 M 76 48 L 116 62 M 79 55 L 111 67 M 116 62 L 156 48 L 196 62 L 236 48 L 276 62 M 236 48 V 26" class="lig" /><text x="236" y="20" text-anchor="middle" class="rot-b">OH</text>{#each C as [x, y, t], i (i)}{#if prontos.includes(t)}<circle cx={x} cy={y} r="8" style={`fill: ${COR[t]}`} />{/if}{/each}
    {#each Y as y, e (e)}<path d={`M 12 ${y} H 348`} class="eixo" /><text x="14" y={y + 15} class="rot">{NO[e]}</text>{#each PI as p, i (i)}{@const h = dept(p.t)[e]}{#if h}<path d={`M ${X(i)} ${y} v ${-h * 27}`} class="pico" style={ok.includes(i) ? `stroke: ${COR[p.t]}` : ''} class:er={erro?.i === i} />{/if}{/each}{/each}
    {#each PI as p, i (i)}{#if ok.includes(i)}<text x={X(i)} y="273" text-anchor="middle" class="rot-b">{TX[p.t]}</text>{:else}<circle cx={X(i)} cy="268" r="15" class="lugar" />{/if}<text x={X(i)} y="298" text-anchor="middle" class="rot">{p.d}</text>{/each}
    {#if livres.length}{#each TI as t, j (t)}{#if !prontos.includes(t)}<Peca casa={{ x: 60 + j * 80, y: 332 }} w={62} h={46} raio={26} mostrarLugares={false} alvos={livres} rotulo={`Carimbo ${TX[t]}`} aoencaixar={(id) => poe(t, id)}><rect x="-25" y="-17" width="50" height="34" rx="9" class="car" style={`stroke: ${COR[t]}`} /><text y="6" text-anchor="middle" class="rot-b">{TX[t]}</text></Peca>{/if}{/each}{/if}
  </svg>
  <p class="msg" role="status" aria-live="polite">
    {#if !livres.length}Oito carbonos identificados: um C, dois CH, dois CH₂ e três CH₃. A soma dos hidrogênios já desenha a molécula.
    {:else if erro}{TX[erro.t]} não: o sinal em {PI[erro.i].d} {pista}.
    {:else if ult >= 0}Certo, o sinal em {PI[ult].d} é {TX[PI[ult].t]}. {8 - ok.length === 1 ? 'Falta um.' : `Faltam ${8 - ok.length}.`}
    {:else}O mesmo álcool em três experimentos. O DEPT-90 só mostra CH; no DEPT-135, os CH₂ apontam para baixo. Carimbe cada sinal.{/if}
  </p>
  {#if ok.length}<button type="button" class="recomecar" onclick={() => { ok = []; erro = null; ult = -1; }}>Recomeçar</button>{/if}
</section>

<style>
  .pico { stroke: var(--texto-secundario); stroke-width: 5; } .pico.er { stroke: var(--aviso); stroke-width: 8; } .car { fill: var(--superficie); stroke-width: 3; }
</style>

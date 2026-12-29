<script lang="ts">
  // Cena 1 (âncora): dois tanques trocando água com baldes. Os níveis param; as trocas, não. O corante prova.
  import '../figura-viva/estilo.css';
  import Alca from '../figura-viva/Alca.svelte';
  import Peca from '../figura-viva/Peca.svelte';
  import { lim } from '../figura-viva/gesto';
  import { troca, type Tanques } from '../../lib/quimica-geral-10-equilibrio-e-ph';
  let { descricao }: { descricao: string } = $props();
  const ZERO: Tanques = { E: 12, D: 0, tE: 0, tD: 0 };
  let t = $state<Tanques>(ZERO), n = $state(0), u = $state(0), lado = $state(0), cor = $state(0), dif = $state(9);
  // u vai de 0 a 1: o balde da esquerda cruza para a direita enquanto o outro vem; cada travessia completa é uma troca
  function vai(v: number) { u = lim(v, 0, 1); if ((lado === 0 && u > 0.94) || (lado === 1 && u < 0.06)) { const a = t; t = troca(t); dif = Math.abs(t.E - a.E); n++; if (cor) cor++; lado = 1 - lado; u = lado; } }
  const parado = $derived(n > 0 && dif < 0.06), Y = (q: number) => 236 - q * 11, f = (a: number, b: number) => (b > 0.01 ? Math.min(1, (a / b) * 6) : 0), n1 = (x: number) => x.toFixed(1).replace('.', ',');
  const bx = $derived(126 + u * 108), cx = $derived(234 - u * 108);
</script>

<section role="group" class="bloco fv" data-area="solidos" aria-label="Os dois tanques">
  <svg viewBox="0 0 360 322" class="cena-svg" role="group" aria-label={descricao}>
    {#each [{ x: 20, q: t.E, c: t.tE, s: 'reagente' }, { x: 230, q: t.D, c: t.tD, s: 'produto' }] as k (k.x)}<rect x={k.x} y={Y(k.q)} width="110" height={Math.max(0, 236 - Y(k.q))} class="agua" /><rect x={k.x} y={Y(k.q)} width="110" height={Math.max(0, 236 - Y(k.q))} class="tinta" style={`opacity:${f(k.c, k.q) * 0.8}`} /><path d={`M ${k.x} 90 V 237 H ${k.x + 110} V 90`} class="lig" /><text x={k.x + 55} y="258" text-anchor="middle" class="rot-b">{k.s}</text><text x={k.x + 55} y="276" text-anchor="middle" class="rot">{n1(k.q)} L</text>{/each}
    <path d="M 80 60 Q 180 20 280 60" class="guia-c" />
    <g transform={`translate(${bx} ${58 - Math.sin(u * Math.PI) * 14})`}><path d="M -20 -13 L -15 15 H 15 L 20 -13" class="balde gr" /></g><g transform={`translate(${cx} ${92 + Math.sin(u * Math.PI) * 14})`}><path d="M -14 -9 L -10 11 H 10 L 14 -9" class="balde" /></g>
    <Alca x={bx} y={58} w={64} h={56} rotulo="Baldes" min={0} max={100} valor={Math.round(u * 100)} texto={`${n} trocas; ${n1(t.E)} e ${n1(t.D)} litros`} cursor="ew-resize" aomover={(p) => vai((p.x - 126) / 108)} aoseta={() => vai(lado ? 0 : 1)} />
    <text x="180" y="150" text-anchor="middle" class="simb">{n}</text><text x="180" y="168" text-anchor="middle" class="rot">{n === 1 ? 'troca' : 'trocas'}</text>
    {#if parado && !cor}<Peca casa={{ x: 180, y: 290 }} w={56} h={56} raio={80} alvos={[{ id: 'e', x: 75, y: 200, nome: 'tanque do reagente' }]} rotulo="Gota de corante" aoencaixar={() => { t = { ...t, tE: 1 }; cor = 1; }}><path d="M 0 -18 Q 16 4 0 14 Q -16 4 0 -18 Z" class="tinta" /></Peca>{/if}
  </svg>
  <p class="msg" role="status" aria-live="polite">
    {#if cor > 3}O corante foi para o outro lado, e os níveis nem se mexeram. O equilíbrio não é parada: é ida e volta no mesmo passo. {n} trocas.
    {:else if cor}Corante posto só no reagente. Continue trocando: ele fica ali? {cor > 1 ? `Já passaram ${cor - 1}.` : ''}
    {:else if parado}{n} trocas e os níveis pararam. Os baldes continuam cheios? Pingue o corante à esquerda e troque mais.
    {:else if n}Troca {n}: o balde grande leva muito enquanto há muito. Continue até os níveis pararem.
    {:else}O balde grande leva água para a direita; o pequeno traz de volta. Balance-os de um lado a outro. O tanque da esquerda vai secar?{/if}
  </p>
  {#if n}<button type="button" class="recomecar" onclick={() => { t = ZERO; n = 0; u = 0; lado = 0; cor = 0; dif = 9; }}>Recomeçar</button>{/if}
</section>

<style>
  .agua { fill: var(--destaque); opacity: 0.35; } .tinta { fill: var(--redox); } .balde { fill: var(--superficie); stroke: var(--texto-secundario); stroke-width: 2.4; } .balde.gr { fill: var(--destaque-suave); stroke: var(--destaque); }
</style>

<script lang="ts">
  // Cena 6: um estado excitado com quatro saídas; o rendimento de cada uma é a sua largura sobre a soma.
  import '../figura-viva/estilo.css';
  import Alca from '../figura-viva/Alca.svelte';
  import { lim } from '../figura-viva/gesto';
  import { rendimentos } from '../../lib/fisico-quimica-13-cinetica-integrada';
  let { descricao }: { descricao: string } = $props();
  const P = [{ n: 'brilha', c: 'f' }, { n: 'esquenta', c: 'c' }, { n: 'tripleto', c: 't' }, { n: 'reage', c: 'r' }], X = (i: number) => 60 + i * 80;
  let k = $state([4, 3, 5, 1]), mexeu = $state(false), meta = $state(0);
  const y = $derived(rendimentos(k)), s = $derived(k.reduce((a, b) => a + b, 0)), tau = $derived(s ? (13 / s).toFixed(1).replace('.', ',') : '∞');
  const poe = (i: number, v: number) => { if (i === 0) return; k[i] = lim(Math.round(v), 0, 12); mexeu = true; }, solta = () => { if (meta === 0 && y[3] >= 0.5) meta = 1; else if (meta === 1 && y[0] >= 0.8) meta = 2; };
</script>

<section role="group" class="bloco fv" data-area="estrutura" aria-label="Quatro saídas">
  <svg viewBox="0 0 360 330" class="cena-svg" role="group" aria-label={descricao}>
    <path d="M 20 18 V 62 H 340 V 18" class="vidro-c" /><rect x="22" y="30" width="316" height="31" class="ex" /><text x="180" y="51" text-anchor="middle" class="rot-b">moléculas excitadas: duram {tau} ns</text>
    {#each P as p, i (p.n)}{@const w = 2 + k[i] * 4}{#if k[i]}<rect x={X(i) - w / 2} y="62" width={w} height="52" class={'jato ' + p.c} />{/if}<path d={`M ${X(i) - w / 2} 62 V 114 M ${X(i) + w / 2} 62 V 114`} class="bo" />
      {#each Array.from({ length: Math.round(y[i] * 100) }) as _, j (j)}<circle cx={X(i) - 24 + (j % 7) * 8} cy={258 - Math.floor(j / 7) * 8} r="3.4" class={p.c} />{/each}<path d={`M ${X(i) - 32} 126 V 264 H ${X(i) + 32} V 126`} class="vidro-c" /><text x={X(i)} y="282" text-anchor="middle" class="rot-b">{Math.round(y[i] * 100)}%</text><text x={X(i)} y="300" text-anchor="middle" class="rot">{p.n}</text>
      {#if i}<circle cx={X(i) + w / 2 + 10} cy="88" r="10" class="pu" /><Alca x={X(i) + w / 2 + 10} y={88} w={46} h={50} rotulo={`Abertura de ${p.n}`} min={0} max={12} valor={k[i]} texto={`${Math.round(y[i] * 100)} por cento`} aomover={(q) => poe(i, (q.x - X(i) - 11) / 2)} aoseta={(d) => poe(i, k[i] + d)} aosoltar={solta} />{/if}{/each}
    <text x="60" y="318" text-anchor="middle" class="mini">largura fixa</text>
  </svg>
  <p class="msg" role="status" aria-live="polite">
    {#if meta === 2}{Math.round(y[0] * 100)}% brilham, e a porta do brilho nem mudou: bastou fechar as outras. E a molécula dura mais tempo excitada.
    {:else if meta === 1}{k[3] > 3 ? 'Metade reage! Ao alargar essa saída, todas as outras perderam.' : `Brilham ${Math.round(y[0] * 100)}%.`} Novo desafio: 80% de brilho, sem tocar nessa porta.
    {:else if mexeu}Reagem {Math.round(y[3] * 100)}%; a soma é sempre 100%. As excitadas duram {tau} ns. Falta chegar à metade.
    {:else}Cem fótons criaram cem moléculas excitadas. Elas saem por quatro portas. Mude as larguras e faça ao menos metade reagir.{/if}
  </p>
  {#if meta}<button type="button" class="recomecar" onclick={() => { k = [4, 3, 5, 1]; mexeu = false; meta = 0; }}>Recomeçar</button>{/if}
</section>

<style>
  .ex { fill: var(--redox); fill-opacity: 0.25; } .bo { stroke: var(--texto-secundario); stroke-width: 2.4; } .jato { fill-opacity: 0.35; } .f { fill: var(--destaque); } .c { fill: var(--erro); } .t { fill: var(--redox); } .r { fill: var(--acidos); } .pu { fill: var(--destaque); } .mini { font-size: 11px; fill: var(--texto-secundario); }
</style>

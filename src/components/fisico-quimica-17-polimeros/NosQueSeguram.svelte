<script lang="ts">
  // Cena 6: ligações cruzadas. Pôr nós entre três cadeias, puxar e soltar.
  import '../figura-viva/estilo.css';
  import Alca from '../figura-viva/Alca.svelte';
  import { correr } from '../figura-viva/animar';
  import { lim } from '../figura-viva/gesto';
  import { puxada } from '../../lib/fisico-quimica-17-polimeros';
  let { descricao }: { descricao: string } = $props();
  const NO = [[0, 0.2], [0, 0.5], [0, 0.8], [1, 0.2], [1, 0.5], [1, 0.8]], L0 = 180, Y = [62, 112, 162];
  let nos = $state<boolean[]>(NO.map(() => false)), e = $state(0), solto = $state(true), puxou = $state(0), viu = $state<string[]>([]);
  const n = $derived(nos.filter(Boolean).length), p = $derived(puxada(n)), tipo = $derived(n === 0 ? 'escorre' : n < 4 ? 'volta' : 'duro');
  $effect(() => { if (solto && e > 0 && p.volta) return correr((dt) => { e = Math.max(0, e - dt * 260); }); });
  const puxa = (v: number) => { solto = false; e = lim(v, 0, p.max); puxou = Math.max(puxou, e); };
  const solta = () => { solto = true; if (puxou > p.max * 0.6 && !viu.includes(tipo)) viu = [...viu, tipo]; };
  const liga = (i: number) => { nos[i] = !nos[i]; e = 0; puxou = 0; solto = true; };
  const des = (c: number) => (n === 0 ? (c * e) / 2 : 0), comp = $derived(n === 0 ? L0 : L0 + e);
  const fio = (c: number) => { const a = 13 * (1 - (n ? e : 0) / 130); return Array.from({ length: 37 }, (_, i) => { const u = i / 36; return `${(40 + des(c) + u * comp).toFixed(1)},${(Y[c] + a * Math.sin(u * 28 + c * 2)).toFixed(1)}`; }).join(' '); };
  const xp = $derived(40 + L0 + e);
</script>

<section role="group" class="bloco fv" data-area="estrutura" aria-label="Nós que seguram">
  <svg viewBox="0 0 360 236" class="cena-svg" role="group" aria-label={descricao}>
    <path d="M 34 36 V 188" class="par" />{#each Y as y, c (c)}<polyline points={fio(c)} class={'fio f' + c} />{/each}
    {#each NO as [c, u], i (i)}{@const x = 40 + u * (n ? comp : L0)}<!-- svelte-ignore a11y_click_events_have_key_events -->
      <g role="button" tabindex="0" class="toque" aria-label={nos[i] ? `Tirar o nó ${i + 1}` : `Pôr o nó ${i + 1}`} onclick={() => liga(i)} onkeydown={(k) => { if (k.key === 'Enter' || k.key === ' ') { k.preventDefault(); liga(i); } }}><rect x={x - 23} y={Y[c] + 2} width="46" height="46" fill="transparent" />{#if nos[i]}<path d={`M ${x} ${Y[c] - 6} V ${Y[c] + 56}`} class="no" />{:else if solto && e < 1}<circle cx={x} cy={Y[c] + 25} r="8" class="vaga" />{/if}</g>{/each}
    <path d={`M ${xp + 4} 36 V 188`} class="par m" /><path d={`M ${xp + 12} 112 h 20 m -7 -7 l 7 7 l -7 7`} class="seta-f-c" /><Alca x={xp + 16} y={112} h={120} rotulo="Puxar a amostra" min={0} max={100} valor={Math.round(e)} texto={`esticada em ${Math.round(e)}`} cursor="ew-resize" aomover={(q) => puxa(q.x - 56 - L0)} aoseta={(d) => { puxa(e + d * 40); }} aosoltar={solta} />
    <text x="40" y="222" class="rot-b">{n} {n === 1 ? 'nó' : 'nós'}</text>{#each ['escorre', 'volta', 'duro'] as v, i (v)}<circle cx={300 + i * 18} cy="217" r="6" class="feito" class:sim={viu.includes(v)} />{/each}
  </svg>
  <p class="msg" role="status" aria-live="polite">
    {#if viu.length === 3}Três materiais com as mesmas cadeias: sem nós, plástico que se molda; poucos nós, borracha; muitos nós, resina dura.
    {:else if puxou > 0 && solto && n === 0}Escorregou e ficou assim. Sem nós, as cadeias passam umas pelas outras. Ponha um ou dois nós.
    {:else if puxou > 0 && solto && n < 4}Esticou e voltou. Os nós guardam a posição de cada cadeia. {viu.includes('duro') ? 'E sem nós?' : 'E com muitos nós?'}
    {:else if puxou > 0 && solto}Quase não cede. Com tantos nós, a peça toda vira uma molécula só, que não derrete.
    {:else if puxou > 0}Puxando… solte para ver o que acontece.
    {:else if n}{n} {n === 1 ? 'nó' : 'nós'} entre as cadeias. Puxe a amostra e solte.
    {:else}Três cadeias lado a lado, sem ligação entre elas. Puxe e solte. Depois toque entre as cadeias para pôr nós.{/if}
  </p>
</section>

<style>
  .par { stroke: var(--texto-secundario); stroke-width: 8; stroke-linecap: round; } .par.m { stroke: var(--destaque); } .fio { fill: none; stroke-width: 4; stroke-linejoin: round; } .f0 { stroke: var(--destaque); } .f1 { stroke: var(--acidos); } .f2 { stroke: var(--redox); } .no { stroke: var(--aviso); stroke-width: 7; stroke-linecap: round; } .vaga { fill: none; stroke: var(--texto-secundario); stroke-width: 1.8; stroke-dasharray: 3 3; } .feito { fill: none; stroke: var(--texto-secundario); stroke-width: 1.8; } .feito.sim { fill: var(--acidos); stroke: var(--acidos); }
</style>

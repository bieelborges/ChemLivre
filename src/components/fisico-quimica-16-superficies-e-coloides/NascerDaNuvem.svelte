<script lang="ts">
  // Cena 4: Kelvin. Uma gota num ar com 1% de vapor em excesso: cresce ou some conforme o raio inicial.
  import '../figura-viva/estilo.css';
  import Alca from '../figura-viva/Alca.svelte';
  import Peca from '../figura-viva/Peca.svelte';
  import { correr } from '../figura-viva/animar';
  import { lim } from '../figura-viva/gesto';
  import { dados, kelvin, raioCritico } from '../../lib/fisico-quimica-16-superficies-e-coloides';
  let { descricao }: { descricao: string } = $props();
  const X = (l: number) => 50 + (l - 1) * 145, Y = (p: number) => 288 - lim((p - 1) / 0.06, 0, 1) * 96, lc = Math.log10(raioCritico()), S = dados.nuvem.S;
  let l = $state(1.6), solta = $state(false), po = $state(false), mexeu = $state(false), viu = $state<string[]>([]);
  const r = $derived(10 ** l), tam = $derived(6 + (l - 1) * 27), cresce = $derived(l > lc), fim = $derived(solta && (l >= 3 || l <= 1));
  $effect(() => { if (solta && !fim) return correr((dt) => { l = lim(l + (cresce ? 1 : -1) * dt * 0.7, 1, 3); }); });
  $effect(() => { if (fim) { const k = po ? 'po' : l > 2 ? 'cresce' : 'some'; if (!viu.includes(k)) viu = [...viu, k]; } });
  const muda = (v: number) => { if (!solta) { l = lim(v, 1.05, 2.95); mexeu = true; } };
  const curva = Array.from({ length: 60 }, (_, i) => 1 + i / 29.5).filter((q) => kelvin(10 ** q) <= 1.06).map((q) => `${X(q)},${Y(kelvin(10 ** q))}`).join(' ');
</script>

<section role="group" class="bloco fv" data-area="estrutura" aria-label="Nascer de uma nuvem">
  <svg viewBox="0 0 360 324" class="cena-svg" role="group" aria-label={descricao}>
    <rect x="0" y="0" width="360" height="158" class="ceu" />{#each Array.from({ length: 22 }, (_, i) => i) as i (i)}<circle cx={14 + ((i * 97) % 336)} cy={12 + ((i * 53) % 138)} r="2.4" class="vap" />{/each}
    {#if !(fim && l <= 1)}<circle cx="150" cy="80" r={tam} class="gota" />{/if}{#if po}<path d="M 140 78 l 6 -8 l 12 3 l 3 9 l -9 7 l -10 -3 Z" class="po" />{/if}
    <path d="M 50 178 V 288 H 344" class="eixo" /><polyline points={curva} class="pv" /><path d={`M 50 ${Y(S)} H 344`} class="ar" /><circle cx={X(l)} cy={Y(kelvin(r))} r="7" class="bol" />
    <text x="344" y={Y(S) - 7} text-anchor="end" class="rot-b">vapor no ar</text><text x="98" y="190" class="rot">vapor que a gota exige</text>{#each [[1, '10 nm'], [2, '100 nm'], [3, '1000 nm']] as [q, t] (t)}<text x={X(q as number) + (q === 3 ? 4 : 0)} y="308" text-anchor={q === 3 ? 'end' : 'middle'} class="rot">{t}</text>{/each}
    {#if !solta}<path d={`M ${150 + tam} 80 h 14 m -5 -5 l 5 5 l -5 5`} class="seta-f-c" /><Alca x={150 + tam + 8} y={80} w={48} rotulo="Raio da gota" min={11} max={891} valor={Math.round(r)} texto={`${Math.round(r)} nm`} cursor="ew-resize" aomover={(p) => muda(1 + (p.x - 164) / 27)} aoseta={(d) => muda(l + d * 0.15)} />
      {#if !po}<Peca casa={{ x: 310, y: 80 }} w={54} h={54} raio={60} mostrarLugares={false} alvos={[{ id: 'g', x: 150, y: 80, nome: 'gota' }]} rotulo="Grão de poeira" aoencaixar={() => { po = true; l = 2.4; }}><path d="M -14 -2 l 8 -13 l 18 4 l 5 14 l -14 11 l -15 -5 Z" class="po" /></Peca><text x="310" y="120" text-anchor="middle" class="rot">poeira</text>{/if}{/if}
  </svg>
  <p class="msg" role="status" aria-live="polite">
    {#if fim && po}A poeira já nasce grande: a água a cobre e a gota começa acima do limite. Quase toda nuvem precisa de um grão assim.
    {:else if fim && l > 2}Cresceu. Acima de uns {Math.round(raioCritico() / 10) * 10} nm, a gota exige menos vapor do que o ar tem.
    {:else if fim}Sumiu, mesmo com vapor sobrando no ar. Gota pequena exige mais do que há. E como as nuvens nascem, então?
    {:else if solta}{cresce ? 'O vapor se deposita na gota…' : 'A gota evapora…'}
    {:else if po}O grão tem centenas de nanômetros. Solte a gota que se formou sobre ele.
    {:else if mexeu}{Math.round(r)} nm: a gota exige {cresce ? 'menos' : 'mais'} vapor do que o ar tem. Solte e confira.
    {:else}O ar tem 1% de vapor a mais que o equilíbrio. Uma gota de 40 nm vai crescer? Aposte e solte. Depois mude o raio.{/if}
  </p>
  {#if fim}<button type="button" class="recomecar" onclick={() => { solta = false; po = false; l = 1.6; mexeu = false; }}>Outra gota</button>{:else if !solta}<button type="button" class="recomecar" onclick={() => (solta = true)}>Soltar</button>{/if}
</section>

<style>
  .ceu { fill: var(--destaque-suave); opacity: 0.35; } .vap { fill: var(--destaque); opacity: 0.6; } .gota { fill: var(--destaque-suave); stroke: var(--destaque); stroke-width: 2.6; } .po { fill: var(--aviso); stroke: var(--texto-secundario); stroke-width: 1.4; } .pv { fill: none; stroke: var(--redox); stroke-width: 3; } .ar { stroke: var(--destaque); stroke-width: 2.4; stroke-dasharray: 6 4; } .bol { fill: var(--redox); stroke: var(--texto); stroke-width: 1.6; }
</style>

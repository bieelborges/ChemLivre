<script lang="ts">
  // Cena 4: v = k[cetona][H⁺]. O bromo espera do outro lado da porta; só o ácido muda o tempo.
  import '../figura-viva/estilo.css';
  import Alca from '../figura-viva/Alca.svelte';
  import { correr } from '../figura-viva/animar';
  import { lim } from '../figura-viva/gesto';
  import { tempoHalogenacao } from '../../lib/organica-13-enois-e-enolatos';
  let { descricao }: { descricao: string } = $props();
  const NC = 6, T1 = 4.8;
  let br = $state(1), ac = $state(1), t = $state(-1), hist = $state<{ br: number; ac: number; s: number }[]>([]);
  const T = $derived(T1 * tempoHalogenacao(ac, br)), pass = $derived(t < 0 ? 0 : Math.floor((t / T) * NC + 1e-6)), f = $derived(t < 0 ? 0 : (t / T) * NC - pass);
  $effect(() => { if (t >= 0 && t < T) return correr((dt) => { t = Math.min(T, t + dt); if (t >= T) hist = [...hist.slice(-3), { br, ac, s: Math.round(60 / ac) }]; }); });
  const poe = (q: 'br' | 'ac', v: number) => { if (t >= 0 && t < T) return; t = -1; v = lim(Math.round(v), 1, 3); if (q === 'br') br = v; else ac = v; };
  const u = $derived(hist[hist.length - 1]), p = $derived(hist[hist.length - 2]), corre = $derived(t >= 0 && t < T);
</script>

<section role="group" class="bloco fv" data-area="estrutura" aria-label="A porta estreita">
  <svg viewBox="0 0 360 330" class="cena-svg" role="group" aria-label={descricao}>
    <path d="M 168 20 V 62 M 168 98 V 140" class="par-e" /><text x="86" y="16" text-anchor="middle" class="rot">cetona</text><text x="168" y="156" text-anchor="middle" class="rot">vira enol</text><text x="272" y="16" text-anchor="middle" class="rot">bromo à espera</text>
    {#each Array.from({ length: NC }) as _, i (i)}{#if i >= pass}{@const at = i === pass && t >= 0}<circle cx={at ? 128 + f * 40 : 34 + ((i % 3) * 34)} cy={at ? 80 : 52 + Math.floor(i / 3) * 56} r="12" class="ce" />{/if}{/each}
    {#each Array.from({ length: br * 6 }) as _, i (i)}{#if i >= pass}<circle cx={208 + (i % 6) * 26} cy={36 + Math.floor(i / 6) * 22} r="8" class="br" />{/if}{/each}
    {#each Array.from({ length: pass }) as _, i (i)}<g transform={`translate(${212 + i * 25} 124)`}><circle r="11" class="ce" /><circle cx="7" cy="-9" r="6" class="br" /></g>{/each}
    {#each [{ q: 'br' as const, v: br, x: 62, n: 'bromo' }, { q: 'ac' as const, v: ac, x: 148, n: 'ácido' }] as k (k.q)}<path d={`M ${k.x - 24} 180 V 290 Q ${k.x - 24} 296 ${k.x - 18} 296 H ${k.x + 18} Q ${k.x + 24} 296 ${k.x + 24} 290 V 180`} class="vidro-c" /><rect x={k.x - 22} y={294 - k.v * 34} width="44" height={k.v * 34} class={'liq ' + k.q} /><path d={`M ${k.x - 30} ${294 - k.v * 34} h 60`} class={'pu ' + k.q} /><text x={k.x} y="318" text-anchor="middle" class="rot-b">{k.n} {k.v}×</text><Alca x={k.x} y={294 - k.v * 34} w={64} h={50} rotulo={`Quantidade de ${k.n}`} min={1} max={3} valor={k.v} texto={`${k.v} vezes`} aomover={(q) => poe(k.q, (294 - q.y) / 34)} aoseta={(d) => poe(k.q, k.v + d)} />{/each}
    {#each hist as h, i (i)}<rect x="206" y={186 + i * 30} width={h.s * 1.5} height="16" rx="4" class="bar" class:novo={i === hist.length - 1} /><text x="206" y={182 + i * 30} class="mini">Br {h.br}×, H⁺ {h.ac}×</text><text x="350" y={199 + i * 30} text-anchor="end" class="rot">{h.s} min</text>{/each}
  </svg>
  <p class="msg" role="status" aria-live="polite">
    {#if corre}Cada cetona precisa virar enol para passar. O bromo pega na hora.
    {:else if t >= 0 && p && p.ac === u.ac && p.br !== u.br}Mesmo tempo com outra quantidade de bromo! Ele só espera do outro lado: não entra na lei de velocidade.
    {:else if t >= 0 && p && p.ac !== u.ac}Mais ácido, mais enol, menos tempo. A porta é o passo lento, e é ela que manda.
    {:else if t >= 0}{u.s} min. Mude só o bromo e aposte: vai mais rápido?
    {:else if hist.length}Bromo {br}×, ácido {ac}×. Aposte o tempo e solte.
    {:else}{br > 1 || ac > 1 ? `Bromo ${br}×, ácido ${ac}×.` : 'Seis cetonas querem bromo.'} O que apressa: mais bromo ou mais ácido? Solte uma vez assim e depois mude um deles.{/if}
  </p>
  {#if !corre}<button type="button" class="recomecar" onclick={() => (t = 0)}>Soltar</button>{/if}
</section>

<style>
  .par-e { stroke: var(--texto); stroke-width: 7; stroke-linecap: round; } .ce { fill: var(--superficie); stroke: var(--texto); stroke-width: 2.4; } .br { fill: var(--aviso); } .liq.br { fill: var(--aviso); fill-opacity: 0.55; } .liq.ac { fill: var(--destaque); fill-opacity: 0.45; } .pu { stroke-width: 5; stroke-linecap: round; } .pu.br { stroke: var(--aviso); } .pu.ac { stroke: var(--destaque); } .bar { fill: var(--texto-secundario); fill-opacity: 0.5; } .bar.novo { fill: var(--acidos); fill-opacity: 1; } .mini { font-size: 10.5px; fill: var(--texto-secundario); }
</style>

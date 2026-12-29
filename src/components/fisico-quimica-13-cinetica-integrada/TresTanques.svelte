<script lang="ts">
  // Âncora: A → I → P como três tanques. Fechar no instante em que o tanque do meio está mais cheio.
  import '../figura-viva/estilo.css';
  import Alca from '../figura-viva/Alca.svelte';
  import { animar } from '../figura-viva/animar';
  import { lim } from '../figura-viva/gesto';
  import { perfil, tMax } from '../../lib/fisico-quimica-13-cinetica-integrada';
  let { descricao }: { descricao: string } = $props();
  const TF = 14, K = 0.14;
  let v = $state([3, 1]), t = $state(0), on = $state(false), fim = $state(false), mexeu = $state(false), testou = $state(false);
  const ka = $derived(v[0] * K), kb = $derived(v[1] * K), q = $derived(perfil(ka, kb, t)), tm = $derived(tMax(ka, kb)), mx = $derived(perfil(ka, kb, tm).i);
  $effect(() => { if (on) return animar((dt) => { t = Math.min(TF, t + dt); if (t >= TF) { on = false; fim = true; } }); });
  const TK = $derived([{ n: 'A', x: 62, y: 16, f: q.a, c: 'ta' }, { n: 'I', x: 180, y: 52, f: q.i, c: 'ti' }, { n: 'P', x: 298, y: 88, f: q.p, c: 'tp' }]), H = 74, GX = (s: number) => 40 + (s / TF) * 300, GY = (f: number) => 296 - f * 96;
  const lin = (k: 'a' | 'i' | 'p') => Array.from({ length: Math.floor(t * 5) + 1 }, (_, i) => `${GX(i / 5)},${GY(perfil(ka, kb, i / 5)[k])}`).join(' ');
  const poe = (i: number, n: number) => { if (on) return; t = 0; fim = false; mexeu = true; v[i] = lim(Math.round(n), 1, 6); };
  const VA = [{ x: 121, y: 84 }, { x: 239, y: 120 }], pct = $derived(Math.round(q.i * 100)), bom = $derived(q.i > mx * 0.97);
  function bt() { if (on) { on = false; fim = true; testou = true; } else { t = 0; fim = false; on = true; } }
</script>

<section role="group" class="bloco fv" data-area="estrutura" aria-label="Três tanques em fila">
  <svg viewBox="0 0 360 322" class="cena-svg" role="group" aria-label={descricao}>
    {#each TK as k (k.n)}<rect x={k.x - 34} y={k.y + H - k.f * H} width="68" height={k.f * H} class={k.c} /><path d={`M ${k.x - 36} ${k.y} V ${k.y + H} H ${k.x + 36} V ${k.y}`} class="vidro-c" /><text x={k.x} y={k.y + H - 8} text-anchor="middle" class="simb">{k.n}</text>{/each}
    {#each VA as a, i (i)}<path d={`M ${a.x - 24} ${a.y} H ${a.x + 24}`} class="cano" style={`stroke-width:${3 + v[i] * 2.4}`} class:abre={on} /><path d={`M ${a.x} ${a.y} V ${a.y - 20 - v[i] * 7}`} class="haste" /><circle cx={a.x} cy={a.y - 20 - v[i] * 7} r="12" class="vol" /><text x={a.x} y={a.y - 16 - v[i] * 7} text-anchor="middle" class="bt">{v[i]}</text><Alca x={a.x} y={a.y - 20 - v[i] * 7} w={50} h={50} rotulo={`Torneira ${i + 1}`} min={1} max={6} valor={v[i]} texto={`abertura ${v[i]}`} aomover={(p) => poe(i, (a.y - 20 - p.y) / 7)} aoseta={(d) => poe(i, v[i] + d)} />{/each}
    <path d="M 40 196 V 296 H 344" class="eixo" /><text x="344" y="314" text-anchor="end" class="rot">tempo</text>{#if t > 0.2}<polyline points={lin('a')} class="la" /><polyline points={lin('p')} class="lp" /><polyline points={lin('i')} class="li" />{/if}
    {#if fim}<path d={`M ${GX(tm)} ${GY(mx) - 9} V 296`} class="guia-c" /><text x={GX(tm) + 5} y={GY(mx) - 12} class="rot">máximo de I</text>{/if}
  </svg>
  <p class="msg" role="status" aria-live="polite">
    {#if on}I: {pct}%. Feche quando o tanque do meio estiver no ponto mais alto!
    {:else if fim && testou && bom && t < TF}{pct}% de I, praticamente o máximo possível. {v[1] >= 5 ? 'E é pouco: com a segunda torneira larga, I mal se acumula.' : 'Agora alargue muito a segunda torneira e repita.'}
    {:else if fim}Fechou com {pct}% de I; dava para ter {Math.round(mx * 100)}%. {t > tm ? 'Foi tarde: I já tinha virado P.' : 'Foi cedo: ainda vinha muito A.'}
    {:else if mexeu}Torneira 1 em {v[0]}, torneira 2 em {v[1]}. {v[1] >= 5 && v[0] <= 2 ? 'Aposte: quanto I vai aparecer?' : 'Abra e colha.'}
    {:else}A vira I, e I vira P. Você quer o I. Ajuste as torneiras, abra e feche na hora certa.{/if}
  </p>
  <button type="button" class="recomecar" onclick={bt}>{on ? 'Fechar agora' : 'Abrir as torneiras'}</button>
</section>

<style>
  .ta { fill: var(--destaque); fill-opacity: 0.45; } .ti { fill: var(--aviso); fill-opacity: 0.6; } .tp { fill: var(--acidos); fill-opacity: 0.45; } .cano { stroke: var(--texto-secundario); } .cano.abre { stroke: var(--aviso); } .haste { stroke: var(--texto-secundario); stroke-width: 4; } .vol { fill: var(--destaque); } .bt { font-size: 12px; font-weight: 800; fill: var(--superficie); } .la, .li, .lp { fill: none; stroke-width: 3; } .la { stroke: var(--destaque); } .li { stroke: var(--aviso); stroke-width: 4; } .lp { stroke: var(--acidos); }
</style>

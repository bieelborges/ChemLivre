<script lang="ts">
  // Cena 5: pare a bureta quando o vinho virar azul. Na lupa, o EDTA toma o metal do indicador no fim.
  import '../figura-viva/estilo.css';
  import Titulador from '../figura-viva/Titulador.svelte';
  import { num as fmt } from '../figura-viva/num';
  import { alfa4Edta, coresEriocromo, kmy, metaisLivresNaMistura } from '../../lib/analitica-volumetria-complexacao';
  let { descricao }: { descricao: string } = $props();
  const CA = [{ n: 'Mg²⁺', m: 'Mg', x: false }, { n: 'Ca²⁺', m: 'Ca', x: false }, { n: 'Ca²⁺, com MgY²⁻ na bureta', m: 'Ca', x: true }], a4 = alfa4Edta(10), kMg = kmy('Mg') * a4, kCa = kmy('Ca') * a4, MAX = 40, VE = 25;
  let k = $state(0), v = $state(0), feitas = $state<{ k: number; v: number }[]>([]);
  const c = $derived(CA[k]!);
  const cor = (i: number, q: number) => { const a = CA[i]!, r = metaisLivresNaMistura([{ id: a.m, c: 0.005, k: a.m === 'Mg' ? kMg : kCa }], 50, q, 0.01, a.x ? { x: 2e-4, k: kMg } : undefined); return coresEriocromo(10, (a.m === 'Mg' ? r.Mg! : 0) + (r.MgExtra ?? 0), a.m === 'Ca' ? r.Ca! : 0); };
  const f = $derived(cor(k, Math.max(0.02, v)).vermelho), azul = $derived(f < 0.1), tinta = (z: number) => `color-mix(in srgb, #8e2248 ${Math.round(z * 100)}%, #2f5fc4)`;
  const vv = $derived.by(() => { let lo = 1, hi = 39; for (let i = 0; i < 40; i++) { const q = (lo + hi) / 2; if (cor(k, q).vermelho > 0.5) lo = q; else hi = q; } return lo; });
  const nM = $derived(v >= VE ? 0 : Math.ceil((1 - v / VE) * 6)), presoIn = $derived(f > 0.5), mIn = $derived(k === 1 ? 'Ca' : 'Mg');
  function pinga(d: number) { v = Math.min(MAX, v + d); }
</script>

<section role="group" class="bloco fv" data-area="coordenacao" aria-label="O vinho vira azul">
  <svg viewBox="0 0 400 330" class="cena-svg" role="group" aria-label={descricao}>
    <Titulador x={92} {v} vMax={MAX} nome="EDTA" cor={tinta(f)} opaco={0.85} aogotejar={pinga} />
    <text x="114" y="38" class="rot-b">EDTA{c.x ? ' + MgY²⁻' : ''}</text><text x="92" y="318" text-anchor="middle" class="rot-b">{c.m === 'Mg' ? 'Mg²⁺' : 'Ca²⁺'}, pH 10, Eriocromo T</text>
    <path d="M 128 270 L 214 214" class="guia-c" /><circle cx="292" cy="160" r="88" class="lupa" fill={tinta(f)} fill-opacity="0.16" />
    {#each Array(nM) as _, i (i)}<circle cx={252 + (i % 3) * 40} cy={102 + Math.floor(i / 3) * 30} r="12" class={c.m === 'Mg' ? 'mg' : 'ca'} /><text x={252 + (i % 3) * 40} y={106 + Math.floor(i / 3) * 30} text-anchor="middle" class="bola-t">{c.m}</text>{/each}
    <!-- indicador -->
    <g transform="translate(262 196)"><path d="M -22 -10 H 14 V 10 H -22 Q -28 0 -22 -10 Z" fill={tinta(f)} class="ind" /><text x="-6" y="4" text-anchor="middle" class="bola-t cl">In</text></g>
    <g class="ion" style={`transform: translate(${presoIn ? 288 : 324}px, 196px)`}><circle r="12" class={mIn === 'Mg' ? 'mg' : 'ca'} /><text y="4" text-anchor="middle" class="bola-t">{mIn}</text></g>
    {#if !presoIn}<path d="M 312 208 Q 302 182 324 180 Q 346 182 336 208" class="garra" /><text x="324" y="228" text-anchor="middle" class="rot">EDTA</text>{/if}
    <text x="292" y="270" text-anchor="middle" class="rot-b">{azul ? 'indicador livre: azul' : presoIn ? 'indicador com metal: vinho' : 'virando'}</text>
    {#each feitas as q, i (i)}<g transform={`translate(${226 + (i % 3) * 58} 306)`}><circle r="8" fill={tinta(0)} /><text x="12" y="4" class="rot">{fmt(q.v, 1)}</text></g>{/each}
  </svg>
  <p class="msg" role="status" aria-live="polite">
    {#if v < 0.05}Titule {c.n}. Pare quando não restar vinho; a equivalência é em 25,00 mL.
    {:else if f > 0.9}Vinho. {nM > 0 ? 'O EDTA pega primeiro o metal solto.' : 'Só falta tomar o metal do indicador.'}
    {:else if !azul}Está virando…
    {:else}Azul. O meio da viragem é em {fmt(vv, 1)} mL. {k === 0 ? 'Com o Mg²⁺ ela cai sobre a equivalência.' : k === 1 ? 'O Ca²⁺ larga o indicador cedo demais: erro para menos.' : 'O Mg²⁺ do titulante segura o indicador até o fim e corrige o erro.'}{/if}
  </p>
  <div class="linha"><button type="button" class="recomecar" onclick={() => (v = 0)}>Encher a bureta</button><button type="button" class="recomecar" onclick={() => { if (azul) feitas = [...feitas, { k, v: vv }].slice(-3); k = (k + 1) % 3; v = 0; }}>Trocar o caso</button></div>
</section>

<style>.lupa { stroke: var(--texto); stroke-width: 2; } .mg { fill: var(--solidos-suave); stroke: var(--solidos); stroke-width: 2; } .ca { fill: var(--coordenacao-suave); stroke: var(--coordenacao); stroke-width: 2; } .ind { stroke: var(--texto); stroke-width: 1.6; } .cl { fill: #fff; } .ion { transition: transform 0.4s; } .garra { fill: none; stroke: var(--redox); stroke-width: 4; stroke-linecap: round; } @media (prefers-reduced-motion: reduce) { .ion { transition: none; } }</style>

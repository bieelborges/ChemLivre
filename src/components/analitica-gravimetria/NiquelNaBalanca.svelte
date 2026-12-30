<script lang="ts">
  // Cena 6: feche o quelato do níquel e compare, na balança, quanto sólido 1 mg de cada analito rende.
  import '../figura-viva/estilo.css';
  import Peca from '../figura-viva/Peca.svelte';
  import { num as fmt } from '../figura-viva/num';
  import { BALANCA, composto, erroRelativoPesagem, massaPesadaPorAnalito, sistema } from '../../lib/analitica-gravimetria';
  let { descricao }: { descricao: string } = $props();
  const Q = ['Ni-NiDMG2', 'Al-Al2O3', 'Ca-CaO', 'Ba-BaSO4'].map((id) => ({ id, a: sistema(id).analito, p: composto(sistema(id).pesada).rotulo, m: massaPesadaPorAnalito(id) }));
  let lig = $state<string[]>([]), k = $state<number | null>(null), vistos = $state<number[]>([]);
  const fechado = $derived(lig.length === 2), q = $derived(k === null ? null : Q[k]!), r = (m: number) => 9 * Math.cbrt(m) + 3, NOM = ['Ni(DMG)₂', 'Al₂O₃', 'CaO', 'BaSO₄'];
</script>

{#snippet dmg(e: number)}<path d="M -16 -44 L -27 -17 L -27 17 L -16 44 M -23 -18 L -23 18 M -27 -17 L -4 -16 M -27 17 L -4 16 M -4 -16 L 6 -42 M -4 16 L 6 42" class="lg2" transform={`scale(${e} 1)`} />{#each [[-4, -16, 'N'], [-4, 16, 'N'], [6, -42, 'O'], [6, 42, 'O']] as const as p (p[1])}<circle cx={p[0] * e} cy={p[1]} r={p[2] === 'N' ? 9 : 8} class={p[2] === 'N' ? 'n' : 'o'} /><text x={p[0] * e} y={p[1] + 4} text-anchor="middle" class="bola-t">{p[2]}</text>{/each}{/snippet}

<section role="group" class="bloco fv" data-area="coordenacao" aria-label="O níquel na balança">
  <svg viewBox="0 0 400 350" class="cena-svg" role="group" aria-label={descricao}>
    <circle cx="106" cy="104" r="17" class="ni" /><text x="106" y="109" text-anchor="middle" class="rot-b">Ni</text>
    {#if lig.includes('e')}<path d="M 74 88 L 92 98 M 74 120 L 92 110" class="coo" /><g transform="translate(76 104)">{@render dmg(1)}</g><text x="44" y="56" text-anchor="middle" class="rot">CH₃</text><text x="44" y="164" text-anchor="middle" class="rot">CH₃</text>{/if}{#if lig.includes('d')}<path d="M 138 88 L 120 98 M 138 120 L 120 110" class="coo" /><g transform="translate(136 104)">{@render dmg(-1)}</g><text x="168" y="56" text-anchor="middle" class="rot">CH₃</text><text x="168" y="164" text-anchor="middle" class="rot">CH₃</text>{/if}
    {#if fechado}<path d="M 91 62 H 121 M 91 146 H 121" class="hb" /><text x="106" y="52" text-anchor="middle" class="rot">H</text><text x="106" y="164" text-anchor="middle" class="rot">H</text>{/if}
    <!-- balança -->
    <path d="M 226 146 H 370 L 380 178 H 216 Z" class="bal" /><path d="M 244 128 H 352 M 298 128 V 146" class="prato" /><rect x="262" y="153" width="72" height="19" rx="3" class="vis" /><text x="298" y="167" text-anchor="middle" class="rot-b">{q ? fmt(q.m) : '0,00'} mg</text>
    {#if q}<circle cx="298" cy={126 - r(q.m)} r={r(q.m)} class={`s${k}`} /><text x="298" y={114 - 2 * r(q.m)} text-anchor="middle" class="rot-b">{NOM[k!]}</text>{/if}
    {#each Q as s, i (s.id)}{#if i !== k && (i > 0 || fechado)}<Peca casa={{ x: 56 + i * 96, y: 266 }} alvos={[{ id: s.id, x: 298, y: 106, nome: 'prato da balança' }]} raio={90} rotulo={`Sólido com 1 mg de ${s.a}: ${NOM[i]}`} mostrarLugares={false} aoencaixar={() => { k = i; if (!vistos.includes(i)) vistos = [...vistos, i]; }}>{#snippet children()}<circle r={r(s.m)} class={`s${i}`} />{/snippet}</Peca>{/if}<text x={56 + i * 96} y="308" text-anchor="middle" class="rot-b">{i === 0 && !fechado ? 'DMG' : NOM[i]}</text>{#if i || fechado}<text x={56 + i * 96} y="326" text-anchor="middle" class="rot">1 mg de {s.a}</text>{/if}{/each}
    {#if !fechado}{@const l = lig.length ? 'd' : 'e'}<Peca casa={{ x: 56, y: 236 }} alvos={[{ id: l, x: l === 'e' ? 76 : 136, y: 104, nome: 'níquel' }]} raio={70} w={56} h={90} rotulo="Dimetilglioxima" aoencaixar={(id) => (lig = [...lig, id])}>{#snippet children()}<g transform="scale(0.75)">{@render dmg(l === 'e' ? 1 : -1)}</g>{/snippet}</Peca>{/if}
  </svg>
  <p class="msg" role="status" aria-live="polite">
    {#if !fechado}{lig.length ? 'Agora a segunda, do outro lado.' : 'Leve duas dimetilglioximas (DMG) ao níquel, uma de cada lado.'}
    {:else if !q}Quelato neutro, fechado por duas pontes de hidrogênio: não gosta de água e precipita. Leve cada sólido à balança.
    {:else}1 mg de {q.a} vira {fmt(q.m)} mg de {NOM[k!]}. Uma incerteza de 0,1 mg pesa {fmt(erroRelativoPesagem(q.m, BALANCA.incerteza_mg), 1)} %. {vistos.length > 1 ? 'Quanto mais pesado o sólido, menor o erro.' : 'Compare com outro sólido.'}{/if}
  </p>
  <button type="button" class="recomecar" onclick={() => { lig = []; k = null; vistos = []; }}>Recomeçar</button>
</section>

<style>.ni { fill: var(--coordenacao-suave); stroke: var(--coordenacao); stroke-width: 2.6; } .lg2 { fill: none; stroke: var(--texto); stroke-width: 2.2; } .n { fill: var(--destaque-suave); stroke: var(--destaque); stroke-width: 1.8; } .o { fill: var(--erro-suave); stroke: var(--erro); stroke-width: 1.8; } .coo { stroke: var(--coordenacao); stroke-width: 2.6; } .hb { stroke: var(--erro); stroke-width: 2; stroke-dasharray: 3 3; } .bal { fill: var(--borda); stroke: var(--texto-secundario); stroke-width: 2; stroke-linejoin: round; } .prato { stroke: var(--texto-secundario); stroke-width: 5; stroke-linecap: round; } .vis { fill: var(--superficie); } .s0 { fill: #d4425e; stroke: var(--texto); stroke-width: 1.6; } .s1, .s2, .s3 { fill: var(--superficie); stroke: var(--texto-secundario); stroke-width: 2; }</style>

<script lang="ts">
  // Cena 2: levar as moléculas para cima ou para baixo do traço de K, ou para fora se forem sólido ou solvente.
  import '../figura-viva/estilo.css';
  import Peca from '../figura-viva/Peca.svelte';
  import { REACOES } from '../../lib/quimica-geral-10-equilibrio-e-ph';
  let { descricao }: { descricao: string } = $props();
  type A = { e: string; r: number; x: number; y: number };
  const M: Record<string, A[]> = {
    'N₂': [{ e: 'n', r: 11, x: -8, y: 0 }, { e: 'n', r: 11, x: 8, y: 0 }], 'H₂': [{ e: 'h', r: 7, x: -5, y: 0 }, { e: 'h', r: 7, x: 5, y: 0 }], 'NH₃': [{ e: 'n', r: 11, x: 0, y: -2 }, { e: 'h', r: 6, x: -11, y: 6 }, { e: 'h', r: 6, x: 11, y: 6 }, { e: 'h', r: 6, x: 0, y: 12 }],
    'CO₂': [{ e: 'c', r: 9, x: 0, y: 0 }, { e: 'o', r: 9, x: -16, y: 0 }, { e: 'o', r: 9, x: 16, y: 0 }], 'HF': [{ e: 'f', r: 10, x: 5, y: 0 }, { e: 'h', r: 6, x: -8, y: 0 }], 'F⁻': [{ e: 'f', r: 13, x: 0, y: 0 }], 'H₂O': [{ e: 'o', r: 10, x: 0, y: -2 }, { e: 'h', r: 6, x: -10, y: 6 }, { e: 'h', r: 6, x: 10, y: 6 }], 'H₃O⁺': [{ e: 'o', r: 10, x: 0, y: -2 }, { e: 'h', r: 6, x: -11, y: 5 }, { e: 'h', r: 6, x: 11, y: 5 }, { e: 'h', r: 6, x: 0, y: 11 }],
    'CaCO₃': [], CaO: [],
  };
  let r = $state(0), feito = $state<string[]>([]), erro = $state('');
  const R = $derived(REACOES[r]), ok = $derived(feito.length === R.esp.length), L = { cima: { x: 130, y: 112 }, baixo: { x: 130, y: 186 }, fora: { x: 306, y: 150 } };
  const na = (l: string) => R.esp.filter((e) => e.vai === l && feito.includes(e.f)), casa = (i: number) => ({ x: (360 * (i + 0.5)) / R.esp.length, y: 262 });
  function poe(f: string, l: string) { const e = R.esp.find((q) => q.f === f)!; if (e.vai === l) { feito = [...feito, f]; erro = ''; } else erro = e.vai === 'fora' ? `${f} é ${f === 'H₂O' ? 'o próprio solvente' : 'sólido'}: a concentração dele não muda. Fica fora de K.` : l === 'fora' ? `${f} muda de concentração. Precisa entrar.` : e.vai === 'cima' ? `${f} é produto: vai em cima.` : `${f} é reagente: vai embaixo.`; }
</script>

{#snippet mol(f: string, n: number)}{#each Array.from({ length: n }) as _, k (k)}<g transform={`translate(${(k - (n - 1) / 2) * (f === 'H₂' ? 27 : 36)} 0)`}>{#if M[f].length}{#each M[f] as a, i (i)}<circle cx={a.x} cy={a.y} r={a.r} class={'at ' + a.e} />{/each}{:else}<path d="M -20 10 L -14 -9 L 2 -14 L 18 -6 L 20 10 Z" class="pedra" />{/if}</g>{/each}{/snippet}
<section role="group" class="bloco fv" data-area="solidos" aria-label="Montar K">
  <svg viewBox="0 0 360 318" class="cena-svg" role="group" aria-label={descricao}>
    <text x="180" y="26" text-anchor="middle" class="rot-b">{R.eq}</text>
    <text x="22" y="155" class="simb g">K =</text><path d="M 62 149 H 206" class="lig" /><rect x="62" y="76" width="144" height="64" rx="10" class="lugar" /><rect x="62" y="158" width="144" height="64" rx="10" class="lugar" /><rect x="262" y="98" width="88" height="104" rx="12" class="lugar" /><text x="306" y="92" text-anchor="middle" class="rot">fora de K</text>
    {#each ['cima', 'baixo', 'fora'] as const as l (l)}{@const q = na(l)}{#each q as e, i (e.f)}<g transform={`translate(${L[l].x + (l === 'fora' ? 0 : (i - (q.length - 1) / 2) * 74)} ${L[l].y + (l === 'fora' ? (i - (q.length - 1) / 2) * 46 : 0) - 8})`}><g transform="scale(.72)">{@render mol(e.f, e.n)}</g><text y="26" text-anchor="middle" class="rot-b">{l === 'fora' ? e.f : `[${e.f}]`}{#if e.n > 1 && l !== 'fora'}<tspan dy="-6" font-size="11">{e.n}</tspan>{/if}</text></g>{/each}{/each}
    {#each R.esp as e, i (R.eq + e.f)}{#if !feito.includes(e.f)}<g><Peca casa={casa(i)} w={82} h={64} raio={46} alvos={[{ id: 'cima', ...L.cima, nome: 'em cima do traço' }, { id: 'baixo', ...L.baixo, nome: 'embaixo do traço' }, { id: 'fora', ...L.fora, nome: 'fora de K' }]} rotulo={`${e.n > 1 ? e.n + ' ' : ''}${e.f}`} aoencaixar={(l) => poe(e.f, l)}>{@render mol(e.f, e.n)}<text y="34" text-anchor="middle" class="rot-b">{e.n > 1 ? e.n + ' ' : ''}{e.f}</text></Peca></g>{/if}{/each}
  </svg>
  <p class="msg" role="status" aria-live="polite">
    {#if ok}{r === 0 ? 'Pronto. Três moléculas de H₂ viram expoente 3; duas de NH₃, expoente 2.' : r === 1 ? 'Só o CO₂ conta. Enquanto houver um pouco de cada pedra, a pressão dele será sempre a mesma.' : 'Esta K tem nome próprio: constante de acidez, Kₐ. A água, em enorme excesso, não aparece.'}
    {:else if erro}{erro}
    {:else}{feito.length ? `Faltam ${R.esp.length - feito.length}.` : 'Leve cada grupo de moléculas ao seu lugar.'} Produtos em cima, reagentes embaixo. E quem não muda de concentração?{/if}
  </p>
  {#if ok}<button type="button" class="recomecar" onclick={() => { r = (r + 1) % 3; feito = []; erro = ''; }}>{r === 2 ? 'Recomeçar' : 'Próxima reação'}</button>{/if}
</section>

<style>
  .at { stroke: var(--texto); stroke-width: 1.4; } .n { fill: var(--destaque); } .h { fill: var(--superficie); } .o { fill: var(--erro); } .c { fill: var(--texto-secundario); } .f { fill: var(--acidos); } .pedra { fill: var(--borda); stroke: var(--texto); stroke-width: 1.8; } .g { font-size: 18px; }
</style>

<script lang="ts">
  // Cena 2: subir o pH da água num funil; cada composto desce quando perde o próton, na ordem do pKa.
  import '../figura-viva/estilo.css';
  import Alca from '../figura-viva/Alca.svelte';
  import { lim } from '../figura-viva/gesto';
  import { dados, ionizado } from '../../lib/organica-09-alcoois-e-epoxidos';
  let { descricao }: { descricao: string } = $props();
  const C = dados.pKa.itens, NN = 9;
  let pH = $state(5), viu = $state(false);
  const des = $derived(C.map((c) => Math.round(ionizado(c.pKa, pH) * NN)));
  $effect(() => { if (pH > 11.5) viu = true; });
  const PT = Array.from({ length: NN * 3 }, (_, i) => ({ c: i % 3, n: Math.floor(i / 3), a: ((i * 0.7548777) % 1) * 2 - 1, b: (i * 0.5698403 + 0.2) % 1 }));
  const px = (q: (typeof PT)[number]) => { const em = q.n < des[q.c]; return em ? { x: 120 + q.a * (58 - q.b * 34), y: 156 + q.b * 56 } : { x: 120 + q.a * 66, y: 70 + q.b * 60 }; };
  const hx = $derived(30 + ((pH - 5) / 9) * 300);
</script>

<section role="group" class="bloco fv" data-area="estrutura" aria-label="Separar no funil">
  <svg viewBox="0 0 360 320" class="cena-svg" role="group" aria-label={descricao}>
    <defs><clipPath id="org9funil"><path d="M 104 20 H 136 V 40 Q 214 62 196 142 Q 176 196 127 232 V 262 H 113 V 232 Q 64 196 44 142 Q 26 62 104 40 Z" /></clipPath></defs><g clip-path="url(#org9funil)"><rect x="20" y="147" width="200" height="86" class="agua" /><rect x="20" y="60" width="200" height="86" class="eter" /></g><path d="M 104 20 H 136 V 40 Q 214 62 196 142 Q 176 196 127 232 V 262 H 113 V 232 Q 64 196 44 142 Q 26 62 104 40 Z" class="funil" /><rect x="100" y="236" width="40" height="10" rx="4" class="torn" />
    {#each PT as q, i (i)}{@const o = px(q)}<g class="mov" style={`transform:translate(${o.x}px,${o.y}px)`}><circle r="6.5" class={`c${q.c}`} />{#if q.n < des[q.c]}<text y="4" text-anchor="middle" class="neg">−</text>{/if}</g>{/each}
    <text x="216" y="92" class="rot-b">éter</text><text x="206" y="190" class="rot-b">água</text>
    {#each C as c, i (c.id)}<circle cx="262" cy={36 + i * 0 + [0, 20, 40][i]} r="6.5" class={`c${i}`} /><text x="274" y={41 + i * 20} class="rot">{c.nome}</text>{/each}
    <rect x="30" y="282" width="300" height="9" rx="4.5" class="trilho" />{#each C as c, i (c.id)}{#if c.pKa < 14}<path d={`M ${30 + ((c.pKa - 5) / 9) * 300} 276 V 297`} class={`m${i}`} />{/if}{/each}<circle cx={hx} cy="286.5" r="10" class="alca" /><text x={lim(hx, 46, 314)} y="268" text-anchor="middle" class="rot-b">pH {pH.toFixed(1).replace('.', ',')}</text><text x="30" y="314" class="rot">5</text><text x="330" y="314" text-anchor="end" class="rot">14</text>
    <Alca x={hx} y={286.5} w={50} h={46} rotulo="pH da água" min={50} max={140} valor={Math.round(pH * 10)} texto={`pH ${pH.toFixed(1).replace('.', ',')}`} cursor="ew-resize" aomover={(p) => (pH = lim(5 + ((p.x - 30) / 300) * 9, 5, 14))} aoseta={(d) => (pH = lim(pH + d * 0.5, 5, 14))} />
  </svg>
  <p class="msg" role="status" aria-live="polite">
    {#if des[1] > 7}O fenol também virou ânion e desceu. O álcool ficou: seria preciso uma base muito mais forte que a soda. Abra a torneira e estão separados.
    {:else if des[0] > 7 && des[1] < 2}Só o p-nitrofenol desceu: o NO₂ ajuda a espalhar a carga do ânion. {viu ? 'Aqui os três compostos já se separam em etapas.' : 'Suba mais o pH.'}
    {:else if des[0] > 0}Alguns compostos já perderam o próton. Com carga, preferem a água.
    {:else}Três compostos com OH, todos no éter. Suba o pH da água: qual deles perderá o próton primeiro e descerá?{/if}
  </p>
</section>

<style>
  .funil { fill: none; stroke: var(--texto); stroke-width: 2.6; stroke-linejoin: round; } .agua { fill: var(--destaque-suave); } .eter { fill: var(--aviso-suave); opacity: 0.6; } .torn { fill: var(--texto-secundario); } .mov { transition: transform 0.6s; } .c0 { fill: var(--aviso); } .c1 { fill: var(--erro); } .c2 { fill: var(--texto-secundario); } .m0 { stroke: var(--aviso); stroke-width: 3; } .m1 { stroke: var(--erro); stroke-width: 3; } .neg { fill: var(--superficie); font-weight: 700; font-size: 13px; } .trilho { fill: var(--superficie); stroke: var(--texto-secundario); stroke-width: 1.2; }
  @media (prefers-reduced-motion: reduce) { .mov { transition: none; } }
</style>

<script lang="ts">
  // Cena 2: regra de Schulze–Hardy. Pingar três sais em três copos turvos.
  import '../figura-viva/estilo.css';
  import { dados, espessura, fatorIonico, gotasParaCoagular } from '../../lib/fisico-quimica-16-superficies-e-coloides';
  let { descricao }: { descricao: string } = $props();
  const C = [{ s: 'NaCl', i: 'Na⁺', z: 1 }, { s: 'MgCl₂', i: 'Mg²⁺', z: 2 }, { s: 'AlCl₃', i: 'Al³⁺', z: 3 }].map((c) => ({ ...c, lim: gotasParaCoagular(c.z) }));
  let n = $state([0, 0, 0]), ult = $state(-1);
  const caiu = $derived(n.map((v, i) => v >= C[i].lim)), feitos = $derived(caiu.filter(Boolean).length);
  const halo = (i: number) => 8 + 1.5 * Math.min(7, espessura(Math.max(0.002, n[i] * dados.dlvo.gota_M * fatorIonico(C[i].z))));
  const pinga = (i: number) => { ult = i; if (!caiu[i]) n[i]++; };
</script>

<section role="group" class="bloco fv" data-area="estrutura" aria-label="Quantas gotas?">
  <svg viewBox="0 0 360 300" class="cena-svg" role="group" aria-label={descricao}>
    {#each C as c, i (c.s)}{@const x = 64 + i * 116}<!-- svelte-ignore a11y_click_events_have_key_events -->
      <g role="button" tabindex="0" class="toque" aria-label={`Pingar ${c.s}`} onclick={() => pinga(i)} onkeydown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); pinga(i); } }}><rect x={x - 52} y="8" width="104" height="236" fill="transparent" /><path d={`M ${x - 10} 14 H ${x + 10} V 52 L ${x} 68 L ${x - 10} 52 Z`} class={'pip p' + i} /><text {x} y="88" text-anchor="middle" class="rot-b">{c.i}</text><path d={`M ${x - 46} 100 V 232 Q ${x - 46} 242 ${x - 36} 242 H ${x + 36} Q ${x + 46} 242 ${x + 46} 232 V 100`} class="copo" /><rect x={x - 45} y="116" width="90" height="125" rx="8" class="liq" class:turvo={!caiu[i]} />
        {#each Array.from({ length: 9 }, (_, j) => j) as j (j)}{@const gx = x - 28 + (j % 3) * 28}{@const gy = 138 + Math.floor(j / 3) * 34}<g class="gr" style={`transform: translate(${caiu[i] ? x - 24 + (j % 5) * 12 + (j > 4 ? 6 : 0) : gx}px, ${caiu[i] ? (j > 4 ? 221 : 232) : gy}px)`}>{#if !caiu[i]}<circle r={halo(i)} class="halo" />{/if}<circle r="7" class="grao" /></g>{/each}</g>
      <text {x} y="266" text-anchor="middle" class="rot-b">{n[i]} {n[i] === 1 ? 'gota' : 'gotas'}</text><text {x} y="286" text-anchor="middle" class="rot">{c.s}</text>{/each}
  </svg>
  <p class="msg" role="status" aria-live="polite">
    {#if feitos === 3}{C[0].lim}, {C[1].lim} e {C[2].lim} gotas. O íon de sinal oposto ao da partícula manda, e a carga dele pesa mais que a quantidade.
    {:else if ult >= 0 && caiu[ult]}O copo do {C[ult].i} clareou com {n[ult]} gotas. {feitos === 1 ? 'Os outros vão precisar de mais ou de menos?' : 'Falta um copo.'}
    {:else if ult >= 0}{n[ult]} {n[ult] === 1 ? 'gota' : 'gotas'} de {C[ult].s}: as nuvens encolheram, mas ainda seguram.
    {:else}Três copos com a mesma argila, de carga negativa. As soluções têm a mesma concentração. Qual sal limpa a água com menos gotas? Toque para pingar.{/if}
  </p>
  {#if feitos}<button type="button" class="recomecar" onclick={() => { n = [0, 0, 0]; ult = -1; }}>Recomeçar</button>{/if}
</section>

<style>
  .copo { fill: none; stroke: var(--texto-secundario); stroke-width: 2.6; } .liq { fill: var(--destaque-suave); opacity: 0.5; transition: fill 0.6s; } .liq.turvo { fill: var(--aviso-suave); opacity: 1; } .halo { fill: var(--destaque-suave); stroke: var(--destaque); stroke-width: 1; stroke-dasharray: 2 3; opacity: 0.8; } .grao { fill: var(--aviso); } .gr { transition: transform 0.9s; } .pip { fill: var(--superficie); stroke-width: 2.4; } .p0 { stroke: var(--destaque); } .p1 { stroke: var(--acidos); } .p2 { stroke: var(--redox); } @media (prefers-reduced-motion: reduce) { .gr, .liq { transition: none; } }
</style>

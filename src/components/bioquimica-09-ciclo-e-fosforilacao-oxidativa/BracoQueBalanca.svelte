<script lang="ts">
  // Cena 1: o braço lipoil-lisil da piruvato desidrogenase leva a carga de E1 a E2 e a E3 sem soltar.
  import '../figura-viva/estilo.css';
  import Alca from '../figura-viva/Alca.svelte';
  import { lim } from '../figura-viva/gesto';
  let { descricao }: { descricao: string } = $props();
  const P = { x: 180, y: 236 }, R = 112, SIT = [150, 90, 30];
  let a = $state(90), est = $state<'ss' | 'ac' | 'sh'>('ss'), co2 = $state(0), ac = $state(0), nadh = $state(0), aqui = $state(1);
  const pt = (g: number, r = R) => ({ x: P.x + r * Math.cos((g * Math.PI) / 180), y: P.y - r * Math.sin((g * Math.PI) / 180) }), T = $derived(pt(a));
  function vai(g: number) {
    // percorre o arco em passos, para não pular uma enzima
    const alvo = lim(g, 24, 156), n = Math.max(1, Math.ceil(Math.abs(alvo - a) / 6)), ini = a;
    for (let i = 1; i <= n; i++) { a = ini + ((alvo - ini) * i) / n; const s = SIT.findIndex((q) => Math.abs(q - a) < 11); aqui = s; if (s === 0 && est === 'ss') { est = 'ac'; co2++; } else if (s === 1 && est === 'ac') { est = 'sh'; ac++; } else if (s === 2 && est === 'sh') { est = 'ss'; nadh++; } }
  }
  const E = [{ x: 62, y: 146, n: 'E₁', t: 'piruvato' }, { x: 180, y: 76, n: 'E₂', t: 'CoA' }, { x: 298, y: 146, n: 'E₃', t: 'NAD⁺' }];
</script>

<section role="group" class="bloco fv" data-area="acidos" aria-label="O braço que balança">
  <svg viewBox="0 0 360 330" class="cena-svg" role="group" aria-label={descricao}>
    {#each E as e, i (e.n)}<ellipse cx={e.x} cy={e.y} rx="54" ry="44" class="enz" class:eu={i === aqui} /><text x={e.x} y={e.y - 12} text-anchor="middle" class="simb">{e.n}</text><text x={e.x} y={e.y + 6} text-anchor="middle" class="rot">{e.t}</text>{/each}
    <ellipse cx={P.x} cy={P.y + 26} rx="66" ry="34" class="enz" /><path d={`M ${P.x} ${P.y} Q ${(P.x + T.x) / 2 + (T.y - P.y) * 0.08} ${(P.y + T.y) / 2 - (T.x - P.x) * 0.08} ${T.x} ${T.y}`} class="braco" /><circle cx={P.x} cy={P.y} r="7" class="eixo-b" />
    <circle cx={T.x} cy={T.y} r="22" class={'carga ' + est} />{#if est === 'ac'}<circle cx={T.x - 6} cy={T.y} r="6" class="cc" /><circle cx={T.x + 7} cy={T.y} r="6" class="cc" />{:else}<text x={T.x} y={T.y + 4} text-anchor="middle" class="bola-t">{est === 'ss' ? 'S–S' : '2e⁻'}</text>{/if}
    <Alca x={T.x} y={T.y} w={60} h={60} rotulo="Braço da enzima" min={0} max={2} valor={Math.max(0, aqui)} texto={aqui >= 0 ? `em ${E[aqui].n}` : 'entre duas enzimas'} aomover={(p) => vai((Math.atan2(P.y - p.y, p.x - P.x) * 180) / Math.PI)} aoseta={(d) => vai(SIT[lim(SIT.reduce((m, q, i) => (Math.abs(q - a) < Math.abs(SIT[m] - a) ? i : m), 0) + d, 0, 2)])} />
    <text x="62" y="306" text-anchor="middle" class="rot-b">{co2} CO₂</text><text x="180" y="306" text-anchor="middle" class="rot-b">{ac} acetil-CoA</text><text x="298" y="306" text-anchor="middle" class="rot-b">{nadh} NADH</text>
  </svg>
  <p class="msg" role="status" aria-live="polite">
    {#if est === 'ac'}O piruvato perdeu um carbono como CO₂. Os outros dois estão presos ao braço, com dois elétrons. Leve a E₂.
    {:else if est === 'sh'}Entregue: acetil-CoA pronta. O braço ainda segura os dois elétrons. Quem os recebe?
    {:else if nadh}Braço descarregado, NADH formado. {nadh === 1 ? 'A carga nunca se soltou no caminho. Dê outra volta.' : `${nadh} voltas: ${nadh} piruvatos, ${nadh} acetil-CoA.`}
    {:else}Um braço comprido serve três enzimas. Comece em E₁, onde o piruvato espera.{/if}
  </p>
</section>

<style>
  .enz { fill: var(--superficie); stroke: var(--borda); stroke-width: 2.4; } .enz.eu { stroke: var(--acidos); fill: var(--acidos-suave); } .braco { fill: none; stroke: var(--texto-secundario); stroke-width: 6; stroke-linecap: round; } .eixo-b { fill: var(--texto-secundario); } .carga { stroke-width: 2.6; } .ss { fill: var(--superficie); stroke: var(--texto); } .ac { fill: var(--aviso-suave); stroke: var(--aviso); } .sh { fill: var(--redox-suave); stroke: var(--redox); } .cc { fill: var(--aviso); }
</style>

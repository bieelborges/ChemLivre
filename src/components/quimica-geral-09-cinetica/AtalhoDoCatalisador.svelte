<script lang="ts">
  // Cena 6: dois frascos de água oxigenada com balão. O iodeto abre outro caminho; o volume final é o mesmo.
  import '../figura-viva/estilo.css';
  import Peca from '../figura-viva/Peca.svelte';
  import { animar } from '../figura-viva/animar';
  import { dados } from '../../lib/quimica-geral-09-cinetica';
  let { descricao }: { descricao: string } = $props();
  let pos = $state([false, false]), v = $state([0, 0]), tempo = $state(0), usou = $state(false);
  // tempo do desenho: com iodeto enche em segundos; sem ele, quase nada
  $effect(() => { if (usou && Math.min(v[0], v[1]) < 0.985) return animar((dt) => { tempo += dt; v = v.map((q, i) => q + (1 - q) * dt * (pos[i] ? 0.9 : 0.012)); }); });
  const Ea = dados.peroxido.Ea_kJ, hy = (e: number) => 300 - e * 1.02, ambos = $derived(pos[0] && pos[1]);
  const X = [66, 186];
  const poe = (id: string) => { const i = +id; pos = pos.map((q, j) => q || j === i); usou = true; };
</script>

<section role="group" class="bloco fv" data-area="solidos" aria-label="O atalho do catalisador">
  <svg viewBox="0 0 360 340" class="cena-svg" role="group" aria-label={descricao}>
    {#each X as x, i (x)}{@const r = 9 + 26 * Math.cbrt(v[i])}<ellipse cx={x} cy={92 - r * 1.05} rx={r} ry={r * 1.1} class="bal" class:cheio={v[i] > 0.9} /><path d={`M ${x - 9} 92 H ${x + 9} V 118 L ${x + 40} 176 Q ${x + 44} 186 ${x + 32} 186 H ${x - 32} Q ${x - 44} 186 ${x - 40} 176 L ${x - 9} 118 Z`} class="vidro-c" /><path d={`M ${x - 26} 150 H ${x + 26} L ${x + 39} 176 Q ${x + 41} 184 ${x + 32} 184 H ${x - 32} Q ${x - 41} 184 ${x - 39} 176 Z`} class="agua" />{#if pos[i]}{#each [0, 1, 2, 3, 4] as b (b)}<circle cx={x - 20 + b * 10} cy={178 - ((tempo * 40 + b * 17) % 28)} r="2.6" class="bo" style={`opacity:${v[i] < 0.97 ? 1 : 0}`} />{/each}<text x={x} y="204" text-anchor="middle" class="rot-b">com I⁻</text>{:else}<text x={x} y="204" text-anchor="middle" class="rot">só H₂O₂</text>{/if}{/each}
    <!-- morros -->
    <path d={`M 30 ${hy(0) - 30} H 70 C 120 ${hy(0) - 30} 120 ${hy(Ea.nada) - 10} 150 ${hy(Ea.nada) - 10} S 180 328 230 328 H 330`} class="lig" />{#if usou}<path d={`M 70 ${hy(0) - 30} C 116 ${hy(0) - 30} 120 ${hy(Ea.iodeto) - 10} 150 ${hy(Ea.iodeto) - 10} S 184 328 230 328`} class="ata" />{/if}
    <text x="166" y={hy(Ea.nada) + 2} class="rot">{Ea.nada} kJ/mol</text>{#if usou}<text x="196" y="272" class="rot-b at">{Ea.iodeto} com I⁻</text>{/if}<text x="30" y="288" class="rot">2 H₂O₂</text><text x="330" y="318" text-anchor="end" class="rot">2 H₂O + O₂</text>
    {#if !ambos}<Peca casa={{ x: 308, y: 130 }} w={76} h={64} raio={62} alvos={X.map((x, i) => ({ id: String(i), x, y: 140, nome: `frasco ${i + 1}` })).filter((_, i) => !pos[i])} rotulo="Pitada de iodeto de potássio" aoencaixar={poe}><path d="M -30 -4 Q -30 14 -12 14 Q 6 14 6 -4 Z M 6 0 H 34" class="col" /><path d="M -26 -4 q 14 -14 28 0 Z" class="sal" /><text x="0" y="32" text-anchor="middle" class="rot-b">KI</text></Peca>{/if}
  </svg>
  <p class="msg" role="status" aria-live="polite">
    {#if ambos && Math.min(v[0], v[1]) > 0.9}Os dois balões ficaram iguais. O catalisador muda o tempo, não a quantidade de gás.
    {:else if usou && Math.max(v[0], v[1]) > 0.9}Encheu em segundos! O outro também vai encher igual, mas leva umas 2000 vezes mais tempo. Não acredita? Ponha KI nele.
    {:else if usou}O iodeto abriu um caminho com barreira menor. Ele entra, sai e volta a servir.
    {:else}Dois frascos iguais de água oxigenada. Ponha uma pitada de KI em um deles. O balão ficará maior ou só mais rápido?{/if}
  </p>
  {#if usou}<button type="button" class="recomecar" onclick={() => { pos = [false, false]; v = [0, 0]; usou = false; tempo = 0; }}>Recomeçar</button>{/if}
</section>

<style>
  .bal { fill: var(--aviso-suave); stroke: var(--aviso); stroke-width: 2.2; } .bal.cheio { fill: var(--acidos-suave); stroke: var(--acidos); } .agua { fill: var(--destaque-suave); } .bo { fill: var(--superficie); stroke: var(--destaque); stroke-width: 1.2; } .ata { fill: none; stroke: var(--acidos); stroke-width: 3; } .at { fill: var(--acidos); } .col { fill: var(--superficie); stroke: var(--texto); stroke-width: 2.4; } .sal { fill: var(--texto-secundario); }
</style>

<script lang="ts">
  // Cena 5: isoterma de Langmuir com CO em carvão. Comprimir o gás e ver o piso encher cada vez mais devagar.
  import '../figura-viva/estilo.css';
  import Alca from '../figura-viva/Alca.svelte';
  import { lim } from '../figura-viva/gesto';
  import { ajuste, dados, theta } from '../../lib/fisico-quimica-14-dinamica-eyring-e-catalise';
  let { descricao }: { descricao: string } = $props();
  const d = dados.langmuir, F = ajuste(d.p_kPa, d.V_cm3), N = 20, PV = 3000, HM = 150, Hm = 7.5, YF = 226;
  let h = $state(HM), meia = $state(0), tope = $state(false);
  const p = $derived(PV / h), t = $derived(theta(F.K, p)), n = $derived(Math.round(t * N)), X = (v: number) => 204 + (v / 400) * 144, Y = (v: number) => 226 - v * 170;
  const G = Array.from({ length: 34 }, (_, i) => ({ u: (i * 0.618) % 1, v: (i * 0.7549 * 1.37 + 0.1 + (i % 3) * 0.29) % 1 }));
  const poe = (v: number) => { h = lim(v, Hm, HM); if (!meia && Math.abs(theta(F.K, PV / h) - 0.5) < 0.026) meia = PV / h; if (meia && h <= Hm + 0.5) tope = true; };
</script>

<section role="group" class="bloco fv" data-area="estrutura" aria-label="Os lugares">
  <svg viewBox="0 0 360 300" class="cena-svg" role="group" aria-label={descricao}>
    <path d="M 18 30 V 232 H 170 V 30" class="vidro-c" /><rect x="20" y={YF - h - 26} width="148" height="16" class="emb" /><path d={`M 94 ${YF - h - 26} V 14 M 70 14 H 118`} class="haste" />
    {#each G.slice(0, 34 - n) as g, i (i)}<circle cx={28 + g.u * 132} cy={YF - 6 - g.v * Math.max(0, h - 10)} r="4" class="gas" />{/each}
    <path d="M 20 232 H 168 V 262 H 20 Z" class="piso" />{#each Array.from({ length: N }) as _, i (i)}<circle cx={29 + (i % 10) * 14.4} cy={i < 10 ? 234 : 249} r="5.6" class="lug" class:cheio={(i * 7) % 20 < n} />{/each}<text x="94" y="286" text-anchor="middle" class="rot">{n} de {N} lugares</text>
    <path d="M 204 48 V 226 H 350" class="eixo" /><path d={`M 204 ${Y(1)} H 348`} class="guia-c" /><text x="348" y={Y(1) - 6} text-anchor="end" class="rot">piso cheio</text><polyline points={Array.from({ length: 41 }, (_, i) => i * 10).filter((v) => v <= Math.max(p, tope ? 400 : 0)).map((v) => `${X(v)},${Y(theta(F.K, v))}`).join(' ')} class="curva-e" />{#each d.p_kPa as v, i (v)}<circle cx={X(v)} cy={Y(d.V_cm3[i] / F.Vmax)} r="3.4" class="med" />{/each}<circle cx={X(p)} cy={Y(t)} r="7" class="ponto" /><text x="348" y="246" text-anchor="end" class="rot">{Math.round(p)} kPa</text>{#if meia}<path d={`M ${X(1 / F.K)} 226 V ${Y(0.5)} H 204`} class="guia-c" />{/if}
    <Alca x={94} y={YF - h - 18} w={120} h={46} rotulo="Êmbolo" min={20} max={400} valor={Math.round(p)} texto={`${Math.round(p)} quilopascals, ${n} lugares ocupados`} cursor="ns-resize" aomover={(q) => poe(YF - 18 - q.y)} aoseta={(s) => poe(PV / (PV / h + s * 14))} />
  </svg>
  <p class="msg" role="status" aria-live="polite">
    {#if tope}Pressão três vezes maior, e só {Math.round(t * 100)}% do piso. Cada molécula que chega acha menos lugar livre. O piso cheio é um limite que nunca se alcança.
    {:else if meia}Metade, perto de {Math.round(1 / F.K)} kPa. Essa pressão mede a força da ligação com o piso. Agora aperte até o fim: vai encher?
    {:else}{Math.round(t * 100)}% do piso ocupado por CO. Aperte o êmbolo até ocupar metade dos lugares do carvão.{/if}
  </p>
</section>

<style>
  .emb { fill: var(--superficie); stroke: var(--destaque); stroke-width: 2.6; } .haste { stroke: var(--destaque); stroke-width: 4; stroke-linecap: round; } .gas { fill: var(--redox); } .piso { fill: var(--superficie); stroke: var(--texto-secundario); stroke-width: 2; } .lug { fill: none; stroke: var(--texto-secundario); stroke-width: 1.6; } .lug.cheio { fill: var(--redox); stroke: var(--redox); } .med { fill: var(--superficie); stroke: var(--texto); stroke-width: 1.8; }
</style>

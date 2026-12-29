<script lang="ts">
  // Cena 4: potencial misto (Evans). Ferro solto em ácido: o potencial vai sozinho até as duas correntes se igualarem.
  import '../figura-viva/estilo.css';
  import Alca from '../figura-viva/Alca.svelte';
  import { lim } from '../figura-viva/gesto';
  import { animar } from '../figura-viva/animar';
  import { EFE, EH, Ecorr, jFe, jH, jcorr } from '../../lib/fisico-quimica-15-eletroquimica-e-corrosao';
  let { descricao }: { descricao: string } = $props();
  const PH = [3, 0], E0 = -0.6, Y = (e: number) => 40 + ((0.1 - e) / 0.8) * 216, X = (j: number) => 176 + (lim(Math.log10(j), -7.2, -2.4) + 7.2) * 35;
  let k = $state(0), e = $state(E0), solto = $state(false), achou = $state<number[]>([]), mexeu = $state(false);
  const pH = $derived(PH[k]), a = $derived(jFe(e)), c = $derived(jH(e, pH)), Ec = $derived(Ecorr(pH)), no = $derived(Math.abs(e - Ec) < 0.013), raz = $derived(a / c);
  const ve = () => { if (Math.abs(e - Ecorr(PH[k])) < 0.013 && !achou.includes(k)) achou = [...achou, k]; };
  const poe = (v: number) => { solto = false; mexeu = true; e = lim(Math.round(v * 100) / 100, -0.68, 0.05); ve(); };
  $effect(() => { if (solto && Math.abs(e - Ec) > 0.002) return animar((dt) => { e += (Ec - e) * Math.min(1, dt * 1.6); ve(); }); });
  const larga = () => { if (matchMedia('(prefers-reduced-motion: reduce)').matches) { e = Ec; ve(); } else solto = true; mexeu = true; };
  const nf = $derived(Math.round(lim((Math.log10(a) + 7.2) * 2.2, 0, 9))), nh = $derived(Math.round(lim((Math.log10(c) + 7.2) * 2.2, 0, 9)));
  const lin = (g: (v: number) => number, d: number, h: number) => `M ${X(g(d))} ${Y(d)} L ${X(g(h))} ${Y(h)}`;
</script>

<section role="group" class="bloco fv" data-area="estrutura" aria-label="O prego decide">
  <svg viewBox="0 0 360 304" class="cena-svg" role="group" aria-label={descricao}>
    <path d="M 12 44 V 252 Q 12 262 22 262 H 128 Q 138 262 138 252 V 44" class="vidro-c" /><rect x="14" y="70" width="122" height="190" class="sol" /><path d="M 60 56 H 90 V 66 H 82 V 220 L 75 240 L 68 220 V 66 H 60 Z" class="pre" />
    {#each Array.from({ length: nf }) as _, i (i)}<circle cx={i % 2 ? 100 + (i % 3) * 9 : 50 - (i % 3) * 9} cy={98 + i * 16} r="6" class="fe" />{/each}{#each Array.from({ length: nh }) as _, i (i)}<circle cx={i % 2 ? 42 - (i % 3) * 8 : 108 + (i % 3) * 8} cy={90 + i * 18} r="4.5" class="bo" />{/each}<text x="75" y="282" text-anchor="middle" class="rot">pH {pH}</text>
    <path d="M 176 40 V 256 H 350" class="eixo" /><path d={lin(jFe, EFE, 0.05)} class="lf" /><path d={lin((v) => jH(v, pH), EH(pH), -0.68)} class="lh" /><text x="304" y={Y(-0.0)} text-anchor="end" class="rot-b lft">Fe → Fe²⁺</text><text x="304" y={Y(-0.61)} text-anchor="end" class="rot-b lht">H⁺ → H₂</text><text x="350" y="276" text-anchor="end" class="rot">corrente (log)</text><text x="170" y="30" class="rot">potencial</text>
    <path d={`M 176 ${Y(e)} H 350`} class="guia-c" /><circle cx={X(a)} cy={Y(e)} r="6" class="pf" /><circle cx={X(c)} cy={Y(e)} r="6" class="ph" /><circle cx="176" cy={Y(e)} r="11" class="pega" />
    <Alca x={176} y={Y(e)} rotulo="Potencial do prego" min={-0.68} max={0.05} valor={Math.round(e * 100) / 100} texto={`${e.toFixed(2)} volts`} cursor="ns-resize" aomover={(p) => poe(0.1 - ((p.y - 40) / 216) * 0.8)} aoseta={(d) => poe(e + d * 0.02)} />
  </svg>
  <p class="msg" role="status" aria-live="polite">
    {#if achou.length === 2 && no}Com mais ácido, o cruzamento subiu e andou para a direita: o prego se perde {Math.round(jcorr(0) / jcorr(3))} vezes mais depressa.
    {:else if no}Todo elétron que o ferro larga é pego por um H⁺. É aqui que um prego solto para, {Ec.toFixed(2).replace('.', ',').replace('-', '−')} V, corroendo sem parar. E com mais ácido?
    {:else if solto}O prego ajusta o próprio potencial…
    {:else if mexeu && raz > 1}O ferro solta elétrons mais depressa do que os H⁺ os levam. Eles se acumulam, e o potencial vai cair.
    {:else if mexeu}Os H⁺ levam mais elétrons do que o ferro larga. O metal fica sem eles, e o potencial vai subir.
    {:else}Um prego em ácido, sem fio nenhum. Duas reações dividem o mesmo metal. Mova o potencial até as duas correntes ficarem iguais.{/if}
  </p>
  {#if !no}<button type="button" class="recomecar" onclick={larga}>Soltar o prego</button>{:else}<button type="button" class="recomecar" onclick={() => { k = 1 - k; e = E0; solto = false; mexeu = false; }}>{k ? 'Menos ácido' : 'Mais ácido'}</button>{/if}
</section>

<style>
  .sol { fill: var(--destaque-suave); } .pre { fill: var(--superficie); stroke: var(--texto); stroke-width: 2.4; stroke-linejoin: round; } .fe { fill: var(--aviso); } .bo { fill: var(--superficie); stroke: var(--redox); stroke-width: 2; } .lf { stroke: var(--aviso); stroke-width: 3.4; } .lh { stroke: var(--redox); stroke-width: 3.4; } .pf { fill: var(--aviso); } .ph { fill: var(--redox); } .pega { fill: var(--destaque); }
</style>

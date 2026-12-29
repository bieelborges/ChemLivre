<script lang="ts">
  // Cena 5: óxido + carvão no forno. A linha do CO desce com T; quando passa por baixo da linha do óxido, o metal se solta.
  import '../figura-viva/estilo.css';
  import Peca from '../figura-viva/Peca.svelte';
  import Alca from '../figura-viva/Alca.svelte';
  import { lim } from '../figura-viva/gesto';
  import { dados, formacao, reducao } from '../../lib/fisico-quimica-07-equilibrio';
  let { descricao }: { descricao: string } = $props();

  const O = ['cu', 'fe', 'zn', 'al'].map(reducao), CO = dados.co;
  let id = $state(''), T = $state(300), prontos = $state<string[]>([]);
  const o = $derived(O.find((x) => x.id === id)), dG = $derived(o ? o.dH - T * o.dS : 0), sai = $derived(!!o && dG < 0);
  $effect(() => { if (sai && !prontos.includes(id)) prontos = [...prontos, id]; });
  const gx = (t: number) => 176 + ((t - 300) / 2300) * 152, gy = (g: number) => 30 + (-g / 600) * 180, ty = (t: number) => 196 - ((t - 300) / 2300) * 160;
  const lin = (dH: number, dg: number) => `M ${gx(300)} ${gy(formacao(dH, dg, 300))} L ${gx(2600)} ${gy(formacao(dH, dg, 2600))}`;
  const por = (q: string) => { id = q; T = 300; };
  const x0 = [50, 136, 222, 308];
</script>

<section role="group" class="bloco fv" data-area="solidos" aria-label="Carvão e minério">
  <svg viewBox="0 0 360 330" class="cena-svg" role="group" aria-label={descricao}>
    <!-- forno -->
    <path d="M 16 70 L 30 40 H 96 L 110 70 V 200 H 16 Z" class="forno" /><rect x="28" y="84" width="70" height="70" rx="6" class="boca" />
    <path d="M 40 194 q -4 -14 6 -22 q 0 8 6 10 q 0 -14 10 -20 q 0 12 8 18 q 4 -4 4 -10 q 12 10 6 24 Z" class="chama" style={`transform: scaleY(${0.5 + (T - 300) / 2300}); transform-origin: 62px 194px`} />
    {#if o}<path d="M 38 148 Q 46 122 62 126 Q 82 120 90 148 Z" class="minerio" class:gasto={sai} /><circle cx="50" cy="142" r="5" class="carvao" /><circle cx="72" cy="138" r="5" class="carvao" />{#if sai}<ellipse cx="63" cy="147" rx="20" ry="6" class="metal" /><circle cx="48" cy="108" r="7" class="bolha" /><circle cx="70" cy="96" r="7" class="bolha" /><text x="63" y="62" text-anchor="middle" class="rot-b">CO ↑</text>{/if}{:else}<text x="63" y="124" text-anchor="middle" class="rot">vazio</text>{/if}
    <!-- termômetro -->
    <rect x="127" y="28" width="12" height="172" rx="6" class="vidro-c" /><rect x="130" y={ty(T)} width="6" height={198 - ty(T)} class="merc" /><path d={`M 142 ${ty(T)} l 11 -7 v 14 Z`} class="alca" /><text x="133" y="20" text-anchor="middle" class="rot-b">{Math.round(T)} K</text>
    <!-- Ellingham -->
    <path d="M 176 24 V 216 H 336" class="eixo" /><text x="336" y="231" text-anchor="end" class="rot">temperatura →</text><text x="182" y="20" class="rot">Δ<tspan dy="0">fG° por O</tspan></text>
    {#each O as x (x.id)}<path d={lin(x.dH0, x.dG0)} class="ox" class:sel={x.id === id} class:some={!!id && x.id !== id} />{/each}
    <path d={lin(CO.dH, CO.dG)} class="lco" /><text x="332" y={gy(formacao(CO.dH, CO.dG, 2400)) + 18} text-anchor="end" class="rot-b">CO</text>
    {#if o}<text x="184" y={gy(formacao(o.dH0, o.dG0, 300)) + 16} class="rot-b">{o.formula}</text><line x1={gx(T)} x2={gx(T)} y1="26" y2="216" class="guia-c" /><circle cx={gx(T)} cy={gy(formacao(o.dH0, o.dG0, T))} r="5" class="p1" /><circle cx={gx(T)} cy={gy(formacao(CO.dH, CO.dG, T))} r="5" class="p2" />{/if}
    <Alca x={148} y={ty(T)} w={44} rotulo="Temperatura do forno" min={300} max={2600} valor={Math.round(T)} texto={`${Math.round(T)} kelvin`} cursor="ns-resize" aomover={(p) => (T = lim(300 + ((196 - p.y) / 160) * 2300, 300, 2600))} aoseta={(d) => (T = lim(T + d * 100, 300, 2600))} />
    {#each O as x, i (x.id)}<text x={x0[i]} y="312" text-anchor="middle" class="rot-b">{x.formula}</text>{#if prontos.includes(x.id)}<text x={x0[i]} y="326" text-anchor="middle" class="rot">{x.metal} ✓</text>{/if}
      {#if x.id !== id}<Peca casa={{ x: x0[i], y: 272 }} raio={64} alvos={[{ id: x.id, x: 63, y: 120, nome: 'forno' }]} rotulo={`Óxido ${x.formula} com carvão`} aoencaixar={por}><path d="M -20 14 Q -14 -14 0 -10 Q 18 -16 21 14 Z" class={`minerio m${x.id}`} /><circle cx="-7" cy="8" r="4" class="carvao" /><circle cx="9" cy="5" r="4" class="carvao" /></Peca>{/if}{/each}
  </svg>
  <p class="msg" role="status" aria-live="polite">
    {#if !o}Quatro óxidos misturados com carvão. Qual solta o metal com menos fogo? E qual resiste mais? Leve um ao forno.
    {:else if sai && T <= 301}O {o.metal} já pode se soltar a 300 K: a linha do CO está abaixo da linha do {o.formula}. Na prática é lento, e o calor ajuda na velocidade. Tente outro óxido.
    {:else if sai}Acima de cerca de {Math.round(o.T0 / 50) * 50} K, a linha do CO passa por baixo: o carbono segura o oxigênio melhor, e o {o.metal} se solta. {prontos.length < 4 ? 'Tente outro óxido.' : 'Cobre, ferro, zinco, alumínio: nessa ordem.'}
    {:else}Δ<sub>r</sub>G° = +{Math.round(dG)} kJ por mol de CO. O óxido ainda vence. Suba o termômetro{id === 'al' ? ', e muito' : ''}.{/if}
  </p>
</section>

<style>
  .forno { fill: var(--superficie); stroke: var(--texto); stroke-width: 2.4; } .boca { fill: var(--erro-suave); stroke: var(--erro); } .chama { fill: var(--solidos-suave); stroke: var(--solidos); stroke-width: 1.6; } .minerio { fill: var(--solidos-suave); stroke: var(--texto); stroke-width: 1.4; } .mcu { fill: var(--texto-secundario); } .mfe { fill: var(--erro); } .mal { fill: var(--superficie); } .gasto { opacity: 0.45; } .carvao { fill: var(--texto); } .metal { fill: var(--texto-secundario); stroke: var(--texto); } .bolha { fill: none; stroke: var(--texto); } .merc { fill: var(--erro); }
  .ox { stroke: var(--erro); stroke-width: 2; fill: none; opacity: 0.6; } .sel { stroke-width: 3.4; opacity: 1; } .some { opacity: 0.2; } .lco { stroke: var(--texto); stroke-width: 3; } .p1 { fill: var(--erro); } .p2 { fill: var(--texto); }
</style>

<script lang="ts">
  // Âncora: aquecer um forno com um furo e encolher o pacote de energia até zero; sem pacote, a curva dispara no ultravioleta.
  import '../figura-viva/estilo.css';
  import Alca from '../figura-viva/Alca.svelte';
  import { lim } from '../figura-viva/gesto';
  import { corDoForno, lambdaMax, planck } from '../../lib/fisico-quimica-08-origens-quanticas';
  import { corDoComprimentoDeOnda } from '../../lab/modelos/cor';
  let { descricao }: { descricao: string } = $props();
  const T0 = 600, T1 = 6500, LM = 2500;
  let T = $state(3000), f = $state(0), viu = $state(false);
  const gx = (l: number) => 36 + (l / LM) * 308, topo = $derived(planck(lambdaMax(T), T)), gy = (v: number) => 306 - lim(v / topo, 0, 1.9) * 84;
  const pts = (g: number) => Array.from({ length: 124 }, (_, i) => 40 + i * 20).map((l) => `${gx(l)},${gy(planck(l, T, g))}`).join(' ');
  const cor = $derived(corDoForno(T)), pico = $derived(lambdaMax(T));
  const mudaT = (t: number) => (T = lim(t, T0, T1)), mudaF = (v: number) => { f = lim(v, 0, 1); if (f > 0.99) viu = true; };
  const tx = $derived(196 + ((T - T0) / (T1 - T0)) * 140);
</script>

<section role="group" class="bloco fv" data-area="estrutura" aria-label="O forno com um furo">
  <svg viewBox="0 0 360 336" class="cena-svg" role="group" aria-label={descricao}>
    <defs><linearGradient id="fq8arco">{#each [400, 440, 480, 510, 550, 590, 640, 700] as l (l)}<stop offset={(l - 400) / 300} stop-color={`rgb(${corDoComprimentoDeOnda(l).join(' ')})`} />{/each}</linearGradient><clipPath id="fq8corte"><rect x="36" y="146" width="320" height="162" /></clipPath></defs>
    <rect x="14" y="16" width="150" height="100" rx="12" class="forno" /><circle cx="89" cy="66" r="30" class="halo" style={`fill:${cor};opacity:${lim((T - 600) / 3000, 0, 0.6)}`} /><circle cx="89" cy="66" r="17" class="furo" style={`fill:${cor}`} />
    <!-- temperatura -->
    <text x="196" y="24" class="rot">forno</text><text x="336" y="24" text-anchor="end" class="rot-b">{Math.round(T / 50) * 50} K</text><rect x="196" y="36" width="140" height="7" rx="3.5" class="trilho" /><circle cx={tx} cy="39.5" r="9" class="alca" />
    <Alca x={tx} y={39.5} w={48} h={44} rotulo="Temperatura do forno" min={T0} max={T1} valor={Math.round(T)} texto={`${Math.round(T)} kelvins`} cursor="ew-resize" aomover={(p) => mudaT(T0 + ((p.x - 196) / 140) * (T1 - T0))} aoseta={(d) => mudaT(T + d * 200)} />
    <!-- pacote -->
    <text x="196" y="82" class="rot">pacote de energia</text><rect x="196" y="94" width="140" height="7" rx="3.5" class="trilho" /><circle cx={196 + f * 140} cy="97.5" r="9" class="alca" /><text x="196" y="124" class="rot">zero</text><text x="336" y="124" text-anchor="end" class="rot-b">hν</text>
    <Alca x={196 + f * 140} y={97.5} w={48} h={44} rotulo="Tamanho do pacote de energia" min={0} max={100} valor={Math.round(f * 100)} texto={`${Math.round(f * 100)}% de h vezes a frequência`} cursor="ew-resize" aomover={(p) => mudaF((p.x - 196) / 140)} aoseta={(d) => mudaF(f + d * 0.1)} />
    <!-- espectro -->
    <rect x={gx(400)} y="306" width={gx(700) - gx(400)} height="10" fill="url(#fq8arco)" /><path d="M 36 146 V 306 H 348" class="eixo" /><text x="348" y="142" text-anchor="end" class="rot">energia por comprimento de onda</text>
    <text x={gx(200)} y="330" text-anchor="middle" class="rot">UV</text><text x={gx(550)} y="330" text-anchor="middle" class="rot">visível</text><text x={gx(1500)} y="330" text-anchor="middle" class="rot">infravermelho, até 2500 nm</text>
    <g clip-path="url(#fq8corte)"><polyline points={pts(1)} class="medida" /><polyline points={pts(f)} class="curva-e" /></g>
    {#if f > 0.99 && pico > LM}<text x="344" y="180" text-anchor="end" class="rot-b">pico em {Math.round(pico / 10) * 10} nm →</text>{:else if f > 0.99}<circle cx={gx(lim(pico, 40, LM))} cy={gy(topo)} r="5" class="ponto" /><text x={lim(gx(pico), 60, 300)} y={gy(topo) - 12} text-anchor="middle" class="rot-b">{Math.round(pico / 10) * 10} nm</text>{/if}
  </svg>
  <p class="msg" role="status" aria-live="polite">
    {#if f > 0.99}{T > 5000 ? 'O pico entrou no visível: branco, como o Sol.' : T > 1200 ? 'Agora a teoria cai sobre a medida. Aqueça e esfrie: o pico anda, e a cor do furo muda.' : 'Quase tudo é infravermelho: o forno é quente, mas não brilha.'} Com pacotes hν, os de alta frequência ficam caros demais.
    {:else if f < 0.02 && !viu}Tracejado: o que se mede. Azul: a física clássica, que dispara no ultravioleta. Aumente o pacote de energia até as duas curvas se juntarem.
    {:else}Pacote com {Math.round(f * 100)}% de hν: o ultravioleta já {f > 0.4 ? 'quase não' : 'não'} dispara {f > 0.4 ? '' : 'tão cedo'}. Continue.{/if}
  </p>
</section>

<style>
  .forno { fill: var(--superficie); stroke: var(--texto); stroke-width: 2.4; } .furo { stroke: var(--texto); stroke-width: 1.6; } .trilho { fill: var(--superficie); stroke: var(--texto-secundario); stroke-width: 1.2; } .medida { fill: none; stroke: var(--texto-secundario); stroke-width: 2; stroke-dasharray: 5 4; }
</style>

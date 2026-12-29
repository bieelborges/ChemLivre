<script lang="ts">
  // Cena 2: encolher a caixa afasta os níveis e desloca a cor absorvida do vermelho ao violeta.
  import '../figura-viva/estilo.css';
  import Alca from '../figura-viva/Alca.svelte';
  import { lim } from '../figura-viva/gesto';
  import { fotonSalto, nivel } from '../../lib/fisico-quimica-09-caixa-e-tunelamento';
  import { corDoComprimentoDeOnda } from '../../lab/modelos/cor';
  let { descricao }: { descricao: string } = $props();
  let L = $state(0.95), extremos = $state<string[]>([]);
  const nm = $derived(fotonSalto(1, L)), vis = $derived(nm >= 400 && nm <= 700), cor = $derived(vis ? `rgb(${corDoComprimentoDeOnda(nm).join(' ')})` : 'var(--texto-secundario)');
  const faixa = $derived(nm > 700 ? 'infravermelho' : nm < 400 ? 'ultravioleta' : nm > 620 ? 'vermelho' : nm > 590 ? 'laranja' : nm > 565 ? 'amarelo' : nm > 495 ? 'verde' : nm > 440 ? 'azul' : 'violeta');
  const w = $derived(L * 210), x0 = $derived(130 - w / 2), y = (E: number) => 236 - E * 40;
  const muda = (v: number) => { L = lim(v, 0.55, 1); const f = faixa; if ((f === 'vermelho' || f === 'violeta') && !extremos.includes(f)) extremos = [...extremos, f]; };
  const lx = (v: number) => 24 + ((v - 300) / 500) * 312;
</script>

<section role="group" class="bloco fv" data-area="estrutura" aria-label="Apertar muda a cor">
  <svg viewBox="0 0 360 336" class="cena-svg" role="group" aria-label={descricao}>
    <defs><linearGradient id="fq9arco">{#each [400, 440, 480, 510, 550, 590, 640, 700] as l (l)}<stop offset={(l - 400) / 300} stop-color={`rgb(${corDoComprimentoDeOnda(l).join(' ')})`} />{/each}</linearGradient></defs>
    <rect x={x0 - 14} y="16" width="14" height="224" class="muro" /><rect x={x0 + w} y="16" width="14" height="224" class="muro" /><path d={`M ${x0} 238 H ${x0 + w}`} class="eixo" />
    {#each [1, 2] as n (n)}{@const e = nivel(n, L)}<path d={`M ${x0} ${y(e)} H ${x0 + w}`} class="niv" /><polyline points={Array.from({ length: 41 }, (_, i) => `${x0 + (i / 40) * w},${y(e) - 15 * Math.sin((n * Math.PI * i) / 40)}`).join(' ')} class="ond" /><text x={x0 + w + 20} y={y(e) + 5} class="rot-b">n = {n}</text>{/each}
    <path d={`M ${x0 + w / 2} ${y(nivel(1, L)) - 4} V ${y(nivel(2, L)) + 6} m -7 10 l 7 -10 l 7 10`} class="salto" style={`stroke:${cor}`} />
    <text x="352" y="30" text-anchor="end" class="rot">salto de</text><text x="352" y="50" text-anchor="end" class="rot-b">{(nivel(2, L) - nivel(1, L)).toFixed(2).replace('.', ',')} eV</text>
    <circle cx={x0 + w + 7} cy="222" r="10" class="alca" /><text x="352" y="256" text-anchor="end" class="rot-b">L = {L.toFixed(2).replace('.', ',')} nm</text>
    <Alca x={x0 + w + 7} y={222} w={50} h={60} rotulo="Parede da caixa" min={55} max={100} valor={Math.round(L * 100)} texto={`${L.toFixed(2).replace('.', ',')} nanômetro, absorve ${faixa}`} cursor="ew-resize" aomover={(p) => muda(((p.x - 7 - 130) * 2) / 210)} aoseta={(d) => muda(L + d * 0.02)} />
    <!-- espectro -->
    <rect x="24" y="284" width="312" height="14" rx="4" class="trilho" /><rect x={lx(400)} y="284" width={lx(700) - lx(400)} height="14" fill="url(#fq9arco)" /><path d={`M ${lx(lim(nm, 300, 800))} 280 l -8 -12 h 16 Z`} class="seta-n" /><text x="24" y="318" class="rot">UV</text><text x="336" y="318" text-anchor="end" class="rot">infravermelho</text><text x="180" y="318" text-anchor="middle" class="rot-b">{nm < 995 ? `${Math.round(nm)} nm` : '1000 nm ou mais'}</text>
  </svg>
  <p class="msg" role="status" aria-live="polite">
    {#if extremos.length === 2}Do vermelho ao violeta só mudando 0,2 nm de largura. É por isso que nanocristais do mesmo material têm cores diferentes conforme o tamanho.
    {:else if vis}Agora o salto absorve luz {faixa === 'vermelho' || faixa === 'amarelo' ? faixa.slice(0, -1) + 'a' : faixa}. Caixa menor, degraus mais altos, luz mais energética. Vá até a outra ponta do arco-íris.
    {:else if nm < 400}Apertou demais: o salto pede ultravioleta. Solte um pouco.
    {:else}Um elétron numa caixa de {L.toFixed(2).replace('.', ',')} nm absorve no infravermelho. Para absorver luz visível, a caixa deve ser maior ou menor?{/if}
  </p>
</section>

<style>
  .muro { fill: var(--texto-secundario); } .niv { stroke: var(--texto); stroke-width: 2.4; } .ond { fill: none; stroke: var(--destaque); stroke-width: 2; } .salto { fill: none; stroke-width: 4; } .trilho { fill: var(--superficie); stroke: var(--texto-secundario); stroke-width: 1.2; } .seta-n { fill: var(--texto); }
</style>

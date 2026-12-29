<script lang="ts">
  // Cena 4: esticar uma placa quadrada separa dois níveis que eram iguais.
  import '../figura-viva/estilo.css';
  import Alca from '../figura-viva/Alca.svelte';
  import { lim } from '../figura-viva/gesto';
  import { placa } from '../../lib/fisico-quimica-09-caixa-e-tunelamento';
  let { descricao }: { descricao: string } = $props();
  let a = $state(1), mexeu = $state(false);
  const S = 84, w = $derived(a * S), G = 14, q = $derived(Math.abs(a - 1) < 0.001), e12 = $derived(placa(1, 2, a, 1)), e21 = $derived(placa(2, 1, a, 1)), e11 = $derived(placa(1, 1, a, 1));
  const ye = (v: number) => 296 - v * 36;
  const muda = (v: number) => { a = lim(v, 0.8, 1.4); if (Math.abs(a - 1) < 0.02) a = 1; else mexeu = true; };
  const cel = (nx: number, ny: number) => Array.from({ length: G * G }, (_, k) => { const i = k % G, j = Math.floor(k / G); return { i, j, v: Math.sin((nx * Math.PI * (i + 0.5)) / G) * Math.sin((ny * Math.PI * (j + 0.5)) / G) }; });
  const FIG = [{ t: '(1, 2)', c: cel(1, 2), y: 22 }, { t: '(2, 1)', c: cel(2, 1), y: 138 }];
</script>

<section role="group" class="bloco fv" data-area="estrutura" aria-label="A placa quadrada">
  <svg viewBox="0 0 360 312" class="cena-svg" role="group" aria-label={descricao}>
    {#each FIG as f, k (f.t)}<g>{#each f.c as c, i (i)}<rect x={24 + (c.i * w) / G} y={f.y + (c.j * S) / G} width={w / G + 0.4} height={S / G + 0.4} class={c.v > 0 ? 'mais' : 'menos'} style={`opacity:${Math.abs(c.v)}`} />{/each}<rect x="24" y={f.y} width={w} height={S} class="moldura" /><text x={24 + w + 26} y={f.y + 16} class="rot-b" class:cA={k === 0} class:cB={k === 1}>{f.t}</text></g>{/each}
    <circle cx={24 + w} cy="222" r="10" class="alca" /><text x="24" y="250" class="rot">largura {a.toFixed(2).replace('.', ',')}; altura 1</text><text x="24" y="272" class="rot">cores: sinal de ψ</text>
    <Alca x={24 + w} y={222} w={50} h={50} rotulo="Canto da placa: largura" min={80} max={140} valor={Math.round(a * 100)} texto={q ? 'quadrada: dois níveis iguais' : `largura ${a.toFixed(2).replace('.', ',')}: níveis separados`} cursor="ew-resize" aomover={(p) => muda((p.x - 24) / S)} aoseta={(d) => muda(a + d * 0.05)} />
    <!-- níveis -->
    <path d="M 214 40 V 296" class="eixo" /><text x="214" y="28" text-anchor="middle" class="rot">energia</text>
    <path d={`M 226 ${ye(e11)} H 300`} class="niv" /><text x="352" y={ye(e11) + 5} text-anchor="end" class="rot">(1, 1)</text>
    <path d={`M 226 ${ye(e12)} H 260`} class="niv nA" /><path d={`M 266 ${ye(e21)} H 300`} class="niv nB" />
    {#if q}<text x="352" y={ye(5) + 5} text-anchor="end" class="rot-b">dois!</text>{:else}<text x="352" y={ye(e12) + 5 + (e12 > e21 ? -2 : 2)} text-anchor="end" class="rot-b cA">(1, 2)</text><text x="352" y={ye(e21) + 5 + (e12 > e21 ? 8 : -8)} text-anchor="end" class="rot-b cB">(2, 1)</text>{/if}
  </svg>
  <p class="msg" role="status" aria-live="polite">
    {#if q && mexeu}Quadrada de novo, e os níveis voltaram a coincidir. Gire uma figura um quarto de volta e ela vira a outra: a simetria obriga a energia a ser igual.
    {:else if q}Duas ondas diferentes, a mesma energia. São gêmeas de verdade ou só por causa do quadrado? Puxe o canto.
    {:else if a > 1}Esticou na horizontal: a onda (2, 1), que ondula nessa direção, ganhou espaço e desceu mais. Os níveis se separaram.
    {:else}Encolheu na horizontal: agora é a (2, 1) que ficou espremida e subiu mais. Volte ao quadrado.{/if}
  </p>
</section>

<style>
  .mais { fill: var(--destaque); } .menos { fill: var(--erro); } .moldura { fill: none; stroke: var(--texto); stroke-width: 2.4; } .niv { stroke: var(--texto-secundario); stroke-width: 4; } .nA { stroke: var(--acidos); } .nB { stroke: var(--redox); } .cA { fill: var(--acidos); } .cB { fill: var(--redox); }
</style>

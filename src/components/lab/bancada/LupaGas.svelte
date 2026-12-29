<script lang="ts">
  // LupaGas.svelte — cem moléculas do topo do tubo: quantas são de água, conforme a temperatura.
  import { fmt } from '../../../lab/formato';
  import dados from '../../../data/lab/volume-molar-gas.json';
  import Regua from '../../visuais/Regua.svelte';
  let T = $state(20);
  const PV = dados.literatura.vapor_agua_kPa as Record<string, number>, P = 101.3;
  const n = $derived(Math.round((PV[T] / P) * 100));
  // posições fixas e espalhadas; as de água são sorteadas sempre na mesma ordem
  const acaso = (i: number) => { const s = Math.sin(i * 127.1) * 43758.5; return s - Math.floor(s); };
  const pos = Array.from({ length: 100 }, (_, i) => ({ x: 9 + ((i % 17) + 0.2 + acaso(i + 1) * 0.6) * 16.8, y: 9 + (Math.floor(i / 17) + 0.15 + acaso(i + 200) * 0.7) * 17.6, o: (i * 37) % 100 }));
</script>

<figure>
  <p><strong>Lupa: quem está no topo do tubo?</strong></p>
  <svg viewBox="0 0 300 122" role="img" aria-label={`A ${T} graus, ${n} de cada 100 moléculas são de água`}>
    {#each pos as p}
      {#if p.o < n}<g class="agua" transform={`translate(${p.x} ${p.y})`}><circle r="4.6" /><circle class="h" cx="-4" cy="3.4" r="2.4" /><circle class="h" cx="4" cy="3.4" r="2.4" /></g>
      {:else}<g class="h2" transform={`translate(${p.x} ${p.y}) rotate(${p.o * 3.6})`}><circle cx="-1.8" r="2.4" /><circle cx="1.8" r="2.4" /></g>{/if}
    {/each}
  </svg>
  <Regua valor={T} min={10} max={40} passo={10} marcas={[10, 20, 30, 40]} rotulo="Temperatura da água" falado={(v) => `${v} graus`} onmudou={(v) => (T = v)} />
  <figcaption class="legenda">{T} °C: {n} de cada 100 são de água ({fmt(PV[T], 2)} kPa). Quanto mais quente, mais vapor. Fora de escala.</figcaption>
</figure>

<style>
  figure { margin: 0; display: grid; grid-template-columns: minmax(0, 1fr); gap: var(--espaco-1); } figure p { margin: 0; }
  svg { display: block; width: 100%; max-width: 24rem; height: auto; background: var(--fundo); border-radius: 8px; }
  .h2 circle { fill: #e9a13b; } .agua circle { fill: #d0402f; } .agua .h { fill: #f2f4f7; stroke: #7d8791; stroke-width: 0.6; }
</style>

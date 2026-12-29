<script lang="ts">
  // Âncora: girar a energia até a onda chegar a zero na parede direita; só alguns valores servem.
  import '../figura-viva/estilo.css';
  import Alca from '../figura-viva/Alca.svelte';
  import { lim } from '../figura-viva/gesto';
  let { descricao }: { descricao: string } = $props();
  // q = kL/π: a onda sai do zero na esquerda e cabe quando q é inteiro
  let q = $state(0.55), achados = $state<number[]>([]);
  const n = $derived(Math.round(q)), cabe = $derived(Math.abs(q - n) < 0.001 && n > 0), fim = $derived(Math.sin(q * Math.PI));
  const XA = 40, XB = 228, Y = 120, ye = (v: number) => 292 - (v * v / 16.5) * 256;
  const pts = $derived(Array.from({ length: 121 }, (_, i) => `${XA + (i / 120) * (XB - XA)},${Y - 58 * Math.sin((i / 120) * q * Math.PI)}`).join(' '));
  const muda = (v: number) => { let k = lim(v, 0, 4.06); const r = Math.round(k); if (Math.abs(k - r) < 0.035) k = r; q = k; if (r > 0 && k === r && !achados.includes(r)) achados = [...achados, r]; };
</script>

<section role="group" class="bloco fv" data-area="estrutura" aria-label="A onda que cabe">
  <svg viewBox="0 0 360 320" class="cena-svg" role="group" aria-label={descricao}>
    <rect x="24" y="30" width="16" height="180" class="muro" /><rect x={XB} y="30" width="16" height="180" class="muro" class:ruim={!cabe && q > 0.02} /><path d={`M ${XA} ${Y} H ${XB}`} class="eixo" />
    <polyline points={pts} class="curva-e" class:boa={cabe} /><circle cx={XB} cy={Y - 58 * fim} r="6" class="ponta" class:boa={cabe} />{#if !cabe && q > 0.02}<path d={`M ${XB} ${Y - 58 * fim} V ${Y}`} class="falha" />{/if}
    {#if cabe}{#each Array.from({ length: n - 1 }) as _, i (i)}<circle cx={XA + ((i + 1) / n) * (XB - XA)} cy={Y} r="5" class="no" />{/each}<text x="134" y="240" text-anchor="middle" class="rot-b">n = {n}, {n - 1} {n === 2 ? 'nó' : 'nós'}</text>{:else}<text x="134" y="240" text-anchor="middle" class="rot">não cabe</text>{/if}
    <!-- energia -->
    <path d="M 286 24 V 292" class="eixo" /><text x="286" y="16" text-anchor="middle" class="rot">energia</text>{#each achados as a (a)}<path d={`M 270 ${ye(a)} H 316`} class="niv" /><text x="322" y={ye(a) + 5} class="rot-b">{a * a}E₁</text>{/each}<circle cx="286" cy={ye(q)} r="10" class="alca" />
    <Alca x={286} y={ye(q)} w={56} h={46} rotulo="Energia da partícula" min={0} max={165} valor={Math.round(q * q * 10)} texto={cabe ? `nível ${n}` : `${(q * q).toFixed(1).replace('.', ',')} vezes E1, não cabe`} cursor="ns-resize" aomover={(p) => muda(Math.sqrt(lim((292 - p.y) / 256, 0, 1) * 16.5))} aoseta={(d) => muda(q + d * 0.09)} />
  </svg>
  <p class="msg" role="status" aria-live="polite">
    {#if q < 0.02}Energia zero: onda nenhuma, partícula nenhuma. Ela não pode ficar parada numa caixa.
    {:else if achados.length >= 4}Quatro níveis: 1, 4, 9 e 16 vezes o primeiro. Os degraus vêm de uma exigência só: a onda tem de caber.
    {:else if cabe}Coube! Zero nas duas paredes. {achados.length === 1 ? 'Procure os próximos: estão igualmente espaçados?' : 'Cada onda nova tem um nó a mais.'}
    {:else}A onda bate na parede com altura {fim < 0 ? '−' : ''}{Math.abs(fim).toFixed(2).replace('.', ',')}, mas lá fora ela é zero: haveria um salto. Mude a energia até a ponta cair no zero.{/if}
  </p>
</section>

<style>
  .muro { fill: var(--texto-secundario); } .muro.ruim { fill: var(--erro); } .boa { stroke: var(--acidos); } .ponta { fill: var(--erro); } .ponta.boa { fill: var(--acidos); } .falha { stroke: var(--erro); stroke-width: 3; stroke-dasharray: 4 3; } .no { fill: var(--superficie); stroke: var(--texto); stroke-width: 2.2; } .niv { stroke: var(--acidos); stroke-width: 3.4; }
</style>

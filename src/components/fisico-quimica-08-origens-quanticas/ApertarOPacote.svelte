<script lang="ts">
  // Cena 5: apertar a posição alarga a velocidade; o produto não passa de um mínimo.
  import '../figura-viva/estilo.css';
  import Alca from '../figura-viva/Alca.svelte';
  import { lim } from '../figura-viva/gesto';
  import { dados, deltaV } from '../../lib/fisico-quimica-08-origens-quanticas';
  let { descricao }: { descricao: string } = $props();
  const A0 = dados.constantes.a0_pm;
  let dx = $state(400), min = $state(400), meta = $state(false);
  // tela: 1 unidade = 10 pm; velocidade: 1 unidade = 20 km/s
  const dv = $derived(deltaV(dx)), sx = $derived(dx / 10), sv = $derived(dv / 20);
  const g = (s: number, u: number) => Math.exp(-(u * u) / (4 * s * s));
  const X = Array.from({ length: 321 }, (_, i) => i - 160);
  const pac = $derived(X.map((u) => `${180 + u},${76 - 50 * g(sx, u) * Math.cos(u * 0.42)}`).join(' ')), env = $derived(X.map((u) => `${180 + u},${76 - 50 * g(sx, u) ** 1}`).join(' '));
  const vel = $derived(X.map((u) => `${180 + u},${246 - 74 * g(sv, u) ** 2}`).join(' '));
  const muda = (v: number) => { dx = lim(v, 40, 600); min = Math.min(min, dx); if (Math.abs(dx - 2 * A0) < 8) meta = true; };
  const kms = (v: number) => (v < 100 ? Math.round(v) : Math.round(v / 10) * 10);
</script>

<section role="group" class="bloco fv" data-area="estrutura" aria-label="Apertar o pacote de ondas">
  <svg viewBox="0 0 360 310" class="cena-svg" role="group" aria-label={descricao}>
    <text x="16" y="18" class="rot-b">onde está</text><text x="344" y="18" text-anchor="end" class="rot-b">Δx = {Math.round(dx)} pm</text>
    <path d="M 16 76 H 344" class="eixo" /><polyline points={env} class="env" /><polyline points={pac} class="curva-e" />
    <path d={`M ${180 - sx} 24 V 128 M ${180 + sx} 24 V 128`} class="parede" /><path d={`M ${180 + sx + 4} 76 l 12 -8 v 16 Z M ${180 - sx - 4} 76 l -12 -8 v 16 Z`} class="alca" />
    <Alca x={180 + sx + 12} y={76} w={46} h={104} rotulo="Parede direita: aperta ou solta a posição" min={40} max={600} valor={Math.round(dx)} texto={`incerteza de ${Math.round(dx)} picômetros na posição e de ${kms(dv)} quilômetros por segundo na velocidade`} cursor="ew-resize" aomover={(p) => muda((p.x - 12 - 180) * 10)} aoseta={(d) => muda(dx * (d > 0 ? 1.12 : 1 / 1.12))} />
    <text x="16" y="166" class="rot-b">que velocidade tem</text><text x="344" y="166" text-anchor="end" class="rot-b">Δv = {kms(dv)} km/s</text>
    <path d="M 16 246 H 344" class="eixo" /><path d={`M ${vel} L 340 246 L 20 246 Z`} class="vel" /><path d={`M ${180 - lim(sv, 0, 160)} 256 V 264 H ${180 + lim(sv, 0, 160)} V 256`} class="larg" />
    <text x="16" y="292" class="rot">esquerda, 3200 km/s</text><text x="344" y="292" text-anchor="end" class="rot">direita, 3200 km/s</text>
  </svg>
  <p class="msg" role="status" aria-live="polite">
    {#if dx < 60}Espremido em {Math.round(dx)} pm, o elétron pode ter qualquer velocidade até milhares de km/s. É por isso que ele não cai no núcleo: o aperto o agita.
    {:else if Math.abs(dx - 2 * A0) < 8}Dois raios de Bohr: o tamanho do átomo de hidrogênio. Só por caber ali, a velocidade fica incerta em uns 500 km/s. Aperte ainda mais.
    {:else if min < 390}Aperte de um lado, alarga do outro: Δx·Δp nunca fica abaixo de ħ/2. {meta ? '' : 'Chegue a 106 pm, o tamanho de um átomo de hidrogênio.'}
    {:else}Um elétron espalhado por {Math.round(dx)} pm. Aperte as paredes para saber melhor onde ele está e olhe o gráfico de baixo.{/if}
  </p>
</section>

<style>
  .env { fill: none; stroke: var(--texto-secundario); stroke-width: 1.2; stroke-dasharray: 4 4; } .parede { stroke: var(--texto); stroke-width: 3.4; } .vel { fill: var(--redox-suave); stroke: var(--redox); stroke-width: 2.2; } .larg { fill: none; stroke: var(--redox); stroke-width: 2.4; }
</style>

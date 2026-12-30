<script lang="ts">
  // Cena 6: H⁺ e BPG encaixam na hemoglobina do tecido, seguram a forma T e a curva anda para a direita.
  import '../figura-viva/estilo.css';
  import Peca from '../figura-viva/Peca.svelte';
  import Tetramero from './Tetramero.svelte';
  import { HB, OX, p50Efetivo, saturacaoHill } from '../../lib/bioquimica-02-estrutura-proteinas';
  import { correr } from '../figura-viva/animar';
  import { fmt } from '../fisico-quimica-01-gases-reais/grafico';
  let { descricao }: { descricao: string } = $props();
  const PH = [7.6, 7.4, 7.2], BPG = [0, 5, 8] as const;
  let ih = $state(0), ib = $state(0), visto = $state(p50Efetivo(7.6, 0));
  const pH = $derived(PH[ih]!), p50 = $derived(p50Efetivo(pH, BPG[ib]!)), P = OX.pO2_tecidos_kPa;
  $effect(() => { if (Math.abs(visto - p50) > 0.01) return correr((dt) => { const d = p50 - visto; visto = Math.abs(d) < 0.02 ? p50 : visto + d * Math.min(1, 3 * dt); }); });
  const th = $derived(saturacaoHill(P, visto, HB.nH)), solta = $derived(Math.round((1 - th) * 100)), cheios = $derived(Math.round(th * 4));
  const gx = (v: number) => 40 + (v / 14) * 226, gy = (v: number) => 216 - v * 190;
  const curva = (k: number) => Array.from({ length: 71 }, (_, i) => `${gx(i * 0.2)},${gy(saturacaoHill(i * 0.2, k, HB.nH))}`).join(' ');
</script>

<section role="group" class="bloco fv" data-area="acidos" aria-label="Ácido e BPG na hemoglobina">
  <div class="par">
    <svg viewBox="0 0 360 320" class="cena-svg" role="group" aria-label={descricao}>
      <Tetramero x={150} y={118} r={48} {cheios} aberta={1 - th} bpg={ib > 0} acido={ih * 2} />
      <!-- O₂ que foi para o tecido -->
      <text x="308" y="16" text-anchor="middle" class="rot">solto no tecido</text>{#each Array(Math.round(solta / 4)) as _, i (i)}<g style={`transform: translate(${274 + (i % 5) * 17}px, ${206 - Math.floor(i / 5) * 24}px)`}><circle cx="-3.500" r="4.500" class="o2" /><circle cx="3.500" r="4.500" class="o2" /></g>{/each}<path d="M 262 24 V 212 Q 262 220 270 220 H 346 Q 354 220 354 212 V 24" class="vidro-c" />
      <text x="308" y="238" text-anchor="middle" class="rot-b">{solta} de cada 100</text>
      {#if ih < 2}<text x="70" y="312" text-anchor="middle" class="rot">ácido</text><Peca casa={{ x: 70, y: 276 }} alvos={[{ id: 'h', x: 150, y: 118, nome: 'hemoglobina' }]} raio={90} rotulo="Íons H⁺ do tecido ativo" mostrarLugares={false} aoencaixar={() => ih++}>{#snippet children()}<circle r="19" class="prot" /><text y="5" text-anchor="middle" class="simb">H⁺</text>{/snippet}</Peca>{/if}
      {#if ib < 2}<text x="190" y="312" text-anchor="middle" class="rot">{ib ? 'mais BPG, como na altitude' : 'BPG'}</text><Peca casa={{ x: 190, y: 276 }} alvos={[{ id: 'b', x: 150, y: 118, nome: 'cavidade central' }]} raio={90} rotulo="BPG" mostrarLugares={false} aoencaixar={() => ib++}>{#snippet children()}<path d="M 0 -20 L 20 0 L 0 20 L -20 0 Z" class="bpg" /><text y="4" text-anchor="middle" class="bola-t cl">BPG</text>{/snippet}</Peca>{/if}
      <text x="8" y="16" class="rot-b">pH {fmt(pH, 1)}</text><text x="8" y="236" class="rot-b">BPG {BPG[ib]} mM</text>
    </svg>
    <svg viewBox="0 0 280 256" class="cena-svg grafico" role="img" aria-label={`Curva da hemoglobina com P50 de ${fmt(p50, 1)} quilopascals`}>
      <path d="M 40 18 V 216 H 270" class="eixo" /><text x="46" y="16" class="rot">lugares cheios (%)</text><text x="270" y="250" text-anchor="end" class="rot">pO₂ (kPa)</text>
      {#each [0, 50, 100] as v (v)}<text x="35" y={gy(v / 100) + 4} text-anchor="end" class="rot">{v}</text>{/each}{#each [0, 4, 8, 12] as v (v)}<text x={gx(v)} y="232" text-anchor="middle" class="rot">{v}</text>{/each}
      <path d={`M ${gx(P)} 26 V 216`} class="guia-c" />{#if ih || ib}<polyline points={curva(p50Efetivo(7.6, 0))} class="velha" />{/if}<polyline points={curva(visto)} class="hb" /><circle cx={gx(P)} cy={gy(th)} r="6.500" class="ponto" />
    </svg>
  </div>
  <p class="msg" role="status" aria-live="polite">
    {#if !ih && !ib}Hemoglobina sem BPG, em pH 7,6, parada no tecido: segura quase todo o O₂. Leve H⁺ e BPG até ela.
    {:else if ih && !ib}O H⁺ prende cargas entre as subunidades e favorece a forma T. A curva foi para a direita. Falta o BPG, que as hemácias sempre têm.
    {:else if !ih}O BPG, cheio de cargas negativas, encaixa na cavidade central, que só existe na forma T. Agora some o ácido.
    {:else if ih === 2 && ib === 2}Tecido ácido e sangue de altitude: a mesma pO₂ de 4 kPa, e a hemoglobina solta {solta} de cada 100 lugares. Quem mais precisa recebe mais.
    {:else}Os dois empurram no mesmo sentido, e P₅₀ está em {fmt(p50, 1)} kPa. Some mais um pouco.{/if}
  </p>
  <button type="button" class="recomecar" onclick={() => { ih = 0; ib = 0; }}>Recomeçar</button>
</section>

<style>
  .o2 { fill: var(--erro); } .prot { fill: var(--aviso-suave); stroke: var(--aviso); stroke-width: 2.4; } .bpg { fill: var(--redox); stroke: var(--superficie); stroke-width: 1.5; } .cl { fill: var(--superficie); }
  .hb { fill: none; stroke: var(--erro); stroke-width: 3; } .velha { fill: none; stroke: var(--texto-secundario); stroke-width: 1.8; stroke-dasharray: 4 4; }
</style>

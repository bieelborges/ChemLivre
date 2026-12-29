<script lang="ts">
  // Cena 4: heptano e DMA num tubo em banho. Pingar muda o total; aquecer aproxima as duas camadas até sumirem.
  import '../figura-viva/estilo.css';
  import Peca from '../figura-viva/Peca.svelte';
  import Alca from '../figura-viva/Alca.svelte';
  import { lim } from '../figura-viva/gesto';
  import { camadas, dados } from '../../lib/fisico-quimica-06-diagramas';
  let { descricao }: { descricao: string } = $props();

  const P = dados.dma_heptano.pontos;
  let dma = $state(4), hep = $state(8), T = $state(296), umaVez = $state(false);
  const z = $derived(dma / (dma + hep)), r = $derived(camadas(z, T));
  $effect(() => { if (T > 309.9) umaVez = true; });
  const alt = $derived(Math.min(170, 60 + (dma + hep) * 5)), y0 = $derived(226 - alt), yi = $derived(y0 + alt * r.cima);
  const cor = (x: number) => `color-mix(in srgb, var(--quimiometria) ${Math.round(x * 100)}%, var(--solidos-suave))`;
  const ty = (t: number) => 214 - ((t - 295) / 19) * 170;
  const gx = (x: number) => 34 + x * 172, gy = (t: number) => 176 - ((t - 294) / 20) * 152;
  const v = (n: number) => n.toFixed(2).replace('.', ',');
  const pingar = (q: string) => { if (dma + hep > 21) return; if (q === 'dma') dma += 2; else hep += 2; };
  function recomecar() { dma = 4; hep = 8; T = 296; umaVez = false; }
</script>

{#snippet contaGotas(c: string)}<path d="M -8 -30 Q -12 -44 0 -44 Q 12 -44 8 -30 Z" class="bulbo" /><path d="M -5 -30 H 5 V 8 L 0 20 L -5 8 Z" class="tubo-c" style={`fill:${c}`} />{/snippet}

<section role="group" class="bloco fv" data-area="solidos" aria-label="Duas camadas que viram uma">
  <div class="par">
    <svg viewBox="0 0 360 300" class="cena-svg" role="group" aria-label={descricao}>
      <path d="M 112 60 V 262 q 0 12 12 12 H 236 q 12 0 12 -12 V 60" class="vidro-c" /><path d="M 114 84 V 262 q 0 10 10 10 H 236 q 10 0 10 -10 V 84 Z" class="banho" style={`opacity:${0.25 + ((T - 294) / 20) * 0.6}`} />
      <path d="M 150 22 V 226 Q 150 256 180 256 Q 210 256 210 226 V 22" class="vidro-c fundo" />
      {#if r.fases === 1}<path d={`M 152 ${y0} H 208 V 226 Q 208 254 180 254 Q 152 254 152 226 Z`} style={`fill:${cor(z)}`} />
      {:else}<rect x="152" y={y0} width="56" height={yi - y0} style={`fill:${cor(r.a)}`} /><path d={`M 152 ${yi} H 208 V 226 Q 208 254 180 254 Q 152 254 152 226 Z`} style={`fill:${cor(r.b)}`} /><line x1="152" x2="208" y1={yi} y2={yi} class="lig" />{/if}
      <path d={`M 152 ${y0} H 208`} class="eixo" />
      <text x="104" y="286" class="rot">banho</text>
      {#if r.fases === 2}<text x="104" y={Math.max(130, (y0 + yi) / 2 + 4)} text-anchor="end" class="rot-b">{v(r.a)}</text><text x="104" y={Math.max(150, (yi + 250) / 2 + 4)} text-anchor="end" class="rot-b">{v(r.b)}</text>{:else}<text x="104" y={(y0 + 250) / 2} text-anchor="end" class="rot-b">{v(z)}</text>{/if}
      <!-- termômetro do banho -->
      <rect x="291" y="36" width="14" height="190" rx="7" class="vidro-c" /><rect x="294" y={ty(T)} width="8" height={224 - ty(T)} class="merc" /><path d={`M 308 ${ty(T)} l 12 -8 v 16 Z`} class="alca" /><text x="298" y="28" text-anchor="middle" class="rot-b">{T.toFixed(1).replace('.', ',')} K</text>
      <Alca x={314} y={ty(T)} rotulo="Temperatura do banho" min={295} max={314} valor={Math.round(T)} texto={`${T.toFixed(1)} kelvin`} cursor="ns-resize" aomover={(p) => (T = lim(295 + ((214 - p.y) / 170) * 19, 295, 314))} aoseta={(d) => (T = lim(T + d, 295, 314))} />
        <Peca casa={{ x: 26, y: 70 }} h={74} raio={70} alvos={[{ id: 'hep', x: 180, y: 12, nome: 'boca do tubo' }]} rotulo="Conta-gotas de heptano" aoencaixar={pingar}>{@render contaGotas(cor(0))}</Peca>
        <Peca casa={{ x: 74, y: 70 }} h={74} raio={70} alvos={[{ id: 'dma', x: 180, y: 12, nome: 'boca do tubo' }]} rotulo="Conta-gotas de DMA" aoencaixar={pingar}>{@render contaGotas(cor(1))}</Peca>
      
      <text x="26" y="108" text-anchor="middle" class="rot">heptano</text><text x="78" y="108" text-anchor="middle" class="rot">DMA</text>
    </svg>
    <svg viewBox="0 0 220 200" class="cena-svg grafico" role="img" aria-label={`Temperatura contra fração de DMA. ${r.fases === 2 ? 'Dentro da região de duas camadas.' : 'Fora da região de duas camadas.'}`}>
      <path d="M 34 14 V 180 H 212" class="eixo" /><polygon points={[...P.map((p) => `${gx(p[1])},${gy(p[0])}`), ...[...P].reverse().map((p) => `${gx(p[2])},${gy(p[0])}`)].join(' ')} class="domo" />
      <text x="4" y="12" class="rot">T / K</text><text x="42" y="34" class="rot">uma camada</text><text x={gx(0.5)} y="150" text-anchor="middle" class="rot">duas camadas</text>
      {#if r.fases === 2}<line x1={gx(r.a)} x2={gx(r.b)} y1={gy(T)} y2={gy(T)} class="lig" />{/if}<circle cx={gx(z)} cy={gy(T)} r="5" class="ponto" /><text x="34" y="196" class="rot">heptano</text><text x="212" y="196" text-anchor="end" class="rot">DMA</text>
    </svg>
  </div>
  <p class="msg" role="status" aria-live="polite">
    {#if r.fases === 2}Duas camadas, com {v(r.a)} de DMA em cima e {v(r.b)} embaixo. {umaVez ? 'Pingue mais de um líquido: as composições não mudam, só a altura das camadas.' : 'Aqueça o banho e veja as duas composições se aproximarem.'}
    {:else if T >= 310}Acima de 310 K, os dois se misturam em qualquer proporção. Esse topo é a temperatura crítica de solução. Esfrie de novo para ver a turvação voltar.
    {:else}Uma camada só: nesta temperatura, a mistura de {v(z)} está fora da região de duas fases. {z > 0.5 ? 'Pingue heptano ou esfrie.' : 'Pingue DMA ou esfrie.'}{/if}
  </p>
  <button type="button" class="recomecar" onclick={recomecar}>Recomeçar</button>
</section>

<style>
  .banho { fill: var(--erro-suave); } .fundo { fill: var(--superficie); } .merc { fill: var(--erro); } .domo { fill: var(--solidos-suave); stroke: var(--solidos); stroke-width: 1.8; }
  .bulbo { fill: var(--texto-secundario); } .tubo-c { stroke: var(--texto); stroke-width: 1.4; }
</style>

<script lang="ts">
  // Cena 3: dois H se aproximam; as nuvens se juntam e a bolinha desce a curva até 74 pm, onde puxar e empurrar empatam.
  import '../figura-viva/estilo.css';
  import Alca from '../figura-viva/Alca.svelte';
  import { lim } from '../figura-viva/gesto';
  import { dados, energiaH2 } from '../../lib/quimica-geral-06-ligacoes';
  let { descricao }: { descricao: string } = $props();

  const LONGE = 330, PERTO = 42, R0 = dados.h2.distancia_pm;
  let r = $state(LONGE), menor = $state(LONGE), fundo = $state(false);
  const X1 = 70, Y = 112, ESC = 0.78;
  const x2 = $derived(X1 + r * ESC);
  const E = $derived(energiaH2(r));
  const forca = $derived(-(energiaH2(r + 0.5) - energiaH2(r - 0.5))); // > 0 afasta
  const tam = $derived(lim(Math.abs(forca) * 3.4, 0, 40));
  const gx = (d: number) => 30 + ((d - 30) / 300) * 198, gy = (e: number) => 58 - e * 0.29;
  const curva = $derived.by(() => { const p: string[] = []; for (let d = menor; d <= LONGE; d += 2) p.push(`${p.length ? 'L' : 'M'} ${gx(d).toFixed(1)} ${gy(energiaH2(d)).toFixed(1)}`); return p.join(' '); });
  function mudar(v: number) { r = lim(v, PERTO, LONGE); if (Math.abs(r - R0) < 4) r = R0; menor = Math.min(menor, r); if (r === R0) fundo = true; }
  function recomecar() { r = LONGE; menor = LONGE; fundo = false; }
  const num = (e: number) => `${e < 0 ? '−' : e > 0 ? '+' : ''}${Math.abs(Math.round(e))}`;
</script>

<section role="group" class="bloco fv" data-area="estrutura" aria-label="Onde H e H param">
  <div class="par">
    <svg viewBox="0 0 370 220" class="cena-svg" role="group" aria-label={descricao}>
      <defs><radialGradient id="qg6-h"><stop offset="0" class="h0" /><stop offset="1" class="h1" /></radialGradient></defs>
      <circle cx={X1} cy={Y} r="58" fill="url(#qg6-h)" /><circle cx={x2} cy={Y} r="58" fill="url(#qg6-h)" />
      {#if r < 200}<ellipse cx={(X1 + x2) / 2} cy={Y} rx={lim(r * 0.32, 14, 34)} ry="24" class="entre" style={`opacity:${lim((200 - r) / 126, 0, 1) * 0.6}`} />{/if}
      {#each [X1, x2] as x, k (k)}<circle cx={x} cy={Y} r="9" class="nucleo" /><path d={`M ${x - 4} ${Y} h 8 M ${x} ${Y - 4} v 8`} class="mais" />{/each}
      <line x1={X1} y1={Y + 74} x2={x2} y2={Y + 74} class="eixo" /><path d={`M ${X1} ${Y + 68} v 12 M ${x2} ${Y + 68} v 12`} class="eixo" />
      <text x={(X1 + x2) / 2} y={Y + 94} text-anchor="middle" class="rot">{Math.round(r)} pm</text>
      {#if tam > 3}
        {@const s = forca > 0 ? 1 : -1}
        <path d={`M ${x2} ${Y - 66} h ${s * tam} m ${-s * 7} -5 l ${s * 7} 5 l ${-s * 7} 5`} class="forca" class:fora={s > 0} />
        <path d={`M ${X1} ${Y - 66} h ${-s * tam} m ${s * 7} -5 l ${-s * 7} 5 l ${s * 7} 5`} class="forca" class:fora={s > 0} />
      {/if}
      <text x="185" y="18" text-anchor="middle" class="rot-b">{r === R0 ? 'H₂: as forças empatam' : forca > 0.05 ? 'se empurram' : tam > 3 ? 'se puxam' : 'quase não se sentem'}</text>
      <Alca x={x2} y={Y} w={64} h={90} rotulo="Átomo de hidrogênio da direita" min={PERTO} max={LONGE} valor={Math.round(r)} texto={`${Math.round(r)} picômetros, ${num(E)} quilojoules por mol`} cursor="ew-resize"
        aomover={(p) => mudar((p.x - X1) / ESC)} aoseta={(d) => mudar(r + d * (r > 140 ? 20 : 8))} />
    </svg>
    <svg viewBox="0 0 240 220" class="cena-svg grafico" role="img" aria-label={`Energia: ${num(E)} kJ/mol a ${Math.round(r)} pm.`}>
      <path d="M 30 12 V 204" class="eixo" /><path d="M 30 58 H 232" class="eixo zero" /><text x="36" y="14" class="rot">energia</text><text x="232" y="210" text-anchor="end" class="rot">distância →</text>
      <path d={curva} class="curva-e" />
      {#if fundo}<path d={`M ${gx(R0)} 58 V 204`} class="eixo zero" /><text x={gx(R0)} y="51" text-anchor="middle" class="rot">74 pm</text>{/if}
      <circle cx={gx(r)} cy={gy(E)} r="7" class="ponto" />
      <text x={r > 200 ? 226 : gx(r) + 14} y={r > 200 ? gy(E) + 24 : gy(E) + 4} text-anchor={r > 200 ? 'end' : 'start'} class="rot-b">{num(E)} kJ/mol</text>
    </svg>
  </div>
  <p class="msg" role="status" aria-live="polite">
    {#if r === R0}Aqui a energia é a menor de todas. O par é dos dois núcleos ao mesmo tempo: isso é a ligação covalente. Para separá-los você precisa pagar tudo de volta.
    {:else if r < R0}Perto demais: núcleo empurra núcleo, e a energia dispara. Solte um pouco.
    {:else if r > 250}Aproxime o átomo da direita. Em que distância você acha que eles param?
    {:else}Cada núcleo já puxa o elétron do outro, e a energia desce. Continue até ela parar de descer.{/if}
  </p>
  <button type="button" class="recomecar" onclick={recomecar}>Recomeçar</button>
</section>

<style>
  .h0 { stop-color: var(--quimiometria); stop-opacity: 0.75; } .h1 { stop-color: var(--quimiometria); stop-opacity: 0; }
  .entre { fill: var(--quimiometria); }
  .nucleo { fill: var(--erro); stroke: var(--superficie); stroke-width: 1.4; } .mais { stroke: var(--superficie); stroke-width: 1.6; }
  .forca { fill: none; stroke: var(--destaque); stroke-width: 2.6; } .forca.fora { stroke: var(--erro); }
  .zero { stroke-dasharray: 4 4; }
  .ponto { fill: var(--destaque); stroke: var(--superficie); stroke-width: 2; }
</style>

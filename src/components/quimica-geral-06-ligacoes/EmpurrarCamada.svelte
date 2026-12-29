<script lang="ts">
  // Cena 5: a mesma força em dois cristais. No metal a camada desliza e o mar de elétrons acompanha; no sal, cargas iguais se encontram e ele racha.
  import '../figura-viva/estilo.css';
  import Alca from '../figura-viva/Alca.svelte';
  import { lim, semMovimento } from '../figura-viva/gesto';
  import { animar } from '../figura-viva/animar';
  let { descricao }: { descricao: string } = $props();

  const P = 34; // um passo da rede
  let dm = $state(0), ds = $state(0), rachou = $state(false);
  let t = $state(0);
  $effect(() => (semMovimento() ? undefined : animar((dt) => (t += dt))));
  const mar = $derived(Array.from({ length: 26 }, (_, k) => ({ x: 22 + ((k * 0.7549 * 206 + t * (9 + (k % 5) * 3)) % 206), y: 50 + ((k * 0.5698 * 118) % 118) + Math.sin(t * 1.4 + k) * 4 })));
  const mover = (v: number) => lim(v, 0, 2 * P);
  // soltar no metal: a camada para no encaixe mais próximo
  const encaixar = () => (dm = Math.round(dm / P) * P);
  function empurrarSal(v: number) { if (rachou) return; ds = lim(v, 0, P); if (ds > P * 0.62) { ds = P; rachou = true; } }
  const voltarSal = () => { if (!rachou) ds = 0; };
  function recomecar() { dm = 0; ds = 0; rachou = false; }
  const LIN = [0, 1, 2, 3];
</script>

<section role="group" class="bloco fv" data-area="solidos" aria-label="Empurrar uma camada">
  <div class="dois">
    <svg viewBox="0 0 240 216" class="cena-svg" role="group" aria-label={descricao}>
      <text x="8" y="16" class="rot-b">metal</text>
      <rect x="14" y="36" width="222" height="146" rx="18" class="mar" />
      {#each mar as e, k (k)}<circle cx={e.x} cy={e.y} r="2.8" class="eletron" />{/each}
      {#each LIN as l (l)}{#each [0, 1, 2, 3] as c (c)}
        {@const x = 40 + c * P + (l < 2 ? dm : 0)}
        <circle cx={x} cy={56 + l * P} r="13" class="cation" /><text {x} y={60 + l * P} text-anchor="middle" class="sinal">+</text>
      {/each}{/each}
      <path d={`M ${2 + dm * 0.9} 73 h 16 m -7 -6 l 7 6 l -7 6`} class="forca" />
      <Alca x={90 + dm} y={73} w={150} h={70} rotulo="Camada de cima do metal" min={0} max={2} valor={Math.round((dm / P) * 10) / 10} texto={`deslocada ${(dm / P).toFixed(1).replace('.', ',')} passo`} cursor="ew-resize" aomover={(p) => (dm = mover(p.x - 90))} aoseta={(d) => (dm = mover(dm + d * P))} aosoltar={encaixar} />
    </svg>
    <svg viewBox="0 0 240 216" class="cena-svg" role="group" aria-label="Cristal de sal, com íons positivos e negativos alternados">
      <text x="8" y="16" class="rot-b">sal</text>
      <g class="cima" style={`transform: translate(${ds}px, ${rachou ? -16 : 0}px)`}>
        {#each [0, 1] as l (l)}{#each [0, 1, 2, 3] as c (c)}{@render ion(c, l)}{/each}{/each}
      </g>
      {#each [2, 3] as l (l)}{#each [0, 1, 2, 3] as c (c)}{@render ion(c, l)}{/each}{/each}
      {#if rachou}<path d="M 22 101 l 22 -5 l 24 8 l 26 -7 l 26 8 l 24 -7 l 30 6" class="fenda" />{/if}
      {#if !rachou}<path d={`M ${2 + ds * 0.9} 73 h 16 m -7 -6 l 7 6 l -7 6`} class="forca" />{/if}
      <Alca x={90 + ds} y={rachou ? 57 : 73} w={150} h={70} rotulo="Camada de cima do sal" min={0} max={1} valor={Math.round((ds / P) * 10) / 10} texto={rachou ? 'rachou' : `deslocada ${(ds / P).toFixed(1).replace('.', ',')} passo`} cursor="ew-resize" aomover={(p) => empurrarSal(p.x - 90)} aoseta={(d) => { if (d > 0) empurrarSal(ds + P * 0.7); }} aosoltar={voltarSal} />
    </svg>
  </div>
  {#snippet ion(c: number, l: number)}
    {@const pos = (c + l) % 2 === 0}
    <circle cx={40 + c * P} cy={56 + l * P} r={pos ? 11 : 16.5} class={pos ? 'cation' : 'anion'} /><text x={40 + c * P} y={60 + l * P} text-anchor="middle" class="sinal" class:neg={!pos}>{pos ? '+' : '−'}</text>
  {/snippet}
  <p class="msg" role="status" aria-live="polite">
    {#if rachou && dm >= P}Mesma força, dois finais. No metal, os elétrons livres continuam entre os íons e a camada só muda de lugar. No sal, um passo pôs positivo diante de positivo, e as camadas se repeliram.
    {:else if rachou}O sal rachou: um passo bastou para pôr cargas iguais frente a frente. Agora empurre o metal.
    {:else if dm >= P}O metal deslizou e continuou inteiro: os elétrons livres acompanham os íons. Agora empurre o sal.
    {:else}Empurre a camada de cima de cada cristal. Antes, aposte: qual dos dois racha?{/if}
  </p>
  <button type="button" class="recomecar" onclick={recomecar}>Recomeçar</button>
</section>

<style>
  .dois { display: grid; grid-template-columns: 1fr 1fr; gap: var(--espaco-4); }
  @media (max-width: 520px) { .dois { grid-template-columns: 1fr; } .dois .cena-svg { max-width: 19rem; } }
  .mar { fill: var(--quimiometria-suave); stroke: var(--quimiometria); stroke-width: 1.2; }
  .eletron { fill: var(--quimiometria); }
  .cation { fill: var(--erro-suave); stroke: var(--erro); stroke-width: 1.6; }
  .anion { fill: var(--acidos-suave); stroke: var(--acidos); stroke-width: 1.6; }
  .sinal { font-size: 14px; font-weight: 700; fill: var(--erro); pointer-events: none; } .sinal.neg { fill: var(--acidos); }
  .forca { fill: none; stroke: var(--destaque); stroke-width: 2.6; }
  .fenda { fill: none; stroke: var(--erro); stroke-width: 2.4; }
  .cima { transition: transform 0.25s ease-out; }
  @media (prefers-reduced-motion: reduce) { .cima { transition: none; } }
</style>

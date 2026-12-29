<script lang="ts">
  // Cena 3: Laplace. Duas bolhas ligadas por um tubo; o volume total se conserva e o gás vai da maior pressão para a menor.
  import '../figura-viva/estilo.css';
  import Alca from '../figura-viva/Alca.svelte';
  import { correr } from '../figura-viva/animar';
  import { lim } from '../figura-viva/gesto';
  let { descricao }: { descricao: string } = $props();
  const RB = 40; let ini = $state(24), r = $state(24), d = $state(RB), abriu = $state(false), fim = $state(false);
  const V = $derived(ini ** 3 + RB ** 3), p = $derived([RB / r, RB / d]), igual = $derived(ini === RB);
  $effect(() => { if (abriu && !fim) return correr((dt) => {
    if (igual) { fim = true; return; }
    let a = r; for (let i = 0; i < 20; i++) { a = lim(a - (dt / 20) * 520 * (RB / a - RB / Math.cbrt(Math.max(1, V - a ** 3))) / a, 8, Math.cbrt(V - 512)); }
    r = a; d = Math.cbrt(Math.max(1, V - a ** 3)); if (a <= 8.01 || d <= 8.01) fim = true; }); });
  const muda = (v: number) => { if (!abriu) { ini = lim(Math.round(v), 18, 54); r = ini; } };
  const X1 = 92, X2 = 262, base = 132;
</script>

<section role="group" class="bloco fv" data-area="estrutura" aria-label="Duas bolhas, um tubo">
  <svg viewBox="0 0 360 300" class="cena-svg" role="group" aria-label={descricao}>
    <path d={`M ${X1} ${base} V 170 H ${X2} V ${base}`} class="tubo" /><path d={`M ${X1} ${base} V 170 H ${X2} V ${base}`} class="oco" /><circle cx={X1} cy={base - r} {r} class="bolha" /><circle cx={X2} cy={base - d} r={d} class="bolha" />
    {#if abriu && !fim}<path d={ini < RB ? 'M 128 170 h 24 l -8 -6 m 8 6 l -8 6 M 204 170 h 24 l -8 -6 m 8 6 l -8 6' : 'M 152 170 h -24 l 8 -6 m -8 6 l 8 6 M 228 170 h -24 l 8 -6 m -8 6 l 8 6'} class="flu" />{/if}
    <!-- svelte-ignore a11y_click_events_have_key_events -->
    <g role="button" tabindex="0" class="toque" aria-label={abriu ? 'Válvula aberta' : 'Abrir a válvula'} onclick={() => (abriu = true)} onkeydown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); abriu = true; } }}><rect x="152" y="144" width="50" height="52" fill="transparent" /><circle cx="177" cy="170" r="15" class="valv" /><path d={abriu ? 'M 163 170 H 191' : 'M 177 156 V 184'} class="reg" /></g>
    {#each [X1, X2] as x, i (x)}<rect x={x - 50} y="222" width="100" height="14" rx="7" class="trilha" /><rect x={x - 50} y="222" width={Math.min(100, 22 * p[i])} height="14" rx="7" class="pres" /><text {x} y="256" text-anchor="middle" class="rot">pressão extra: {p[i].toFixed(1).replace('.', ',')}</text>{/each}
    {#if !abriu}<circle cx={X1 - r * 0.8} cy={base - r * 1.6} r="9" class="pega" /><Alca x={X1 - r * 0.8} y={base - r * 1.6} rotulo="Tamanho da bolha da esquerda" min={18} max={54} valor={ini} texto={ini < RB ? 'menor que a outra' : ini > RB ? 'maior que a outra' : 'igual à outra'} cursor="nwse-resize" aomover={(q) => muda((base - q.y) / 1.6)} aoseta={(k) => muda(ini + k * 4)} />{/if}
  </svg>
  <p class="msg" role="status" aria-live="polite">
    {#if fim && igual}Empate: pressões iguais, nada anda. Mas bastaria um sopro para desequilibrar.
    {:else if fim}A pequena se esvaziou na grande. Curva mais fechada, pressão maior: o gás foge de lá.
    {:else if abriu}O gás corre da bolha {ini < RB ? 'da esquerda para a da direita' : 'da direita para a da esquerda'}…
    {:else if ini !== 24}Bolha da esquerda {ini < RB ? `menor: pressão extra ${(RB / ini).toFixed(1).replace('.', ',')} vez a da outra` : ini > RB ? 'maior: pressão extra menor que a da outra' : 'igual à outra'}. Aposte e abra a válvula.
    {:else}Abrindo a válvula, as bolhas ficam iguais, a grande enche a pequena ou o contrário? Aposte, mude o tamanho se quiser e toque na válvula.{/if}
  </p>
  {#if fim}<button type="button" class="recomecar" onclick={() => { abriu = false; fim = false; ini = 24; r = 24; d = RB; }}>Recomeçar</button>{/if}
</section>

<style>
  .tubo { fill: none; stroke: var(--texto-secundario); stroke-width: 18; stroke-linejoin: round; } .oco { fill: none; stroke: var(--superficie); stroke-width: 13; stroke-linejoin: round; } .bolha { fill: var(--destaque-suave); stroke: var(--destaque); stroke-width: 2.6; fill-opacity: 0.6; } .flu { fill: none; stroke: var(--acidos); stroke-width: 3; } .valv { fill: var(--aviso-suave); stroke: var(--aviso); stroke-width: 2.6; } .reg { stroke: var(--aviso); stroke-width: 5; stroke-linecap: round; } .trilha { fill: var(--superficie); stroke: var(--borda); } .pres { fill: var(--erro); } .pega { fill: var(--destaque); }
</style>

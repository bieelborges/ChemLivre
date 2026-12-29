<script lang="ts">
  // Cena 3: a seringa de N₂O₄ ⇌ 2 NO₂. Ao apertar, a cor sobe na hora (volume menor) e depois recua (o equilíbrio se refaz).
  import '../figura-viva/estilo.css';
  import Alca from '../figura-viva/Alca.svelte';
  import Peca from '../figura-viva/Peca.svelte';
  import { lim, semMovimento } from '../figura-viva/gesto';
  import { animar } from '../figura-viva/animar';
  import { alfa } from '../../lib/fisico-quimica-07-equilibrio';
  let { descricao }: { descricao: string } = $props();

  const L0 = 220, X0 = 60; // comprimento do gás com c = 0,5 bar
  let L = $state(L0), a = $state(alfa(0.5)), ar = $state(0), fotos = $state<number[]>([0.5 * 2 * alfa(0.5)]), relaxa = $state(false), ultimo = $state<'' | 'apertou' | 'soltou' | 'ar'>(''), base = L0;
  const c = $derived((0.5 * L0) / L), cor = (no2: number) => lim(no2 / 1.5, 0, 1) * 0.92 + 0.05, no2 = $derived(2 * a * c);
  const N = 12, partidas = $derived(Math.round(a * N));
  function largar() {
    if (Math.abs(L - base) < 4) return;
    ultimo = L < base ? 'apertou' : 'soltou'; fotos = [fotos.at(-1)!, no2]; base = L; relaxa = true;
  }
  $effect(() => { if (!relaxa) return; const fim = alfa(c); const acabou = () => { a = fim; relaxa = false; fotos = [fotos[0], fotos[1], 2 * fim * c]; }; if (semMovimento()) { acabou(); return; } let t = 0; return animar((dt) => { t += dt; if (t < 0.9) return; a += (fim - a) * Math.min(1, dt * 2.2); if (Math.abs(fim - a) < 0.004) acabou(); }); });
  const jit = (k: number, q: number) => Math.abs((Math.sin(k * 12.9898 + q * 78.233) * 43758.5453) % 1);
  const px = (k: number, q: number) => X0 + 12 + jit(k, q) * (L - 26), py = (k: number, q: number) => 62 + jit(k, q + 5) * 72;
  const pc = (n: number) => Math.round(n * 100);
  function por() { ar = 1; ultimo = 'ar'; }
  const recomecar = () => { L = L0; base = L0; a = alfa(0.5); ar = 0; relaxa = false; ultimo = ''; fotos = [2 * 0.5 * a]; };
</script>

<section role="group" class="bloco fv" data-area="solidos" aria-label="A seringa de dióxido de nitrogênio">
  <svg viewBox="0 0 360 300" class="cena-svg" role="group" aria-label={descricao}>
    <path d="M 296 50 H 60 V 90 H 40 V 106 H 60 V 146 H 296" class="vidro-c" /><rect x={X0 + 1} y="52" width={L} height="92" fill="#a4501c" opacity={cor(no2)} />
    <rect x={X0 + L} y="51" width="12" height="94" rx="3" class="emb" /><rect x={X0 + L + 12} y="92" width="54" height="12" class="haste" /><path d={`M ${X0 + L + 66} 76 v 44`} class="cabo" />
    {#each Array(N) as _, k (k)}{#if k < partidas}<circle cx={px(k, 1)} cy={py(k, 1)} r="5" class="no2" /><circle cx={px(k, 2)} cy={py(k, 2)} r="5" class="no2" />{:else}<g transform={`translate(${px(k, 1)} ${py(k, 1)}) rotate(${k * 47})`}><circle cx="-4.6" r="5" class="n2o4" /><circle cx="4.6" r="5" class="n2o4" /></g>{/if}{/each}
    {#if ar}{#each Array(8) as _, k (k)}<circle cx={px(k, 3)} cy={py(k, 3)} r="4.4" class="arg" />{/each}{/if}
    <g transform="translate(60 26)"><circle r="5" class="no2" /><text x="10" y="5" class="rot">NO₂, castanho</text><circle cx="126" r="5" class="n2o4" /><circle cx="135" r="5" class="n2o4" /><text x="146" y="5" class="rot">N₂O₄, incolor</text></g>
    <!-- três cores guardadas -->
    {#each ['antes', 'na hora', 'depois'] as n, k (n)}<rect x={30 + k * 72} y="182" width="60" height="44" rx="6" class="amostra" />{#if fotos[k] !== undefined}<rect x={30 + k * 72} y="182" width="60" height="44" rx="6" fill="#a4501c" opacity={cor(fotos[k])} />{/if}<text x={60 + k * 72} y="244" text-anchor="middle" class="rot">{n}</text>{/each}
    <text x="30" y="280" class="rot-b">partidas: {pc(a)}%</text><text x="246" y="280" text-anchor="end" class="rot-b">K = 0,15</text>
    <Alca x={X0 + L + 42} y={98} w={64} h={60} rotulo="Êmbolo da seringa" min={50} max={L0} valor={Math.round(L)} texto={`volume ${Math.round((L / L0) * 100)} por cento`} cursor="ew-resize" aomover={(p) => { if (!relaxa) L = lim(p.x - X0 - 42, 50, L0); }} aoseta={(d) => { if (!relaxa) L = lim(L + d * 30, 50, L0); }} aosoltar={largar} />
    {#if !ar}<Peca casa={{ x: 304, y: 204 }} raio={70} alvos={[{ id: 'ar', x: 44, y: 98, nome: 'bico da seringa' }, { id: 'ar', x: X0 + L / 2, y: 98, nome: 'dentro da seringa' }].slice(0, 1)} rotulo="Argônio" aoencaixar={por}><circle r="20" class="bol" />{#each [[-7, -5], [6, -6], [-4, 7], [8, 5]] as [x, y] (x)}<circle cx={x} cy={y} r="4.4" class="arg" />{/each}</Peca><text x="304" y="244" text-anchor="middle" class="rot">argônio</text>{/if}
  </svg>
  <p class="msg" role="status" aria-live="polite">
    {#if relaxa}{ultimo === 'apertou' ? 'Na hora: mais escuro, só porque o NO₂ ficou espremido.' : 'Na hora: mais claro, porque o NO₂ se espalhou.'} Espere…
    {:else if ultimo === 'apertou'}Depois clareou um pouco: moléculas de NO₂ se juntaram em N₂O₄, e a mistura ocupa menos lugar. Partidas agora: {pc(a)}%. K não mudou. {ar ? '' : 'Injete argônio e veja.'}
    {:else if ultimo === 'soltou'}Depois escureceu um pouco: com mais espaço, mais N₂O₄ se parte em dois. Partidas: {pc(a)}%.
    {:else if ultimo === 'ar'}Nada mudou. O argônio aumenta a pressão total, mas o espaço de cada NO₂ é o mesmo, e as pressões parciais também.
    {:else}Uma seringa com NO₂ e N₂O₄ em equilíbrio. Se você apertar o êmbolo de uma vez, o gás fica mais escuro, mais claro, ou uma coisa e depois a outra? Aperte e solte.{/if}
  </p>
  {#if ultimo}<button type="button" class="recomecar" onclick={recomecar}>Recomeçar</button>{/if}
</section>

<style>
  .emb { fill: var(--texto); } .haste { fill: var(--texto-secundario); } .cabo { stroke: var(--texto); stroke-width: 7; stroke-linecap: round; } .no2 { fill: #a4501c; stroke: var(--superficie); } .n2o4 { fill: var(--superficie); stroke: var(--texto); stroke-width: 1.2; } .arg { fill: var(--quimiometria); stroke: var(--superficie); }
  .amostra { fill: var(--superficie); stroke: var(--borda); } .bol { fill: var(--quimiometria-suave); stroke: var(--quimiometria); }
</style>

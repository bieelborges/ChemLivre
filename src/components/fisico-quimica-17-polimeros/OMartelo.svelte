<script lang="ts">
  // Cena 5: transição vítrea. Escolher a temperatura e bater em três objetos.
  import '../figura-viva/estilo.css';
  import Alca from '../figura-viva/Alca.svelte';
  import { animar } from '../figura-viva/animar';
  import { lim } from '../figura-viva/gesto';
  import { dados } from '../../lib/fisico-quimica-17-polimeros';
  let { descricao }: { descricao: string } = $props();
  const I = dados.vitrea.itens, X = [66, 180, 294], XT = (t: number) => 50 + ((t + 40) / 180) * 260;
  let T = $state(25), res = $state<Record<string, string>>({}), ult = $state(-1), viu = $state<string[]>([]), f = $state(0);
  $effect(() => animar((dt) => { f += dt * 5; }));
  const g = (t: number) => String(t).replace('-', '−');
  const mole = (i: number) => T > I[i].tg;
  const muda = (t: number) => { T = lim(Math.round(t), -40, 140); res = {}; ult = -1; };
  function bate(i: number) { const s = mole(i) ? 'mole' : 'quebra'; res = { ...res, [I[i].id]: s }; ult = i; const k = I[i].id + s; if (!viu.includes(k)) viu = [...viu, k]; }
  const cad = (i: number, l: number) => Array.from({ length: 9 }, (_, j) => `${-32 + j * 8},${(j % 2 ? 4 : -4) + (mole(i) ? 5 * Math.sin(f * (1 + l * 0.2) + j * 1.7 + l * 2) : 0)}`).join(' ');
</script>

<section role="group" class="bloco fv" data-area="estrutura" aria-label="O martelo">
  <svg viewBox="0 0 360 306" class="cena-svg" role="group" aria-label={descricao}>
    {#each I as it, i (it.id)}{@const r = res[it.id]}<!-- svelte-ignore a11y_click_events_have_key_events -->
      <g role="button" tabindex="0" class="toque" aria-label={`Bater: ${it.nome}`} onclick={() => bate(i)} onkeydown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); bate(i); } }}><rect x={X[i] - 54} y="8" width="108" height="194" fill="transparent" /><g transform={`translate(${X[i]} 60)`}>{#if r === 'quebra'}<path d="M -34 26 l 8 -40 l 14 10 l -4 30 Z M -8 26 l 4 -28 l 18 -12 l 2 40 Z M 22 26 l 0 -34 l 12 6 l 2 28 Z" class={'ob o' + i} /><path d="M -14 -26 l -8 -10 M 4 -30 V -44 M 22 -24 l 9 -9" class="est" />{:else}<path d={i === 0 ? `M -34 -20 H 34 L 26 26 H -26 Z M -38 -20 H 38` : i === 1 ? 'M -7 -38 H 7 V -28 Q 20 -20 20 -8 V 26 H -20 V -8 Q -20 -20 -7 -28 Z' : 'M -34 -26 H 34 V 26 H -34 Z'} class={'ob o' + i} transform={r === 'mole' ? 'skewX(-14) scale(1.08 0.8) translate(0 6)' : ''} />{/if}</g><circle cx={X[i]} cy="142" r="42" class="lupa" class:mo={mole(i)} />{#each [0, 1, 2] as l (l)}<polyline points={cad(i, l)} transform={`translate(${X[i]} ${122 + l * 20})`} class="cd" />{/each}</g><text x={X[i]} y="204" text-anchor="middle" class="rot">{['polipropileno', 'PET', 'acrílico'][i]}</text>{/each}
    <path d="M 50 248 H 310" class="trilho" /><path d={`M 50 248 H ${XT(T)}`} class="trilho ch" />{#each [[-18, 'congelador'], [25, 'sala'], [100, 'fervura']] as [t, n] (n)}<path d={`M ${XT(t as number)} 238 v 20`} class="eixo" /><text x={XT(t as number)} y="280" text-anchor="middle" class="rot">{n}</text>{/each}<circle cx={XT(T)} cy="248" r="12" class="pega" /><text x={XT(T)} y="230" text-anchor="middle" class="rot-b">{g(T)} °C</text>
    <Alca x={XT(T)} y={248} rotulo="Temperatura" min={-40} max={140} valor={T} texto={`${T} graus Celsius`} cursor="ew-resize" aomover={(p) => muda(((p.x - 50) / 260) * 180 - 40)} aoseta={(d) => muda(T + d * 10)} />
  </svg>
  <p class="msg" role="status" aria-live="polite">
    {#if viu.length === 6}Todos quebram no frio e cedem no quente. Só muda a temperatura da virada: cerca de {g(I[0].tg)} °C, {I[1].tg} °C e {I[2].tg} °C.
    {:else if ult >= 0 && res[I[ult].id] === 'quebra'}Trincou: a {g(T)} °C, as cadeias do {['polipropileno', 'PET', 'acrílico'][ult]} estão presas, como num vidro.
    {:else if ult >= 0}Amassou sem quebrar: a {g(T)} °C, as cadeias do {['polipropileno', 'PET', 'acrílico'][ult]} se mexem e absorvem o golpe.
    {:else if viu.length}{g(T)} °C. Olhe nas lentes quais cadeias se mexem e bata de novo.
    {:else}{T === 25 ? 'Três plásticos na sala.' : `Três plásticos a ${g(T)} °C.`} Nas lentes, suas cadeias. Qual quebra com uma martelada? Toque para bater e depois mude a temperatura.{/if}
  </p>
</section>

<style>
  .ob { stroke-width: 2.6; stroke-linejoin: round; } .o0 { fill: var(--destaque-suave); stroke: var(--destaque); } .o1 { fill: var(--acidos-suave); stroke: var(--acidos); } .o2 { fill: var(--redox-suave); stroke: var(--redox); } .est { stroke: var(--aviso); stroke-width: 3; } .lupa { fill: var(--superficie); stroke: var(--texto-secundario); stroke-width: 2.4; } .lupa.mo { stroke: var(--erro); } .cd { fill: none; stroke: var(--texto); stroke-width: 2.4; } .trilho { stroke: var(--borda); stroke-width: 7; stroke-linecap: round; } .trilho.ch { stroke: var(--erro); } .pega { fill: var(--destaque); }
</style>

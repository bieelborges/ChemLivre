<script lang="ts">
  // LupaCalorimetria.svelte — dez OH⁻ e onze H⁺ do copo: os pares viram água, os outros íons só assistem, e as moléculas em volta se agitam mais com a temperatura.
  import { fmt } from '../../../lab/formato';
  import { ACIDOS, SIM, type BancadaCalorimetria } from '../../../lab/motor/calorimetria.svelte';
  let { b }: { b: BancadaCalorimetria } = $props();
  const tipo = $derived(b.noCopo);
  const comBase = $derived(b.porcao === 'naoh' || (tipo !== null && tipo !== 'agua'));
  const acido = $derived(tipo && tipo !== 'agua' ? ACIDOS.find((a) => a.id === tipo)! : null);
  const pontos = $derived(b.noCopo ? b.curvaVisivel : []);
  const T = $derived(pontos.length ? pontos.at(-1)!.T : SIM.T_sala_C);
  const seg = $derived(pontos.length ? pontos.at(-1)!.t - SIM.mistura_s : -1);
  /** pares que já viraram água: a reação é quase instantânea; aqui ela leva 30 s para dar para ver */
  const feitos = $derived(acido ? Math.round(10 * Math.min(1, Math.max(0, seg / 30))) : 0);
  const entrou = $derived(!!acido && seg >= 0);
  const dur = $derived(`${Math.max(0.25, 1.3 - (T - SIM.T_sala_C) * 0.11).toFixed(2)}s`);
  const casa = (k: number) => ({ x: 26 + (k % 6) * 48, y: 22 + Math.floor(k / 6) * 34 });
  const fundo = Array.from({ length: 26 }, (_, k) => ({ x: 10 + ((k * 73) % 274), y: 8 + ((k * 47) % 118), d: (k % 5) * -0.17 }));
</script>

<div class="lupa-c">
  <p><strong>Lupa: dentro do copo</strong>{' · '}{fmt(T, 1)} °C</p>
  <svg viewBox="0 0 292 134" role="img" aria-label={acido ? `${feitos} de 10 íons hidróxido já formaram água; sódio e ${acido.sal} não reagem` : comBase ? 'Íons sódio e hidróxido na água' : 'Só moléculas de água'}>
    {#each fundo as m}<circle class="agua" cx={m.x} cy={m.y} r="3" style:animation-duration={dur} style:animation-delay={`${m.d}s`} />{/each}
    {#if comBase}
      {#each { length: 10 } as _, k}
        {@const p = casa(k)}
        {#if k < feitos}
          <g class="nova"><circle cx={p.x} cy={p.y} r="12" /><text x={p.x} y={p.y + 4}>H₂O</text></g>
        {:else}
          <g class="oh"><circle cx={p.x - (entrou ? 9 : 0)} cy={p.y} r="11" /><text x={p.x - (entrou ? 9 : 0)} y={p.y + 4}>OH⁻</text></g>
          {#if entrou}<g class="h"><circle cx={p.x + 12} cy={p.y} r="8" /><text x={p.x + 12} y={p.y + 4}>H⁺</text></g>{/if}
        {/if}
      {/each}
      {#if entrou}<g class="h"><circle cx={casa(10).x} cy={casa(10).y} r="8" /><text x={casa(10).x} y={casa(10).y + 4}>H⁺</text></g>{/if}
      <g class="calmo"><circle cx="30" cy="110" r="12" /><text x="30" y="114">Na⁺</text></g>
      <text class="vezes" x="46" y="114">×10</text>
      {#if entrou && acido}<g class="calmo"><rect x="118" y="99" width={acido.id === 'hac' ? 58 : 38} height="22" rx="11" /><text x={acido.id === 'hac' ? 147 : 137} y="114">{acido.sal}</text></g><text class="vezes" x={acido.id === 'hac' ? 180 : 160} y="114">×11</text>{/if}
    {/if}
  </svg>
  <p class="legenda">
    {#if acido && seg >= 0}{feitos} H₂O novas. Na⁺ e {acido.sal} só assistem, e sobra 1 H⁺ do ácido em excesso{acido.id === 'hac' ? ', que na verdade fica preso ao acetato' : ''}. A energia sai como agitação da água em volta.
    {:else if comBase}Na⁺ e OH⁻ já separados, esperando o ácido.
    {:else}Só água: nada reage, a energia só se reparte entre as moléculas e o copo.{/if}
    Desenho fora de escala.
  </p>
</div>

<style>
  .lupa-c { display: grid; gap: var(--espaco-1); }
  .lupa-c p { margin: 0; }
  svg { display: block; width: 100%; height: auto; }
  text { fill: var(--texto); font-family: var(--fonte-texto); font-size: 10px; text-anchor: middle; }
  text.vezes { text-anchor: start; font-size: 11px; }
  .agua { fill: var(--destaque); opacity: 0.35; animation: tremer 1s ease-in-out infinite alternate; }
  .oh circle { fill: var(--destaque-suave); stroke: var(--destaque); }
  .h circle { fill: var(--erro-suave); stroke: var(--erro); }
  .nova circle { fill: var(--superficie); stroke: var(--destaque); stroke-width: 2.4; }
  .calmo circle, .calmo rect { fill: var(--fundo); stroke: var(--texto-secundario); }
  @keyframes tremer { from { transform: translate(-3px, 2px); } to { transform: translate(3px, -2px); } }
  @media (prefers-reduced-motion: reduce) { .agua { animation: none; } }
</style>

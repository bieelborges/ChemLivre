<script lang="ts">
  // LupaBradford.svelte — dentro da cubeta em foco: corante solto (castanho) e corante preso à proteína (azul).
  import { fmt } from '../../../lab/formato';
  import { desenvolvida, fracaoAzul } from '../../../lab/modelos/bradford';
  import { SIM, type Cubeta } from '../../../lab/motor/dosagem-de-proteinas.svelte';
  let { cubeta }: { cubeta: Cubeta | null } = $props();
  const N = SIM.corantes_lupa;
  const presos = $derived(cubeta && cubeta.minutos !== null ? Math.round(N * fracaoAzul(cubeta.c) * desenvolvida(cubeta.minutos)) : 0);
  // três cadeias enroladas, com seis lugares de arginina cada
  const cadeia = (k: number) => Array.from({ length: 6 }, (_, i) => ({ x: 52 + k * 94 + 30 * Math.cos(i * 1.05 + k), y: 58 + 24 * Math.sin(i * 1.05 + k) }));
  const lugares = [0, 1, 2].flatMap(cadeia);
  const ordem = lugares.map((_, i) => lugares[(i * 7) % N]);
  const fio = (k: number) => { const p = cadeia(k); return `M${p.map((q) => `${q.x.toFixed(1)},${q.y.toFixed(1)}`).join(' L')} Q${52 + k * 94},58 ${(p[0].x + 6).toFixed(1)},${(p[0].y + 8).toFixed(1)}`; };
  const soltos = Array.from({ length: N }, (_, i) => ({ x: 10 + ((i * 53) % 272), y: i % 2 ? 9 + ((i * 5) % 10) : 104 + ((i * 7) % 10) }));
</script>

<div class="lupa-b">
  <p><strong>Lupa: corante e proteína</strong>{#if cubeta}{' · '}{cubeta.tipo === 'padrao' ? `${fmt(cubeta.nominal, 0)} µg/mL` : cubeta.tipo === 'amostra' ? 'amostra' : 'amostra diluída'}{/if}</p>
  <svg viewBox="0 0 292 120" role="img" aria-label={`De ${N} corantes, ${presos} presos à proteína, azuis, e ${N - presos} soltos, castanhos`}>
    {#each [0, 1, 2] as k}<path class="fio" d={fio(k)} />{/each}
    {#each lugares as p}<circle class="arg" cx={p.x} cy={p.y} r="5" />{/each}
    {#each soltos.slice(presos) as p}<rect class="solto" x={p.x - 6} y={p.y - 3} width="12" height="6" rx="2" />{/each}
    {#each ordem.slice(0, presos) as p}<rect class="preso" x={p.x - 8} y={p.y - 4} width="16" height="8" rx="2" />{/each}
  </svg>
  <p class="legenda">
    {presos} de {N} corantes presos (azuis); os outros seguem soltos (castanhos). Círculos: argininas, onde ele mais se prende.
    {cubeta ? 'Desenho fora de escala.' : 'Leia uma cubeta para ver o corante se prender.'}
  </p>
</div>

<style>
  .lupa-b { display: grid; gap: var(--espaco-1); }
  .lupa-b p { margin: 0; }
  svg { display: block; width: 100%; height: auto; }
  .fio { fill: none; stroke: var(--texto-secundario); stroke-width: 4; stroke-linejoin: round; stroke-linecap: round; opacity: 0.55; }
  .arg { fill: var(--superficie); stroke: var(--texto-secundario); stroke-width: 1.6; }
  .solto { fill: #965c3e; }
  .preso { fill: #1c46b0; stroke: var(--superficie); stroke-width: 1; }
</style>

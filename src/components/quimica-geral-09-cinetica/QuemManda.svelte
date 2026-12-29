<script lang="ts">
  // Cena 3: três colunas de reagente e um velocímetro. Descobrir qual delas conta em dobro.
  import '../figura-viva/estilo.css';
  import Alca from '../figura-viva/Alca.svelte';
  import { lim } from '../figura-viva/gesto';
  import { vBromato } from '../../lib/quimica-geral-09-cinetica';
  let { descricao }: { descricao: string } = $props();
  const R = [{ id: 'a', nome: 'BrO₃⁻', cor: 'ca' }, { id: 'b', nome: 'Br⁻', cor: 'cb' }, { id: 'h', nome: 'H⁺', cor: 'ch' }];
  let c = $state([1, 1, 1]), ult = $state(-1), viu = $state<number[]>([]);
  const f = $derived(Math.round(vBromato(c[0] / 10, c[1] / 10, c[2] / 10) / vBromato(0.1, 0.1, 0.1))), ang = $derived(-120 + (Math.log2(f) / Math.log2(81)) * 240);
  const X = (i: number) => 52 + i * 64, Y = (v: number) => 268 - v * 52;
  const muda = (i: number, v: number) => { const n = lim(Math.round(v), 1, 3); if (n === c[i]) return; c = c.map((q, j) => (j === i ? n : q)); ult = i; if (n > 1 && !viu.includes(i)) viu = [...viu, i]; };
  const sozinho = $derived(ult >= 0 && c.every((q, j) => j === ult || q === 1)), P = (a: number, r: number) => ({ x: 280 + r * Math.sin((a * Math.PI) / 180), y: 128 - r * Math.cos((a * Math.PI) / 180) });
</script>

<section role="group" class="bloco fv" data-area="solidos" aria-label="Quem manda na velocidade">
  <svg viewBox="0 0 360 312" class="cena-svg" role="group" aria-label={descricao}>
    {#each R as r, i (r.id)}<rect x={X(i) - 20} y={Y(3) - 6} width="40" height={274 - Y(3)} rx="8" class="tubo" /><rect x={X(i) - 17} y={Y(c[i])} width="34" height={266 - Y(c[i])} rx="4" class={r.cor} />{#each [1, 2, 3] as q (q)}<path d={`M ${X(i) + 20} ${Y(q)} h 6`} class="eixo" />{/each}<circle cx={X(i)} cy={Y(c[i])} r="10" class="alca" /><text x={X(i)} y="290" text-anchor="middle" class="rot-b">{r.nome}</text><text x={X(i)} y="307" text-anchor="middle" class="rot">0,{c[i]}</text>
      <Alca x={X(i)} y={Y(c[i])} w={54} h={52} rotulo={`Concentração de ${r.nome}`} min={1} max={3} valor={c[i]} texto={`0,${c[i]} mol por litro; velocidade ${f} vezes`} cursor="ns-resize" aomover={(p) => muda(i, (268 - p.y) / 52)} aoseta={(d) => muda(i, c[i] - d)} />{/each}
    <text x="20" y="84" class="rot">mol/L</text>
    <circle cx="280" cy="128" r="66" class="mos" />{#each [1, 3, 9, 27, 81] as m, i (m)}{@const a = P(-120 + i * 60, 66)}{@const b = P(-120 + i * 60, 56)}{@const t = P(-120 + i * 60, 44)}<path d={`M ${a.x} ${a.y} L ${b.x} ${b.y}`} class="lig" /><text x={t.x} y={t.y + 4} text-anchor="middle" class="rot">{m}</text>{/each}
    <g class="pt" style={`transform:translate(280px,128px) rotate(${ang}deg)`}><path d="M 0 8 V -40" class="agu" /></g><circle cx="280" cy="128" r="6" class="eix" /><text x="280" y="222" text-anchor="middle" class="simb">{f} ×</text><text x="280" y="242" text-anchor="middle" class="rot">velocidade</text>
  </svg>
  <p class="msg" role="status" aria-live="polite">
    {#if viu.length === 3 && f === 81}Tudo triplicado: 81 vezes, ou 3 × 3 × 3². A lei é v = k[BrO₃⁻][Br⁻][H⁺]².
    {:else if sozinho && ult === 2 && c[2] > 1}{c[2]} vezes mais H⁺, {f} vezes mais rápido. O ácido conta ao quadrado: a reação é de ordem 2 em H⁺.
    {:else if sozinho && c[ult] > 1}{c[ult]} vezes mais {R[ult].nome}, {f} vezes mais rápido: ordem 1. {viu.length < 3 ? 'Volte esse e teste outro, um de cada vez.' : ''}
    {:else if f > 1}Mudou mais de um ao mesmo tempo: {f} vezes. Quem foi o responsável? Assim não dá para saber.
    {:else}Um dos três pesa mais que os outros. Suba um de cada vez e descubra qual.{/if}
  </p>
</section>

<style>
  .tubo { fill: var(--superficie); stroke: var(--texto); stroke-width: 2; } .ca { fill: var(--aviso); opacity: 0.7; } .cb { fill: var(--redox); opacity: 0.7; } .ch { fill: var(--erro); opacity: 0.7; } .mos { fill: var(--superficie); stroke: var(--texto-secundario); stroke-width: 2.4; } .agu { stroke: var(--destaque); stroke-width: 4; stroke-linecap: round; } .pt { transition: transform 0.4s ease-out; } .eix { fill: var(--texto); }
  @media (prefers-reduced-motion: reduce) { .pt { transition: none; } }
</style>

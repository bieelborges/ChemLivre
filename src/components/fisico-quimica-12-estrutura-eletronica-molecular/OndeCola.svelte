<script lang="ts">
  // Cena 3: um elétron levado à mão. Entre os prótons ele os junta; atrás de um deles, separa.
  import '../figura-viva/estilo.css';
  import Alca from '../figura-viva/Alca.svelte';
  import { lim } from '../figura-viva/gesto';
  import { junta } from '../../lib/fisico-quimica-12-estrutura-eletronica-molecular';
  let { descricao }: { descricao: string } = $props();
  const A = 110, D = 140, Y = 140;
  let x = $state(180), y = $state(40), tr = $state<{ x: number; y: number; k: string }[]>([]);
  const cl = (px: number, py: number) => { const f = junta((px - A) / D, (py - Y) / D); return f > 2 ? 'cola' : f >= 0 ? 'fraco' : 'solta'; };
  const f = $derived(junta((x - A) / D, (y - Y) / D)), k = $derived(cl(x, y)), viu = $derived({ c: tr.some((t) => t.k === 'cola'), s: tr.some((t) => t.k === 'solta') });
  function poe(px: number, py: number) { x = lim(px, 14, 346); y = lim(py, 24, 256); const u = tr[tr.length - 1]; if (!u || Math.hypot(u.x - x, u.y - y) > 11) tr = [...tr.slice(-160), { x, y, k: cl(x, y) }]; }
  const s = $derived(lim((f - 2) * 11, -52, 52));
</script>

<section role="group" class="bloco fv" data-area="estrutura" aria-label="Onde o elétron cola">
  <svg viewBox="0 0 360 300" class="cena-svg" role="group" aria-label={descricao}>
    {#each tr as t, i (i)}<circle cx={t.x} cy={t.y} r="9" class={'t ' + t.k} />{/each}
    {#each [A, A + D] as p, i (p)}{@const d = i ? -s : s}{#if Math.abs(d) > 4}<path d={`M ${p + Math.sign(d) * 16} ${Y} H ${p + Math.sign(d) * 16 + d} m ${-Math.sign(d) * 9} -7 l ${Math.sign(d) * 9} 7 l ${-Math.sign(d) * 9} 7`} class="fo" class:solta={s < 0} />{/if}<circle cx={p} cy={Y} r="15" class="pr" /><text x={p} y={Y + 5} text-anchor="middle" class="sg">+</text>{/each}
    <circle cx={x} cy={y} r="13" class="el" /><text {x} y={y + 5} text-anchor="middle" class="sm">−</text>
    <circle cx="30" cy="284" r="7" class="t cola" /><text x="42" y="288" class="rot">junta</text><circle cx="110" cy="284" r="7" class="t fraco" /><text x="122" y="288" class="rot">não basta</text><circle cx="222" cy="284" r="7" class="t solta" /><text x="234" y="288" class="rot">separa</text>
    <Alca {x} {y} w={50} h={50} rotulo="Elétron" min={0} max={100} valor={Math.round(((x - 14) / 332) * 100)} texto={k === 'cola' ? 'aqui junta os prótons' : k === 'solta' ? 'aqui separa os prótons' : 'aqui não basta'} aomover={(p) => poe(p.x, p.y)} aoseta={(d) => poe(x + d * 14, y < 60 ? 116 : y)} />
  </svg>
  <p class="msg" role="status" aria-live="polite">
    {#if viu.c && viu.s && k === 'cola'}Entre os dois, junta; atrás de um deles, separa. O orbital ligante põe a nuvem na zona que junta; o antiligante, na que separa.
    {:else if k === 'cola' && tr.length}Aqui ele puxa os dois para o meio e vence a repulsão entre os prótons. E atrás de um deles?
    {:else if k === 'solta'}Aqui ele puxa muito o próton vizinho e pouco o outro: os dois se afastam.
    {:else if tr.length}Longe demais: puxa os dois um pouco, mas a repulsão entre eles ainda ganha.
    {:else}As setas mostram a força sobre cada próton. Passeie com o elétron e descubra onde ele une os dois.{/if}
  </p>
</section>

<style>
  .pr { fill: var(--erro-suave); stroke: var(--erro); stroke-width: 2.6; } .sg { font-size: 16px; font-weight: 800; fill: var(--erro); } .el { fill: var(--destaque); } .sm { font-size: 15px; font-weight: 800; fill: var(--superficie); } .t { fill-opacity: 0.4; } .cola { fill: var(--acidos); } .fraco { fill: var(--texto-secundario); fill-opacity: 0.25; } .solta { fill: var(--erro); } .fo { fill: none; stroke: var(--acidos); stroke-width: 4; } .fo.solta { stroke: var(--erro); }
</style>

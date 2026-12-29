<script lang="ts">
  // Cena 4: um cloro anda pela cadeia do ácido butanoico; quanto mais perto do CO₂H, mais ácido.
  import '../figura-viva/estilo.css';
  import Alca from '../figura-viva/Alca.svelte';
  import { lim } from '../figura-viva/gesto';
  import { dados, pKaCloro, vezes } from '../../lib/organica-11-acidos-carboxilicos-e-derivados';
  let { descricao }: { descricao: string } = $props();
  // casa 0 = fora; 1 = C4; 2 = C3; 3 = C2
  const PC = [{ x: 60, y: 128 }, { x: 118, y: 98 }, { x: 176, y: 128 }, { x: 234, y: 98 }], CS = [0, 4, 3, 2], PX = [{ x: 24, y: 44 }, { x: 60, y: 82 }, { x: 118, y: 52 }, { x: 176, y: 82 }];
  let i = $state(0), viu = $state<number[]>([0]);
  const c = $derived(CS[i]), pk = $derived(pKaCloro(c)), f = $derived(vezes(pk, dados.cloro.sem)), X = (p: number) => 330 - ((p - 2.4) / 2.8) * 290;
  const muda = (n: number) => { i = lim(n, 0, 3); if (!viu.includes(i)) viu = [...viu, i]; };
</script>

<section role="group" class="bloco fv" data-area="estrutura" aria-label="O cloro que anda">
  <svg viewBox="0 0 360 306" class="cena-svg" role="group" aria-label={descricao}>
    <polyline points={PC.map((p) => `${p.x},${p.y}`).join(' ')} class="lig" /><path d="M 234 98 L 286 128 M 230 98 V 58 M 238 98 V 58" class="lig" />
    <!-- força do puxão ao longo das ligações -->
    {#if i}{#each PC.slice(i - 1, 3) as p, k (k)}{@const n = PC[i - 1 + k + 1]}<path d={`M ${n.x} ${n.y} L ${p.x} ${p.y}`} class="puxa" style={`stroke-width:${9 - k * 3}; opacity:${0.85 - k * 0.27}`} />{/each}<path d={`M ${PX[i].x} ${PX[i].y} V ${PC[i - 1].y}`} class="lig" />{/if}
    {#each PC.slice(0, 3) as p, k (k)}<circle cx={p.x} cy={p.y} r="12" class="cc" /><text x={p.x} y={p.y + 4} text-anchor="middle" class="bola-t">{4 - k}</text>{/each}<circle cx="234" cy="98" r="12" class="cc" /><text x="234" y="102" text-anchor="middle" class="bola-t">1</text>
    <circle cx="234" cy="48" r="16" class="oo" /><text x="234" y="53" text-anchor="middle" class="simb">O</text><circle cx="292" cy="130" r="16" class="oo" /><text x="292" y="135" text-anchor="middle" class="simb">O</text><path d={`M 308 122 L ${322 + (i === 3 ? 14 : i * 3)} ${114 - (i === 3 ? 8 : i)}`} class="lig" style={i === 3 ? 'stroke-dasharray:3 4' : ''} /><circle cx={332 + (i === 3 ? 10 : i * 3)} cy={108 - (i === 3 ? 8 : i)} r="11" class="hh" /><text x={332 + (i === 3 ? 10 : i * 3)} y={112 - (i === 3 ? 8 : i)} text-anchor="middle" class="bola-t">H</text>
    <circle cx={PX[i].x} cy={PX[i].y} r="19" class="cl" /><text x={PX[i].x} y={PX[i].y + 5} text-anchor="middle" class="simb">Cl</text><Alca x={PX[i].x} y={PX[i].y} w={56} h={56} rotulo="Cloro" min={0} max={3} valor={i} texto={i ? `no carbono ${c}, pKa ${String(pk).replace('.', ',')}` : 'fora da molécula'} aomover={(p) => { let m = 0; PX.forEach((q, k) => { if (Math.hypot(q.x - p.x, q.y - p.y) < Math.hypot(PX[m].x - p.x, PX[m].y - p.y)) m = k; }); muda(m); }} aoseta={(d) => muda(i + d)} />
    <path d="M 40 226 H 330" class="eixo" /><text x="40" y="206" class="rot">mais fraco</text><text x="330" y="206" text-anchor="end" class="rot">mais ácido</text>{#each viu as k (k)}{@const p = pKaCloro(CS[k])}<circle cx={X(p)} cy="226" r={k === i ? 9 : 5} class={k === i ? 'pt eu' : 'pt'} /><text x={X(p)} y="250" dx={k === 0 ? -8 : k === 1 ? 6 : 0} text-anchor="middle" class="rot-b">{String(p).replace('.', ',')}</text><text x={X(p)} y="267" dx={k === 1 ? 6 : 0} text-anchor="middle" class="rot">{k ? `C${CS[k]}` : ''}</text>{/each}<text x="180" y="296" text-anchor="middle" class="rot">p<tspan font-style="italic">K</tspan>ₐ do ácido butanoico com e sem cloro</text>
  </svg>
  <p class="msg" role="status" aria-live="polite">
    {#if viu.length === 4 && i === 3}No carbono 2, {Math.round(f)} vezes mais ácido. No 4, só {Math.round(vezes(pKaCloro(4), dados.cloro.sem))} vezes. O puxão se perde a cada ligação.
    {:else if i}Cloro no carbono {c}: pKₐ {String(pk).replace('.', ',')}, {f < 10 ? f.toFixed(1).replace('.', ',') : Math.round(f)} vezes mais ácido. {i < 3 ? 'E uma casa mais perto?' : 'E mais longe?'}
    {:else}O cloro puxa elétrons. Pendure-o nos carbonos 4, 3 e 2: em qual ele mais ajuda o H a sair?{/if}
  </p>
</section>

<style>
  .cc, .hh { fill: var(--superficie); stroke: var(--texto); stroke-width: 2.2; } .oo { fill: var(--erro-suave); stroke: var(--erro); stroke-width: 2.4; } .cl { fill: var(--acidos-suave); stroke: var(--acidos); stroke-width: 2.6; } .puxa { stroke: var(--acidos); stroke-linecap: round; } .pt { fill: var(--texto-secundario); } .pt.eu { fill: var(--destaque); }
</style>

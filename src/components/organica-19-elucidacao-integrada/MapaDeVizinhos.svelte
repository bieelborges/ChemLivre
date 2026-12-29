<script lang="ts">
  // Cena 3: COSY. Levar a mira a uma mancha fora da diagonal liga dois hidrogênios na molécula.
  import '../figura-viva/estilo.css';
  import Alca from '../figura-viva/Alca.svelte';
  import { lim } from '../figura-viva/gesto';
  import { acoplam, dados } from '../../lib/organica-19-elucidacao-integrada';
  let { descricao }: { descricao: string } = $props();
  const H = dados.mapa.h, P = (d: number) => 292 - ((d - 0.7) / 3.7) * 218, V = (d: number) => 338 - ((d - 0.7) / 3.7) * 218;
  const MA = H.flatMap((a) => H.map((b) => ({ a, b, x: P(a.d), y: V(b.d) }))).filter((m) => m.a === m.b || acoplam(m.a.id, m.b.id));
  let q = $state({ x: 180, y: 160 }), i = $state(-1), lig = $state<string[]>([]);
  const m = $derived(i >= 0 ? MA[i] : null), fora = $derived(m && m.a !== m.b);
  function poe(x: number, y: number) { q = { x: lim(x, 70, 296), y: lim(y, 116, 342) }; i = MA.findIndex((k) => Math.hypot(k.x - q.x, k.y - q.y) < 13); marca(); }
  function marca() { if (i >= 0 && MA[i].a !== MA[i].b) { const o = MA[i].a.id === 'ch' ? MA[i].b.id : MA[i].a.id; if (!lig.includes(o)) lig = [...lig, o]; } }
  function vai(d: number) { i = (i + d + MA.length) % MA.length; q = { x: MA[i].x, y: MA[i].y }; marca(); }
  const MX: Record<string, number> = { cl: 90, ch: 180, me: 270 };
</script>

<section role="group" class="bloco fv" data-area="estrutura" aria-label="O mapa de vizinhos">
  <svg viewBox="0 0 360 372" class="cena-svg" role="group" aria-label={descricao}>
    {#each ['cl', 'me'] as o (o)}<path d={o === 'cl' ? 'M 118 34 H 152' : 'M 208 34 H 244'} class="li" class:on={lig.includes(o)} />{/each}{#each H as h (h.id)}<text x={MX[h.id]} y="40" text-anchor="middle" class="rot-b" class:at={m && (m.a === h || m.b === h)}>{h.t}</text>{/each}
    <rect x="70" y="112" width="230" height="234" class="qd" /><path d={`M 70 ${V(0.7) - 222 + 0} L 292 338`} class="dg" />
    {#each H as h (h.id)}<path d={`M ${P(h.d)} 104 v ${h.id === 'me' ? -34 : -22} M 62 ${V(h.d)} h ${h.id === 'me' ? -34 : -22}`} class="pk" /><text x={P(h.d) + (h.id === 'ch' ? -12 : h.id === 'cl' ? 12 : 0)} y="66" text-anchor="middle" class="rot">{String(h.d).replace('.', ',')}</text>{/each}
    {#each MA as k, j (j)}<g class="ma" class:di={k.a === k.b} class:at={i === j}><ellipse cx={k.x} cy={k.y} rx="9" ry="7" /><ellipse cx={k.x} cy={k.y} rx="4.5" ry="3.5" /></g>{/each}
    <path d={`M ${q.x} 106 V 346 M 64 ${q.y} H 300`} class="mira" class:on={fora} /><circle cx={q.x} cy={q.y} r="14" class="len" class:on={fora} /><Alca x={q.x} y={q.y} rotulo="Mira do mapa" min={0} max={MA.length - 1} valor={Math.max(0, i)} texto={m ? (fora ? `mancha entre ${m.a.t} e ${m.b.t}` : `diagonal, ${m.a.t}`) : 'vazio'} cursor="move" aomover={(p) => poe(p.x, p.y)} aoseta={vai} /><text x="185" y="366" text-anchor="middle" class="rot">δ do hidrogênio nos dois eixos</text>
  </svg>
  <p class="msg" role="status" aria-live="polite">
    {#if lig.length === 2 && (!m || fora)}O CHOH conversa com os dois lados; o CH₃ e o CH₂Cl não se falam. A ordem é ClCH₂–CHOH–CH₃.
    {:else if m && fora}Mancha fora da diagonal: {m.a.t} e {m.b.t} são vizinhos. {lig.length < 2 ? 'Procure o outro par.' : ''}
    {:else if m}Na diagonal, {m.a.t} cruza consigo mesmo: nada de novo. Procure fora dela.
    {:else if lig.length}Aqui não há mancha: esses hidrogênios não se veem.
    {:else}O mesmo espectro nos dois eixos. Leve a mira às manchas fora da diagonal e descubra quem é vizinho de quem.{/if}
  </p>
</section>

<style>
  .qd { fill: var(--superficie); stroke: var(--borda); stroke-width: 2; } .dg { stroke: var(--borda); stroke-width: 2; stroke-dasharray: 5 5; } .pk { stroke: var(--texto); stroke-width: 4; } .ma ellipse { fill: none; stroke: var(--erro); stroke-width: 2.6; } .ma.di ellipse { stroke: var(--texto-secundario); } .ma.at ellipse { fill: var(--aviso-suave); } .mira { stroke: var(--destaque); stroke-width: 1.6; } .mira.on { stroke-width: 3.4; } .len { fill: none; stroke: var(--destaque); stroke-width: 2.6; } .li { stroke: var(--borda); stroke-width: 3; stroke-dasharray: 4 4; } .li.on { stroke: var(--erro); stroke-width: 6; stroke-dasharray: none; } text.at { fill: var(--destaque); }
</style>

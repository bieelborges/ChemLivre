<script lang="ts">
  // Cena 4: doze moléculas do mesmo ácido perdem prótons enquanto a seringa injeta OH⁻. Se os Ka são distantes, todas perdem o 1º antes de alguma perder o 2º.
  import '../figura-viva/estilo.css';
  import Alca from '../figura-viva/Alca.svelte';
  import { num as fmt } from '../figura-viva/num';
  import { lim } from '../figura-viva/gesto';
  import { linear } from '../fisico-quimica-01-gases-reais/grafico';
  import { alfasEmPh, phEmVolume, sistemaDeFamilia } from '../../lib/analitica-volumetria-acido-base';
  let { descricao }: { descricao: string } = $props();
  const A = [{ id: 'fosforico', n: 'H₃PO₄', h: 3, t: 'Dois degraus nítidos. O terceiro próton está preso demais para ser arrancado em água.' }, { id: 'maleico', n: 'ácido maleico', h: 2, t: 'Dois degraus: o primeiro discreto, o segundo nítido.' }, { id: 'oxalico', n: 'ácido oxálico', h: 2, t: 'Os Ka são próximos: os dois prótons saem misturados e só o fim é nítido.' }, { id: 'bissulfato', n: 'H₂SO₄', h: 2, t: 'O primeiro próton já saiu na água, e o segundo é quase tão forte: um degrau só.' }];
  let k = $state(0), e = $state(0), ate = $state(0);
  const a = $derived(A[k]!), s = $derived(sistemaDeFamilia(a.id)), max = $derived(a.h + 0.4), ph = (q: number) => phEmVolume(s, 0.1, 25, 0.1, q * 25), pH = $derived(ph(e));
  // quantos prótons cada uma das 12 ainda tem, por maior resto das frações α
  const mols = $derived((() => { const al = alfasEmPh(s.familia!.kas, pH), perd = a.id === 'bissulfato' ? 1 : 0, n = al.map((x) => Math.floor(x * 12)); let falta = 12 - n.reduce((x, y) => x + y, 0); const ord = al.map((x, i) => ({ i, r: x * 12 - n[i]! })).sort((x, y) => y.r - x.r); for (const o of ord) if (falta-- > 0) n[o.i]!++; return n.flatMap((q, j) => Array<number>(q).fill(a.h - perd - j)); })());
  const ir = (q: number) => { e = lim(q, 0, max); for (let i = 1; i <= a.h; i++) if (Math.abs(e - i) < 0.03) e = i; ate = Math.max(ate, e); };
  const fx = $derived(linear(0, max, 30, 210)), fy = linear(0, 14, 180, 14), tra = $derived(Array.from({ length: 200 }, (_, i) => (max * i) / 199).filter((q) => q <= ate).map((q) => `${fx(q).toFixed(1)},${fy(ph(q)).toFixed(1)}`).join(' '));
  const px = $derived(214 - (e / max) * 108), ang = (j: number) => (-90 + (j * 360) / a.h) * (Math.PI / 180);
</script>

<section role="group" class="bloco fv" data-area="acidos" aria-label="Arrancar os prótons">
  <div class="par">
    <svg viewBox="0 0 260 300" class="cena-svg" role="group" aria-label={descricao}>
      <rect x="10" y="8" width="240" height="196" rx="10" class="cx" />
      {#each mols as h, i (i)}<g transform={`translate(${42 + (i % 4) * 59} ${42 + Math.floor(i / 4) * 62})`}><circle r="13" class={`n${a.h - h}`} />{#each Array(a.h) as _, j (j)}<circle cx={19 * Math.cos(ang(j))} cy={19 * Math.sin(ang(j))} r="5.500" class="h" class:foi={j >= h} />{/each}</g>{/each}
      <!-- seringa de OH⁻ -->
      <path d="M 40 240 H 92" class="agu" /><rect x="92" y="226" width="124" height="28" rx="4" class="vidro-c" /><rect x="94" y="228" width={Math.max(0, px - 96)} height="24" class="oh" /><rect x={px - 3} y="228" width="7" height="24" class="emb" /><path d={`M ${px + 4} 240 H ${px + 22}`} class="hst" />
      <circle cx={px + 28} cy="240" r="11" class="alca" /><Alca x={px + 28} y={240} rotulo="Êmbolo da seringa de OH⁻" min={0} max={Math.round(max * 100)} valor={Math.round(e * 100)} texto={`${fmt(e, 1)} OH⁻ por molécula, pH ${fmt(pH, 1)}`} cursor="ew-resize" aomover={(q) => ir(((214 + 28 - q.x) / 108) * max)} aoseta={(d) => ir(e + d * 0.1)} />
      <text x="130" y="284" text-anchor="middle" class="rot-b">{fmt(e, 1)} OH⁻ por {a.n}</text>
    </svg>
    <svg viewBox="0 0 230 212" class="grafico cena-svg" role="img" aria-label="pH por OH⁻ adicionado">
      <path d="M 30 8 V 180 H 214" class="eixo" />{#each [0, 7, 14] as p (p)}<text x="25" y={fy(p) + 4} text-anchor="end" class="rot">{p}</text>{/each}{#each Array(a.h) as _, i (i)}<path d={`M ${fx(i + 1)} 180 V 16`} class="guia-c" /><text x={fx(i + 1)} y="200" text-anchor="middle" class="rot">{i + 1}</text>{/each}<text x="36" y="16" class="rot">pH</text><polyline points={tra} class="curva-e" /><circle cx={fx(e)} cy={fy(pH)} r="5" class="ponto" />
    </svg>
  </div>
  <p class="msg" role="status" aria-live="polite">{#if ate < 0.15}Empurre o êmbolo da seringa: cada OH⁻ arranca um próton. Quem perde primeiro?{:else if ate < max - 0.1}pH {fmt(pH, 1)}. {new Set(mols).size === 1 ? 'Todas no mesmo estágio: é a equivalência.' : new Set(mols).size > 2 ? 'Três estágios ao mesmo tempo: os prótons saem misturados.' : 'Dois estágios convivem: aqui é tampão.'}{:else}{a.t} Troque o ácido e compare.{/if}</p>
  <div class="linha"><button type="button" class="recomecar" onclick={() => { e = ate = 0; }}>Recomeçar</button><button type="button" class="recomecar" onclick={() => { k = (k + 1) % A.length; e = ate = 0; }}>Trocar o ácido</button></div>
</section>

<style>.cx { fill: var(--superficie); stroke: var(--borda); stroke-width: 2; } .h { fill: var(--erro); stroke: var(--superficie); stroke-width: 1; } .h.foi { fill: none; stroke: var(--borda); stroke-width: 1.5; stroke-dasharray: 2 2; } .n0 { fill: var(--acidos); } .n1 { fill: var(--solidos); } .n2 { fill: var(--destaque); } .n3 { fill: var(--redox); } .oh { fill: var(--destaque-suave); } .emb { fill: var(--texto-secundario); } .hst { stroke: var(--texto-secundario); stroke-width: 5; } .agu { stroke: var(--texto-secundario); stroke-width: 3; }</style>

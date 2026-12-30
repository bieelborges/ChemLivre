<script lang="ts">
  // Cena 1 (âncora): eletrodo de prata, bureta de AgNO₃ e o sólido que se acumula. As curvas anteriores ficam para comparar.
  import '../figura-viva/estilo.css';
  import Titulador from '../figura-viva/Titulador.svelte';
  import { num as fmt } from '../figura-viva/num';
  import { linear } from '../fisico-quimica-01-gases-reais/grafico';
  import { pAgEmVolume, sal } from '../../lib/analitica-volumetria-precipitacao';
  let { descricao }: { descricao: string } = $props();
  const A = [{ n: 'Cl⁻ 0,050 mol/L', s: 'AgCl', c: 0.05, cor: 'var(--superficie)' }, { n: 'Cl⁻ 0,0050 mol/L', s: 'AgCl', c: 0.005, cor: 'var(--superficie)' }, { n: 'I⁻ 0,050 mol/L', s: 'AgI', c: 0.05, cor: 'var(--solidos-suave)' }, { n: 'Br⁻ 0,050 mol/L', s: 'AgBr', c: 0.05, cor: 'var(--solidos-suave)' }], MAX = 40;
  let k = $state(0), v = $state(0), feitas = $state<number[]>([]);
  const a = $derived(A[k]!), p = (i: number, q: number) => pAgEmVolume([{ c: A[i]!.c, ksp: sal(A[i]!.s).ksp }], 50, A[i]!.c * 2, Math.max(q, 0.05)), pAg = $derived(p(k, v)), fim = $derived(v >= MAX - 1e-6);
  const fx = linear(0, MAX, 30, 210), fy = linear(0, 16, 180, 14), linha = (i: number, ate: number) => [...Array.from({ length: 161 }, (_, j) => (MAX * j) / 160).filter((q) => q < ate && q > 0.2), ate].map((q) => `${fx(q).toFixed(1)},${fy(p(i, q)).toFixed(1)}`).join(' ');
  const salto = (i: number) => p(i, 24.5) - p(i, 25.5), COR = ['c0', 'c1', 'c2', 'c3'];
</script>

<section role="group" class="bloco fv" data-area="solidos" aria-label="Titular com nitrato de prata">
  <div class="par">
    <svg viewBox="0 0 240 326" class="cena-svg" role="group" aria-label={descricao}>
      <Titulador x={84} {v} vMax={MAX} nome="AgNO₃" para={fim} solido={Math.min(1, v / 25) * (a.c > 0.01 ? 0.9 : 0.25)} corSol={a.cor} opaco={0.8} cor={v > 0.3 ? 'color-mix(in srgb, var(--borda) 60%, var(--superficie))' : 'var(--destaque-suave)'} aogotejar={(d) => { v = Math.min(MAX, v + d); if (v >= MAX - 1e-6 && !feitas.includes(k)) feitas = [...feitas, k]; }} />
      <text x="106" y="44" class="rot-b">AgNO₃</text><text x="106" y="59" class="rot">{fmt(a.c * 2, a.c > 0.01 ? 2 : 3)} mol/L</text><text x="84" y="318" text-anchor="middle" class="rot-b">50 mL de {a.n}</text>
      <path d="M 98 262 L 116 214 Q 122 204 134 214 L 168 226" class="fio" /><rect x="95" y="256" width="4" height="26" class="ag" transform="rotate(14 97 269)" /><rect x="164" y="212" width="68" height="44" rx="6" class="mul" /><text x="198" y="241" text-anchor="middle" class="simb">{v > 0.05 ? fmt(pAg) : '—'}</text><text x="198" y="272" text-anchor="middle" class="rot">pAg</text>
    </svg>
    <svg viewBox="0 0 230 212" class="grafico cena-svg" role="img" aria-label="pAg por volume de nitrato de prata, com as curvas já feitas">
      <path d="M 30 8 V 180 H 214" class="eixo" />{#each [0, 8, 16] as q (q)}<text x="25" y={fy(q) + 4} text-anchor="end" class="rot">{q}</text>{/each}{#each [0, 25] as q (q)}<text x={fx(q)} y="200" text-anchor="middle" class="rot">{q}</text>{/each}<text x="214" y="200" text-anchor="end" class="rot">mL</text><path d={`M ${fx(25)} 180 V 14`} class="guia-c" />
      {#each feitas.filter((i) => i !== k || fim) as i (i)}<polyline points={linha(i, MAX)} class={`cv ${COR[i]}`} class:velha={i !== k} />{#if i !== k}<text x="36" y={fy(p(i, 3)) + (i === 1 ? 14 : -5)} class="rot">{A[i]!.n.split(' ')[0]}{i === 1 ? ' diluído' : ''}</text>{/if}{/each}
      {#if v > 0.05}<polyline points={linha(k, v)} class={`cv ${COR[k]}`} /><circle cx={fx(v)} cy={fy(pAg)} r="5" class="ponto" />{/if}
    </svg>
  </div>
  <p class="msg" role="status" aria-live="polite">
    {#if v < 0.3}{feitas.length ? 'Titule esta e compare o tamanho do degrau com o anterior.' : 'Abra a torneira. O fio de prata mede o pAg, e o sólido vai se acumular no fundo.'}
    {:else if !fim}{v < 24.4 ? `Quase todo Ag⁺ que cai vira ${a.s} sólido.` : v < 25.6 ? 'Equivalência: o haleto acabou.' : 'Agora o Ag⁺ sobra na solução.'}
    {:else}Perto da equivalência o pAg caiu {fmt(salto(k), 1)} unidades. {feitas.length > 1 ? 'Kps menor aumenta o degrau; diluir encolhe.' : 'Troque a amostra: o que muda se ela for dez vezes mais diluída? E com iodeto?'}{/if}
  </p>
  <div class="linha"><button type="button" class="recomecar" onclick={() => { v = 0; }}>Encher a bureta</button><button type="button" class="recomecar" onclick={() => { k = (k + 1) % A.length; v = 0; }}>Trocar a amostra</button></div>
</section>

<style>.fio { fill: none; stroke: var(--texto-secundario); stroke-width: 2; } .ag { fill: var(--texto-secundario); stroke: var(--texto); stroke-width: 0.8; } .mul { fill: var(--superficie); stroke: var(--texto-secundario); stroke-width: 3; } .cv { fill: none; stroke-width: 2.4; } .cv.velha { opacity: 0.55; } .c0 { stroke: var(--destaque); } .c1 { stroke: var(--acidos); } .c2 { stroke: var(--solidos); } .c3 { stroke: var(--elementos); }</style>

<script lang="ts">
  // Cena 1 (âncora): fio de platina e voltímetro; titule quatro casos e compare as curvas.
  import '../figura-viva/estilo.css';
  import Titulador from '../figura-viva/Titulador.svelte';
  import { num as fmt } from '../figura-viva/num';
  import { linear } from '../fisico-quimica-01-gases-reais/grafico';
  import { mediaSimples, potencialEmVolume, potencialEquivalencia, volumesDaCurva } from '../../lib/analitica-volumetria-redox';
  let { descricao }: { descricao: string } = $props();
  const cm = { vAnalito: 50, meio: 'H2SO4', ph: 0 }, C = [
    { a: 'Fe²⁺', t: 'Ce⁴⁺', r: '1 : 1', e: { ...cm, analito: 'fe', titulante: 'ce', cAnalito: 0.05, cTitulante: 0.1 }, d: '', c: ['#e8efc8', '#f0cf4a'] },
    { a: 'Fe²⁺ diluído', t: 'Ce⁴⁺ diluído', r: '1 : 1', e: { ...cm, analito: 'fe', titulante: 'ce', cAnalito: 0.005, cTitulante: 0.01 }, d: 'dez vezes mais diluído', c: ['#f1f4e2', '#f6e7a6'] },
    { a: 'U⁴⁺', t: 'Ce⁴⁺', r: '1 : 2', e: { ...cm, analito: 'u', titulante: 'ce', cAnalito: 0.025, cTitulante: 0.1 }, d: '', c: ['#cfe3c4', '#f0cf4a'] },
    { a: 'Fe²⁺', t: 'MnO₄⁻', r: '5 : 1', e: { ...cm, analito: 'fe', titulante: 'mno4', cAnalito: 0.05, cTitulante: 0.02 }, d: '', c: ['#e8efc8', '#a23b9c'] }], MAX = 40, VE = 25;
  let k = $state(0), v = $state(0), feitas = $state<number[]>([]);
  const c = $derived(C[k]!), E = (i: number, q: number) => potencialEmVolume(C[i]!.e, Math.max(q, 0.1))!, fim = $derived(v >= MAX - 1e-6), VS = volumesDaCurva(VE, 60, 1.6);
  const pe = $derived(potencialEquivalencia(c.e)), md = $derived(mediaSimples(c.e.analito, c.e.titulante, 0, 'H2SO4'));
  const fx = linear(0, MAX, 36, 214), fy = linear(0.2, 1.6, 176, 14), linha = (i: number, ate: number) => [...VS.filter((q) => q < ate), ate].map((q) => `${fx(q).toFixed(1)},${fy(E(i, q)).toFixed(1)}`).join(' ');
</script>

<section role="group" class="bloco fv" data-area="redox" aria-label="O fio de platina">
  <div class="par">
    <svg viewBox="0 0 240 326" class="cena-svg" role="group" aria-label={descricao}>
      <Titulador x={84} {v} vMax={MAX} nome={c.t} corTit={c.c[1]} cor={v > VE ? c.c[1] : c.c[0]} para={fim} aogotejar={(d) => { v = Math.min(MAX, v + d); if (v >= MAX - 1e-6 && !feitas.includes(k)) feitas = [...feitas, k]; }} />
      <text x="106" y="44" class="rot-b">{c.t}</text><text x="106" y="59" class="rot">{fmt(c.e.cTitulante, 2)} mol/L</text><text x="84" y="318" text-anchor="middle" class="rot-b">50 mL de {c.a}, H₂SO₄ 1 M</text>
      <path d="M 98 262 L 116 214 Q 122 204 134 214 L 166 226" class="fio" /><rect x="95" y="256" width="4" height="26" class="pt" transform="rotate(14 97 269)" /><rect x="162" y="212" width="72" height="44" rx="6" class="mul" /><text x="198" y="241" text-anchor="middle" class="simb">{v > 0.05 ? fmt(E(k, v)) : '—'}</text><text x="198" y="272" text-anchor="middle" class="rot">V (EPH)</text>
    </svg>
    <svg viewBox="0 0 230 206" class="grafico cena-svg" role="img" aria-label="Potencial por volume, com as curvas já feitas">
      <path d="M 36 8 V 176 H 216" class="eixo" />{#each [0.4, 1, 1.6] as q (q)}<text x="31" y={fy(q) + 4} text-anchor="end" class="rot">{fmt(q, 1)}</text>{/each}<text x="42" y="14" class="rot">E / V</text><path d={`M ${fx(VE)} 176 V 14`} class="guia-c" /><text x={fx(VE)} y="193" text-anchor="middle" class="rot">25</text><text x="214" y="193" text-anchor="end" class="rot">mL</text>
      {#each feitas.filter((i) => i !== k) as i (i)}<polyline points={linha(i, MAX)} class={`cv k${i}`} class:tr={i === 1} />{/each}
      {#if v > 0.1}<polyline points={linha(k, v)} class={`cv viva k${k}`} class:tr={k === 1} /><circle cx={fx(v)} cy={fy(E(k, v))} r="5" class="ponto" />{/if}
      {#if fim}<path d={`M ${fx(VE) - 14} ${fy(md)} h 28`} class="media" /><text x={fx(VE) - 18} y={fy(md) + 4} text-anchor="end" class="rot">média</text><circle cx={fx(VE)} cy={fy(pe)} r="6" class="pe" />{/if}
    </svg>
  </div>
  <p class="msg" role="status" aria-live="polite">
    {#if v < 0.1}{feitas.length ? `Agora ${c.a} com ${c.t}. Titule e compare.` : 'Abra a torneira. O fio de platina só empresta a superfície para a troca de elétrons.'}
    {:else if !fim}{v < 24.5 ? `Aqui manda o par do ${k === 2 ? 'urânio' : 'ferro'}: o potencial quase não anda.` : v < 25.5 ? 'Equivalência: o potencial salta.' : `Sobra ${c.t}: agora manda o par do titulante.`}
    {:else if k === 1}A curva {feitas.includes(0) ? 'caiu em cima da outra' : 'é a mesma da solução concentrada'}: no Nernst a diluição se cancela.
    {:else if k === 0}Equivalência em {fmt(pe)} V, bem na média dos dois pares: cada um troca um elétron.
    {:else}Reação {c.r}: a equivalência ({fmt(pe)} V) foge da média ({fmt(md)} V) e se aproxima do par que troca mais elétrons.{/if}
  </p>
  <div class="linha"><button type="button" class="recomecar" onclick={() => (v = 0)}>Encher a bureta</button><button type="button" class="recomecar" onclick={() => { k = (k + 1) % C.length; v = 0; }}>Trocar a reação</button></div>
</section>

<style>.fio { fill: none; stroke: var(--texto-secundario); stroke-width: 2; } .pt { fill: var(--borda); stroke: var(--texto); stroke-width: 1; } .mul { fill: var(--superficie); stroke: var(--texto-secundario); stroke-width: 3; } .cv { fill: none; stroke-width: 2.2; opacity: 0.6; } .viva { stroke-width: 2.8; opacity: 1; } .tr { stroke-dasharray: 6 4; } .k0 { stroke: var(--destaque); } .k1 { stroke: var(--acidos); } .k2 { stroke: var(--elementos); } .k3 { stroke: var(--redox); } .media { stroke: var(--texto-secundario); stroke-width: 2.4; } .pe { fill: none; stroke: var(--texto); stroke-width: 2.4; }</style>

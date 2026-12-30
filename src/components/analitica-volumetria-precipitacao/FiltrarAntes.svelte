<script lang="ts">
  // Cena 5: excesso de prata retrotitulado com SCN⁻. Com o AgCl no frasco, o vermelho desbota; filtrando antes, ele fica.
  import '../figura-viva/estilo.css';
  import Peca from '../figura-viva/Peca.svelte';
  import Titulador from '../figura-viva/Titulador.svelte';
  import { correr } from '../figura-viva/animar';
  import { num as fmt } from '../figura-viva/num';
  import { volhardCloreto, constanteDeTroca } from '../../lib/analitica-volumetria-precipitacao';
  let { descricao }: { descricao: string } = $props();
  const MAX = 25, C = 0.1; // 2,000 mmol de Ag⁺ em excesso → 20,00 mL de KSCN 0,100 mol/L
  let filtrado = $state(false), v = $state(0), cor = $state(0), des = $state(0), ja = $state<boolean[]>([]);
  const certo = $derived(volhardCloreto(3, 5, 100, 0.01, true)), ruim = $derived(volhardCloreto(3, 5, 100, 0.01, false)), vV = $derived(certo.scnGastoMmol / C), extra = $derived((ruim.scnGastoMmol - certo.scnGastoMmol) / C);
  // sem filtrar, o SCN⁻ da cor vai sendo consumido pelo AgCl até o equilíbrio
  $effect(() => { if (cor > 0 && !filtrado && des < 1) return correr((dt) => { des = Math.min(1, des + dt * 0.45); cor = Math.max(0, 1 - des); if (des >= 1 && !ja.includes(false)) ja = [...ja, false]; }); });
  function pinga(d: number) { v = Math.min(MAX, v + d); if (v >= vV && !cor && !des) { v = vV; cor = 1; if (filtrado && !ja.includes(true)) ja = [...ja, true]; } }
</script>

<section role="group" class="bloco fv" data-area="solidos" aria-label="Filtrar antes de retrotitular">
  <svg viewBox="0 0 400 346" class="cena-svg" role="group" aria-label={descricao}>
    <Titulador x={92} {v} vMax={MAX} nome="KSCN" para={cor > 0 || des >= 1} cor={`color-mix(in srgb, #c0392b ${Math.round(cor * 80)}%, var(--destaque-suave))`} opaco={0.8} solido={filtrado ? Math.min(0.5, v / 40) : 0.7 + v / 100} aogotejar={pinga} />
    <text x="114" y="44" class="rot-b">KSCN 0,100 mol/L</text><text x="92" y="318" text-anchor="middle" class="rot-b">Ag⁺, Fe³⁺ e HNO₃</text>
    <!-- lupa do fundo -->
    <path d="M 128 286 L 216 236" class="guia-c" /><circle cx="290" cy="196" r="82" class="lupa" />
    {#if !filtrado}{#each Array(5) as _, i (i)}{@const tr = i < Math.round(des * 2) || false}<g transform={`translate(${244 + i * 23} 240)`}><rect x="-10" y="-9" width="10" height="18" class="ags" /><rect x="0" y="-9" width="10" height="18" class={tr ? 'scn' : 'cl'} /></g>{/each}<text x="290" y="222" text-anchor="middle" class="rot">AgCl</text>{/if}
    {#if v > 1}{#each Array(Math.min(4, Math.ceil(v / 6))) as _, i (i)}<g transform={`translate(${255 + i * 23} 262)`}><rect x="-10" y="-7" width="10" height="13" class="ags" /><rect x="0" y="-7" width="10" height="13" class="scn" /></g>{/each}{/if}
    {#if v < vV - 0.01}{#each Array(Math.ceil((1 - v / vV) * 4)) as _, i (i)}<circle cx={248 + i * 28} cy="148" r="12" class="ags" /><text x={248 + i * 28} y="152" text-anchor="middle" class="bola-t ag-t">Ag⁺</text>{/each}
    {:else}<g opacity={0.15 + 0.85 * cor}><circle cx="290" cy="158" r="19" class="fe" /><text x="290" y="162" text-anchor="middle" class="bola-t ag-t">FeSCN</text></g>{#if des > 0 && !filtrado}<path d="M 290 180 V 206 m -5 -8 l 5 8 l 5 -8" class="desce" />{/if}{/if}
    {#if !filtrado && v === 0}<text x="350" y="78" text-anchor="middle" class="rot">papel de filtro</text><Peca casa={{ x: 350, y: 36 }} alvos={[{ id: 'f', x: 92, y: 262, nome: 'erlenmeyer' }]} raio={90} w={60} rotulo="Funil com papel de filtro" mostrarLugares={false} aoencaixar={() => (filtrado = true)}>{#snippet children()}<path d="M -24 -18 H 24 L 4 8 V 26 H -4 V 8 Z" class="funil" /><path d="M -19 -14 H 19 L 0 9 Z" class="papel" />{/snippet}</Peca>{/if}
  </svg>
  <p class="msg" role="status" aria-live="polite">
    {#if v === 0}{filtrado ? 'O AgCl ficou no papel. Titule o que sobrou de prata.' : ja.includes(false) ? 'Agora filtre antes: leve o funil ao erlenmeyer.' : 'O cloreto já virou AgCl, e sobrou prata. Titule a sobra com SCN⁻ até o vermelho do FeSCN²⁺.'}
    {:else if !cor && des < 1}O SCN⁻ junta-se à prata: AgSCN branco no fundo.
    {:else if filtrado}Vermelho firme em {fmt(vV)} mL. Sobraram {fmt(vV * C)} mmol de prata, logo o cloreto usou os outros {fmt(5 - vV * C)}.
    {:else if des < 1}Ficou vermelho… e está desbotando.
    {:else}O Kps do AgCl é {fmt(constanteDeTroca(), 0)} vezes maior que o do AgSCN: ele trocou Cl⁻ por SCN⁻ e apagou a cor. Você pingaria mais {fmt(extra)} mL no equilíbrio, e o cloreto sairia baixo.{/if}
  </p>
  <button type="button" class="recomecar" onclick={() => { filtrado = false; v = cor = des = 0; }}>{ja.length ? 'Outra amostra igual' : 'Recomeçar'}</button>
</section>

<style>.lupa { fill: var(--superficie); fill-opacity: 0.6; stroke: var(--texto); stroke-width: 2; } .ags { fill: var(--texto-secundario); stroke: var(--texto); stroke-width: 1; } .cl { fill: var(--acidos-suave); stroke: var(--acidos); stroke-width: 1.4; } .scn { fill: var(--solidos-suave); stroke: var(--solidos); stroke-width: 1.4; } .fe { fill: #c0392b; stroke: var(--texto); stroke-width: 1.4; } .ag-t { fill: var(--superficie); } .fe + .ag-t { fill: #fff; } .desce { fill: none; stroke: var(--erro); stroke-width: 2.6; } .funil { fill: var(--superficie); stroke: var(--texto); stroke-width: 2; stroke-linejoin: round; } .papel { fill: var(--borda); }</style>

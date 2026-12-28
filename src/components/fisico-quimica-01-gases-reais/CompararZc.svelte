<script lang="ts">
  // Cena 6 (parte 2): Z_c experimental de cada gás contra o 3/8 de van der Waals.
  import { GASES } from '../../lib/fisico-quimica-01-gases-reais';
  import { fmt } from './grafico';
  let { descricao }: { descricao: string } = $props();
  const ORDEM = ['Ne', 'He', 'O2', 'Ar', 'N2', 'CH4', 'CO2', 'NH3', 'H2O'];
  const gases = ORDEM.map((i) => GASES.find((g) => g.id === i)!);
  let sel = $state<string | null>(null);
  const escala = (z: number) => (z / 0.4) * 100;
</script>

<section role="group" class="cz" data-area="redox" aria-label="Z crítico experimental contra o de van der Waals">
  <p class="msg" id="zc-leg">Cada barra é o Z<sub>c</sub> medido; a linha vertical marca 0,375, o valor de qualquer gás de van der Waals.</p>
  <ul class="barras" role="list" aria-describedby="zc-leg">
    {#each gases as g}
      <li>
        <button type="button" class="linha" aria-pressed={sel === g.id} aria-label={`${g.nome}: Zc experimental ${fmt(g.Zc, 3)}`} onclick={() => (sel = sel === g.id ? null : g.id)}>
          <span class="nome">{g.formula}</span>
          <span class="trilho"><span class="preench" style={`width:${escala(g.Zc)}%`}></span><span class="ref" style={`left:${escala(0.375)}%`}></span></span>
          <span class="val">{fmt(g.Zc, 3)}</span>
        </button>
      </li>
    {/each}
  </ul>
  <p class="resultado" role="status" aria-live="polite">{#if sel}{@const g = gases.find((x) => x.id === sel)!}{g.nome}: Z<sub>c</sub> = {fmt(g.Zc, 3)}, {fmt(((0.375 - g.Zc) / 0.375) * 100, 0)}% abaixo de 0,375 (Atkins, Tab. 1.5, p. 991).{:else}Toque numa barra. Gases de moléculas pequenas e esféricas chegam perto; água e amônia, polares e com ligação de hidrogênio, ficam longe.{/if}</p>
  <span class="oculto">{descricao}</span>
</section>

<style>
  .cz { display: grid; gap: var(--espaco-3); min-width: 0; }
  .msg { margin: 0; font-size: var(--tamanho-rotulo); color: var(--texto-secundario); }
  .barras { list-style: none; margin: 0; padding: 0; display: grid; gap: 4px; }
  .linha { all: unset; box-sizing: border-box; width: 100%; display: grid; grid-template-columns: 3.5rem 1fr 3.5rem; gap: var(--espaco-2); align-items: center; font-size: var(--tamanho-rotulo); cursor: pointer; padding: 4px 0; min-height: 28px; }
  @media (pointer: coarse) { .linha { min-height: 44px; } }
  .linha:focus-visible { outline: var(--contorno-foco, 2px) solid var(--destaque); outline-offset: 2px; }
  .linha[aria-pressed="true"] .preench { background: var(--destaque); }
  .trilho { position: relative; display: block; background: var(--area-suave); border-radius: 4px; height: 16px; }
  .preench { display: block; height: 100%; background: var(--area); border-radius: 4px; }
  .ref { position: absolute; top: -3px; bottom: -3px; width: 2px; background: var(--texto); }
  .val { text-align: right; color: var(--texto-secundario); }
  .resultado { margin: 0; padding: var(--espaco-3); border: 2px solid var(--area); background: var(--area-suave); border-radius: var(--raio-md); font-size: var(--tamanho-rotulo); line-height: var(--linha-rotulo); }
  .oculto { position: absolute; width: 1px; height: 1px; overflow: hidden; clip: rect(0 0 0 0); }
</style>

<script lang="ts">
  import Regua from '../visuais/Regua.svelte';
  // Cenas 5 e 6. modo="equilibrio": o aluno prevê, pelo pKa, se o ácido é desprotonado pela base.
  // modo="ario": critérios estruturais (átomo, ressonância, indutivo, orbital) com pares da escala.
  import dados from '../../data/organica-01-estrutura-e-ressonancia.json';
  import { calcularEquilibrioAcidoBase, fracaoIonizada } from '../../lib/organica-01-estrutura-e-ressonancia';

  let { descricao, modo = 'equilibrio' }: { descricao: string; modo?: 'equilibrio' | 'ario' } = $props();
  const ESC = dados.escala_pka;
  const por = (id: string | null) => ESC.find((x) => x.id === id);
  const sci = (x: number) => {
    if (x >= 0.01 && x < 1000) return String(Math.round(x * 100) / 100).replace('.', ',');
    const e = Math.floor(Math.log10(x));
    return `${(x / Math.pow(10, e)).toFixed(2).replace('.', ',')} × 10^${e}`;
  };
  // equilíbrio
  let ac = $state<string | null>(null);
  let ba = $state<string | null>(null);
  let palpite = $state<boolean | null>(null);
  const a = $derived(por(ac));
  const b = $derived(por(ba));
  const eq = $derived(a && b ? calcularEquilibrioAcidoBase(a.pka, b.pka) : null);
  const reset = () => (palpite = null);
  // ARIO
  const PARES = dados.pares_ario;
  let p = $state(0);
  const par = $derived(PARES[p]);
  const forte = $derived(por(par.acido_forte));
  const fraco = $derived(por(par.acido_fraco));
  let pH = $state(7);
</script>

<section class="bal" data-area="estrutura" aria-label={modo === 'ario' ? 'Por que um ácido é mais forte' : 'Balança de pKa'}>
  {#if modo === 'equilibrio'}
    <div class="grupo" role="group" aria-label="Ácido que será desprotonado">
      <strong>Ácido</strong>
      {#each ESC as x}<button type="button" class="botao botao-secundario" aria-pressed={ac === x.id} onclick={() => { ac = x.id; reset(); }}>{x.texto}</button>{/each}
    </div>
    <div class="grupo" role="group" aria-label="Base: ânion do ácido">
      <strong>Base (ânion de)</strong>
      {#each ESC as x}<button type="button" class="botao botao-secundario" aria-pressed={ba === x.id} onclick={() => { ba = x.id; reset(); }}>{x.texto}</button>{/each}
    </div>
    <div class="resultado" role="status" aria-live="polite">
      {#if !eq}
        <span>Escolha um ácido e uma base. O ácido conjugado da base é o que está no segundo grupo.</span>
      {:else if palpite === null}
        <strong>{a?.texto} + base de {b?.texto}: o equilíbrio favorece os produtos?</strong>
        <div class="grupo">
          <button type="button" class="botao botao-secundario" onclick={() => (palpite = true)}>Sim, produtos</button>
          <button type="button" class="botao botao-secundario" onclick={() => (palpite = false)}>Não, reagentes</button>
        </div>
      {:else}
        <strong>{palpite === eq.favoreceProdutos ? 'Acertou.' : 'Não era isso.'} ΔpKa = {b?.pka} − ({a?.pka}) = {sci(eq.deltaPka)}</strong>
        <span>Keq = 10^ΔpKa = {sci(eq.keq)} · ΔG° = {sci(eq.deltaG0_kJmol)} kJ/mol a 25 °C. O equilíbrio favorece {eq.favoreceProdutos ? 'os produtos' : 'os reagentes'}: o próton vai para o lado do ácido mais fraco.</span>
        <span>Valores acima de 16 vêm de escalas fora da água pura (ordem de grandeza para comparar).</span>
      {/if}
    </div>
  {:else}
    <div class="grupo" role="group" aria-label="Critério">
      {#each PARES as x, k}<button type="button" class="botao botao-secundario" aria-pressed={p === k} onclick={() => (p = k)}>{x.rotulo}</button>{/each}
    </div>
    <div class="resultado" role="status" aria-live="polite">
      <strong>{par.rotulo}</strong>
      {#if forte && fraco}
        <span>{forte.texto} (pKa {String(forte.pka).replace('.', ',')}) é mais ácido que {fraco.texto} (pKa {String(fraco.pka).replace('.', ',')}): diferença de {sci(Math.abs(fraco.pka - forte.pka))} unidades, ou {sci(Math.pow(10, fraco.pka - forte.pka))} vezes em Ka.</span>
      {/if}
      <span>{par.explicacao}</span>
    </div>
    {#if forte && forte.pka < 15}
      <div class="ph">pH {String(pH).replace('.', ',')}
        <Regua bind:valor={pH} min={0} max={14} passo={0.5} marcas={[0, 7, 14]} rotulo="pH da solução" falado={(v) => `pH ${v}`} />
      </div>
      <p class="mini">Fração de {forte.texto} na forma de ânion neste pH: {sci(fracaoIonizada(forte.pka, pH) * 100)}%.</p>
    {/if}
  {/if}
</section>

<style>
  .bal { display: grid; gap: var(--espaco-3); min-width: 0; }
  .ph { display: grid; gap: 4px; font-size: var(--tamanho-rotulo); }
  .mini { margin: 0; font-size: var(--tamanho-rotulo); color: var(--texto-secundario); }
  .botao[aria-pressed="true"] { background: var(--area-suave); color: var(--area); outline: 2px solid var(--area); outline-offset: 1px; }
  .botao:focus-visible { outline: var(--contorno-foco, 2px) solid var(--destaque); outline-offset: 2px; }
  .grupo { display: flex; flex-wrap: wrap; gap: var(--espaco-2); align-items: center; }
  .resultado { display: grid; gap: 4px; padding: var(--espaco-3); border: 2px solid var(--area); background: var(--area-suave); border-radius: var(--raio-md); font-size: var(--tamanho-rotulo); line-height: var(--linha-rotulo); }
</style>

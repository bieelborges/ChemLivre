<script lang="ts">
  // Barras em escala logarítmica: nucleofilicidade (Tab. 11.1, p. 368) e solventes (p. 371). Toque numa barra para ver o valor.
  import { NUCLEOFILOS, SOLVENTES } from '../../lib/organica-04-sn1-sn2-e1-e2';
  let { descricao, modo = 'nucleofilo' }: { descricao: string; modo?: 'nucleofilo' | 'solvente' } = $props();
  let escolhido = $state<string | null>(null);
  let verTudo = $state(false);

  const itens = $derived(modo === 'nucleofilo'
    ? NUCLEOFILOS.map((n) => ({ id: n.id, rot: n.formula, relativa: n.relativa, tipo: 'ânion ou neutro', protico: false }))
    : SOLVENTES.map((s) => ({ id: s.id, rot: s.nome, relativa: s.relativa, tipo: s.protico ? 'prótico' : 'aprótico polar', protico: s.protico })));
  const maxLog = $derived(Math.log10(Math.max(...itens.map((i) => i.relativa))));
  const larg = (v: number) => 4 + (Math.log10(v) / maxLog) * 96;
  const sel = $derived(itens.find((i) => i.id === escolhido));
  const fmt = (v: number) => v.toLocaleString('pt-BR');
</script>

<section role="group" class="cn" data-area="estrutura" aria-label={modo === 'nucleofilo' ? 'Nucleofilicidade relativa' : 'Efeito do solvente na SN2'}>
  <p class="msg">{modo === 'nucleofilo' ? 'Nu⁻ + CH₃Br: rapidez relativa (água = 1), escala logarítmica.' : '1-bromobutano + N₃⁻: rapidez relativa (metanol = 1), escala logarítmica.'}</p>
  <ul class="barras" role="list">
    {#each itens as i}
      <li>
        <button type="button" class="barra" aria-pressed={escolhido === i.id} aria-label={`${i.rot}: ${fmt(i.relativa)} vezes`} onclick={() => (escolhido = i.id)}>
          <span class="nome">{i.rot}</span>
          <span class="trilho"><span class="preench" class:aprot={modo === 'solvente' && !i.protico} style={`width:${larg(i.relativa)}%`}></span></span>
          {#if verTudo || escolhido === i.id}<span class="val">{fmt(i.relativa)}</span>{/if}
        </button>
      </li>
    {/each}
  </ul>
  <button type="button" class="botao botao-secundario" onclick={() => (verTudo = !verTudo)}>{verTudo ? 'Esconder os valores' : 'Mostrar todos os valores'}</button>
  <div class="resultado" role="status" aria-live="polite">
    {#if modo === 'nucleofilo'}
      <strong>Mesmo átomo: nucleofilicidade acompanha a basicidade (HO⁻ &gt; CH₃CO₂⁻ &gt; H₂O). Descendo na coluna, sobe: HS⁻ &gt; HO⁻ e I⁻ &gt; Cl⁻.</strong>
      <span>Fonte: McMurry, Tab. 11.1, p. 368 e texto seguinte.</span>
    {:else}
      <strong>Os apróticos polares rodeiam o cátion e deixam o ânion "nu": do metanol ao HMPA, 200 000 vezes.</strong>
      <span>Fonte: McMurry, p. 371.</span>
    {/if}
    {#if sel}<span>Selecionado: {sel.rot}, {sel.tipo}, {fmt(sel.relativa)} vezes.</span>{/if}
  </div>
  <span class="oculto">{descricao}</span>
</section>

<style>
  .cn { display: grid; gap: var(--espaco-3); min-width: 0; }
  .msg { margin: 0; font-size: var(--tamanho-rotulo); color: var(--texto-secundario); }
  .barras { list-style: none; margin: 0; padding: 0; display: grid; gap: 4px; }
  .barra { display: grid; grid-template-columns: 6.5rem 1fr auto; gap: var(--espaco-2); align-items: center; width: 100%; background: transparent; border: 0; padding: 4px; text-align: left; cursor: pointer; font: inherit; color: var(--texto); border-radius: var(--raio-md); min-height: 36px; }
  @media (pointer: coarse) { .barras { gap: 0; } .barra { min-height: 44px; } }
  .barra[aria-pressed="true"] { outline: 2px solid var(--area); }
  .barra:focus-visible { outline: var(--contorno-foco, 2px) solid var(--destaque); outline-offset: 2px; }
  .nome { font-size: var(--tamanho-rotulo); }
  .trilho { display: block; background: var(--area-suave); border-radius: 4px; height: 14px; }
  .preench { display: block; height: 100%; background: var(--area); border-radius: 4px; }
  .preench.aprot { background: var(--destaque); }
  .val { font-size: 0.85em; color: var(--texto-secundario); min-width: 4.5rem; text-align: right; }
  .botao:focus-visible { outline: var(--contorno-foco, 2px) solid var(--destaque); outline-offset: 2px; }
  .resultado { display: grid; gap: 4px; padding: var(--espaco-3); border: 2px solid var(--area); background: var(--area-suave); border-radius: var(--raio-md); font-size: var(--tamanho-rotulo); line-height: var(--linha-rotulo); }
  .oculto { position: absolute; width: 1px; height: 1px; overflow: hidden; clip: rect(0 0 0 0); }
</style>

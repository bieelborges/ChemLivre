<script lang="ts">
  // ============================================================
  // TabelaDeLigantes.svelte — cena "ligantes": a Tab. 13.1 do Miessler (p. 473–474) como uma grade larga.
  //
  // Cada coluna é "quantos elétrons o ligante doa". Um seletor troca o método: no A (par doador) o ligante
  // é contado como íon (Cl⁻, C₅H₅⁻, NO⁺...), no B (ligante neutro) como espécie neutra. Os cartões MUDAM DE
  // COLUNA quando se troca o método: é isso que a figura ensina (o Cp doa 6 no A e 5 no B; o total do
  // complexo é o mesmo porque o metal compensa). Nenhum método tem destaque (o livro não privilegia, p. 474).
  // O selo ηⁿ marca a hapticidade (p. 470–471). Tocar num ligante abre o cartão colado a ele, com as duas
  // doações, a hapticidade, a função L/X do método CLC quando o livro a escreve (p. 511) e os sítios do NC.
  //
  // Teclado: o seletor do método usa ← →; os ligantes são botões (Tab, Enter abre o cartão; Esc fecha).
  // Props: descricao (obrigatório).
  // ============================================================
  import CartaoItem from '../visuais/CartaoItem.svelte';
  import {
    FONTE_CLC,
    FONTE_LIGANTES,
    LIGANTES,
    denticidade,
    funcaoCLC,
    hapticidade,
    rotuloIonico,
    rotuloLigante,
    sitios,
    sitiosDerivado,
    type Ligante,
    type Metodo,
  } from '../../lib/organometalica';

  interface Props {
    descricao: string;
  }
  let { descricao }: Props = $props();

  let metodo = $state<Metodo>('B');
  const doacao = (l: Ligante) => (metodo === 'A' ? l.A : l.B);
  // colunas: todas as doações que aparecem em algum dos dois métodos (fixas: os cartões é que se movem)
  const COLUNAS = [...new Set(LIGANTES.flatMap((l) => [l.A, l.B]))].sort((a, b) => a - b);
  const SUP = '⁰¹²³⁴⁵⁶⁷⁸⁹';
  // tabela LARGA, não comprida (regra 6): coluna com muitos ligantes ganha subcolunas (até 4 por linha)
  const peso = (n: number) => Math.max(1, Math.ceil(LIGANTES.filter((l) => doacao(l) === n).length / 4));
  const colunasCss = $derived(COLUNAS.map((n) => `minmax(${peso(n) * 4.5}rem, ${peso(n)}fr)`).join(' '));

  let cartao: CartaoItem | undefined = $state();
  let sel = $state<Ligante | null>(null);
  function abrir(ev: MouseEvent, l: Ligante) {
    sel = l;
    cartao?.abrir(ev.currentTarget as HTMLElement);
  }
  function teclaMetodo(ev: KeyboardEvent) {
    if (!['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown'].includes(ev.key)) return;
    ev.preventDefault();
    metodo = metodo === 'A' ? 'B' : 'A';
    (ev.currentTarget as HTMLElement).parentElement?.querySelector<HTMLElement>('[aria-checked="true"]')?.focus();
  }
  const cargaTexto = (q: number | null) => (q === null ? 'o livro não dá' : q === 0 ? 'neutro' : q > 0 ? `+${q}` : `−${-q}`);
</script>

<section class="tabela cartao" data-area="elementos" aria-label={descricao}>
  <div class="topo">
    <span class="rot" id="rot-met">Contar como</span>
    <div class="seletor" role="radiogroup" aria-labelledby="rot-met">
      {#each [{ m: 'A', t: 'A: íon (par doador)' }, { m: 'B', t: 'B: neutro' }] as op}
        <button
          type="button"
          role="radio"
          aria-checked={metodo === op.m}
          tabindex={metodo === op.m ? 0 : -1}
          onclick={() => (metodo = op.m as Metodo)}
          onkeydown={teclaMetodo}>{op.t}</button
        >
      {/each}
    </div>
  </div>

  <div class="grade" style:grid-template-columns={colunasCss} role="list" aria-label={`Ligantes por elétrons doados, método ${metodo}`}>
    {#each COLUNAS as n}
      <div class="col" role="listitem" style:--sub={peso(n)}>
        <div class="cab"><span class="num">{n}</span> e⁻</div>
        {#each LIGANTES.filter((l) => doacao(l) === n) as l (l.id)}
          {@const eta = hapticidade(l.id)}
          <button type="button" class="lig" aria-label={`${l.nome}: doa ${n} elétrons no método ${metodo}`} onclick={(ev) => abrir(ev, l)}>
            <span>{metodo === 'A' ? rotuloIonico(l) : rotuloLigante(l.id)}</span>
            {#if eta > 1}<span class="eta" aria-hidden="true">η{SUP[eta]}</span>{/if}
          </button>
        {/each}
      </div>
    {/each}
  </div>
  <p class="sec">ηⁿ: o ligante toca o metal por n átomos. {FONTE_LIGANTES.split(';')[0]}.</p>

  <CartaoItem bind:this={cartao} rotulo={sel ? `Ligante: ${sel.nome}` : 'Ligante'} titulo={sel?.nome ?? ''}>
    {#if sel}
      {@const clc = funcaoCLC(sel.id)}
      <p>
        Método A: <strong class="mono">{sel.A} e⁻</strong> como {rotuloIonico(sel)} (carga {cargaTexto(sel.carga_A)}) ·
        método B: <strong class="mono">{sel.B} e⁻</strong> como {rotuloLigante(sel.id)} neutro.
      </p>
      <p>
        {#if hapticidade(sel.id) > 1}Hapticidade η{SUP[hapticidade(sel.id)]}.{:else if denticidade(sel.id) > 1}Quelato: liga por 2 átomos de N.{:else}Liga por um átomo.{/if}
        Ocupa {sitios(sel.id)} {sitios(sel.id) === 1 ? 'sítio' : 'sítios'} no NC{sitiosDerivado(sel.id) ? ' (derivado aqui pela mesma regra do Cp; o livro não classifica)' : ''}.
      </p>
      <p>
        CLC: {#if clc}<strong>{clc}</strong> ({FONTE_CLC}){:else}<span class="sec">o livro não classifica este ligante na p. 511</span>{/if}
      </p>
      {#if sel.nota}<p class="sec">{sel.nota}</p>{/if}
    {/if}
  </CartaoItem>
</section>

<style>
  .tabela {
    display: grid;
    gap: var(--espaco-3);
    min-width: 0;
  }
  .topo {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: var(--espaco-2) var(--espaco-3);
  }
  .rot {
    font-weight: 600;
    font-size: var(--tamanho-rotulo);
  }
  .sec {
    margin: 0;
    color: var(--texto-secundario);
    font-size: var(--tamanho-rotulo);
  }
  .seletor {
    display: inline-flex;
    max-width: 100%;
    border: var(--borda-fina) solid var(--borda);
    border-radius: var(--raio-pilula);
    padding: 2px;
  }
  .seletor button {
    min-height: var(--altura-toque);
    min-width: 0;
    flex: 1 1 0; /* os dois botões dividem a largura: não passam do celular */
    padding: 0 var(--espaco-3);
    font: inherit;
    font-size: var(--tamanho-rotulo);
    color: var(--texto);
    background: none;
    border: 0;
    border-radius: var(--raio-pilula);
    cursor: pointer;
  }
  .seletor button[aria-checked='true'] {
    background: var(--area-suave);
    color: var(--area);
    font-weight: 700;
    box-shadow: inset 0 0 0 2px var(--area);
  }
  .grade {
    display: grid;
    gap: var(--espaco-2);
    overflow-x: auto;
  }
  @media (max-width: 640px) {
    .grade {
      grid-template-columns: repeat(2, minmax(0, 1fr)) !important;
      overflow-x: visible;
    }
    .col {
      --sub: 1 !important;
    }
  }
  .col {
    display: grid;
    grid-template-columns: repeat(var(--sub, 1), minmax(0, 1fr));
    gap: var(--espaco-1);
    align-content: start;
    padding: var(--espaco-2);
    background: var(--fundo);
    border-radius: var(--raio-sm);
  }
  .cab {
    grid-column: 1 / -1;
    font-size: var(--tamanho-rotulo);
    color: var(--texto-secundario);
    text-align: center;
  }
  .num {
    font-family: var(--fonte-mono);
    font-size: var(--tamanho-h3);
    color: var(--texto);
  }
  .lig {
    display: flex;
    justify-content: space-between;
    align-items: center;
    gap: var(--espaco-1);
    min-height: var(--altura-toque);
    padding: 0 var(--espaco-2);
    font: inherit;
    font-size: var(--tamanho-rotulo);
    color: var(--texto);
    background: var(--superficie);
    border: var(--borda-fina) solid var(--borda);
    border-radius: var(--raio-sm);
    cursor: pointer;
    text-align: left;
  }
  .lig:hover {
    border-color: var(--area);
  }
  .lig:focus-visible,
  .seletor button:focus-visible {
    outline: var(--contorno-foco) solid var(--destaque);
    outline-offset: 2px;
  }
  .eta {
    padding: 0 4px;
    border-radius: 4px;
    background: var(--area-suave);
    color: var(--area);
    font-size: var(--tamanho-legenda);
    font-weight: 700;
  }
  .mono {
    font-family: var(--fonte-mono);
  }
  @media (prefers-reduced-motion: no-preference) {
    .lig {
      transition: border-color 0.15s;
    }
  }
</style>

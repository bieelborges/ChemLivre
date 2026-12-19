<script module lang="ts">
  // ============================================================
  // FormulaViva.svelte — uma fórmula com NOME em que cada símbolo é um objeto tocável, ligado a uma figura
  // (docs/arquivo/PLANO_VISUAL.md, seção 2, regra 5). Biblioteca GENÉRICA: serve a todos os módulos (Z_ef = Z − σ,
  // ordem de ligação, K, ΔG = −nFE°...).
  //
  // ---------- PROPS ----------
  //   termos        (obrigatório) a fórmula, da esquerda para a direita: cada item é
  //                   · um texto (operador ou número fixo): '=', '−', '(', '1/2', '×'
  //                   · ou um SÍMBOLO: { id, simbolo, sub?, sup?, nome, explicacao?, valor?, fonte?, italico? }
  //                     - id: chave do símbolo (a figura reage a ela), ex.: 'sigma'
  //                     - simbolo: o que aparece ('Z', 'σ', 'ΔG'); sub/sup: índice e expoente ('ef', '°')
  //                     - nome: nome curto no cartão ("constante de blindagem")
  //                     - explicacao: 1–2 frases (palavras próprias; com página se tiver número)
  //                     - valor: valor do exemplo, já formatado ("3,45"); aparece no cartão e, com mostrarValores, sob o símbolo
  //                     - fonte: de onde vem o valor (livro e página)
  //                     - italico: padrão = true (símbolo de grandeza, latino ou grego, vai em itálico pela IUPAC);
  //                       use false para rótulos e operadores (o Δ de ΔG, "pH", nomes de orbitais)
  //   descricao     (obrigatório) frase para leitor de tela: o que a fórmula diz
  //   ativo         ($bindable) id do símbolo ativo (null = nenhum). Use bind:ativo para ligar a uma figura no mesmo componente
  //   aoEscolher    (opcional) avisa (id | null) quando o aluno toca num símbolo
  //   canal         (opcional) nome de um canal compartilhado (canal.svelte.ts) para ligar a uma figura em OUTRA ilha
  //   mostrarValores (opcional, false) escreve o valor de cada símbolo embaixo dele
  //   tamanho       'normal' | 'grande' (padrão 'grande')
  //   area          família de cor (data-area), padrão 'estrutura'
  //   abrirCartao   (opcional, true) tocar abre também o cartão com nome/explicação colado ao símbolo
  //
  // ---------- USO ----------
  //   <FormulaViva client:visible descricao="Z efetiva é Z menos sigma" canal="zef"
  //     termos={[{ id: 'zef', simbolo: 'Z', sub: 'ef', nome: 'carga nuclear efetiva' }, '=',
  //              { id: 'Z', simbolo: 'Z', nome: 'número atômico' }, '−', { id: 'sigma', simbolo: 'σ', nome: 'blindagem' }]} />
  //
  // Interação: tocar (ou Enter/espaço) num símbolo o ativa e abre o cartão COLADO a ele (CartaoItem); tocar de novo
  // desativa. ← e → passam de um símbolo para o outro. Sem KaTeX no navegador: a fórmula é HTML com <var>, <sub>,
  // <sup> (leve, e cada pedaço vira botão).
  // ============================================================
  export interface SimboloFormula {
    id: string;
    simbolo: string;
    sub?: string;
    sup?: string;
    nome: string;
    explicacao?: string;
    valor?: string;
    fonte?: string;
    italico?: boolean;
  }
  export type TermoFormula = string | SimboloFormula;
</script>

<script lang="ts">
  import CartaoItem from './CartaoItem.svelte';
  import { canais } from './canal.svelte';

  interface Props {
    termos: TermoFormula[];
    descricao: string;
    ativo?: string | null;
    aoEscolher?: (id: string | null) => void;
    canal?: string;
    mostrarValores?: boolean;
    tamanho?: 'normal' | 'grande';
    area?: string;
    abrirCartao?: boolean;
  }
  let {
    termos,
    descricao,
    ativo = $bindable(null),
    aoEscolher,
    canal,
    mostrarValores = false,
    tamanho = 'grande',
    area = 'estrutura',
    abrirCartao = true,
  }: Props = $props();

  const uid = $props.id();
  let cartao: CartaoItem | undefined = $state();
  let botoes: HTMLButtonElement[] = $state([]);
  let noCartao = $state<SimboloFormula | null>(null);

  const simbolos = $derived(termos.filter((t): t is SimboloFormula => typeof t !== 'string'));
  // símbolo ativo: o da prop, ou o do canal compartilhado (quando outra ilha mudou)
  const ativoAgora = $derived(canal ? (canais[canal] ?? null) : ativo);

  /** Símbolo de grandeza vai em itálico (IUPAC, "livro verde"); rótulos e operadores pedem italico: false. */
  const ehItalico = (s: SimboloFormula) => s.italico ?? true;

  function escolher(s: SimboloFormula, k: number) {
    const novo = ativoAgora === s.id ? null : s.id;
    ativo = novo;
    if (canal) canais[canal] = novo;
    aoEscolher?.(novo);
    if (novo && abrirCartao) {
      noCartao = s;
      cartao?.abrir(botoes[k]);
    } else cartao?.fechar();
  }

  function tecla(ev: KeyboardEvent, k: number) {
    const passo = ev.key === 'ArrowRight' ? 1 : ev.key === 'ArrowLeft' ? -1 : 0;
    if (!passo) return;
    ev.preventDefault();
    botoes[(k + passo + simbolos.length) % simbolos.length]?.focus();
  }

  // índice do símbolo dentro da lista de símbolos (para guardar o botão)
  const indiceDe = (s: SimboloFormula) => simbolos.indexOf(s);
</script>

<div class={`formula-viva ${tamanho}`} data-area={area} role="group" aria-label={descricao} aria-describedby={`${uid}-dica`}>
  <span class="linha">
    {#each termos as t}
      {#if typeof t === 'string'}
        <span class="op">{t}</span>
      {:else}
        {@const k = indiceDe(t)}
        <span class="peca">
          <button
            type="button"
            class="simbolo"
            class:ativo={ativoAgora === t.id}
            aria-pressed={ativoAgora === t.id}
            aria-label={`${t.simbolo}${t.sub ? ` ${t.sub}` : ''}${t.sup ? ` ${t.sup}` : ''}: ${t.nome}${t.valor ? `, ${t.valor}` : ''}`}
            bind:this={botoes[k]}
            onclick={() => escolher(t, k)}
            onkeydown={(ev) => tecla(ev, k)}
          >
            {#if ehItalico(t)}<var>{t.simbolo}</var>{:else}<span class="reto">{t.simbolo}</span>{/if}{#if t.sub}<sub>{t.sub}</sub>{/if}{#if t.sup}<sup>{t.sup}</sup>{/if}
          </button>
          {#if mostrarValores && t.valor}<span class="valor" aria-hidden="true">{t.valor}</span>{/if}
        </span>
      {/if}
    {/each}
  </span>
  <span id={`${uid}-dica`} class="so-leitor">Cada símbolo é um botão: toque para ver o que ele é e destacá-lo na figura; setas esquerda e direita passam de um para o outro.</span>
</div>

<CartaoItem bind:this={cartao} rotulo={noCartao ? `Símbolo ${noCartao.simbolo}: ${noCartao.nome}` : 'Símbolo da fórmula'} titulo={noCartao?.nome}>
  {#if noCartao}
    {#if noCartao.explicacao}<p>{noCartao.explicacao}</p>{/if}
    {#if noCartao.valor}<p class="mono">No exemplo: {noCartao.simbolo}{noCartao.sub ?? ''} = <strong>{noCartao.valor}</strong></p>{/if}
    {#if noCartao.fonte}<p class="legenda">Fonte: {noCartao.fonte}</p>{/if}
  {/if}
</CartaoItem>

<style>
  .formula-viva {
    display: flex;
    justify-content: center;
    overflow-x: auto; /* fórmula longa rola em vez de quebrar a página a 390 px */
    padding: var(--espaco-2) 0;
  }
  .linha {
    display: inline-flex;
    align-items: flex-start;
    gap: var(--espaco-1);
    font-family: var(--fonte-titulo);
    color: var(--texto);
    white-space: nowrap;
  }
  .grande .linha {
    font-size: var(--tamanho-h2);
    line-height: 1.2;
  }
  .normal .linha {
    font-size: var(--tamanho-formula, var(--tamanho-h3));
    line-height: 1.3;
  }
  .op {
    display: inline-flex;
    align-items: center;
    min-height: var(--altura-toque);
    padding: 0 var(--espaco-1);
    color: var(--texto-secundario);
  }
  .peca {
    display: inline-grid;
    justify-items: center;
  }
  .simbolo {
    min-width: var(--altura-toque);
    min-height: var(--altura-toque);
    padding: 0 var(--espaco-2);
    font: inherit;
    color: inherit;
    background: none;
    border: 0;
    border-bottom: 2px dashed color-mix(in srgb, var(--area) 55%, transparent);
    border-radius: var(--raio-sm) var(--raio-sm) 0 0;
    cursor: pointer;
  }
  .simbolo:hover {
    background: var(--area-suave);
  }
  .simbolo.ativo {
    background: var(--area-suave);
    color: var(--area);
    border-bottom: 3px solid var(--area);
  }
  .simbolo:focus-visible {
    outline: var(--contorno-foco) solid var(--destaque);
    outline-offset: 2px;
  }
  var {
    font-style: italic;
  }
  sub,
  sup {
    font-size: 0.6em;
    font-style: normal;
  }
  .valor {
    font-family: var(--fonte-mono);
    font-size: var(--tamanho-rotulo);
    color: var(--texto-secundario);
  }
</style>

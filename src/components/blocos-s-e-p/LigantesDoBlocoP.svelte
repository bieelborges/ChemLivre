<script lang="ts">
  // ============================================================
  // LigantesDoBlocoP.svelte — cartões "N, P, O e S como ligantes" (mais o CO e o NO): quem doa o par a um metal
  // de transição e a classe HSAB do doador (Tabela 6.14 do Miessler, a mesma do módulo 5; o teste confere que os dois
  // módulos concordam). Os cartões ficam em duas colunas, duro × mole, para a comparação saltar aos olhos; o que o
  // livro não classifica fica à parte ("o livro não classifica"), nunca num lado inventado.
  // A classe aparece escrita (não só pela cor). Tocar no cartão abre a ficha com a nota e as ligações para os
  // módulos 5 (HSAB), 9 (coordenação) e 14a (CO e retrodoação).
  // Teclado: cada ligante é um botão (Tab; Enter abre, Esc fecha).
  // Props: descricao (obrigatório).
  // ============================================================
  import CartaoItem from '../visuais/CartaoItem.svelte';
  import { url } from '../../lib/caminhos';
  import { LIGANTES_B, type LiganteB } from '../../lib/blocos-s-e-p-b';

  interface Props {
    descricao: string;
  }
  let { descricao }: Props = $props();

  const COLUNAS = [
    { chave: 'duro', titulo: 'base dura' },
    { chave: 'mole', titulo: 'base mole' },
    { chave: null, titulo: 'o livro não classifica' },
  ] as const;

  let cartao: CartaoItem | undefined = $state();
  let ficha = $state.raw<LiganteB | null>(null);
  function abrir(ev: MouseEvent, l: LiganteB) {
    ficha = l;
    cartao?.abrir(ev.currentTarget as HTMLElement);
  }
  /** a fórmula com o átomo doador destacado: "NH₃" → ["", "N", "H₃"] */
  function partes(l: LiganteB): [string, string, string] {
    const i = l.formula.indexOf(l.doador);
    return i < 0 ? [l.formula, '', ''] : [l.formula.slice(0, i), l.doador, l.formula.slice(i + l.doador.length)];
  }
</script>

<section class="ligantes cartao" data-area="elementos" aria-label={descricao}>
  <div class="colunas">
    {#each COLUNAS as c (c.titulo)}
      <div class="col">
        <p class="cab">{c.titulo}</p>
        <ul class="lista">
          {#each LIGANTES_B.filter((l) => l.hsab === c.chave) as l (l.id)}
            {@const [a, d, b] = partes(l)}
            <li>
              <button type="button" class="lig" onclick={(ev) => abrir(ev, l)} aria-label={`${l.formula}: doa o par pelo ${l.doador}; ${c.titulo}`}>
                <span class="f" aria-hidden="true">{a}<span class="doador">{d}</span>{b}</span>
                <span class="sec" aria-hidden="true">doa pelo {l.doador}</span>
              </button>
            </li>
          {/each}
        </ul>
      </div>
    {/each}
  </div>
  <p class="sec rodape">
    Átomo sublinhado: o que doa o par. Classes: <a href={url('/inorganica/acidos-e-bases')}>HSAB (módulo 5)</a> ·
    complexos: <a href={url('/inorganica/coordenacao-e-isomeria')}>módulo 9</a>.
  </p>

  <CartaoItem bind:this={cartao} rotulo={ficha ? `Ligante: ${ficha.formula}` : 'Ligante'} titulo={ficha?.formula ?? ''}>
    {#if ficha}
      <p>{ficha.nota}</p>
      <p>Classe HSAB: <strong>{ficha.hsab ?? 'o livro não classifica'}</strong>.</p>
      <p class="sec">{ficha.fonte}</p>
      {#if ficha.id === 'CO'}<p><a href={url('/inorganica/bloco-d-e-organometalica')}>Retrodoação (módulo 14a)</a></p>{/if}
    {/if}
  </CartaoItem>
</section>

<style>
  .ligantes {
    display: grid;
    gap: var(--espaco-3);
    min-width: 0;
  }
  .colunas {
    display: grid;
    grid-template-columns: repeat(3, minmax(0, 1fr));
    gap: var(--espaco-2);
    min-width: 0;
  }
  @media (max-width: 640px) {
    .colunas {
      grid-template-columns: minmax(0, 1fr);
    }
  }
  .col {
    display: grid;
    align-content: start;
    gap: var(--espaco-1);
    padding: var(--espaco-2);
    background: var(--fundo);
    border-radius: var(--raio-sm);
    min-width: 0;
  }
  .cab {
    margin: 0;
    font-weight: 700;
    font-size: var(--tamanho-rotulo);
  }
  .lista {
    list-style: none;
    margin: 0;
    padding: 0;
    display: grid;
    gap: var(--espaco-1);
  }
  .lig {
    display: flex;
    justify-content: space-between;
    align-items: center;
    gap: var(--espaco-2);
    width: 100%;
    min-height: var(--altura-toque);
    padding: 0 var(--espaco-2);
    font: inherit;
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
  .lig:focus-visible {
    outline: var(--contorno-foco) solid var(--destaque);
    outline-offset: 2px;
  }
  .f {
    font-family: var(--fonte-mono);
    font-size: var(--tamanho-h3);
  }
  .doador {
    color: var(--area);
    font-weight: 700;
    text-decoration: underline;
    text-underline-offset: 3px;
  }
  .sec {
    color: var(--texto-secundario);
    font-size: var(--tamanho-rotulo);
  }
  .rodape {
    margin: 0;
  }
</style>

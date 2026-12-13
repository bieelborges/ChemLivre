<script lang="ts">
  // ============================================================
  // Oxoacidos.svelte — cena "oxoácidos: a força cresce com o número de O". Grade larga: colunas = átomo central
  // (N, P, S, Cl), linhas = O terminais (O sem H, lidos das estruturas do livro). Cada ácido mostra o pKa do livro
  // (ou a frase de força, quando o livro não dá número). Descendo a grade, o pKa cai: é a regra do Miessler, p. 181,
  // que o módulo 5 explica; aqui ela aparece nos ácidos dos grupos 15 a 17, sem repetir a escala de pKa do módulo 5.
  // Tocar num ácido abre a ficha colada a ele.
  // Teclado: cada ácido é um botão (Tab; Enter abre, Esc fecha).
  // Props: descricao (obrigatório).
  // ============================================================
  import CartaoItem from '../visuais/CartaoItem.svelte';
  import { url } from '../../lib/caminhos';
  import { CENTRAIS_OXO, FONTE_OXOACIDOS, formulaNaTela, gradeOxoacidos, textoEstado, textoPKa, type Oxoacido } from '../../lib/blocos-s-e-p-b';

  interface Props {
    descricao: string;
  }
  let { descricao }: Props = $props();
  const GRADE = gradeOxoacidos();

  let cartao: CartaoItem | undefined = $state();
  let ficha = $state.raw<Oxoacido | null>(null);
  function abrir(ev: MouseEvent, a: Oxoacido) {
    ficha = a;
    cartao?.abrir(ev.currentTarget as HTMLElement);
  }
</script>

<section class="oxo cartao" data-area="elementos" aria-label={descricao}>
  <div class="grade" role="table" aria-label="Oxoácidos por átomo central e por número de O terminais">
    <div role="row" class="linha">
      <span role="columnheader" class="cab canto">O sem H</span>
      {#each CENTRAIS_OXO as c (c)}<span role="columnheader" class="cab">{c}</span>{/each}
    </div>
    {#each GRADE as l (l.o)}
      <div role="row" class="linha">
        <span role="rowheader" class="num">{l.o}</span>
        {#each l.celulas as cel (cel.central)}
          <div role="cell" class="celula" class:vazia={!cel.acidos.length}>
            {#each cel.acidos as a (a.formula)}
              <button type="button" class="acido" onclick={(ev) => abrir(ev, a)}>
                <span class="f">{formulaNaTela(a.formula)}</span>
                <span class="pk">{textoPKa(a)}</span>
              </button>
            {/each}
          </div>
        {/each}
      </div>
    {/each}
  </div>
  <p class="sec rodape">
    pKa a 298 K; o do HClO₄ vem entre parênteses no livro (estimado). A razão da tendência:
    <a href={url('/inorganica/acidos-e-bases')}>Ácidos e bases (módulo 5)</a>. Fonte: {FONTE_OXOACIDOS}.
  </p>

  <CartaoItem bind:this={cartao} rotulo={ficha ? `Ácido: ${ficha.formula}` : 'Ácido'} titulo={ficha ? formulaNaTela(ficha.formula) : ''}>
    {#if ficha}
      <p>
        Central {ficha.central} em <strong class="mono">{textoEstado(ficha.estado)}</strong>; {ficha.o_terminais}
        {ficha.o_terminais === 1 ? 'O terminal' : 'O terminais'} (sem H).
      </p>
      <p>{textoPKa(ficha)}{ficha.forca && ficha.pKa !== null ? `; ${ficha.forca}` : ''}{ficha.pKa_texto && ficha.forca ? `; ${ficha.forca}` : ''}.</p>
      <p class="sec">{ficha.fonte}</p>
    {/if}
  </CartaoItem>
</section>

<style>
  .oxo {
    display: grid;
    gap: var(--espaco-3);
    min-width: 0;
  }
  .grade {
    display: grid;
    gap: var(--espaco-1);
    min-width: 0;
  }
  .linha {
    display: grid;
    grid-template-columns: 4.5rem repeat(4, minmax(0, 1fr));
    gap: var(--espaco-1);
    min-width: 0;
  }
  .cab {
    font-size: var(--tamanho-rotulo);
    color: var(--texto-secundario);
    text-align: center;
  }
  .canto {
    text-align: left;
  }
  .num {
    align-self: center;
    font-family: var(--fonte-mono);
    font-size: var(--tamanho-h3);
  }
  .celula {
    display: flex;
    flex-wrap: wrap;
    gap: 4px;
    min-width: 0;
    min-height: 3.5rem;
    padding: 4px;
    background: var(--fundo);
    border-radius: var(--raio-sm);
  }
  .celula.vazia {
    background: none;
    border: var(--borda-fina) dashed var(--borda);
  }
  .acido {
    display: grid;
    gap: 0;
    min-height: var(--altura-toque);
    min-width: 0;
    flex: 1 1 6rem;
    padding: 4px var(--espaco-2);
    font: inherit;
    text-align: left;
    color: var(--texto);
    background: var(--superficie);
    border: var(--borda-fina) solid var(--borda);
    border-radius: var(--raio-sm);
    cursor: pointer;
  }
  .acido:hover {
    border-color: var(--area);
  }
  .acido:focus-visible {
    outline: var(--contorno-foco) solid var(--destaque);
    outline-offset: 2px;
  }
  .f {
    font-family: var(--fonte-mono);
    font-weight: 700;
  }
  .pk {
    font-size: var(--tamanho-rotulo);
    color: var(--texto-secundario);
    overflow-wrap: anywhere;
  }
  .sec {
    color: var(--texto-secundario);
    font-size: var(--tamanho-rotulo);
  }
  .rodape {
    margin: 0;
  }
  .mono {
    font-family: var(--fonte-mono);
  }
  @media (max-width: 640px) {
    .linha {
      grid-template-columns: 2.5rem repeat(4, minmax(0, 1fr));
    }
    .pk {
      font-size: var(--tamanho-legenda);
    }
  }
</style>

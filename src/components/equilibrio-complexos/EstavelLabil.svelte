<script lang="ts">
  // ============================================================
  // EstavelLabil.svelte — cena "estável × lábil": termodinâmica e cinética são eixos DIFERENTES.
  //
  // Quadro 2 × 2: linhas = estável / instável (K, ΔG; termodinâmica); colunas = lábil / inerte
  // (rapidez da troca; critério de Taube, t½ ≤ 1 min = lábil). Os dois exemplos da p. 432 do Miessler caem em
  // casas opostas da diagonal: é a prova visual de que uma coisa não decide a outra. As outras duas casas ficam
  // vazias de propósito (o livro não dá exemplo nelas; nada inventado).
  // Um segundo botão abre o efeito quelato CINÉTICO (p. 444), a ponte para o módulo 13.
  //
  // Teclado: os exemplos e os botões são <button>; o cartão abre colado (CartaoItem).
  // Props: descricao (obrigatório).
  // ============================================================
  import CartaoItem from '../visuais/CartaoItem.svelte';
  import { url } from '../../lib/caminhos';
  import { EXEMPLOS_LABIL, LABIL_INERTE, QUELATO_CINETICO, type Cinetica, type Termo } from '../../lib/equilibrio-complexos';

  interface Props {
    descricao: string;
  }
  let { descricao }: Props = $props();

  const LINHAS: { id: Termo; rotulo: string; dica: string }[] = [
    { id: 'estavel', rotulo: 'estável', dica: 'K grande' },
    { id: 'instavel', rotulo: 'instável', dica: 'ΔG < 0 para se desfazer' },
  ];
  const COLUNAS: { id: Cinetica; rotulo: string; dica: string }[] = [
    { id: 'labil', rotulo: 'lábil', dica: 'troca em ≤ 1 min' },
    { id: 'inerte', rotulo: 'inerte', dica: 'troca lenta' },
  ];
  const exemplo = (t: Termo, c: Cinetica) => EXEMPLOS_LABIL.find((e) => e.termo === t && e.cinetica === c);

  let escolhido = $state<(typeof EXEMPLOS_LABIL)[number] | null>(null);
  let cartao: CartaoItem | undefined = $state();
  let cartaoQuelato: CartaoItem | undefined = $state();
</script>

<section class="estavel cartao" data-area="coordenacao" aria-label={descricao}>
  <div class="grade" role="table" aria-label="Termodinâmica nas linhas, cinética nas colunas">
    <div role="row" class="linha cab">
      <span role="columnheader" class="canto"><span class="sec">termodinâmica ↓ · cinética →</span></span>
      {#each COLUNAS as c (c.id)}
        <span role="columnheader" class="cabeca"><strong>{c.rotulo}</strong><span class="sec">{c.dica}</span></span>
      {/each}
    </div>
    {#each LINHAS as l (l.id)}
      <div role="row" class="linha">
        <span role="rowheader" class="cabeca"><strong>{l.rotulo}</strong><span class="sec">{l.dica}</span></span>
        {#each COLUNAS as c (c.id)}
          {@const e = exemplo(l.id, c.id)}
          <span role="cell" class="casa" class:vazia={!e}>
            {#if e}
              <button
                type="button"
                class="botao exemplo"
                aria-label={`${e.especie}: ${l.rotulo} e ${c.rotulo}. Abrir explicação`}
                onclick={(ev) => {
                  escolhido = e;
                  cartao?.abrir(ev.currentTarget);
                }}>{e.especie}</button
              >
            {:else}
              <span class="sec">sem exemplo no livro</span>
            {/if}
          </span>
        {/each}
      </div>
    {/each}
  </div>

  <div class="acoes">
    <button type="button" class="botao botao-secundario" onclick={(e) => cartaoQuelato?.abrir(e.currentTarget)}>E o quelato, troca devagar?</button>
    <a class="link" href={url('/inorganica/mecanismos-de-reacao')}>Mecanismos (módulo 13)</a>
  </div>

  <CartaoItem bind:this={cartao} rotulo={escolhido ? `Exemplo: ${escolhido.especie}` : 'Exemplo'} titulo={escolhido?.especie ?? ''}>
    {#if escolhido}
      <p>{escolhido.texto}</p>
      <p class="sec">{LABIL_INERTE.descricao}</p>
      <p class="sec">Miessler, 5ª ed., p. 432</p>
    {/if}
  </CartaoItem>
  <CartaoItem bind:this={cartaoQuelato} rotulo="Efeito quelato cinético" titulo="Efeito quelato cinético">
    <p>{QUELATO_CINETICO.descricao}</p>
    <p class="sec">Miessler, 5ª ed., p. 444</p>
  </CartaoItem>
</section>

<style>
  .estavel {
    display: grid;
    gap: var(--espaco-3);
    min-width: 0;
  }
  .grade {
    display: grid;
    gap: var(--espaco-2);
    min-width: 0;
  }
  .linha {
    display: grid;
    grid-template-columns: minmax(4.5rem, 0.8fr) minmax(0, 1fr) minmax(0, 1fr); /* minmax(0,…): a grade não passa da largura do celular */
    gap: var(--espaco-2);
  }
  .cabeca,
  .canto {
    display: grid;
    align-content: center;
    gap: 2px;
  }
  .cab .cabeca {
    justify-items: center;
    text-align: center;
  }
  .casa {
    display: grid;
    place-items: center;
    min-height: 6rem;
    padding: var(--espaco-2);
    border-radius: var(--raio-md);
    background: var(--area-suave);
    border: 2px solid var(--area);
    text-align: center;
  }
  /* vazia: borda tracejada e fundo neutro (a diferença não depende só da cor) */
  .casa.vazia {
    background: var(--fundo);
    border: 2px dashed var(--borda);
  }
  .exemplo {
    background: var(--superficie);
    color: var(--texto);
    border: var(--borda-fina) solid var(--area);
    font-family: var(--fonte-mono);
    white-space: normal;
    max-width: 100%;
    min-width: 0;
    overflow-wrap: anywhere; /* a fórmula quebra em vez de passar da largura do celular */
  }
  .casa {
    min-width: 0;
  }
  .acoes {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: var(--espaco-3);
  }
  .sec {
    color: var(--texto-secundario);
    font-size: var(--tamanho-rotulo);
  }
  p {
    margin: 0 0 var(--espaco-1);
  }
</style>

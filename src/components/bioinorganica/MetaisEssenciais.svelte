<script lang="ts">
  // ============================================================
  // MetaisEssenciais.svelte — mapa dos 9 metais-traço do corpo humano (70 kg), da Tab. 28.1 do Housecroft
  // (2ª ed., p. 831). Cada casa traz o símbolo; o QUADRADO dentro dela cresce com a massa (20% a 100% da casa)
  // e a cor fica mais forte com ela (escala logarítmica: de 0,11 mg do V a 4200 mg do Fe são 4,6 décadas;
  // numa escala linear quase todos sumiriam). Legenda em espectro contínuo com os valores nos limites.
  // Tocar (ou Enter) num metal abre o cartão colado com massa e funções. O Cr tem borda tracejada: o livro diz
  // que o papel dele é "alegado, não provado" (pista que não depende de cor).
  // Um botão à parte abre os elementos "a granel" (Housecroft p. 830), que não entram no mapa de massa.
  //
  // Props: descricao (obrigatório).
  // ============================================================
  import CartaoItem from '../visuais/CartaoItem.svelte';
  import { ELEMENTOS_A_GRANEL, ESCALA_MASSA, FONTE_METAIS, METAIS, escalaVisual, posicaoLog, type Metal } from '../../lib/bioinorganica';

  interface Props {
    descricao: string;
  }
  let { descricao }: Props = $props();

  const num = (v: number) => (v < 1 ? v.toFixed(2) : v.toLocaleString('pt-BR')).replace('.', ',');
  // ordem da tabela periódica (como no livro): V, Cr, Mn, Fe, Co, Ni, Cu, Zn, Mo
  const itens = METAIS.map((m) => ({ ...m, ...escalaVisual(m.massa_mg) }));
  const DECADAS = [0.1, 1, 10, 100, 1000, 10000];

  let escolhido = $state<Metal | null>(null);
  let granel = $state(false);
  let cartao: CartaoItem | undefined = $state();
  function abrir(m: Metal | null, alvo: HTMLElement) {
    escolhido = m;
    granel = m === null;
    cartao?.abrir(alvo);
  }
  const titulo = $derived(granel ? 'Elementos a granel' : escolhido ? `${escolhido.metal}: ${num(escolhido.massa_mg)} mg` : '');
</script>

<section class="metais cartao" data-area="coordenacao" aria-label={descricao}>
  <ul class="grade" aria-label="Metais-traço num humano de 70 kg">
    {#each itens as m (m.metal)}
      <li>
        <button
          type="button"
          class="casa"
          class:alegado={!m.comprovado}
          aria-label={`${m.metal}: ${num(m.massa_mg)} mg${m.comprovado ? '' : ', papel alegado, não provado'}. Abrir ficha`}
          onclick={(e) => abrir(m, e.currentTarget)}
        >
          <span
            class="bloco"
            style:height={`${m.tamanho * 100}%`}
            style:background={`color-mix(in srgb, var(--area) ${Math.round(m.cor * 100)}%, var(--superficie))`}
          ></span>
          <span class="simbolo">{m.metal}</span>
          <span class="massa mono">{num(m.massa_mg)} mg</span>
        </button>
      </li>
    {/each}
  </ul>

  <div class="rodape">
    <div class="espectro" role="img" aria-label="Escala logarítmica de massa de 0,1 mg a 10 000 mg: quadrado maior e cor mais forte, mais massa no corpo">
      <span class="barra" aria-hidden="true"></span>
      <span class="marcas" aria-hidden="true">
        {#each DECADAS as d}
          <span class="mono" style:left={`${posicaoLog(d, ESCALA_MASSA.min, ESCALA_MASSA.max) * 100}%`}>{d < 1 ? '0,1' : d.toLocaleString('pt-BR')}</span>
        {/each}
      </span>
      <span class="unid sec">mg no corpo (escala log)</span>
    </div>
    <button type="button" class="botao botao-secundario" onclick={(e) => abrir(null, e.currentTarget)}>Elementos a granel</button>
  </div>
  <p class="sec fonte">{FONTE_METAIS}. Borda tracejada: papel alegado, não provado.</p>

  <CartaoItem bind:this={cartao} rotulo={titulo} {titulo}>
    {#if granel}
      <p><strong>{ELEMENTOS_A_GRANEL.lista}</strong></p>
      <p>{ELEMENTOS_A_GRANEL.funcoes}.</p>
      <p class="sec fonte">{ELEMENTOS_A_GRANEL.fonte}</p>
    {:else if escolhido}
      <p>{escolhido.funcoes}.</p>
      {#if !escolhido.comprovado}<p class="sec">O livro marca este papel como não comprovado.</p>{/if}
      <p class="sec fonte">{FONTE_METAIS}; humano médio de 70 kg.</p>
    {/if}
  </CartaoItem>
</section>

<style>
  .metais {
    display: grid;
    gap: var(--espaco-3);
    min-width: 0;
  }
  /* larga, não comprida: 9 colunas na tela larga, 5 no tablet, 3 no celular */
  .grade {
    list-style: none;
    margin: 0;
    padding: 0;
    display: grid;
    gap: var(--espaco-2);
    grid-template-columns: repeat(3, minmax(0, 1fr));
  }
  @media (min-width: 560px) {
    .grade {
      grid-template-columns: repeat(5, minmax(0, 1fr));
    }
  }
  @media (min-width: 860px) {
    .grade {
      grid-template-columns: repeat(9, minmax(0, 1fr));
    }
  }
  .casa {
    position: relative;
    width: 100%;
    aspect-ratio: 1 / 1.25;
    display: grid;
    grid-template-rows: 1fr auto;
    justify-items: center;
    padding: var(--espaco-1);
    font: inherit;
    color: var(--texto);
    background: var(--superficie);
    border: var(--borda-fina) solid var(--borda);
    border-radius: var(--raio-sm);
    cursor: pointer;
  }
  .casa.alegado {
    border: 2px dashed var(--texto-secundario);
  }
  .casa:hover {
    border-color: var(--area);
  }
  .casa:focus-visible {
    outline: var(--contorno-foco) solid var(--destaque);
    outline-offset: 2px;
  }
  /* o quadrado de massa fica centrado na parte de cima da casa */
  .bloco {
    grid-row: 1;
    grid-column: 1;
    align-self: center;
    aspect-ratio: 1;
    width: auto;
    border-radius: var(--raio-sm);
    border: var(--borda-fina) solid var(--area);
  }
  .simbolo {
    grid-row: 1;
    grid-column: 1;
    align-self: center;
    font-family: var(--fonte-titulo);
    font-size: var(--tamanho-h3);
    font-weight: 600;
    z-index: 1;
  }
  .simbolo {
    /* plaquinha atrás do símbolo: o contraste não depende da cor da casa */
    background: var(--superficie);
    color: var(--texto);
    padding: 0 var(--espaco-2);
    border-radius: var(--raio-pilula);
  }
  .massa {
    font-size: var(--tamanho-rotulo);
    color: var(--texto-secundario);
  }
  .mono {
    font-family: var(--fonte-mono);
  }
  .rodape {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    justify-content: space-between;
    gap: var(--espaco-3);
  }
  .espectro {
    flex: 1 1 18rem;
    max-width: 30rem;
    padding: 0 var(--espaco-3);
    display: grid;
    gap: var(--espaco-1);
  }
  .barra {
    height: 12px;
    border-radius: var(--raio-sm);
    border: var(--borda-fina) solid var(--borda);
    background: linear-gradient(to right, color-mix(in srgb, var(--area) 12%, var(--superficie)), var(--area));
  }
  .marcas {
    position: relative;
    height: 1.2rem;
  }
  .marcas span {
    position: absolute;
    transform: translateX(-50%);
    font-size: var(--tamanho-rotulo);
  }
  .sec {
    color: var(--texto-secundario);
    font-size: var(--tamanho-rotulo);
  }
  .fonte {
    margin: 0;
  }
</style>

<script lang="ts">
  // ============================================================
  // TiposDeIsomeria.svelte — fluxograma dos tipos de isomeria (Miessler, Fig. 9.7, p. 316), redesenhado.
  // Duas decisões levam a todas as folhas:
  //   1. "Mesmas ligações entre os mesmos átomos?"  Não → estruturais; Sim → estereoisômeros.
  //   2. (estereo) "Sobreponível à imagem no espelho?"  Sim → diastereoisômeros; Não → enantiômeros.
  // Cada folha é um botão: abre o cartão colado (CartaoItem) com um exemplo do livro e a página, e o caminho
  // percorrido até ela fica destacado (contorno + texto "caminho", nunca só a cor).
  // Dados: src/data/coordenacao.json → isomeria.tipos.
  //
  // Props:
  //   descricao (obrigatório) frase para leitor de tela
  // ============================================================
  import dados from '../../data/coordenacao.json';
  import CartaoItem from '../visuais/CartaoItem.svelte';

  interface Props {
    descricao: string;
  }
  let { descricao }: Props = $props();

  interface Tipo {
    id: string;
    nome: string;
    categoria: string;
    exemplos: { complexo: string; nota?: string }[];
    regra?: string;
    fonte: string;
  }
  const TIPOS = dados.isomeria.tipos as unknown as Tipo[];
  const tipo = (id: string) => TIPOS.find((t) => t.id === id)!;

  // as folhas, com o ramo de cada uma (para destacar o caminho)
  type Ramo = 'estrutural' | 'diastereo' | 'enantio';
  const FOLHAS: { id: string; rotulo: string; ramo: Ramo }[] = [
    { id: 'hidrato', rotulo: 'hidrato (hidratação)', ramo: 'estrutural' },
    { id: 'ionizacao', rotulo: 'ionização', ramo: 'estrutural' },
    { id: 'coordenacao', rotulo: 'coordenação', ramo: 'estrutural' },
    { id: 'ligacao', rotulo: 'ligação (ambidentado)', ramo: 'estrutural' },
    { id: 'cis-trans', rotulo: 'geométrica cis/trans', ramo: 'diastereo' },
    { id: 'fac-mer', rotulo: 'facial/meridional', ramo: 'diastereo' },
    { id: 'optica', rotulo: 'óptica Δ/Λ', ramo: 'enantio' },
  ];
  const folhasDe = (r: Ramo) => FOLHAS.filter((f) => f.ramo === r);

  let cartao: CartaoItem | undefined = $state();
  let escolhida = $state<string | null>(null);
  const ramo = $derived(escolhida ? FOLHAS.find((f) => f.id === escolhida)!.ramo : null);
  const aberto = $derived(escolhida ? tipo(escolhida) : null);
  function abrir(id: string, alvo: HTMLElement) {
    escolhida = id;
    cartao?.abrir(alvo);
  }
  const curta = (f: string) => f.replace('Miessler, Fischer e Tarr, Química Inorgânica, 5ª ed., Pearson, 2014', 'Miessler, 5ª ed.');
</script>

{#snippet folha(f: { id: string; rotulo: string })}
  <li>
    <button type="button" class="folha" class:escolhida={escolhida === f.id} aria-pressed={escolhida === f.id} onclick={(e) => abrir(f.id, e.currentTarget)}>{f.rotulo}</button>
  </li>
{/snippet}

<section class="fluxo" data-area="coordenacao" aria-label={descricao}>
  <div class="no raiz" class:caminho={ramo !== null}>Isômeros: mesma fórmula, arranjos diferentes</div>
  <div class="seta" aria-hidden="true">↓</div>
  <div class="no decisao" class:caminho={ramo !== null}>Mesmas ligações entre os mesmos átomos?</div>

  <div class="ramos">
    <div class="ramo" class:caminho={ramo === 'estrutural'}>
      <p class="resp"><span aria-hidden="true">↙</span> Não</p>
      <div class="no tipo-no">Isômeros estruturais</div>
      <ul class="folhas">
        {#each folhasDe('estrutural') as f (f.id)}{@render folha(f)}{/each}
      </ul>
    </div>
    <div class="ramo" class:caminho={ramo === 'diastereo' || ramo === 'enantio'}>
      <p class="resp">Sim <span aria-hidden="true">↘</span></p>
      <div class="no tipo-no">Estereoisômeros</div>
      <div class="seta" aria-hidden="true">↓</div>
      <div class="no decisao" class:caminho={ramo === 'diastereo' || ramo === 'enantio'}>Sobreponível à própria imagem no espelho?</div>
      <div class="sub">
        <div class="ramo" class:caminho={ramo === 'diastereo'}>
          <p class="resp">Sim</p>
          <div class="no tipo-no">Diastereoisômeros</div>
          <ul class="folhas">
            {#each folhasDe('diastereo') as f (f.id)}{@render folha(f)}{/each}
          </ul>
        </div>
        <div class="ramo" class:caminho={ramo === 'enantio'}>
          <p class="resp">Não</p>
          <div class="no tipo-no">Enantiômeros (quirais)</div>
          <ul class="folhas">
            {#each folhasDe('enantio') as f (f.id)}{@render folha(f)}{/each}
          </ul>
        </div>
      </div>
    </div>
  </div>
  <p class="nota">
    Redesenhado do fluxograma do Miessler (Fig. 9.7, p. 316). Toque numa folha para ver um exemplo; o caminho até ela fica com contorno grosso.
  </p>

  <CartaoItem bind:this={cartao} rotulo="Exemplo do tipo de isomeria" titulo={aberto ? `Isomeria ${aberto.nome}` : ''} aoMudar={(ab) => { if (!ab) escolhida = null; }}>
    {#if aberto}
      {#if aberto.regra}<p>{aberto.regra}</p>{/if}
      <ul class="exemplos">
        {#each aberto.exemplos as ex (ex.complexo)}
          <li><span class="mono">{ex.complexo}</span>{#if ex.nota} ({ex.nota}){/if}</li>
        {/each}
      </ul>
      <p class="fonte">{curta(aberto.fonte)}</p>
    {/if}
  </CartaoItem>
</section>

<style>
  .fluxo {
    display: grid;
    justify-items: center;
    gap: var(--espaco-1);
    min-width: 0;
  }
  .no {
    padding: var(--espaco-2) var(--espaco-3);
    border: var(--borda-fina) solid var(--borda);
    border-radius: var(--raio-sm);
    background: var(--superficie);
    color: var(--texto);
    text-align: center;
    max-width: 100%;
  }
  .raiz {
    font-weight: 600;
  }
  .decisao {
    border-style: dashed;
    border-color: var(--area);
    font-style: italic;
  }
  .tipo-no {
    font-weight: 600;
    background: var(--area-suave);
    color: var(--texto);
  }
  .no.caminho,
  .ramo.caminho > .tipo-no {
    border-width: 3px;
    border-color: var(--area);
  }
  .seta {
    color: var(--texto-secundario);
    line-height: 1;
  }
  .ramos {
    width: 100%;
    display: grid;
    grid-template-columns: minmax(0, 1fr) minmax(0, 2fr);
    gap: var(--espaco-3);
    border-top: 2px solid var(--borda);
    padding-top: var(--espaco-2);
  }
  .ramo {
    display: grid;
    justify-items: center;
    align-content: start;
    gap: var(--espaco-1);
    min-width: 0;
  }
  .sub {
    width: 100%;
    display: grid;
    grid-template-columns: minmax(0, 1fr) minmax(0, 1fr);
    gap: var(--espaco-2);
    border-top: 2px solid var(--borda);
    padding-top: var(--espaco-2);
  }
  .resp {
    margin: 0;
    font-size: var(--tamanho-rotulo);
    font-weight: 700;
    color: var(--texto-secundario);
  }
  .ramo.caminho > .resp {
    color: var(--area);
  }
  .folhas {
    list-style: none;
    margin: 0;
    padding: 0;
    display: grid;
    gap: var(--espaco-1);
    width: 100%;
  }
  .folha {
    width: 100%;
    min-height: var(--altura-toque);
    padding: var(--espaco-1) var(--espaco-2);
    font: inherit;
    font-size: var(--tamanho-rotulo);
    color: var(--texto);
    background: var(--superficie);
    border: var(--borda-fina) solid var(--borda);
    border-radius: var(--raio-pilula);
    cursor: pointer;
  }
  .folha:hover {
    border-color: var(--area);
  }
  .folha.escolhida {
    border: 3px solid var(--area);
    font-weight: 600;
  }
  .folha:focus-visible {
    outline: var(--contorno-foco) solid var(--destaque);
    outline-offset: 2px;
  }
  .nota,
  .fonte {
    margin: 0;
    font-size: var(--tamanho-legenda);
    line-height: var(--linha-legenda);
    color: var(--texto-secundario);
  }
  .exemplos {
    margin: 0;
    padding-left: 1.1em;
  }
  .mono {
    font-family: var(--fonte-mono);
  }
  /* celular: os dois ramos empilham; o ramo "estereo" mantém a sua subdivisão em duas colunas estreitas */
  @media (max-width: 559px) {
    .ramos {
      grid-template-columns: minmax(0, 1fr);
    }
  }
</style>

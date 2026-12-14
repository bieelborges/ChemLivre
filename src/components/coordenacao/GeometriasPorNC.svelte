<script lang="ts">
  // ============================================================
  // GeometriasPorNC.svelte — cartões enxutos das geometrias de coordenação, NC 2 a 6 (Miessler, seção 9.4, p. 330–338).
  // Cada cartão: o desenho em projeção (parado: girar é coisa da âncora, aqui não se repete o recurso), o nome,
  // o ângulo ideal, o grupo de ponto da forma idealizada e um exemplo do livro. "Mais" abre o cartão colado
  // com a observação, os outros exemplos e a página.
  // Dados: src/data/coordenacao.json → geometrias (coordenadas IDEALIZADAS, a tela avisa).
  //
  // Props:
  //   descricao (obrigatório) frase para leitor de tela
  // ============================================================
  import dados from '../../data/coordenacao.json';
  import CartaoItem from '../visuais/CartaoItem.svelte';
  import type { Vec } from '../../lib/isomeria';
  import { CAMERA, mul, projetar, rotX, rotZ, transposta } from './vista3d';

  interface Props {
    descricao: string;
  }
  let { descricao }: Props = $props();

  interface Geometria {
    nc: number;
    nome: string;
    arranjo: string;
    angulos_ideais: string[];
    grupo_de_ponto_idealizado?: string;
    exemplos: string[];
    observacao: string;
    coordenadas_idealizadas?: number[][];
    fonte: string;
  }
  // só as que têm coordenadas (NC 2 a 6); prisma trigonal, NC 7 e 8 ficam citados na nota
  const GEOMETRIAS = (dados.geometrias as unknown as Geometria[]).filter((g) => g.coordenadas_idealizadas);
  const SEM_DESENHO = (dados.geometrias as unknown as Geometria[]).filter((g) => !g.coordenadas_idealizadas);

  // vista: a câmera padrão (z na vertical) com 15° a mais de inclinação, para os arranjos planos não virarem uma linha
  // (o giro entra ANTES da câmera; para inclinar sem tombar o eixo z, desfazemos a câmera e refazemos com 30°)
  const GIRO = mul(transposta(CAMERA), mul(rotX(-30), rotZ(-25)));
  const L = 160;
  const R = 56;

  function desenho(g: Geometria) {
    const pts = g.coordenadas_idealizadas!.map((c) => projetar(c as Vec, GIRO, [L / 2, L / 2], R));
    const v = g.coordenadas_idealizadas! as Vec[];
    // arestas do poliedro: pares de ligantes à menor distância (com folga de 25%), como o "esqueleto" do livro
    const d = (i: number, j: number) => Math.hypot(v[i][0] - v[j][0], v[i][1] - v[j][1], v[i][2] - v[j][2]);
    let min = Infinity;
    for (let i = 0; i < v.length; i++) for (let j = i + 1; j < v.length; j++) min = Math.min(min, d(i, j));
    const arestas: [number, number][] = [];
    if (v.length > 2) for (let i = 0; i < v.length; i++) for (let j = i + 1; j < v.length; j++) if (d(i, j) <= min * 1.25) arestas.push([i, j]);
    const ordem = pts.map((_, i) => i).sort((a, b) => pts[b].prof - pts[a].prof);
    return { pts, arestas, ordem };
  }
  const DESENHOS = GEOMETRIAS.map(desenho);

  let cartao: CartaoItem | undefined = $state();
  let aberta = $state<Geometria | null>(null);
  function abrir(g: Geometria, alvo: HTMLElement) {
    aberta = g;
    cartao?.abrir(alvo);
  }
  const curta = (f: string) => f.replace('Miessler, Fischer e Tarr, Química Inorgânica, 5ª ed., Pearson, 2014', 'Miessler, 5ª ed.');
</script>

<section class="geometrias" data-area="coordenacao" aria-label={descricao}>
  <ul class="grade">
    {#each GEOMETRIAS as g, k (g.nome)}
      {@const D = DESENHOS[k]}
      <li class="cartao item">
        <p class="nc">NC {g.nc}</p>
        <svg viewBox={`0 0 ${L} ${L}`} role="img" aria-label={`Geometria ${g.nome}: ${g.arranjo}`}>
          {#each D.arestas as [i, j]}
            <line class="aresta" x1={D.pts[i].x} y1={D.pts[i].y} x2={D.pts[j].x} y2={D.pts[j].y} />
          {/each}
          {#each D.ordem as i (i)}
            {#if D.pts[i].prof > 0}
              <line class="ligacao" x1={L / 2} y1={L / 2} x2={D.pts[i].x} y2={D.pts[i].y} />
              <circle class="lig" cx={D.pts[i].x} cy={D.pts[i].y} r={9 - D.pts[i].prof * 1.5} />
            {/if}
          {/each}
          <circle class="metal" cx={L / 2} cy={L / 2} r="9" />
          {#each D.ordem as i (i)}
            {#if D.pts[i].prof <= 0}
              <line class="ligacao" x1={L / 2} y1={L / 2} x2={D.pts[i].x} y2={D.pts[i].y} />
              <circle class="lig" cx={D.pts[i].x} cy={D.pts[i].y} r={9 - D.pts[i].prof * 1.5} />
            {/if}
          {/each}
        </svg>
        <p class="nome">{g.nome}</p>
        <p class="dado"><span class="mono">{g.angulos_ideais.join(' e ')}</span>{#if g.grupo_de_ponto_idealizado} · <span class="mono">{g.grupo_de_ponto_idealizado}</span>{/if}</p>
        <p class="exemplo">{g.exemplos[0]}</p>
        <button type="button" class="botao opcao" aria-label={`Mais sobre a geometria ${g.nome}`} onclick={(e) => abrir(g, e.currentTarget)}>Mais</button>
      </li>
    {/each}
  </ul>
  <p class="nota">
    Formas idealizadas (ângulos ideais; grupo de ponto da forma ideal, não do complexo real). A forma real depende de vários fatores e
    se distorce (Miessler, p. 330). Os grupos de ponto vêm do capítulo 4 (octaedro Oh, p. 83; quadrado plano D₄h, Exemplo 4.2, p. 88) e do módulo de simetria; as demais páginas: a conferir. Também ocorrem: {SEM_DESENHO.map((g) => (g.nc === 6 ? `prisma trigonal (NC 6)` : `NC ${g.nc}`)).join(', ')}, citados no texto.
  </p>

  <CartaoItem bind:this={cartao} rotulo="Ficha da geometria" titulo={aberta ? `NC ${aberta.nc}: ${aberta.nome}` : ''}>
    {#if aberta}
      <p>{aberta.observacao}</p>
      <p>Exemplos: {aberta.exemplos.join('; ')}.</p>
      <p class="fonte">{curta(aberta.fonte)}</p>
    {/if}
  </CartaoItem>
</section>

<style>
  .geometrias {
    display: grid;
    gap: var(--espaco-2);
    min-width: 0;
  }
  .grade {
    list-style: none;
    margin: 0;
    padding: 0;
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(min(100%, 9.5rem), 1fr));
    gap: var(--espaco-2);
  }
  .item {
    display: grid;
    justify-items: center;
    align-content: start;
    gap: var(--espaco-1);
    padding: var(--espaco-2);
    text-align: center;
    min-width: 0;
  }
  .item p {
    margin: 0;
  }
  .nc {
    font-family: var(--fonte-mono);
    font-size: var(--tamanho-rotulo);
    color: var(--area);
    font-weight: 700;
  }
  svg {
    width: 100%;
    max-width: 9rem;
    height: auto;
  }
  .aresta {
    stroke: var(--borda);
    stroke-width: 1;
    stroke-dasharray: 3 3;
  }
  .ligacao {
    stroke: var(--texto-secundario);
    stroke-width: 2.5;
    stroke-linecap: round;
  }
  .metal {
    fill: var(--texto);
  }
  .lig {
    fill: var(--coordenacao);
    stroke: var(--superficie);
    stroke-width: 1.5;
  }
  .nome {
    font-weight: 600;
    color: var(--texto);
  }
  .dado,
  .exemplo {
    font-size: var(--tamanho-rotulo);
    color: var(--texto-corpo);
  }
  .mono {
    font-family: var(--fonte-mono);
  }
  .opcao {
    background: var(--superficie);
    color: var(--texto);
    border: var(--borda-fina) solid var(--borda);
    margin-top: auto;
  }
  .botao:focus-visible {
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
</style>

<script lang="ts">
  // ============================================================
  // DesdobramentoPorGeometria.svelte — octaedro, tetraedro e quadrado plano LADO A LADO, na MESMA escala.
  //
  // Escala: energia σ de cada orbital d em unidades de eσ, pelo modelo de sobreposição angular (Miessler p. 375,
  // Tab. 10.10; só σ, sem π). Assim os três diagramas são comparáveis sem inventar fator:
  //   octaedro: eg = 3eσ, t2g = 0 (Δo = 3eσ);  tetraedro: t2 = 4/3 eσ, e = 0 (Δt = 4/9 Δo, p. 372);
  //   quadrado plano: dx²−y² = 3eσ, dz² = 1eσ, demais = 0 — DERIVADO dos parâmetros por ligante (a tela avisa).
  // Não se repete a âncora (sem elétrons aqui): só a forma do desdobramento. Os nomes dos orbitais ficam no cartão.
  // Os números vêm de src/lib/campo-cristalino.ts (GEOMETRIAS).
  //
  // Props:
  //   descricao (obrigatório) frase para leitor de tela
  // ============================================================
  import CartaoItem from '../visuais/CartaoItem.svelte';
  import { GEOMETRIAS, desdobramento, num, type Geometria } from '../../lib/campo-cristalino';

  interface Props {
    descricao: string;
  }
  let { descricao }: Props = $props();

  const ALT = 170;
  const TOPO = 18;
  const BASE = 22;
  const E_MAX = 3; // eσ
  const y = (e: number) => TOPO + ((E_MAX - e) / E_MAX) * (ALT - TOPO - BASE);
  const ORB = 22;
  const VAO = 6;
  const L = 162; // largura do desenho (px; cada cartão tem ≥ 9,5rem)

  // Quadrado plano: o livro NÃO compara o Δ dele com Δo (p. 375; Ex. 10.11, p. 379). Igualar os dois só valeria no modelo σ
  // com o mesmo eσ, e o aluno levaria a igualdade como fato (revisão de 10/12/2026, achado 4). Mostra-se só o nível mais alto.
  const textoFracao = (g: Geometria) => (g.id === 'octaedrica' ? 'Δo = 3eσ' : g.id === 'tetraedrica' ? 'Δt = 4/9 Δo' : 'mais alto: dx²−y² (3eσ, só σ)');

  let cartao: CartaoItem | undefined = $state();
  let aberta = $state<Geometria | null>(null);
  function abrir(g: Geometria, alvo: HTMLElement) {
    aberta = g;
    cartao?.abrir(alvo);
  }
  const eSig = (e: number) => (e === 0 ? '0' : e === 4 / 3 ? '4/3 eσ' : `${num(e, 0)} eσ`);
</script>

<section class="geometrias" data-area="coordenacao" aria-label={descricao}>
  <ul class="grade">
    {#each GEOMETRIAS as g (g.id)}
      <li class="cartao item">
        <p class="nome">{g.nome}</p>
        <svg
          viewBox={`0 0 ${L} ${ALT}`}
          width={L}
          height={ALT}
          role="img"
          aria-label={`${g.nome}: ` + g.niveis.map((n) => `${n.orbitais.length} orbital(is) ${n.nome} em ${eSig(n.eSigma)}`).join('; ')}
        >
          <line class="zero" x1="8" x2={L - 8} y1={y(0)} y2={y(0)} />
          <text class="rot-sec" x="8" y={y(0) + 15}>0</text>
          {#each g.niveis as n (n.nome)}
            {@const largura = n.orbitais.length * ORB + (n.orbitais.length - 1) * VAO}
            {@const x0 = 66 - largura / 2}
            {#each n.orbitais as _, k (k)}
              <line class="nivel" x1={x0 + k * (ORB + VAO)} x2={x0 + k * (ORB + VAO) + ORB} y1={y(n.eSigma)} y2={y(n.eSigma)} />
            {/each}
            <text class="rot" x={112} y={y(n.eSigma) + 4}>{n.nome}</text>
          {/each}
          <!-- cota do desdobramento -->
          <line class="cota" x1="20" x2="20" y1={y(desdobramento(g))} y2={y(0)} />
          <path class="cota" d={`M16 ${y(desdobramento(g)) + 6} 20 ${y(desdobramento(g))} 24 ${y(desdobramento(g)) + 6}`} />
        </svg>
        <p class="dado mono">{textoFracao(g)}</p>
        <button type="button" class="botao opcao" aria-label={`Orbitais da geometria ${g.nome}`} onclick={(e) => abrir(g, e.currentTarget)}>Orbitais</button>
      </li>
    {/each}
  </ul>
  <p class="nota">
    Mesma escala nos três (só σ, energia em eσ; Miessler, p. 372 e 375). No tetraedro a ordem se inverte e Δt é pequeno: spin baixo é raro (p. 381).
    Quadrado plano: energias somadas dos parâmetros por posição da Tab. 10.10 (p. 375); o livro não compara esse Δ com Δo.
  </p>

  <CartaoItem bind:this={cartao} rotulo="Orbitais da geometria" titulo={aberta ? aberta.nome : ''}>
    {#if aberta}
      {#each aberta.niveis as n (n.nome)}
        <p><strong>{n.nome}</strong>: {n.orbitais.join(', ')} ({eSig(n.eSigma)})</p>
      {/each}
      <p class="fonte">Miessler, 5ª ed., {aberta.pagina}.</p>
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
    grid-template-columns: repeat(auto-fill, minmax(min(100%, 11.5rem), 1fr));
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
  svg {
    max-width: 100%;
    height: auto;
  }
  .nome {
    font-weight: 600;
    color: var(--texto);
  }
  .zero {
    stroke: var(--borda);
    stroke-dasharray: 3 3;
  }
  .nivel {
    stroke: var(--texto);
    stroke-width: 3;
    stroke-linecap: round;
  }
  .cota {
    stroke: var(--area);
    stroke-width: 1.5;
    fill: none;
  }
  .rot,
  .rot-sec {
    font-size: 12px;
    font-family: var(--fonte-mono);
    fill: var(--texto);
  }
  .rot-sec {
    fill: var(--texto-secundario);
  }
  .dado {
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

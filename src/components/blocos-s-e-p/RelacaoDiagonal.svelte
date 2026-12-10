<script lang="ts">
  // ============================================================
  // RelacaoDiagonal.svelte — os três pares diagonais do Miessler (p. 249): Li–Mg, Be–Al, B–Si.
  // Cada par é um cartão: um recorte da tabela (períodos 2 e 3) com a diagonal marcada, os números do livro
  // lado a lado (raio do íon, eletronegatividade de Allen) e, ao tocar em "O que o livro diz", o cartão colado
  // com a semelhança e a página. O que falta (raio de B e Si) aparece como "sem fonte", nunca zero.
  // Toda a química vem do modelo (src/lib/blocos-s-e-p-a.ts).
  //
  // Props:
  //   descricao (obrigatório) frase para leitor de tela
  // ============================================================
  import CartaoItem from '../visuais/CartaoItem.svelte';
  import { REGRA_DIAGONAL, formatar, paresDiagonais, textoFonte, type ParDiagonal } from '../../lib/blocos-s-e-p-a';

  interface Props {
    descricao: string;
  }
  let { descricao }: Props = $props();

  const pares = paresDiagonais();
  // recorte da tabela: grupos 1, 2, 13, 14 nos períodos 2 e 3 (posições fixas, não são dados numéricos)
  const RECORTE = [
    ['Li', 'Be', 'B', 'C'],
    ['Na', 'Mg', 'Al', 'Si'],
  ];

  let cartao: CartaoItem | undefined = $state();
  let atual = $state<ParDiagonal>(pares[0]);
  function abrir(p: ParDiagonal, alvo: HTMLElement) {
    atual = p;
    cartao?.abrir(alvo);
  }
  const casas = (grandeza: string) => (grandeza.startsWith('eletro') ? 3 : 0);
  const unidade = (grandeza: string) => (grandeza.startsWith('raio') ? ' pm' : '');
</script>

<section class="diagonais" data-area="elementos" aria-label={descricao}>
  <ul class="pares">
    {#each pares as p (p.par.join())}
      <li class="cartao par">
        <p class="titulo">{p.par[0]} – {p.par[1]}</p>
        <div class="recorte" role="img" aria-label={`Recorte da tabela periódica: ${p.par[0]} no 2º período e ${p.par[1]} no 3º, uma casa à direita, em diagonal`}>
          {#each RECORTE as linha, l (l)}
            {#each linha as s (s)}
              <span class="casa" class:marcada={p.par.includes(s)} class:primeiro={s === p.par[0]}>{s}</span>
            {/each}
          {/each}
        </div>
        <table class="numeros">
          <caption class="so-leitor">Valores do livro para {p.par.join(' e ')}</caption>
          <thead>
            <tr><th scope="col">grandeza</th><th scope="col">{p.par[0]}</th><th scope="col">{p.par[1]}</th></tr>
          </thead>
          <tbody>
            {#each p.numeros as n (n.grandeza)}
              <tr>
                <th scope="row">{n.grandeza}</th>
                {#each n.valores as v (v.simbolo)}
                  <td class:pendente={v.valor === null}>{v.valor === null ? 'sem fonte' : formatar(v.valor, casas(n.grandeza)) + unidade(n.grandeza)}</td>
                {/each}
              </tr>
            {/each}
            {#if !p.numeros.some((n) => n.grandeza.startsWith('raio'))}
              <tr>
                <th scope="row">raio de cristal (NC 6)</th>
                <td class="pendente">sem fonte</td>
                <td class="pendente">sem fonte</td>
              </tr>
            {/if}
          </tbody>
        </table>
        <button type="button" class="opcao" onclick={(ev) => abrir(p, ev.currentTarget)}>O que o livro diz</button>
      </li>
    {/each}
  </ul>
  <p class="nota">{REGRA_DIAGONAL} Eletronegatividade de Allen; raios de Shannon (Miessler, Tab. 2.9, p. 39).</p>

  <CartaoItem bind:this={cartao} rotulo={`Par ${atual.par.join('–')}`} titulo={`${atual.par[0]} e ${atual.par[1]}`}>
    <p>{atual.propriedade}</p>
    <p class="fonte">{textoFonte(atual.fonte)}</p>
  </CartaoItem>
</section>

<style>
  .diagonais {
    display: grid;
    gap: var(--espaco-3);
    min-width: 0;
  }
  .pares {
    list-style: none;
    margin: 0;
    padding: 0;
    display: grid;
    gap: var(--espaco-3);
    grid-template-columns: repeat(auto-fit, minmax(14rem, 1fr));
  }
  .par {
    display: grid;
    gap: var(--espaco-2);
    align-content: start;
    padding: var(--espaco-3);
  }
  .titulo {
    margin: 0;
    font-weight: 700;
    font-size: 1.125rem;
  }
  .recorte {
    display: grid;
    grid-template-columns: repeat(4, 2.5rem);
    gap: 3px;
  }
  .casa {
    display: grid;
    place-items: center;
    height: 2rem;
    font-size: 13px;
    color: var(--texto-secundario);
    border: var(--borda-fina) solid var(--borda);
    border-radius: 6px;
  }
  .casa.marcada {
    color: var(--texto);
    font-weight: 700;
    background: var(--area-suave);
    border: 2px solid var(--area);
  }
  .numeros {
    border-collapse: collapse;
    font-size: var(--tamanho-legenda);
    width: 100%;
  }
  .numeros th,
  .numeros td {
    padding: 2px var(--espaco-1);
    border-bottom: var(--borda-fina) solid var(--borda);
    text-align: left;
  }
  .numeros th[scope='row'],
  .numeros thead th {
    font-weight: 400;
    color: var(--texto-secundario);
  }
  .numeros td {
    font-family: var(--fonte-mono);
    color: var(--texto);
  }
  .numeros td.pendente {
    color: var(--texto-secundario);
    font-family: inherit;
  }
  .opcao {
    justify-self: start;
    min-height: 2.75rem;
    padding: 2px var(--espaco-3);
    font: inherit;
    font-size: var(--tamanho-legenda);
    color: var(--texto);
    background: var(--superficie);
    border: var(--borda-fina) solid var(--area);
    border-radius: var(--raio-pilula);
    cursor: pointer;
  }
  .nota,
  .fonte {
    margin: 0;
    font-size: var(--tamanho-legenda);
    line-height: var(--linha-legenda);
    color: var(--texto-secundario);
  }
  button:focus-visible {
    outline: var(--contorno-foco) solid var(--destaque);
    outline-offset: 2px;
  }
</style>

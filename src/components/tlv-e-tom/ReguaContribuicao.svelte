<script lang="ts">
  // ============================================================
  // ReguaContribuicao.svelte — de qual átomo vem mais um orbital molecular de uma heteronuclear.
  // QUALITATIVO de propósito: o Miessler dá só a ideia (o orbital atômico mais próximo em energia contribui mais,
  // p. 133), nunca o coeficiente. Então a figura é uma RÉGUA de 5 casas com um marcador, e não uma barra com
  // porcentagens (que pareceriam números medidos). Dados: CONTRIBUICOES em src/lib/tom-figuras.ts.
  // ============================================================
  import type { Peso } from '../../lib/tom-figuras';

  interface Props {
    peso: Peso;
    /** átomo da esquerda (ex.: "C") e da direita (ex.: "O") */
    a: string;
    b: string;
    /** sem a nota "(qualitativo…)" ao lado (quando a figura já avisa uma vez) */
    compacta?: boolean;
  }
  let { peso, a, b, compacta = false }: Props = $props();

  const casas = $derived([`só ${a}`, `mais ${a}`, 'igual', `mais ${b}`, `só ${b}`]);
</script>

<div class="regua" role="img" aria-label={`Contribuição (qualitativa): ${casas[peso + 2]}`}>
  <span class="atomo">{a}</span>
  <div class="trilho" aria-hidden="true">
    {#each casas as c, k}
      <span class="casa" class:marcada={k === peso + 2} title={c}></span>
    {/each}
  </div>
  <span class="atomo">{b}</span>
  <span class="leitura">{casas[peso + 2]}{#if !compacta}{' '}<span class="legenda">(qualitativo, sem coeficiente numérico)</span>{/if}</span>
</div>

<style>
  .regua {
    display: grid;
    grid-template-columns: auto 1fr auto;
    align-items: center;
    gap: var(--espaco-1) var(--espaco-2);
  }
  .atomo {
    font-family: var(--fonte-texto); /* na mono o O parece zero */
    font-weight: 700;
    color: var(--texto);
  }
  .trilho {
    display: grid;
    grid-template-columns: repeat(5, 1fr);
    gap: 3px;
  }
  .casa {
    height: 14px;
    border: var(--borda-fina) solid var(--borda);
    border-radius: 4px;
    background: var(--fundo);
  }
  .casa.marcada {
    background: var(--destaque);
    border-color: var(--destaque);
  }
  .leitura {
    grid-column: 1 / -1;
    font-size: var(--tamanho-legenda);
  }
</style>

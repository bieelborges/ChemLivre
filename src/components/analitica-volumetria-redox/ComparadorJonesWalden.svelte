<script lang="ts">
  // ============================================================
  // ComparadorJonesWalden.svelte — cena 4 do módulo 9: o que cada coluna de pré-redução deixa para o oxidante titular.
  // Dados: Tab. 20.1 (Skoog et al., 8ª ed., p. 570), E° do Apêndice 5 (AgCl/Ag 0,222 V; Zn²⁺/Zn −0,763 V); Fig. 20.1 (p. 570).
  // O consumo de MnO₄⁻ (5 e⁻) por 1 mmol de cada íon é conta NOSSA a partir das semirreações da tabela. Sem movimento.
  // Props: descricao (obrigatório)
  // ============================================================
  import { ESPECIES_REDUZIVEIS, REDUTORES, reduzidas, mmolPermanganato, fmt, type Reagente } from '../../lib/analitica-volumetria-redox';

  interface Props { descricao: string }
  let { descricao }: Props = $props();

  let marcados = $state<string[]>(['fe', 'ti']);
  const alterna = (id: string) => { marcados = marcados.includes(id) ? marcados.filter((x) => x !== id) : [...marcados, id]; };
  const ordem = $derived(ESPECIES_REDUZIVEIS.filter((e) => marcados.includes(e.id)));
  const COLUNAS: { id: Reagente; nome: string; recheio: string }[] = [
    { id: 'walden', nome: REDUTORES.reagentes.walden.rotulo, recheio: 'Ag(s) granulada, em HCl' },
    { id: 'jones', nome: REDUTORES.reagentes.jones.rotulo, recheio: 'amálgama de zinco' },
  ];
  const E0 = { walden: REDUTORES.reagentes.walden.e0, jones: REDUTORES.reagentes.jones.e0 };
  const consumo = $derived({ walden: mmolPermanganato(marcados, 'walden'), jones: mmolPermanganato(marcados, 'jones') });
  const maior = $derived(Math.max(0.2, consumo.walden, consumo.jones));
  const tem = (r: Reagente) => reduzidas(marcados, r);
  const cobre = $derived(marcados.includes('cu'));
  const leitura = $derived(
    marcados.length === 0
      ? 'Marque os íons da amostra.'
      : `Para 1 mmol de cada íon marcado, o MnO₄⁻ gasta ${fmt(consumo.walden, 2)} mmol depois do Walden e ${fmt(consumo.jones, 2)} mmol depois do Jones` +
        (consumo.jones > consumo.walden ? ': o Jones deixa mais espécies oxidáveis, então mede mais que só o ferro.' : consumo.jones === consumo.walden ? ': as duas colunas dão o mesmo resultado para esta amostra.' : '.')
  );
</script>

<section class="fig" data-area="redox" aria-label="Colunas de Walden e de Jones">
  <div class="grupo" role="group" aria-label={`Íons na amostra. ${descricao}`}>
    <span class="rotulo">Íons na amostra</span>
    {#each ESPECIES_REDUZIVEIS as e (e.id)}
      <button type="button" class="botao botao-secundario" aria-pressed={marcados.includes(e.id)} onclick={() => alterna(e.id)}>{e.rotulo}</button>
    {/each}
  </div>

  <div class="colunas">
    {#each COLUNAS as c (c.id)}
      <article class="coluna" aria-label={`Coluna de ${c.nome}`}>
        <header>
          <svg viewBox="0 0 28 44" width="28" height="44" aria-hidden="true">
            <rect x="8" y="2" width="12" height="38" rx="2" class="tubo" />
            <rect x="8" y="14" width="12" height="26" class={`recheio ${c.id}`} />
          </svg>
          <div><strong>{c.nome}</strong><br /><span class="peq">{c.recheio}; E° do redutor {fmt(E0[c.id], 3)} V</span></div>
        </header>
        <ul>
          {#each ordem as e (e.id)}
            {@const r = e[c.id]}
            <li class:nao={r.produto === null}>
              <span class="ion">{e.rotulo}</span>
              {#if r.produto === null}
                <span class="res">✗ não reduzido</span>
              {:else}
                <span class="res">✓ → {r.produto}{r.e !== null ? ` (${r.e} e⁻)` : ''}</span>
              {/if}
            </li>
          {/each}
          {#if ordem.length === 0}<li class="nao">nenhum íon marcado</li>{/if}
        </ul>
        <div class="barra" role="img" aria-label={`MnO₄⁻ gasto depois do ${c.nome}: ${fmt(consumo[c.id], 2)} mmol`}>
          <span class="txt">MnO₄⁻ gasto: {fmt(consumo[c.id], 2)} mmol</span>
          <svg viewBox="0 0 100 8" preserveAspectRatio="none" aria-hidden="true"><rect x="0" y="0" width="100" height="8" class="trilho" /><rect x="0" y="0" width={(100 * consumo[c.id]) / maior} height="8" class="enche" /></svg>
        </div>
        <p class="peq">Reduzidos aqui: {tem(c.id).length} de {marcados.length}.</p>
      </article>
    {/each}
  </div>

  <p class="leitura" aria-live="polite">{leitura}</p>
  <p class="rodape">{REDUTORES.reagentes.walden.nota} {REDUTORES.reagentes.jones.nota} {marcados.includes('u') ? REDUTORES.nota_u : ''} {cobre ? 'Cu: no Jones o produto é Cu(s) e não entra na conta do MnO₄⁻.' : ''}</p>
  <p class="rodape">Tab. 20.1, p. 570 (Kolthoff e Belcher, 1957). E° dos pares: Apêndice 5. Contagem de elétrons: nossa.</p>
</section>

<style>
  .fig { display: grid; grid-template-columns: minmax(0, 1fr); gap: var(--espaco-3); min-width: 0; }
  .grupo { display: flex; flex-wrap: wrap; align-items: center; gap: var(--espaco-2); }
  .rotulo { font-size: var(--tamanho-rotulo); color: var(--texto-secundario); min-width: 7rem; }
  .botao[aria-pressed='true'] { background: var(--area-suave); color: var(--area); outline: 2px solid var(--area); outline-offset: 1px; }
  .botao:focus-visible { outline: var(--contorno-foco, 2px) solid var(--destaque); outline-offset: 2px; }
  .colunas { display: grid; gap: var(--espaco-3); grid-template-columns: repeat(auto-fit, minmax(16rem, 1fr)); max-width: 46rem; }
  .coluna { border: 1px solid var(--borda); background: var(--superficie); padding: var(--espaco-3); display: grid; gap: var(--espaco-2); align-content: start; min-width: 0; }
  header { display: flex; gap: var(--espaco-3); align-items: center; font-size: var(--tamanho-rotulo); }
  .tubo { fill: none; stroke: var(--texto); stroke-width: 1.5; }
  .recheio.walden { fill: var(--texto-secundario); }
  .recheio.jones { fill: var(--area); }
  ul { list-style: none; margin: 0; padding: 0; display: grid; gap: 2px; min-height: 9rem; align-content: start; }
  li { display: flex; justify-content: space-between; gap: var(--espaco-2); font-size: var(--tamanho-rotulo); padding: 2px 0; border-bottom: 1px dotted var(--borda); }
  li.nao .res { color: var(--texto-secundario); }
  .res { font-family: var(--fonte-mono); text-align: right; }
  .barra { display: grid; gap: 2px; font-size: var(--tamanho-rotulo); }
  .barra svg { width: 100%; height: 8px; display: block; }
  .trilho { fill: var(--superficie); stroke: var(--borda); vector-effect: non-scaling-stroke; }
  .enche { fill: var(--area); }
  .peq { font-size: var(--tamanho-rotulo); color: var(--texto-secundario); margin: 0; }
  .leitura, .rodape { margin: 0; font-size: var(--tamanho-rotulo); line-height: var(--linha-rotulo); }
  .leitura { min-height: 3.5em; }
  .rodape { color: var(--texto-secundario); }
</style>

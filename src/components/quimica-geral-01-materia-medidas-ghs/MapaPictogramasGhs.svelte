<script lang="ts">
  // MapaPictogramasGhs.svelte — cena 5: os 9 pictogramas GHS em grade 3×3; a ficha abre logo abaixo da linha do item.
  // Pictogramas: arquivos originais da UNECE (GHS), CC0 1.0, via Bioicons (public/img/ghs). Classificação: sem fonte conferida (UN GHS / ABNT NBR 14725).
  const BASE = import.meta.env.BASE_URL.replace(/\/$/, '');
  import dados from '../../data/quimica-geral-01-materia-medidas-ghs.json';

  let { descricao }: { descricao: string } = $props();
  const P = dados.pictogramas_ghs;
  let aberto = $state<string | null>(null);
  const atual = $derived(P.find((p) => p.id === aberto));
  const alternar = (id: string) => (aberto = aberto === id ? null : id);
  const linhas = [P.slice(0, 3), P.slice(3, 6), P.slice(6, 9)];
</script>

<section role="group" class="ghs" data-area="solidos" aria-label="Pictogramas do GHS">
  {#each linhas as linha, i (i)}
    <ul class="linha">
      {#each linha as p (p.id)}
        <li>
          <button type="button" class="item" aria-expanded={aberto === p.id} aria-controls="ghs-ficha" onclick={() => alternar(p.id)}>
            <img src={`${BASE}/img/ghs/${p.id}.svg`} width="64" height="64" alt="" />
            <span class="nome">{p.nome}</span>
          </button>
        </li>
      {/each}
    </ul>
    {#if atual && linha.some((p) => p.id === atual.id)}
      <div class="ficha" id="ghs-ficha" role="region" aria-label={`Ficha: ${atual.nome}`}>
        <h4>{atual.nome} <span class="cod">({atual.simbolo})</span></h4>
        <dl>
          <dt>Classe de perigo</dt><dd>{atual.classe}</dd>
          <dt>Exemplos</dt><dd>{atual.exemplos}</dd>
          <dt>Descarte</dt><dd>{atual.descarte}</dd>
        </dl>
        <p class="aviso">Pictograma oficial do GHS (UNECE, CC0); vale sempre o rótulo do frasco. Fonte da classificação: a conferir (UN GHS / ABNT NBR 14725).</p>
      </div>
    {/if}
  {/each}
</section>

<style>
  .ghs { display: grid; gap: var(--espaco-2); min-width: 0; max-width: 30rem; }
  .linha { list-style: none; margin: 0; padding: 0; display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: var(--espaco-2); }
  .item { width: 100%; display: grid; justify-items: center; gap: 2px; padding: var(--espaco-2); background: var(--superficie); border: 1px solid var(--borda); border-radius: var(--raio-md); color: var(--texto); cursor: pointer; min-height: 44px; }
  .item[aria-expanded='true'] { outline: 2px solid var(--area); outline-offset: 1px; background: var(--area-suave); }
  .item:focus-visible { outline: var(--contorno-foco, 2px) solid var(--destaque); outline-offset: 2px; }
  .nome { font-size: var(--tamanho-rotulo); line-height: 1.2; text-align: center; }
  .ficha { padding: var(--espaco-3); border: 1px solid var(--area); border-radius: var(--raio-md); background: var(--superficie); display: grid; gap: var(--espaco-2); }
  .ficha h4 { margin: 0; }
  .cod { font-weight: 400; color: var(--texto-secundario); font-size: var(--tamanho-rotulo); }
  dl { margin: 0; display: grid; gap: 2px; }
  dt { font-size: var(--tamanho-rotulo); color: var(--texto-secundario); }
  dd { margin: 0 0 var(--espaco-2); }
  .aviso { margin: 0; font-size: var(--tamanho-rotulo); color: var(--texto-secundario); }
</style>

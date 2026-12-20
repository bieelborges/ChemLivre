<script lang="ts">
  // MapaPictogramasGhs.svelte — cena 5: os 9 pictogramas GHS em grade 3×3; a ficha abre logo abaixo da linha do item.
  // Dados: [PENDENTE_FONTE] (UN GHS / ABNT NBR 14725). Os desenhos são esquemáticos e NÃO substituem o rótulo oficial.
  import dados from '../../data/quimica-geral-01-materia-medidas-ghs.json';

  let { descricao }: { descricao: string } = $props();
  const P = dados.pictogramas_ghs;
  let aberto = $state<string | null>(null);
  const atual = $derived(P.find((p) => p.id === aberto));
  const alternar = (id: string) => (aberto = aberto === id ? null : id);
  const linhas = [P.slice(0, 3), P.slice(3, 6), P.slice(6, 9)];
  // glifos simples dentro de um quadro 40×40
  const GLIFO: Record<string, string> = {
    ghs01: 'M20 8 L23 16 L32 14 L26 21 L32 28 L23 26 L20 34 L17 26 L8 28 L14 21 L8 14 L17 16 Z',
    ghs02: 'M20 8 C26 16 30 20 28 28 C26 34 14 34 12 28 C10 22 16 20 17 14 C18 18 21 16 20 8 Z',
    ghs03: 'M20 6 C24 12 27 15 26 20 C25 23 15 23 14 20 C13 16 18 15 20 6 Z M10 28 A10 10 0 1 0 30 28 A10 10 0 1 0 10 28',
    ghs04: 'M15 12 L25 12 L25 14 L28 16 L28 33 L12 33 L12 16 L15 14 Z',
    ghs05: 'M8 10 L16 10 L14 18 L10 18 Z M24 10 L32 10 L30 18 L26 18 Z M6 28 L34 28 L34 32 L6 32 Z',
    ghs06: 'M20 8 A9 9 0 0 0 14 24 L14 28 L26 28 L26 24 A9 9 0 0 0 20 8 Z M8 32 L32 34 M8 34 L32 32',
    ghs07: 'M18 8 L22 8 L21 24 L19 24 Z M18 28 L22 28 L22 32 L18 32 Z',
    ghs08: 'M20 8 A4 4 0 1 0 20 16 A4 4 0 1 0 20 8 Z M12 34 L12 20 Q20 16 28 20 L28 34 Z',
    ghs09: 'M12 10 L12 24 M12 14 L7 11 M12 18 L17 15 M22 28 Q28 22 34 28 Q28 34 22 28 Z',
  };
</script>

<section class="ghs" data-area="solidos" aria-label="Pictogramas do GHS">
  {#each linhas as linha, i (i)}
    <ul class="linha">
      {#each linha as p (p.id)}
        <li>
          <button type="button" class="item" aria-expanded={aberto === p.id} aria-controls="ghs-ficha" onclick={() => alternar(p.id)}>
            <svg viewBox="0 0 80 80" width="64" height="64" aria-hidden="true">
              <rect x="14" y="14" width="52" height="52" transform="rotate(45 40 40)" class="losango" />
              <g transform="translate(20 20)"><path d={GLIFO[p.id]} class="glifo" /></g>
            </svg>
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
        <p class="aviso">Desenho esquemático; vale o rótulo oficial do frasco. Fonte da classificação: a conferir (UN GHS / ABNT NBR 14725).</p>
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
  .losango { fill: #fff; stroke: #c4161c; stroke-width: 5; }
  .glifo { fill: #111; stroke: #111; stroke-width: 1.2; stroke-linejoin: round; }
  .nome { font-size: var(--tamanho-rotulo); line-height: 1.2; text-align: center; }
  .ficha { padding: var(--espaco-3); border: 1px solid var(--area); border-radius: var(--raio-md); background: var(--superficie); display: grid; gap: var(--espaco-2); }
  .ficha h4 { margin: 0; }
  .cod { font-weight: 400; color: var(--texto-secundario); font-size: var(--tamanho-rotulo); }
  dl { margin: 0; display: grid; gap: 2px; }
  dt { font-size: var(--tamanho-rotulo); color: var(--texto-secundario); }
  dd { margin: 0 0 var(--espaco-2); }
  .aviso { margin: 0; font-size: var(--tamanho-rotulo); color: var(--texto-secundario); }
</style>

<script lang="ts">
  // Cena 2: contabilidade de elétrons — F = Z − U − S/2 átomo a átomo.
  import dados from '../../data/organica-01-estrutura-e-ressonancia.json';
  import { calcularCargaFormal } from '../../lib/organica-01-estrutura-e-ressonancia';

  let { descricao }: { descricao: string } = $props();
  const Z = dados.eletrons_de_valencia as Record<string, number | string>;
  const EX = dados.cargas_formais_exemplos;
  let e = $state(0);
  let a = $state(0);
  let previu = $state<number | null>(null);
  const ex = $derived(EX[e]);
  const at = $derived(ex.atomos[a]);
  const f = $derived(calcularCargaFormal(Z[at.el] as number, at.nao, at.compartilhados));
  const sinal = (n: number) => (n > 0 ? `+${n}` : n < 0 ? `−${Math.abs(n)}` : '0');
  const escolher = (k: number) => { e = k; a = 0; previu = null; };
  const OPCOES = [-1, 0, 1];
</script>

<section class="cf" data-area="estrutura" aria-label="Carga formal átomo a átomo">
  <div class="grupo" role="group" aria-label="Espécie">
    {#each EX as x, k}<button type="button" class="botao botao-secundario" aria-pressed={e === k} onclick={() => escolher(k)}>{x.texto}</button>{/each}
  </div>
  <div class="grupo" role="group" aria-label="Átomo">
    {#each ex.atomos as x, k}<button type="button" class="botao botao-secundario" aria-pressed={a === k} onclick={() => { a = k; previu = null; }}>{x.rotulo}</button>{/each}
  </div>
  <p class="conta">{at.el}: {Z[at.el]} elétrons de valência · {at.nao} não ligantes · {at.compartilhados} compartilhados</p>
  <div class="grupo" role="group" aria-label="Prever a carga formal">
    <span>Antes de ver, qual é a carga formal?</span>
    {#each OPCOES as o}<button type="button" class="botao botao-secundario" aria-pressed={previu === o} onclick={() => (previu = o)}>{sinal(o)}</button>{/each}
  </div>
  <div class="resultado" role="status" aria-live="polite">
    {#if previu === null}
      <span>Escolha uma previsão para ver a conta.</span>
    {:else}
      <strong>F = {Z[at.el]} − {at.nao} − {at.compartilhados}/2 = {sinal(f)} {previu === f ? '— acertou' : '— a previsão era ' + sinal(previu)}</strong>
      <span>Carga formal é contabilidade: divide os elétrons de ligação igualmente. A carga real depende da eletronegatividade e fica mais espalhada.</span>
    {/if}
  </div>
</section>

<style>
  .cf { display: grid; gap: var(--espaco-3); min-width: 0; }
  .conta { margin: 0; font-size: var(--tamanho-rotulo); color: var(--texto-secundario); }
  .botao[aria-pressed="true"] { background: var(--area-suave); color: var(--area); outline: 2px solid var(--area); outline-offset: 1px; }
  .botao:focus-visible { outline: var(--contorno-foco, 2px) solid var(--destaque); outline-offset: 2px; }
  .grupo { display: flex; flex-wrap: wrap; gap: var(--espaco-2); align-items: center; }
  .resultado { display: grid; gap: 4px; padding: var(--espaco-3); border: 2px solid var(--area); background: var(--area-suave); border-radius: var(--raio-md); font-size: var(--tamanho-rotulo); line-height: var(--linha-rotulo); }
</style>

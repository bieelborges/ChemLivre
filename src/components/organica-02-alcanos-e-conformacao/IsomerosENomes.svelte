<script lang="ts">
  // Cena 3: quantos isômeros existem e como nomear (cadeia principal, numeração, ordem alfabética).
  import dados from '../../data/organica-02-alcanos-e-conformacao.json';
  import { contarIsomerosConstitucionaisAlcano } from '../../lib/organica-02-alcanos-e-conformacao';

  let { descricao }: { descricao: string } = $props();
  const NS = [1, 2, 3, 4, 5, 6, 7];
  let n = $state(4);
  let m = $state(0);
  let cadeia = $state<number | null>(null);
  let numeracao = $state<number | null>(null);
  const mol = $derived(dados.nomenclatura[m]);
  const trocar = (k: number) => { m = k; cadeia = null; numeracao = null; };
  const cadeiaOk = $derived(cadeia !== null && mol.cadeias[cadeia].correta);
</script>

<section class="in" data-area="estrutura" aria-label="Isômeros constitucionais e nomenclatura">
  <div class="grupo" role="group" aria-label="Número de carbonos do alcano">
    <span>CₙH₂ₙ₊₂, n =</span>
    {#each NS as k}<button type="button" class="botao botao-secundario" aria-pressed={n === k} onclick={() => (n = k)}>{k}</button>{/each}
  </div>
  <p class="resultado" role="status" aria-live="polite"><strong>C{n}H{2 * n + 2}: {contarIsomerosConstitucionaisAlcano(n)} {contarIsomerosConstitucionaisAlcano(n) === 1 ? 'isômero' : 'isômeros'} constitucionais.</strong> Mesma fórmula, ligações em ordem diferente.</p>

  <div class="grupo" role="group" aria-label="Molécula a nomear">
    {#each dados.nomenclatura as x, k}<button type="button" class="botao botao-secundario" aria-pressed={m === k} onclick={() => trocar(k)}>{x.estrutura}</button>{/each}
  </div>
  <p class="passo">1. Qual é a cadeia principal?</p>
  <div class="grupo" role="group" aria-label="Escolher a cadeia principal">
    {#each mol.cadeias as c, k}<button type="button" class="botao botao-secundario" aria-pressed={cadeia === k} onclick={() => { cadeia = k; numeracao = null; }}>{c.texto}</button>{/each}
  </div>
  {#if cadeia !== null}
    <p class="msg" role="status" aria-live="polite">{mol.cadeias[cadeia].correta ? 'Certo. ' : 'Ainda não. '}{mol.cadeias[cadeia].porque}</p>
  {/if}
  {#if cadeiaOk}
    <p class="passo">2. Por qual ponta começar a numerar?</p>
    <div class="grupo" role="group" aria-label="Escolher a numeração">
      {#each mol.numeracoes as c, k}<button type="button" class="botao botao-secundario" aria-pressed={numeracao === k} onclick={() => (numeracao = k)}>{c.texto}</button>{/each}
    </div>
    {#if numeracao !== null}
      <p class="msg" role="status" aria-live="polite">{mol.numeracoes[numeracao].correta ? 'Certo. ' : 'Ainda não. '}{mol.numeracoes[numeracao].porque}</p>
    {/if}
  {/if}
  {#if cadeiaOk && numeracao !== null && mol.numeracoes[numeracao].correta}
    <p class="resultado"><strong>Nome: {mol.nome}</strong>{#if mol.ordem_alfabetica} <span>{mol.ordem_alfabetica}</span>{/if}</p>
  {/if}
</section>

<style>
  .in { display: grid; gap: var(--espaco-3); min-width: 0; }
  .passo { margin: 0; font-weight: 600; font-size: var(--tamanho-rotulo); }
  .msg { margin: 0; font-size: var(--tamanho-rotulo); line-height: var(--linha-rotulo); color: var(--texto-secundario); }
  .botao[aria-pressed="true"] { background: var(--area-suave); color: var(--area); outline: 2px solid var(--area); outline-offset: 1px; }
  .botao:focus-visible { outline: var(--contorno-foco, 2px) solid var(--destaque); outline-offset: 2px; }
  .grupo { display: flex; flex-wrap: wrap; gap: var(--espaco-2); align-items: center; }
  .resultado { margin: 0; display: grid; gap: 4px; padding: var(--espaco-3); border: 2px solid var(--area); background: var(--area-suave); border-radius: var(--raio-md); font-size: var(--tamanho-rotulo); line-height: var(--linha-rotulo); }
</style>

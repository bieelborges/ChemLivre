<script lang="ts">
  // Cena 3: o aluno julga cada contribuinte (válido ou não) antes de o modelo mostrar o veredito.
  import dados from '../../data/organica-01-estrutura-e-ressonancia.json';
  import { avaliarContribuinteRessonancia, type Estrutura, type ErroRessonancia } from '../../lib/organica-01-estrutura-e-ressonancia';

  let { descricao }: { descricao: string } = $props();
  const CASOS = dados.estruturas_ressonancia.casos;
  let c = $state(0);
  let k = $state(0);
  let palpite = $state<boolean | null>(null);
  const caso = $derived(CASOS[c]);
  const cand = $derived(caso.candidatas[k]);
  const r = $derived(avaliarContribuinteRessonancia(caso.base as Estrutura, cand as Estrutura));
  const MOTIVO: Record<ErroRessonancia, string> = {
    'violacao-octeto': 'Um átomo da segunda linha passou de oito elétrons: só há quatro orbitais de valência.',
    'movimento-de-atomo': 'Um átomo mudou de lugar. Ressonância só move elétrons; mudar núcleo é outra espécie (tautômero).',
    'carga-liquida-alterada': 'A carga total mudou: contribuintes de um mesmo híbrido têm a mesma carga líquida.',
  };
  const PESO = { principal: 'e pesa mais que a estrutura de partida (carga em átomo mais eletronegativo).', equivalente: 'e é equivalente à de partida: a carga se reparte igualmente.', minor: 'mas pesa menos que a de partida.', invalida: '' };
  const trocarCaso = (n: number) => { c = n; k = 0; palpite = null; };
  const proximo = () => { palpite = null; if (k < caso.candidatas.length - 1) k++; else { k = 0; c = (c + 1) % CASOS.length; } };
</script>

<section class="res" data-area="estrutura" aria-label="Contribuintes de ressonância">
  <div class="grupo" role="group" aria-label="Espécie">
    {#each CASOS as x, n}<button type="button" class="botao botao-secundario" aria-pressed={c === n} onclick={() => trocarCaso(n)}>{x.nome}</button>{/each}
  </div>
  <p class="forma"><span>Partida</span> <code>{caso.base.texto}</code></p>
  <p class="forma"><span>Candidata {k + 1} de {caso.candidatas.length}</span> <code>{cand.texto}</code></p>
  <div class="grupo" role="group" aria-label="Seu palpite">
    <button type="button" class="botao botao-secundario" aria-pressed={palpite === true} onclick={() => (palpite = true)}>É contribuinte válido</button>
    <button type="button" class="botao botao-secundario" aria-pressed={palpite === false} onclick={() => (palpite = false)}>Não é válido</button>
  </div>
  <div class="resultado" role="status" aria-live="polite">
    {#if palpite === null}
      <span>Decida primeiro; depois o modelo confere elétron por elétron.</span>
    {:else}
      <strong>{palpite === r.valida ? 'Acertou.' : 'Não era isso.'} {r.valida ? 'É válido ' + PESO[r.pesoRelativo] : 'Não é válido.'}</strong>
      {#each r.erros as er}<span>{MOTIVO[er]}</span>{/each}
      <button type="button" class="botao botao-secundario" onclick={proximo}>Próxima candidata</button>
    {/if}
  </div>
  <p class="aviso">Setas ↔ ligam contribuintes de um mesmo híbrido; nunca é um equilíbrio ⇌.</p>
</section>

<style>
  .res { display: grid; gap: var(--espaco-3); min-width: 0; }
  .forma { margin: 0; display: grid; gap: 2px; font-size: var(--tamanho-rotulo); }
  .forma span { color: var(--texto-secundario); }
  .forma code { font-size: 1.05em; }
  .aviso { margin: 0; font-size: var(--tamanho-rotulo); color: var(--texto-secundario); }
  .botao[aria-pressed="true"] { background: var(--area-suave); color: var(--area); outline: 2px solid var(--area); outline-offset: 1px; }
  .botao:focus-visible { outline: var(--contorno-foco, 2px) solid var(--destaque); outline-offset: 2px; }
  .grupo { display: flex; flex-wrap: wrap; gap: var(--espaco-2); align-items: center; }
  .resultado { display: grid; gap: 4px; padding: var(--espaco-3); border: 2px solid var(--area); background: var(--area-suave); border-radius: var(--raio-md); font-size: var(--tamanho-rotulo); line-height: var(--linha-rotulo); }
</style>

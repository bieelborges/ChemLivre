<script lang="ts">
  // ============================================================
  // FluxogramaMetodo.svelte — a metodologia como FLUXOGRAMA: uma trilha por fase (nós numerados ligados por uma linha),
  // etapa atual em destaque, concluídas marcadas. Tocar numa caixa com `detalhe` abre o cálculo
  // num popover colado à caixa. `detalhe`: texto com $...$ e \ce{...} (sem HTML).
  // Desktop: uma coluna por fase, lado a lado; celular: uma trilha vertical só.
  // ============================================================
  import 'katex/dist/katex.min.css';
  import CartaoItem from '../../visuais/CartaoItem.svelte';
  import { comFormulas } from '../../../lib/formulas';

  export interface EtapaFluxo {
    id: string;
    titulo: string;
    resumo: string;
    detalhe?: string;
    perigo?: boolean;
    fase?: string;
  }
  interface Props {
    etapas: EtapaFluxo[];
    atual: string | null;
    concluidas: string[];
  }
  let { etapas, atual, concluidas }: Props = $props();
  let cartao: CartaoItem;
  let aberta = $state<EtapaFluxo | null>(null);

  const grupos = $derived.by(() => {
    const out: { fase: string | null; itens: { e: EtapaFluxo; n: number }[] }[] = [];
    etapas.forEach((e, i) => {
      const f = e.fase ?? null;
      const ult = out[out.length - 1];
      if (ult && ult.fase === f) ult.itens.push({ e, n: i + 1 });
      else out.push({ fase: f, itens: [{ e, n: i + 1 }] });
    });
    return out;
  });
  const estado = (id: string) => (id === atual ? 'atual' : concluidas.includes(id) ? 'feita' : 'aguarda');
  function tocar(e: EtapaFluxo, el: HTMLElement) {
    if (!e.detalhe) return;
    aberta = e;
    cartao.abrir(el);
  }
</script>

<div class="fluxo" role="group" aria-label="Fluxograma da metodologia">
  {#each grupos as g}
    <section class="fase">
      {#if g.fase}<h4 class="rotulo-fase">{g.fase}</h4>{/if}
      <ol class="trilha">
        {#each g.itens as { e, n }, i}
          {@const est = estado(e.id)}
          <li class:ultimo={i === g.itens.length - 1} class:feita={est === 'feita'}>
            <button
              type="button"
              class="etapa {est}"
              class:semdetalhe={!e.detalhe}
              aria-current={est === 'atual' ? 'step' : undefined}
              aria-haspopup={e.detalhe ? 'dialog' : undefined}
              onclick={(ev) => tocar(e, ev.currentTarget)}
            >
              <span class="no" aria-hidden="true">{est === 'feita' ? '✓' : n}</span>
              <span class="tit">{e.titulo}{#if e.perigo}<span class="aviso" role="img" aria-label="cuidado: etapa com risco">⚠</span>{/if}</span>
              <span class="res">{e.resumo}</span>
              {#if e.detalhe}<span class="fx" aria-hidden="true">ƒ ver a conta</span>{/if}
              <span class="sr">{est === 'atual' ? ' (etapa atual)' : est === 'feita' ? ' (concluída)' : ''}</span>
            </button>
          </li>
        {/each}
      </ol>
    </section>
  {/each}
</div>
<CartaoItem bind:this={cartao} rotulo={`Cálculo: ${aberta?.titulo ?? ''}`} titulo={aberta?.titulo}>
  {#if aberta?.detalhe}<p class="conta">{@html comFormulas(aberta.detalhe)}</p>{/if}
</CartaoItem>

<style>
  .fluxo { display: grid; grid-template-columns: repeat(auto-fit, minmax(13rem, 1fr)); gap: var(--espaco-4) var(--espaco-4); align-items: start; }
  .fase { display: grid; gap: var(--espaco-2); }
  .rotulo-fase { margin: 0; padding-bottom: var(--espaco-2); border-bottom: var(--borda-fina, 1px) solid var(--borda); font-family: var(--fonte-mono); font-size: var(--tamanho-legenda); line-height: var(--linha-legenda); font-weight: 500; letter-spacing: 0.08em; text-transform: uppercase; color: var(--texto-secundario); }
  .trilha { list-style: none; margin: 0; padding: 0; }
  li { position: relative; }
  /* linha contínua entre os nós; fica na cor de destaque até a etapa concluída */
  li:not(.ultimo)::before { content: ''; position: absolute; left: calc(var(--espaco-2) + 0.8rem - 1px); top: calc(var(--espaco-2) + 1.6rem); bottom: calc(var(--espaco-2) * -1 + 0px); width: 2px; background: var(--borda); }
  li.feita:not(.ultimo)::before { background: var(--destaque); }
  .etapa { position: relative; display: grid; grid-template-columns: 1.6rem 1fr; column-gap: var(--espaco-3); row-gap: 2px; width: 100%; text-align: left; padding: var(--espaco-2); font: inherit; color: var(--texto-corpo); background: transparent; border: 0; border-radius: var(--raio-sm); cursor: pointer; min-height: var(--altura-toque); }
  .etapa.semdetalhe { cursor: default; }
  .etapa:hover:not(.semdetalhe) { background: var(--destaque-suave); }
  .etapa:focus-visible { outline: var(--contorno-foco) solid var(--destaque); outline-offset: 2px; }
  .no { grid-row: 1 / span 3; align-self: start; width: 1.6rem; height: 1.6rem; display: grid; place-items: center; border-radius: var(--raio-pilula); background: var(--superficie); border: 2px solid var(--borda); color: var(--texto-secundario); font-family: var(--fonte-mono); font-size: var(--tamanho-legenda); font-weight: 600; position: relative; z-index: 1; }
  .tit { grid-column: 2; font-family: var(--fonte-titulo); color: var(--texto); font-weight: 600; font-size: var(--tamanho-corpo); line-height: var(--linha-rotulo); }
  .res { grid-column: 2; font-size: var(--tamanho-legenda); line-height: var(--linha-legenda); color: var(--texto-secundario); }
  .fx { grid-column: 2; justify-self: start; margin-top: 2px; font-family: var(--fonte-mono); font-size: var(--tamanho-legenda); color: var(--destaque-texto); }
  .aviso { margin-left: var(--espaco-1); color: var(--aviso); font-size: var(--tamanho-rotulo); }
  .etapa.feita .no { background: var(--destaque); border-color: var(--destaque); color: var(--destaque-contraste); }
  .etapa.atual { background: var(--destaque-suave); }
  .etapa.atual .no { background: var(--destaque); border-color: var(--destaque); color: var(--destaque-contraste); box-shadow: 0 0 0 4px var(--destaque-suave), 0 0 0 6px var(--destaque); }
  .sr { position: absolute; width: 1px; height: 1px; overflow: hidden; clip-path: inset(50%); }
  .conta { margin: 0; font-size: var(--tamanho-formula); line-height: var(--linha-formula); }
  @media (max-width: 640px) {
    .fluxo { grid-template-columns: 1fr; gap: var(--espaco-3); }
  }
  @media (prefers-reduced-motion: no-preference) { .etapa, .no { transition: background 0.15s, border-color 0.15s, box-shadow 0.15s; } }
</style>

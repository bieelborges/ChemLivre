<script lang="ts">
  // ============================================================
  // FluxogramaMetodo.svelte — a metodologia como FLUXOGRAMA: uma caixa por etapa, setas entre elas,
  // etapa atual em destaque, concluídas marcadas. Tocar numa caixa com `detalhe` abre o cálculo
  // num popover colado à caixa. `detalhe`: texto com $...$ e \ce{...} (sem HTML).
  // Desktop: caixas lado a lado com quebra de linha; celular: coluna única.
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
        {#each g.itens as { e, n }}
          {@const est = estado(e.id)}
          <li class:ultimo={n === g.itens[g.itens.length - 1].n}>
            <button
              type="button"
              class="caixa {est}"
              class:perigo={e.perigo}
              class:semdetalhe={!e.detalhe}
              aria-current={est === 'atual' ? 'step' : undefined}
              aria-haspopup={e.detalhe ? 'dialog' : undefined}
              onclick={(ev) => tocar(e, ev.currentTarget)}
            >
              <span class="num" aria-hidden="true">{est === 'feita' ? '✓' : n}</span>
              <span class="tit">{e.titulo}{#if e.perigo}<span class="aviso" role="img" aria-label="cuidado: etapa com risco">⚠</span>{/if}</span>
              <span class="res">{e.resumo}</span>
              {#if e.detalhe}<span class="fx" aria-hidden="true">ƒ conta</span>{/if}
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
  .fluxo { display: grid; gap: var(--espaco-3); }
  .fase { display: grid; gap: var(--espaco-1); }
  .rotulo-fase { margin: 0; font-size: var(--tamanho-legenda); line-height: var(--linha-legenda); font-weight: 600; letter-spacing: 0.06em; text-transform: uppercase; color: var(--texto-secundario); }
  .trilha { list-style: none; margin: 0; padding: 0; display: grid; grid-template-columns: repeat(auto-fill, minmax(10.5rem, 1fr)); gap: var(--espaco-3) var(--espaco-4); }
  li { position: relative; display: grid; }
  /* seta para a próxima caixa */
  li:not(.ultimo)::after { content: ''; position: absolute; right: calc(-1 * var(--espaco-4) + 3px); top: 50%; width: 12px; height: 12px; border-top: 3px solid var(--texto-secundario); border-right: 3px solid var(--texto-secundario); transform: translateY(-50%) rotate(45deg); opacity: 0.75; pointer-events: none; }
  .caixa { display: grid; grid-template-columns: auto 1fr; column-gap: var(--espaco-2); row-gap: 2px; align-content: start; text-align: left; padding: var(--espaco-2) var(--espaco-3); font: inherit; color: var(--texto-corpo); background: var(--superficie); border: 2px solid var(--borda); border-radius: var(--raio-sm); cursor: pointer; min-height: var(--altura-toque); }
  .caixa.semdetalhe { cursor: default; }
  .caixa:hover:not(.semdetalhe) { border-color: var(--destaque); }
  .caixa:focus-visible { outline: var(--contorno-foco) solid var(--destaque); outline-offset: 2px; }
  .num { grid-row: 1; width: 1.5rem; height: 1.5rem; display: grid; place-items: center; border-radius: var(--raio-pilula); background: var(--borda); color: var(--texto); font-size: var(--tamanho-legenda); font-weight: 700; }
  .tit { grid-column: 2; color: var(--texto); font-weight: 600; font-size: var(--tamanho-rotulo); line-height: var(--linha-rotulo); }
  .res { grid-column: 1 / -1; font-size: var(--tamanho-legenda); line-height: var(--linha-legenda); color: var(--texto-secundario); }
  .fx { grid-column: 1 / -1; justify-self: start; margin-top: 2px; font-size: var(--tamanho-legenda); color: var(--destaque-texto); font-style: italic; }
  .aviso { margin-left: var(--espaco-1); color: var(--aviso); }
  .caixa.atual { border-color: var(--destaque); background: var(--destaque-suave); box-shadow: 0 0 0 3px var(--destaque-suave), 0 0 0 5px var(--destaque); }
  .caixa.atual .num { background: var(--destaque); color: var(--destaque-contraste); }
  .caixa.feita .num { background: var(--acidos); color: var(--superficie); }
  .caixa.feita { background: var(--acidos-suave); border-color: transparent; }
  .caixa.perigo:not(.atual) { border-color: var(--aviso); }
  .sr { position: absolute; width: 1px; height: 1px; overflow: hidden; clip-path: inset(50%); }
  .conta { margin: 0; font-size: var(--tamanho-formula); line-height: var(--linha-formula); }
  @media (max-width: 640px) {
    .trilha { grid-template-columns: 1fr; gap: var(--espaco-4); }
    li:not(.ultimo)::after { right: auto; left: 1.2rem; top: auto; bottom: calc(-1 * var(--espaco-4) + 4px); transform: rotate(135deg); }
  }
  @media (prefers-reduced-motion: no-preference) { .caixa { transition: border-color 0.15s, background 0.15s; } }
</style>

<script lang="ts">
  // ============================================================
  // FluxogramaMetodo.svelte — a metodologia em ABAS + GRADE SIMÉTRICA: uma aba por fase (macroetapa),
  // cada aba mostra os passos como cartões de mesmo tamanho. A aba segue a etapa atual; no rodapé,
  // a ponte "último passo desta fase → primeiro da próxima" mantém a continuidade. Tocar num cartão
  // com `detalhe` abre o cálculo num popover. `detalhe`: texto com $...$ e \ce{...} (sem HTML).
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
  let escolhida = $state(0);
  const idxAtual = $derived(grupos.findIndex((g) => g.itens.some((x) => x.e.id === atual)));
  $effect(() => { if (idxAtual >= 0) escolhida = idxAtual; });
  const sel = $derived(Math.min(escolhida, Math.max(grupos.length - 1, 0)));
  const grupo = $derived(grupos[sel]);
  const feitas = (g: (typeof grupos)[number]) => g.itens.filter((x) => concluidas.includes(x.e.id)).length;
  const comAbas = $derived(grupos.length > 1 || !!grupos[0]?.fase);
  function teclas(ev: KeyboardEvent) {
    const d = ev.key === 'ArrowRight' ? 1 : ev.key === 'ArrowLeft' ? -1 : 0;
    if (!d) return;
    ev.preventDefault();
    escolhida = (sel + d + grupos.length) % grupos.length;
    queueMicrotask(() => document.getElementById(`${uid}-aba-${escolhida}`)?.focus());
  }
  const uid = $props.id();
</script>

<div class="fluxo" role="group" aria-label="Fluxograma da metodologia">
  {#if comAbas}
    <div class="abas" role="tablist" aria-label="Fases da metodologia" tabindex="-1" onkeydown={teclas}>
      {#each grupos as g, gi}
        <button type="button" role="tab" id={`${uid}-aba-${gi}`} class="aba" class:ativa={gi === sel} class:atual-fase={gi === idxAtual}
          aria-selected={gi === sel} aria-controls={`${uid}-painel`} tabindex={gi === sel ? 0 : -1} onclick={() => (escolhida = gi)}>
          <span class="aba-n" aria-hidden="true">{gi + 1}</span>
          <span class="aba-t">{g.fase ?? 'Etapas'}</span>
          <span class="aba-c">{feitas(g)}/{g.itens.length}</span>
        </button>
      {/each}
    </div>
  {/if}
  {#if grupo}
    <div class="painel" id={`${uid}-painel`} role={comAbas ? 'tabpanel' : undefined} aria-labelledby={comAbas ? `${uid}-aba-${sel}` : undefined}>
      <ol class="grade">
        {#each grupo.itens as { e, n }}
          {@const est = estado(e.id)}
          <li>
            <button type="button" class="etapa {est}" class:semdetalhe={!e.detalhe}
              aria-current={est === 'atual' ? 'step' : undefined} aria-haspopup={e.detalhe ? 'dialog' : undefined}
              onclick={(ev) => tocar(e, ev.currentTarget)}>
              <span class="no" aria-hidden="true">{est === 'feita' ? '✓' : n}</span>
              <span class="tit">{e.titulo}{#if e.perigo}<span class="aviso" role="img" aria-label="cuidado: etapa com risco">⚠</span>{/if}</span>
              <span class="res">{e.resumo}</span>
              {#if e.detalhe}<span class="fx" aria-hidden="true">ver a conta</span>{/if}
              <span class="sr">{est === 'atual' ? ' (etapa atual)' : est === 'feita' ? ' (concluída)' : ''}</span>
            </button>
          </li>
        {/each}
      </ol>
      {#if comAbas && grupos.length > 1}
        {@const ant = grupos[sel - 1]}
        {@const prox = grupos[sel + 1]}
        <nav class="ponte" aria-label="Passar de fase">
          {#if ant}
            <button type="button" class="elo" onclick={() => (escolhida = sel - 1)}>
              <span class="seta" aria-hidden="true">←</span>
              <span><span class="elo-k">Termina em</span> {ant.itens[ant.itens.length - 1].e.titulo}<span class="elo-f">{ant.fase}</span></span>
            </button>
          {:else}<span></span>{/if}
          {#if prox}
            <button type="button" class="elo dir" onclick={() => (escolhida = sel + 1)}>
              <span><span class="elo-k">Segue com</span> {prox.itens[0].e.titulo}<span class="elo-f">{prox.fase}</span></span>
              <span class="seta" aria-hidden="true">→</span>
            </button>
          {/if}
        </nav>
      {/if}
    </div>
  {/if}
</div>
<CartaoItem bind:this={cartao} rotulo={`Cálculo: ${aberta?.titulo ?? ''}`} titulo={aberta?.titulo}>
  {#if aberta?.detalhe}<p class="conta">{@html comFormulas(aberta.detalhe)}</p>{/if}
</CartaoItem>

<style>
  .fluxo { display: grid; gap: var(--espaco-3); }
  .abas { display: grid; grid-auto-flow: column; grid-auto-columns: 1fr; gap: var(--espaco-1); border-bottom: var(--borda-fina, 1px) solid var(--borda); overflow-x: auto; scrollbar-width: thin; mask-image: linear-gradient(to right, #000 calc(100% - 28px), transparent); }
  @media (min-width: 701px) { .abas { mask-image: none; } }
  .aba { display: grid; grid-template-columns: auto auto auto; justify-content: start; align-items: center; gap: var(--espaco-2); min-height: var(--altura-toque); padding: var(--espaco-2) var(--espaco-3); font: inherit; color: var(--texto-secundario); background: transparent; border: 0; border-bottom: 3px solid transparent; margin-bottom: -1px; cursor: pointer; text-align: left; }
  .aba:hover { background: var(--destaque-suave); color: var(--texto); }
  .aba:focus-visible { outline: var(--contorno-foco) solid var(--destaque); outline-offset: -2px; }
  .aba.ativa { color: var(--texto); border-bottom-color: var(--destaque); font-weight: 600; }
  .aba-n { width: 1.4rem; height: 1.4rem; display: grid; place-items: center; border-radius: var(--raio-pilula); border: 2px solid var(--borda); font-family: var(--fonte-mono); font-size: var(--tamanho-legenda); line-height: 1; }
  .aba.ativa .aba-n, .aba.atual-fase .aba-n { background: var(--destaque); border-color: var(--destaque); color: var(--destaque-contraste); }
  .aba-t { font-family: var(--fonte-titulo); font-size: var(--tamanho-rotulo); line-height: var(--linha-rotulo); }
  .aba-c { font-family: var(--fonte-mono); font-size: var(--tamanho-legenda); color: var(--texto-secundario); }
  .grade { list-style: none; margin: 0; padding: 0; display: grid; grid-template-columns: repeat(auto-fill, minmax(14rem, 1fr)); gap: var(--espaco-3); }
  .grade li { display: grid; }
  .etapa { display: grid; grid-template-columns: 1.6rem 1fr; grid-template-rows: auto auto 1fr auto; column-gap: var(--espaco-3); row-gap: 2px; align-content: start; width: 100%; height: 100%; text-align: left; padding: var(--espaco-3); font: inherit; color: var(--texto-corpo); background: var(--superficie); border: var(--borda-fina, 1px) solid var(--borda); border-radius: var(--raio-md, var(--raio-sm)); cursor: pointer; min-height: 7.5rem; position: relative; }
  .etapa.semdetalhe { cursor: default; }
  .etapa:hover:not(.semdetalhe) { border-color: var(--destaque); background: var(--destaque-suave); }
  .etapa:focus-visible { outline: var(--contorno-foco) solid var(--destaque); outline-offset: 2px; }
  .no { grid-row: 1 / span 3; align-self: start; width: 1.6rem; height: 1.6rem; display: grid; place-items: center; border-radius: var(--raio-pilula); background: var(--superficie); border: 2px solid var(--borda); color: var(--texto-secundario); font-family: var(--fonte-mono); font-size: var(--tamanho-legenda); font-weight: 600; line-height: 1; }
  .tit { grid-column: 2; font-family: var(--fonte-titulo); color: var(--texto); font-weight: 600; font-size: var(--tamanho-corpo); line-height: var(--linha-rotulo); }
  .res { grid-column: 2; font-size: var(--tamanho-legenda); line-height: var(--linha-legenda); color: var(--texto-secundario); }
  .fx { grid-column: 2; align-self: end; justify-self: start; margin-top: var(--espaco-1); font-family: var(--fonte-mono); font-size: var(--tamanho-legenda); color: var(--destaque-texto); }
  .aviso { margin-left: var(--espaco-1); color: var(--aviso); font-size: var(--tamanho-rotulo); }
  .etapa.feita .no { background: var(--destaque); border-color: var(--destaque); color: var(--destaque-contraste); }
  .etapa.atual { border-color: var(--destaque); background: var(--destaque-suave); }
  .etapa.atual .no { background: var(--destaque); border-color: var(--destaque); color: var(--destaque-contraste); box-shadow: 0 0 0 3px var(--destaque-suave), 0 0 0 5px var(--destaque); }
  .ponte { display: grid; grid-template-columns: 1fr 1fr; gap: var(--espaco-3); margin-top: var(--espaco-3); }
  .elo { display: flex; align-items: center; gap: var(--espaco-2); min-height: var(--altura-toque); padding: var(--espaco-2) var(--espaco-3); font: inherit; font-size: var(--tamanho-legenda); line-height: var(--linha-legenda); color: var(--texto-secundario); background: transparent; border: 1px dashed var(--borda); border-radius: var(--raio-sm); cursor: pointer; text-align: left; }
  .elo.dir { justify-content: space-between; text-align: right; grid-column: 2; }
  .elo:hover { border-color: var(--destaque); color: var(--texto); }
  .elo:focus-visible { outline: var(--contorno-foco) solid var(--destaque); outline-offset: 2px; }
  .elo-k { font-family: var(--fonte-mono); text-transform: uppercase; letter-spacing: 0.06em; margin-right: var(--espaco-1); }
  .elo-f { display: block; color: var(--destaque-texto); }
  .seta { font-size: var(--tamanho-corpo); color: var(--destaque-texto); }
  .sr { position: absolute; width: 1px; height: 1px; overflow: hidden; clip-path: inset(50%); }
  .conta { margin: 0; font-size: var(--tamanho-formula); line-height: var(--linha-formula); white-space: pre-line; overflow-wrap: anywhere; }
  @media (max-width: 640px) {
    .aba { grid-template-columns: auto 1fr; padding: var(--espaco-2); }
    .aba-c { display: none; }
    .aba-t { font-size: var(--tamanho-legenda); }
    .grade { grid-template-columns: 1fr; }
    .ponte { grid-template-columns: 1fr; }
    .elo.dir { grid-column: 1; }
  }
  @media (prefers-reduced-motion: no-preference) { .etapa, .aba, .no { transition: background 0.15s, border-color 0.15s, box-shadow 0.15s; } }
</style>

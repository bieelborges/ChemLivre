<script lang="ts">
  // MontagemCroma.svelte — a folha vista de cima, com o vão entre as bordas, e a cuba vista de lado, com o nível do eluente.
  import { fmt } from '../../../lab/formato';
  import { AA, FOLHA } from '../../../lab/modelos/cromatografia-papel';
  import { SIM, type BancadaCroma } from '../../../lab/motor/cromatografia-aminoacidos.svelte';
  import Regua from '../../visuais/Regua.svelte';
  let { b, aoGrampear, aoVerter, aoPor }: { b: BancadaCroma; aoGrampear?: () => void; aoVerter?: () => void; aoPor?: () => void } = $props();
  const prevendo = $derived(b.pronta && !b.previsao && b.modo !== 'livre' && !b.tirada);
  // arco da folha: comprimento fixo (150), curvatura conforme o fechamento
  const arco = $derived.by(() => {
    const k = Math.max(0.02, b.fecho), ang = 2 * Math.PI * k * 1.02, R = 150 / ang, n = 48;
    return Array.from({ length: n + 1 }, (_, i) => { const a = -ang / 2 + (i / n) * ang; return `${(76 + R * Math.sin(a)).toFixed(1)},${(92 - R + R * Math.cos(a)).toFixed(1)}`; }).join(' ');
  });
  const vao = $derived(Math.max(0, FOLHA.L * (1 / Math.max(0.3, b.fecho * 1.02) - 1)));
  const Y = 14; // px por cm na cuba
  const alto = $derived(b.nivel > SIM.nivel_bom_cm[1]);
</script>

<div class="mont">
  {#if prevendo}
    <p><strong>Quem vai subir mais?</strong></p>
    <div class="ops" role="group" aria-label="Previsão">{#each AA as a}<button type="button" class="op" onclick={() => b.prever(a.id)}><b>{a.nome}</b><span>{a.lateral}</span></button>{/each}</div>
    <p class="legenda">O papel segura água. O eluente é rico em butanol, com ácido.</p>
  {:else if !b.grampo}
    <p><strong>Vista de cima</strong> · {b.fecho < SIM.fecho_bom[0] ? 'aberta' : b.fecho >= SIM.fecho_toca ? 'bordas encostadas' : `vão de ${fmt(vao * 10, 0)} mm`}</p>
    <svg viewBox="0 0 152 100" role="img" aria-label={`Folha vista de cima, ${Math.round(b.fecho * 100)}% fechada`}><polyline class="folha" class:ruim={b.fecho >= SIM.fecho_toca} points={arco} /></svg>
    <Regua valor={b.fecho} min={0} max={1} passo={0.02} rotulo="Fechar a folha" falado={(v) => `${Math.round(v * 100)} por cento`} onmudou={(v) => b.fechar(v)} />
    <button type="button" class="botao botao-principal" disabled={b.fecho < 0.5} onclick={() => aoGrampear?.()}>Grampear</button>
  {:else}
    <p><strong>Cuba</strong> · eluente a <span class="mono">{fmt(b.nivel, 1)} cm</span></p>
    <svg viewBox="0 0 240 92" role="img" aria-label={`Eluente a ${fmt(b.nivel, 1)} centímetros; linha de base a 1,5`}>
      <rect class="liq" class:ruim={alto} x="42" y={84 - b.nivel * Y} width="116" height={b.nivel * Y} />
      <path class="vidro" d="M41 6V85H159V6" />
      {#if b.fecho > 0}<rect class="tira" x="74" y="8" width="52" height="76" /><line class="base" x1="74" x2="126" y1={84 - 1.5 * Y} y2={84 - 1.5 * Y} />{#each [82, 91, 100, 109, 118] as x}<circle class="gota" cx={x} cy={84 - 1.5 * Y} r="2.6" />{/each}{/if}
      <text x="166" y={84 - 1.5 * Y + 4}>base: 1,5 cm</text>
    </svg>
    {#if !b.naCuba && !b.tirada && b.modo !== 'demonstracao'}
      <Regua valor={b.nivel} min={0} max={SIM.nivel_max_cm} passo={0.1} rotulo="Altura do eluente" falado={(v) => `${fmt(v, 1)} centímetros`} onmudou={(v) => b.nivelar(v)} />
      {#if b.nivel < 0.1}<button type="button" class="botao botao-principal" onclick={() => aoVerter?.()}>Verter eluente</button>
      {:else}<button type="button" class="botao botao-principal" onclick={() => aoPor?.()}>Pôr a folha e tampar</button>{/if}
    {/if}
  {/if}
</div>

<style>
  .mont { display: grid; gap: var(--espaco-1); }
  .mont p { margin: 0; }
  svg { display: block; width: 100%; max-width: 20rem; height: auto; }
  .folha { fill: none; stroke: var(--texto); stroke-width: 3; }
  .folha.ruim { stroke: var(--erro); }
  .vidro { fill: none; stroke: var(--texto-secundario); stroke-width: 2.5; }
  .liq { fill: var(--destaque); opacity: 0.35; }
  .liq.ruim { fill: var(--erro); }
  .tira { fill: #fbfaf5; fill-opacity: 0.75; stroke: var(--texto-secundario); }
  .base { stroke: #3a434f; stroke-width: 1.5; }
  .gota { fill: #3a434f; }
  text { font-family: var(--fonte-texto); font-size: 11px; fill: var(--texto); }
  .ops { display: grid; gap: 4px; }
  .op { display: flex; justify-content: space-between; gap: 8px; align-items: center; min-height: 2.2rem; padding: 2px 10px; border: 1px solid var(--borda); border-radius: 8px; background: var(--superficie); color: var(--texto); font: inherit; font-size: 0.82rem; cursor: pointer; }
  .op:hover { border-color: var(--destaque); }
  .op span { color: var(--texto-secundario); text-align: right; }
</style>

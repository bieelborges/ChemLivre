<script lang="ts">
  // ============================================================
  // MagnetismoLn.svelte — cena "magnetismo dos Ln³⁺": por que o spin-only falha aqui.
  //
  // Três séries ao longo de La³⁺ … Lu³⁺ (Housecroft Tab. 24.3, p. 745):
  //   · Landé, μ = g_J √(J(J+1)) (eq. 20.15, p. 582): círculos cheios ligados por linha contínua;
  //   · spin-only, μ = √(n(n+2)) (eq. 20.17, p. 582): quadrados vazios ligados por linha tracejada;
  //   · observado a 298 K: barra vertical grossa (a faixa do livro).
  // Forma do marcador e tipo de linha distinguem as séries: a cor nunca é a única pista. Os dois valores
  // calculados vêm do modelo (src/lib/lantanideos.ts), não do JSON; o teste confere que batem com o livro.
  // Botões ligam/desligam cada série. Tocar num íon (ou ← → no gráfico, Enter) abre o cartão colado:
  // termo, S, L, J, g_J e os três μ, com a nota do Eu³⁺/Sm³⁺ (estados J excitados populados).
  //
  // Props: descricao (obrigatório).
  // ============================================================
  import CartaoItem from '../visuais/CartaoItem.svelte';
  import { escalaLinear } from '../../lib/grafico-escala';
  import { FONTE_MAGNETISMO, MAGNETISMO, NOTA_EU_SM, fracao } from '../../lib/lantanideos';

  interface Props {
    descricao: string;
  }
  let { descricao }: Props = $props();

  let mostrar = $state({ lande: true, spin: true, obs: true });
  const SERIES: { id: keyof typeof mostrar; texto: string }[] = [
    { id: 'lande', texto: 'Landé (J)' },
    { id: 'spin', texto: 'Só spin' },
    { id: 'obs', texto: 'Observado' },
  ];

  const W = 600;
  const H = 300;
  const M = { e: 44, d: 14, t: 14, b: 40 };
  const x = escalaLinear([0, MAGNETISMO.length - 1], [M.e + 16, W - M.d - 16]);
  const y = escalaLinear([0, 11], [H - M.b, M.t]);
  const MARCAS = [0, 2, 4, 6, 8, 10];
  const linha = (f: (i: number) => number) => MAGNETISMO.map((_, i) => `${x(i).toFixed(1)},${y(f(i)).toFixed(1)}`).join(' ');
  const LANDE = linha((i) => MAGNETISMO[i].landé);
  const SPIN = linha((i) => MAGNETISMO[i].spinOnly);
  const fmt = (v: number) => v.toFixed(2).replace('.', ',');

  let cartao: CartaoItem | undefined = $state();
  let sel = $state<number | null>(null);
  let foco = $state(0);
  let colunas: (SVGGElement | undefined)[] = $state([]);
  function abrir(i: number, alvo: Element) {
    sel = i;
    foco = i;
    cartao?.abrir(alvo as HTMLElement);
  }
  function tecla(ev: KeyboardEvent, i: number) {
    const ir = (k: number) => {
      ev.preventDefault();
      foco = Math.max(0, Math.min(MAGNETISMO.length - 1, k));
      colunas[foco]?.focus();
    };
    if (ev.key === 'ArrowRight') ir(i + 1);
    else if (ev.key === 'ArrowLeft') ir(i - 1);
    else if (ev.key === 'Home') ir(0);
    else if (ev.key === 'End') ir(MAGNETISMO.length - 1);
    else if (ev.key === 'Enter' || ev.key === ' ') {
      ev.preventDefault();
      abrir(i, ev.currentTarget as Element);
    }
  }
  const PASSO = (W - M.e - M.d - 32) / (MAGNETISMO.length - 1);
</script>

<section class="magnetismo cartao" data-area="elementos" aria-label={descricao}>
  <div class="series" role="group" aria-label="Séries do gráfico">
    {#each SERIES as s}
      <button type="button" class="serie" aria-pressed={mostrar[s.id]} onclick={() => (mostrar[s.id] = !mostrar[s.id])}>
        <svg viewBox="0 0 30 16" width="30" height="16" aria-hidden="true">
          {#if s.id === 'lande'}<line x1="2" x2="28" y1="8" y2="8" class="l-lande" /><circle cx="15" cy="8" r="4.5" class="m-lande" />
          {:else if s.id === 'spin'}<line x1="2" x2="28" y1="8" y2="8" class="l-spin" /><rect x="10.5" y="3.5" width="9" height="9" class="m-spin" />
          {:else}<line x1="15" x2="15" y1="1" y2="15" class="m-obs" />{/if}
        </svg>
        {s.texto}
      </button>
    {/each}
  </div>

  <svg class="grafico" viewBox="0 0 {W} {H}" role="group" aria-label="Momento magnético de Ln³⁺ (μB): Landé, spin-only e observado">
    {#each MARCAS as v}
      <line class="grade" x1={M.e} x2={W - M.d} y1={y(v)} y2={y(v)} />
      <text class="marca" x={M.e - 8} y={y(v) + 4} text-anchor="end">{v}</text>
    {/each}
    <text class="eixo" x={12} y={H / 2} transform="rotate(-90 12 {H / 2})" text-anchor="middle">μ (μB)</text>
    {#each MAGNETISMO as l, i}
      <text class="marca" x={x(i)} y={H - M.b + 18} text-anchor="middle">{l.simbolo}</text>
    {/each}
    <text class="eixo" x={(M.e + W - M.d) / 2} y={H - 4} text-anchor="middle">Ln³⁺: 4f⁰ → 4f¹⁴</text>

    {#if mostrar.obs}
      {#each MAGNETISMO as l, i}
        <line class="m-obs" x1={x(i)} x2={x(i)} y1={y(l.observado[0]) + (l.observado[0] === l.observado[1] ? 3 : 0)} y2={y(l.observado[1]) - (l.observado[0] === l.observado[1] ? 3 : 0)} />
      {/each}
    {/if}
    {#if mostrar.spin}
      <polyline class="l-spin" points={SPIN} />
      {#each MAGNETISMO as l, i}<rect class="m-spin" x={x(i) - 4.5} y={y(l.spinOnly) - 4.5} width="9" height="9" />{/each}
    {/if}
    {#if mostrar.lande}
      <polyline class="l-lande" points={LANDE} />
      {#each MAGNETISMO as l, i}<circle class="m-lande" cx={x(i)} cy={y(l.landé)} r="4.5" />{/each}
    {/if}

    <!-- colunas clicáveis (uma por íon), por cima de tudo -->
    {#each MAGNETISMO as l, i}
      <g
        class="coluna"
        class:ativa={sel === i}
        role="button"
        tabindex={foco === i ? 0 : -1}
        aria-label={`${l.simbolo}³⁺: Landé ${fmt(l.landé)}, só spin ${fmt(l.spinOnly)}, observado ${fmt(l.observado[0])} a ${fmt(l.observado[1])} μB`}
        bind:this={colunas[i]}
        onclick={(ev) => abrir(i, ev.currentTarget)}
        onkeydown={(ev) => tecla(ev, i)}
      >
        <rect x={x(i) - PASSO / 2} y={M.t} width={PASSO} height={H - M.b - M.t} />
      </g>
    {/each}
  </svg>
  <p class="sec">{FONTE_MAGNETISMO}.</p>

  <CartaoItem bind:this={cartao} rotulo={sel !== null ? `Íon ${MAGNETISMO[sel].simbolo}³⁺` : 'Íon'} titulo={sel !== null ? `${MAGNETISMO[sel].simbolo}³⁺ · 4f${MAGNETISMO[sel].n}` : ''}>
    {#if sel !== null}
      {@const l = MAGNETISMO[sel]}
      <p>Termo fundamental <strong class="mono">{l.termo.legivel}</strong>: S = {fracao(l.termo.S)}, L = {l.termo.L}, J = {fracao(l.termo.J)}{#if l.gJ !== null}, g<sub>J</sub> = <span class="mono">{l.gJ.toFixed(3).replace('.', ',')}</span>{/if}.</p>
      <p>Landé <strong class="mono">{fmt(l.landé)}</strong> · só spin <span class="mono">{fmt(l.spinOnly)}</span> · observado <span class="mono">{fmt(l.observado[0])}{l.observado[0] !== l.observado[1] ? `–${fmt(l.observado[1])}` : ''}</span> μB</p>
      {#if l.simbolo === 'Eu' || l.simbolo === 'Sm'}
        <p class="sec">{NOTA_EU_SM}</p>
      {:else if l.termo.L === 0}
        <p class="sec">L = 0: sem momento orbital, Landé e spin-only coincidem.</p>
      {:else}
        <p class="sec">O momento orbital dos 4f não é "apagado" pelo ligante (eles estão escondidos), então o spin sozinho não basta (Housecroft p. 745; Cotton p. 1059–1060).</p>
      {/if}
    {/if}
  </CartaoItem>
</section>

<style>
  .magnetismo {
    display: grid;
    gap: var(--espaco-3);
    min-width: 0;
  }
  .sec {
    margin: 0;
    color: var(--texto-secundario);
    font-size: var(--tamanho-rotulo);
  }
  .mono {
    font-family: var(--fonte-mono);
  }
  .series {
    display: flex;
    flex-wrap: wrap;
    gap: var(--espaco-2);
  }
  .serie {
    display: inline-flex;
    align-items: center;
    gap: var(--espaco-2);
    min-height: var(--altura-toque);
    min-width: 9rem;
    padding: 0 var(--espaco-3);
    font: inherit;
    font-size: var(--tamanho-rotulo);
    color: var(--texto);
    background: var(--superficie);
    border: var(--borda-fina) solid var(--borda);
    border-radius: var(--raio-pilula);
    cursor: pointer;
  }
  .serie[aria-pressed='false'] {
    color: var(--texto-secundario);
    text-decoration: line-through;
  }
  .serie[aria-pressed='true'] {
    border-color: var(--area);
  }
  .serie:focus-visible {
    outline: var(--contorno-foco) solid var(--destaque);
    outline-offset: 2px;
  }
  .grafico {
    display: block;
    width: 100%;
    height: auto;
  }
  .grade {
    stroke: var(--borda);
  }
  .marca,
  .eixo {
    font-family: var(--fonte-mono);
    font-size: 13px;
    fill: var(--texto-secundario);
  }
  .eixo {
    font-family: var(--fonte-texto);
    fill: var(--texto);
  }
  .l-lande {
    fill: none;
    stroke: var(--area);
    stroke-width: 2;
  }
  .m-lande {
    fill: var(--area);
    stroke: var(--superficie);
    stroke-width: 1;
  }
  .l-spin {
    fill: none;
    stroke: var(--texto-secundario);
    stroke-width: 1.5;
    stroke-dasharray: 6 4;
  }
  .m-spin {
    fill: var(--superficie);
    stroke: var(--texto-secundario);
    stroke-width: 2;
  }
  .m-obs {
    stroke: var(--texto);
    stroke-width: 7;
    stroke-linecap: round;
    opacity: 0.35;
  }
  .coluna {
    cursor: pointer;
  }
  .coluna rect {
    fill: transparent;
  }
  .coluna:hover rect,
  .coluna.ativa rect {
    fill: var(--area-suave);
    opacity: 0.5;
  }
  .coluna:focus-visible {
    outline: var(--contorno-foco) solid var(--destaque);
    outline-offset: 0;
  }
</style>

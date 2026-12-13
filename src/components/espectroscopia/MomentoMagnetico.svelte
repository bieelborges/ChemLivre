<script lang="ts">
  // ============================================================
  // MomentoMagnetico.svelte — cena "spin-only, spin + órbita e o que se mede" (Tabela 10.3 do Miessler, p. 353).
  //
  // Para cada íon da tabela, uma coluna: ● μ só de spin, ■ μ(S+L) e, depois de o aluno prever, a barra do valor
  // medido. A pergunta é visual: o medido fica perto de qual dos dois? (Na 1ª série, quase sempre do spin-only:
  // a órbita é "apagada" pelos ligantes; Co²⁺ e Ni²⁺ mostram o que sobra dela, p. 352.)
  // Química: momentosDaTabela() em src/lib/espectroscopia-e-magnetismo.ts (μ recalculados pelas fórmulas da p. 352;
  // o medido vem do livro, via src/data/campo-cristalino.json).
  //
  // Teclado: cada coluna é um botão (Tab; Enter abre o cartão). Props: descricao (obrigatório).
  // ============================================================
  import CartaoItem from '../visuais/CartaoItem.svelte';
  import { momentosDaTabela, type Momento } from '../../lib/espectroscopia-e-magnetismo';

  interface Props {
    descricao: string;
  }
  let { descricao }: Props = $props();

  const M = momentosDaTabela();
  let mostrarMedido = $state(false);

  let largura = $state(0);
  const W = $derived(Math.max(300, largura));
  const H = 300;
  const ESQ = 44;
  const DIR = 10;
  const TOPO = 14;
  const BASE = 52;
  const YMAX = 6.5;
  const col = $derived((W - ESQ - DIR) / M.length);
  const cx = (i: number) => ESQ + col * (i + 0.5);
  // em tela estreita as marcas se aproximam e o rótulo do íon gira, para não se sobreporem
  const dx = $derived(Math.min(11, col * 0.3));
  const estreita = $derived(col < 46);
  const py = (v: number) => H - BASE - (v / YMAX) * (H - BASE - TOPO);
  const fmt = (v: number) => v.toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 });

  let cartao: CartaoItem | undefined = $state();
  let sel = $state<Momento | null>(null);
  function abrir(el: Element, m: Momento) {
    sel = m;
    cartao?.abrir(el as HTMLElement);
  }
  function tecla(ev: KeyboardEvent, m: Momento) {
    if (ev.key === 'Enter' || ev.key === ' ') {
      ev.preventDefault();
      abrir(ev.currentTarget as Element, m);
    }
  }
  /** leitura curta do que o medido diz (só depois de revelado) */
  function leitura(m: Momento): string {
    if (m.L === 0) return 'L = 0: não há momento orbital; spin-only e S+L coincidem.';
    const [lo, hi] = m.observado;
    if (hi <= m.muS + 0.15) return 'O medido fica no spin-only: os ligantes apagam quase toda a contribuição orbital.';
    if (lo > m.muS + 0.15) return 'O medido fica acima do spin-only: sobra parte da contribuição orbital.';
    return 'A faixa medida vai do spin-only para cima: em alguns compostos sobra contribuição orbital.';
  }
</script>

<section class="mag cartao" data-area="coordenacao" aria-label={descricao}>
  <div class="desenho" bind:clientWidth={largura}>
    {#if largura > 0}
      <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} role="group" aria-label="Momento magnético por íon, em magnetons de Bohr">
        {#each [0, 1, 2, 3, 4, 5, 6] as t}
          <line class="grade" x1={ESQ} x2={W - DIR} y1={py(t)} y2={py(t)} />
          <text class="tique" x={ESQ - 6} y={py(t) + 4} text-anchor="end">{t}</text>
        {/each}
        <text class="tique" x={4} y={TOPO + 2}>μ/μB</text>

        {#each M as m, i}
          <g class="coluna" role="button" tabindex="0" aria-label={`${m.ion}: spin-only ${fmt(m.muS)}, S+L ${fmt(m.muSL)}${mostrarMedido ? `, medido ${m.textoObservado}` : ''}`} onclick={(ev) => abrir(ev.currentTarget, m)} onkeydown={(ev) => tecla(ev, m)}>
            <rect class="alvo" x={cx(i) - col / 2 + 1} y={TOPO} width={col - 2} height={H - TOPO - 6} rx="6" />
            {#if mostrarMedido}
              <rect class="medido" x={cx(i) - 5} y={py(m.observado[1]) - (m.observado[0] === m.observado[1] ? 3 : 0)} width="10" height={Math.max(6, py(m.observado[0]) - py(m.observado[1]))} rx="2" />
            {/if}
            <rect class="sl" x={cx(i) + dx - 5} y={py(m.muSL) - 5} width="10" height="10" />
            <circle class="so" cx={cx(i) - dx} cy={py(m.muS)} r="5.5" />
            {#if estreita}
              <text class="ion" x={cx(i)} y={H - BASE + 14} text-anchor="end" transform={`rotate(-45 ${cx(i)} ${H - BASE + 14})`}>{m.ion}</text>
            {:else}
              <text class="ion" x={cx(i)} y={H - BASE + 18} text-anchor="middle">{m.ion}</text>
              <text class="n" x={cx(i)} y={H - BASE + 34} text-anchor="middle">n = {m.n}</text>
            {/if}
          </g>
        {/each}
      </svg>
    {/if}
  </div>

  <div class="rodape">
    <p class="legenda-fig"><span class="ic so-ic" aria-hidden="true"></span> spin-only √(n(n+2)) · <span class="ic sl-ic" aria-hidden="true"></span> spin + órbita √(4S(S+1)+L(L+1)){#if mostrarMedido} · <span class="ic med-ic" aria-hidden="true"></span> medido{/if}</p>
    <button type="button" class="pilula" aria-pressed={mostrarMedido} onclick={() => (mostrarMedido = !mostrarMedido)}>
      {mostrarMedido ? 'Esconder o medido' : 'Prever e mostrar o medido'}
    </button>
  </div>
  <p class="sec">Miessler, Tabela 10.3 (p. 353), com dados de Cotton e Wilkinson; fórmulas da p. 352.</p>

  <CartaoItem bind:this={cartao} rotulo={sel ? `Íon ${sel.ion}` : 'Íon'} titulo={sel?.ion ?? ''}>
    {#if sel}
      <p class="mono">n = {sel.n} · S = {sel.S} · L = {sel.L}</p>
      <p>Spin-only <strong class="mono">{fmt(sel.muS)}</strong> · S+L <strong class="mono">{fmt(sel.muSL)}</strong> μB</p>
      {#if mostrarMedido}
        <p>Medido: <strong class="mono">{sel.textoObservado}</strong> μB. {leitura(sel)}</p>
      {:else}
        <p class="sec">Preveja: o valor medido fica perto de qual dos dois?</p>
      {/if}
    {/if}
  </CartaoItem>
</section>

<style>
  .mag {
    display: grid;
    gap: var(--espaco-3);
    min-width: 0;
  }
  .desenho {
    min-width: 0;
  }
  svg {
    display: block;
  }
  .grade {
    stroke: var(--borda);
  }
  .tique,
  .n {
    fill: var(--texto-secundario);
    font-family: var(--fonte-texto);
    font-size: 13px;
  }
  .ion {
    fill: var(--texto);
    font-family: var(--fonte-mono);
    font-size: 13px;
  }
  .coluna {
    cursor: pointer;
  }
  .coluna:focus-visible {
    outline: var(--contorno-foco) solid var(--destaque);
    outline-offset: -2px;
  }
  .alvo {
    fill: transparent;
  }
  .coluna:hover .alvo {
    fill: var(--area-suave);
  }
  .so {
    fill: var(--area);
    stroke: var(--texto);
    stroke-width: 1;
  }
  .sl {
    fill: var(--superficie);
    stroke: var(--texto);
    stroke-width: 2;
  }
  .medido {
    fill: var(--texto-secundario);
    opacity: 0.55;
  }
  .rodape {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    justify-content: space-between;
    gap: var(--espaco-2);
  }
  .legenda-fig {
    margin: 0;
    font-size: var(--tamanho-legenda);
  }
  .ic {
    display: inline-block;
    width: 0.75rem;
    height: 0.75rem;
    vertical-align: middle;
  }
  .so-ic {
    border-radius: 50%;
    background: var(--area);
    border: 1px solid var(--texto);
  }
  .sl-ic {
    background: var(--superficie);
    border: 2px solid var(--texto);
  }
  .med-ic {
    width: 0.5rem;
    height: 1rem;
    background: var(--texto-secundario);
    opacity: 0.55;
  }
  .pilula {
    min-height: var(--altura-toque);
    min-width: 15rem;
    padding: 0 var(--espaco-3);
    font: inherit;
    font-size: var(--tamanho-rotulo);
    color: var(--texto);
    background: var(--superficie);
    border: var(--borda-fina) solid var(--borda);
    border-radius: var(--raio-pilula);
    cursor: pointer;
  }
  .pilula[aria-pressed='true'] {
    background: var(--area-suave);
    border: 2px solid var(--area);
  }
  .pilula:focus-visible {
    outline: var(--contorno-foco) solid var(--destaque);
    outline-offset: 2px;
  }
  .sec {
    margin: 0;
    color: var(--texto-secundario);
    font-size: var(--tamanho-legenda);
  }
  .mono {
    font-family: var(--fonte-mono);
  }
</style>

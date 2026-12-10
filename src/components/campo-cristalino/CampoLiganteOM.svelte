<script lang="ts">
  // ============================================================
  // CampoLiganteOM.svelte — por que o ligante muda Δo: a visão de orbitais moleculares (Miessler, p. 357–363 e 377–380).
  //
  // Uma chave com três posições troca o tipo de ligante no diagrama de OM do octaedro (QUALITATIVO, sem escala):
  //   · só σ: t2g não ligante, na energia dos d do metal; Δo = distância t2g → eg*;
  //   · π-doador: orbitais π cheios do ligante, ABAIXO, empurram t2g para cima → Δo encolhe;
  //   · π-receptor: orbitais π* vazios do ligante, ACIMA, puxam t2g para baixo → Δo cresce.
  // Embaixo, a série espectroquímica (p. 379–380) com o tipo de cada ligante escrito (a cor não é a única pista);
  // tocar num ligante abre o cartão com o tipo e, para o Cr³⁺, eσ, eπ e Δo = 3eσ − 4eπ (Tab. 10.12, p. 382).
  // Os dados vêm de src/lib/campo-cristalino.ts (SERIE, COMPLEXOS_AOM, deltaAOM).
  //
  // Props:
  //   descricao (obrigatório) frase para leitor de tela
  // ============================================================
  import CartaoItem from '../visuais/CartaoItem.svelte';
  import { COMPLEXOS_AOM, SERIE, cm, deltaAOM, type LiganteSerie } from '../../lib/campo-cristalino';

  interface Props {
    descricao: string;
  }
  let { descricao }: Props = $props();

  type Tipo = 'σ-doador' | 'π-doador' | 'π-receptor';
  const TIPOS: { id: Tipo; rotulo: string }[] = [
    { id: 'π-doador', rotulo: 'π-doador' },
    { id: 'σ-doador', rotulo: 'Só σ' },
    { id: 'π-receptor', rotulo: 'π-receptor' },
  ];
  let tipo = $state<Tipo>('σ-doador');

  // ---------- diagrama (px, qualitativo) ----------
  const W = 330;
  const H = 240;
  const X_M = 20; // metal
  const X_C = 135; // complexo
  const X_L = 255; // ligante
  const Y_D = 130; // d do metal
  const Y_EG = 62; // eg*
  const DESLOC = 26; // quanto o π move t2g (desenho)
  const yT2g = $derived(tipo === 'π-doador' ? Y_D - DESLOC : tipo === 'π-receptor' ? Y_D + DESLOC : Y_D);
  const Y_SIGMA = 222; // orbitais σ do ligante (cheios)
  const Y_PI_D = 176; // π cheios do π-doador
  const Y_PI_R = 46; // π* vazios do π-receptor
  const nivel = (x: number, y: number, n: number, larg = 16, vao = 4) => Array.from({ length: n }, (_, k) => ({ x1: x + k * (larg + vao), x2: x + k * (larg + vao) + larg, y1: y, y2: y }));
  const fimDe = (x: number, n: number, larg = 16, vao = 4) => x + n * (larg + vao) - vao;

  const RESUMO: Record<Tipo, string> = {
    'σ-doador': 'Só σ: t2g fica não ligante, na energia dos orbitais d do metal. Δo é a distância até eg*.',
    'π-doador': 'π-doador: os π cheios do ligante ficam abaixo de t2g e o empurram para cima. Δo encolhe (campo fraco).',
    'π-receptor': 'π-receptor: os π* vazios do ligante ficam acima e puxam t2g para baixo (retrodoação). Δo cresce (campo forte).',
  };

  // ---------- série ----------
  const curto = (l: string) => l.replace(/\s*\(.*\)$/, '');
  const SIGLA: Record<Tipo, string> = { 'π-receptor': 'π-rec.', 'σ-doador': 'σ', 'π-doador': 'π-doa.' };
  let cartao: CartaoItem | undefined = $state();
  let aberto = $state<LiganteSerie | null>(null);
  const cr = $derived(aberto ? COMPLEXOS_AOM.find((c) => c.metal === 'Cr³⁺' && curto(aberto!.ligante) === c.ligante.replace(/\s*\(.*\)$/, '')) : undefined);
  function abrir(l: LiganteSerie, el: HTMLElement) {
    aberto = l;
    cartao?.abrir(el);
  }

  const descricaoDesenho = $derived(
    `Diagrama de orbitais moleculares qualitativo do octaedro com ligante ${tipo}: ` +
      (tipo === 'σ-doador' ? 't2g na energia dos d do metal.' : tipo === 'π-doador' ? 't2g sobe e Δo diminui.' : 't2g desce e Δo aumenta.'),
  );
</script>

<section class="cl cartao" data-area="coordenacao" aria-label={descricao}>
  <div class="grupo" role="group" aria-label="Tipo de ligante">
    {#each TIPOS as t (t.id)}
      <button type="button" class="botao chip" aria-pressed={tipo === t.id} onclick={() => (tipo = t.id)}>{t.rotulo}</button>
    {/each}
  </div>

  <div class="corpo">
    <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label={descricaoDesenho}>
      <text class="cab" x={X_M + 48} y="14" text-anchor="middle">metal (d)</text>
      <text class="cab" x={X_C + 28} y="14" text-anchor="middle">complexo</text>
      <text class="cab" x={X_L + 30} y="14" text-anchor="middle">ligantes</text>
      <!-- linhas de correlação -->
      <line class="corr" x1={fimDe(X_M, 5)} y1={Y_D} x2={X_C} y2={Y_EG} />
      <line class="corr" x1={fimDe(X_M, 5)} y1={Y_D} x2={X_C} y2={yT2g} />
      <line class="corr" x1={X_L} y1={Y_SIGMA} x2={fimDe(X_C, 2)} y2={Y_EG} />
      {#if tipo === 'π-doador'}
        <line class="corr pi" x1={X_L} y1={Y_PI_D} x2={fimDe(X_C, 3)} y2={yT2g} />
      {:else if tipo === 'π-receptor'}
        <line class="corr pi" x1={X_L} y1={Y_PI_R} x2={fimDe(X_C, 3)} y2={yT2g} />
      {/if}
      <!-- metal: 5 orbitais d -->
      {#each nivel(X_M, Y_D, 5) as l, k (k)}<line class="nivel" {...l} />{/each}
      <!-- complexo: eg* e t2g -->
      {#each nivel(X_C + 10, Y_EG, 2) as l, k (k)}<line class="nivel" {...l} />{/each}
      <text class="rot" x={X_C + 58} y={Y_EG + 4}>eg*</text>
      <g class="t2g" style={`transform: translateY(${yT2g - Y_D}px)`}>
        {#each nivel(X_C, Y_D, 3) as l, k (k)}<line class="nivel destaque" {...l} />{/each}
        <text class="rot" x={X_C + 66} y={Y_D + 4}>t<tspan dy="3">2g</tspan></text>
      </g>
      <!-- Δo -->
      <line class="cota" x1={X_C - 10} x2={X_C - 10} y1={Y_EG} y2={yT2g} />
      <text class="rot forte" x={X_C - 14} y={(Y_EG + yT2g) / 2 + 4} text-anchor="end">Δo</text>
      <!-- ligantes -->
      {#each nivel(X_L, Y_SIGMA, 3) as l, k (k)}<line class="nivel" {...l} />{/each}
      <text class="rot" x={X_L + 30} y={Y_SIGMA - 8} text-anchor="middle">σ (cheios)</text>
      {#if tipo === 'π-doador'}
        {#each nivel(X_L, Y_PI_D, 3) as l, k (k)}<line class="nivel pi" {...l} />{/each}
        <text class="rot" x={X_L + 30} y={Y_PI_D - 8} text-anchor="middle">π (cheios)</text>
      {:else if tipo === 'π-receptor'}
        {#each nivel(X_L, Y_PI_R, 3) as l, k (k)}<line class="nivel pi vazio" {...l} />{/each}
        <text class="rot" x={X_L + 30} y={Y_PI_R - 8} text-anchor="middle">π* (vazios)</text>
      {/if}
    </svg>
    <div class="lado">
      <p aria-live="polite">{RESUMO[tipo]}</p>
      <p class="nota">Diagrama qualitativo (sem escala). Miessler, 5ª ed., p. 357–363 e 377–378.</p>
    </div>
  </div>

  <div class="serie">
    <p class="eixo-serie"><span>maior Δo · campo forte</span><span>menor Δo · campo fraco</span></p>
    <ol class="ligantes">
      {#each SERIE as l (l.ligante)}
        <li>
          <button type="button" class="botao lig" class:realce={l.tipo === tipo} aria-label={`${l.ligante}: ${l.tipo}. Abrir ficha`} onclick={(e) => abrir(l, e.currentTarget)}>
            <span class="mono">{curto(l.ligante)}</span><span class="sigla">{SIGLA[l.tipo]}</span>
          </button>
        </li>
      {/each}
    </ol>
    <p class="nota">Série espectroquímica (Miessler, p. 379–380). Em realce: os ligantes do tipo escolhido acima. CO e CN⁻ empatam no topo.</p>
  </div>

  <CartaoItem bind:this={cartao} rotulo="Ficha do ligante" titulo={aberto ? aberto.ligante : ''}>
    {#if aberto}
      <p>Tipo: {aberto.tipo}.</p>
      {#if aberto.observacao}<p>{aberto.observacao}.</p>{/if}
      {#if aberto.empate_com}<p>Empata com {aberto.empate_com} na série.</p>{/if}
      {#if cr}
        <p>
          No {cr.complexo}: eσ = {cm(cr.e_sigma_cm)}, eπ = {cr.e_pi_cm === null ? '0' : (cr.e_pi_cm < 0 ? '−' : '') + cm(Math.abs(cr.e_pi_cm))} cm⁻¹;
          Δo = 3eσ − 4eπ = <span class="mono">{cm(deltaAOM(cr.e_sigma_cm, cr.e_pi_cm))} cm⁻¹</span> (Tab. 10.12, p. 382).
        </p>
      {/if}
    {/if}
  </CartaoItem>
</section>

<style>
  .cl {
    display: grid;
    gap: var(--espaco-3);
    min-width: 0;
  }
  .grupo {
    display: flex;
    flex-wrap: wrap;
    gap: var(--espaco-2);
  }
  .chip {
    background: var(--superficie);
    color: var(--texto);
    border: var(--borda-fina) solid var(--borda);
  }
  .chip[aria-pressed='true'] {
    background: var(--area-suave);
    color: var(--area);
    border-color: var(--area);
  }
  .corpo {
    display: grid;
    gap: var(--espaco-3);
    grid-template-columns: minmax(0, 1fr);
  }
  @media (min-width: 760px) {
    .corpo {
      grid-template-columns: minmax(0, 1.3fr) minmax(0, 1fr);
      align-items: center;
    }
  }
  svg {
    width: 100%;
    max-width: 30rem;
    height: auto;
  }
  .nivel {
    stroke: var(--texto);
    stroke-width: 3;
    stroke-linecap: round;
  }
  .nivel.destaque {
    stroke: var(--area);
  }
  .nivel.pi {
    stroke: var(--texto-secundario);
  }
  .nivel.vazio {
    stroke-dasharray: 4 3;
  }
  .t2g {
    transition: transform 400ms ease-out;
  }
  .corr {
    stroke: var(--borda);
    stroke-dasharray: 3 3;
  }
  .corr.pi {
    stroke: var(--texto-secundario);
  }
  .cota {
    stroke: var(--area);
    stroke-width: 2;
  }
  .rot,
  .cab {
    font-size: 13px;
    font-family: var(--fonte-mono);
    fill: var(--texto);
  }
  .cab {
    fill: var(--texto-secundario);
  }
  .forte {
    font-weight: 700;
    fill: var(--area);
  }
  .lado p,
  .serie p {
    margin: 0;
  }
  .lado {
    display: grid;
    gap: var(--espaco-2);
  }
  .serie {
    display: grid;
    gap: var(--espaco-1);
    min-width: 0;
  }
  .eixo-serie {
    display: flex;
    justify-content: space-between;
    font-size: var(--tamanho-legenda);
    color: var(--texto-secundario);
  }
  .ligantes {
    list-style: none;
    margin: 0;
    padding: 0;
    display: flex;
    flex-wrap: wrap;
    gap: var(--espaco-1);
  }
  .lig {
    flex-direction: column;
    gap: 0;
    padding: var(--espaco-1) var(--espaco-2);
    background: var(--superficie);
    color: var(--texto);
    border: var(--borda-fina) solid var(--borda);
    border-radius: var(--raio-sm);
    line-height: 1.2;
  }
  .lig.realce {
    background: var(--area-suave);
    color: var(--area);
    border-color: var(--area);
  }
  @media (pointer: coarse) {
    .lig {
      min-width: var(--altura-toque);
    }
  }
  .sigla {
    font-size: 12px;
    font-weight: 400;
  }
  .mono {
    font-family: var(--fonte-mono);
  }
  .botao:focus-visible {
    outline: var(--contorno-foco) solid var(--destaque);
    outline-offset: 2px;
  }
  .nota {
    font-size: var(--tamanho-legenda);
    line-height: var(--linha-legenda);
    color: var(--texto-secundario);
  }
  @media (prefers-reduced-motion: reduce) {
    .t2g {
      transition: none;
    }
  }
</style>

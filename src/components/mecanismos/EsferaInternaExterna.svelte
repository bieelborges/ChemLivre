<script lang="ts">
  // ============================================================
  // EsferaInternaExterna.svelte — cena "transferência de elétrons": esfera interna × externa.
  //
  // Esfera interna: o experimento de Taube, passo a passo em botões (Miessler 5ª ed., p. 455):
  //   [Co(NH₃)₅Cl]²⁺ + [Cr(H₂O)₆]²⁺ → ponte Co–Cl–Cr → o elétron passa pela ponte → o Cl⁻ sai com o Cr(III).
  // Esfera externa: as duas esferas de coordenação ficam intactas; o elétron passa por tunelamento
  // (p. 454–455). Os exemplos do livro aparecem no texto, sem inventar um par de reação.
  // O estado de oxidação vem ESCRITO (Co(III) → Co(II)), não só em cor; o Cl⁻ tem forma própria (círculo cheio).
  //
  // Teclado: botões comuns (modo, Anterior, Próximo). Props: descricao (obrigatório).
  // ============================================================
  import { TAUBE, etapasDeTaube, quimico } from '../../lib/mecanismos';

  interface Props {
    descricao: string;
  }
  let { descricao }: Props = $props();

  const quadros = etapasDeTaube();
  const ROMANO = ['', 'I', 'II', 'III'];
  let modo = $state<'interna' | 'externa'>('interna');
  let q = $state(0);
  const atual = $derived(quadros[q]);

  // ---------- geometria ----------
  // centros das esferas: afastadas no quadro 0 e na separação; juntas na ponte
  const juntas = $derived(modo === 'interna' && atual.ponte);
  const xCo = $derived(juntas ? 120 : modo === 'externa' ? 125 : 95);
  const xCr = $derived(juntas ? 260 : modo === 'externa' ? 255 : 285);
  const R = 58;
  // onde está o Cl⁻: preso ao Co, na ponte (entre os dois) ou preso ao Cr
  const xCl = $derived(atual.cl === 'Co' ? xCo + R : atual.cl === 'Cr' ? xCr - R : (xCo + xCr) / 2);
  const coOx = $derived(modo === 'externa' ? null : atual.co);
  const crOx = $derived(modo === 'externa' ? null : atual.cr);
  const eletron = $derived(modo === 'externa' || q === 2);
</script>

<section class="esfera cartao" data-area="coordenacao" aria-label={descricao}>
  <div class="barra">
    <div role="group" aria-label="Tipo de transferência" class="grupo">
      <button type="button" class="botao chip" aria-pressed={modo === 'interna'} onclick={() => (modo = 'interna')}>Esfera interna (Taube)</button>
      <button type="button" class="botao chip" aria-pressed={modo === 'externa'} onclick={() => (modo = 'externa')}>Esfera externa</button>
    </div>
    {#if modo === 'interna'}
      <div class="grupo passos">
        <button type="button" class="botao chip nav" disabled={q === 0} onclick={() => (q = Math.max(0, q - 1))}>‹ Anterior</button>
        <span class="sec contador" aria-live="polite">{q === 0 ? 'Início' : `Etapa ${q} de 3`}</span>
        <button type="button" class="botao botao-area nav" disabled={q === quadros.length - 1} onclick={() => (q = Math.min(quadros.length - 1, q + 1))}>Próximo ›</button>
      </div>
    {/if}
  </div>

  <svg viewBox="0 0 380 190" class="cena" role="img" aria-label={modo === 'interna' ? `Etapa ${q}: ${atual.descricao}` : 'Esfera externa: as esferas de coordenação não se tocam por ponte; o elétron passa por tunelamento'}>
    <defs>
      <marker id="ponta-e" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto">
        <path d="M0 0 L10 5 L0 10 z" class="ponta" />
      </marker>
    </defs>
    <!-- esferas de coordenação (contorno tracejado = a "esfera", não um átomo) -->
    <g class="desliza" style={`transform: translateX(${xCo - 95}px)`}>
      <circle class="esf" cx="95" cy="95" r={R} />
      <text class="metal" x="95" y="90" text-anchor="middle">{modo === 'externa' ? 'Ox' : 'Co'}</text>
      <text class="ox" x="95" y="110" text-anchor="middle">{coOx ? `(${ROMANO[coOx]})` : 'oxidante'}</text>
      <text class="lig" x="95" y={95 - R - 8} text-anchor="middle">{modo === 'externa' ? 'esfera intacta' : '(NH₃)₅'}</text>
    </g>
    <g class="desliza" style={`transform: translateX(${xCr - 285}px)`}>
      <circle class="esf" cx="285" cy="95" r={R} />
      <text class="metal" x="285" y="90" text-anchor="middle">{modo === 'externa' ? 'Red' : 'Cr'}</text>
      <text class="ox" x="285" y="110" text-anchor="middle">{crOx ? `(${ROMANO[crOx]})` : 'redutor'}</text>
      <text class="lig" x="285" y={95 - R - 8} text-anchor="middle">{modo === 'externa' ? 'esfera intacta' : q === 0 ? '(H₂O)₆' : '(H₂O)₅'}</text>
    </g>

    {#if modo === 'interna'}
      <g class="desliza" style={`transform: translateX(${xCl}px)`}>
        <circle class="cl" cx="0" cy="95" r="15" />
        <text class="t-cl" x="0" y="95" text-anchor="middle" dominant-baseline="central">Cl</text>
      </g>
      {#if atual.ponte}<text class="rot-ponte" x={xCl} y="135" text-anchor="middle">ponte μ-Cl</text>{/if}
      {#if q === 1}<text class="sec-svg" x="350" y="170" text-anchor="end">+ H₂O liberada</text>{/if}
    {/if}

    {#if eletron}
      <path class="e" d={`M${xCr - 20} 40 Q ${(xCo + xCr) / 2} 8 ${xCo + 20} 40`} marker-end="url(#ponta-e)" />
      <text class="t-e" x={(xCo + xCr) / 2} y="18" text-anchor="middle">e⁻{modo === 'externa' ? ' (tunelamento)' : ' pela ponte'}</text>
    {/if}
  </svg>

  <div class="texto" aria-live="polite">
    {#if modo === 'interna'}
      <p class="mono">{quimico(atual.reacao)}</p>
      <p>{atual.descricao}.</p>
      {#if q === quadros.length - 1}
        <p class="sec">{TAUBE.exemplo_esfera_interna.evidencia} Depois: {quimico(TAUBE.exemplo_esfera_interna.evolucao_final)}.</p>
      {/if}
    {:else}
      <p>Sem ponte e sem troca de ligantes: cada reagente guarda a sua esfera de coordenação.</p>
      <p class="sec">{quimico(TAUBE.exemplo_esfera_externa)}</p>
    {/if}
    <p class="sec">{modo === 'interna' ? TAUBE.exemplo_esfera_interna.fonte : TAUBE.fonte_esfera_externa}.</p>
  </div>
</section>

<style>
  .esfera {
    display: grid;
    gap: var(--espaco-3);
    min-width: 0;
  }
  .barra,
  .grupo {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: var(--espaco-2);
  }
  .passos {
    margin-left: auto;
  }
  .chip {
    padding: var(--espaco-1) var(--espaco-3);
    background: var(--superficie);
    color: var(--texto);
    border: var(--borda-fina) solid var(--borda);
  }
  .chip[aria-pressed='true'] {
    background: var(--area-suave);
    color: var(--area);
    border-color: var(--area);
  }
  .nav {
    min-width: 7.5rem; /* posição fixa (regra 5) */
  }
  .nav:disabled {
    opacity: 0.5;
    cursor: not-allowed;
  }
  .contador {
    min-width: 6.5rem;
    text-align: center;
  }
  .cena {
    width: 100%;
    max-width: 560px;
    justify-self: center;
  }
  .esf {
    fill: var(--area-suave);
    stroke: var(--area);
    stroke-width: 2;
    stroke-dasharray: 6 4;
  }
  .metal {
    fill: var(--texto);
    font-family: var(--fonte-texto);
    font-weight: 700;
    font-size: 18px;
  }
  .ox,
  .lig,
  .sec-svg,
  .rot-ponte {
    fill: var(--texto-secundario);
    font-family: var(--fonte-texto);
    font-size: 13px;
  }
  .ox {
    fill: var(--texto);
    font-family: var(--fonte-mono);
    font-size: 14px;
  }
  .cl {
    fill: var(--texto);
  }
  .t-cl {
    fill: var(--superficie);
    font-family: var(--fonte-texto);
    font-weight: 700;
    font-size: 13px;
  }
  .e {
    fill: none;
    stroke: var(--destaque);
    stroke-width: 2.5;
  }
  .ponta {
    fill: var(--destaque);
  }
  .t-e {
    fill: var(--destaque-texto);
    font-family: var(--fonte-texto);
    font-weight: 600;
    font-size: 13px;
  }
  .texto {
    min-height: 7em; /* reserva: trocar de etapa não empurra a página */
  }
  .texto p {
    margin: 0 0 var(--espaco-1);
  }
  .mono {
    font-family: var(--fonte-mono);
    font-size: var(--tamanho-formula);
    overflow-wrap: anywhere;
  }
  .sec {
    color: var(--texto-secundario);
    font-size: var(--tamanho-rotulo);
  }
  @media (prefers-reduced-motion: no-preference) {
    .desliza {
      transition: transform 300ms ease-out;
    }
  }
</style>

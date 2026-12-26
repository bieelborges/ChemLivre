<script lang="ts">
  // ============================================================
  // LigacaoTresCentros.svelte — o diborano (B₂H₆) em ESQUEMA plano, para contar elétrons.
  //
  // Sequência (prever antes de ver):
  //   1. Átomos: 2 B × 3 + 6 H × 1 = 12 elétrons de valência;
  //   2. Terminais: as 4 ligações B–H comuns gastam 8;
  //   3. Previsão: quantos elétrons sobram para CADA ponte B–H–B? (botões 1, 2, 4);
  //   4. Pontes: 2 elétrons por ponte, espalhados por 3 átomos: ligação de três centros e dois elétrons (Miessler, p. 261).
  // Botão extra "E se as pontes fossem ligações comuns?": o erro também se ensina (faltariam 4 elétrons).
  //
  // Conceito antes de estética: a ponte é desenhada como UMA região curva que abraça B, H e B (e não como duas
  // ligações B–H separadas), porque duas linhas sugeririam 4 elétrons por ponte, o erro que a figura quer evitar.
  // A faixa ENVOLVE o H em ponte (passa por fora dele e volta por dentro, longe do eixo B–B): se passasse entre os
  // boros com o H de fora, pareceria uma ligação B–B curva. A geometria mora no modelo (faixaDaPonte) e é testada.
  // SEM comprimentos e ângulos: não estão no texto do livro (sem fonte conferida); o desenho é fora de escala.
  // Sem 3D (o B₂H₆ não está em moleculas3d.json).
  //
  // Props:
  //   descricao (obrigatório) frase para leitor de tela
  // ============================================================
  import { ESQUEMA_DIBORANO, contagemDoDiborano, faixaDaPonte, VALENCIA, textoFonte } from '../../lib/blocos-s-e-p-a';

  interface Props {
    descricao: string;
  }
  let { descricao }: Props = $props();

  const c = contagemDoDiborano();
  const PASSOS = ['Átomos', 'Ligações terminais', 'Pontes'] as const;
  let passo = $state(0);
  let palpite = $state<number | null>(null);
  let comuns = $state(false);
  const pontesVisiveis = $derived(passo === 2 && palpite !== null);

  // geometria do esquema (unidades do viewBox; fora de escala), lida do modelo
  const { B, HP, HT } = ESQUEMA_DIBORANO;
  /** a "banana" da ponte k (0 em cima, 1 embaixo): faixa de B a B que envolve o H em ponte */
  const FAIXAS = [faixaDaPonte(0), faixaDaPonte(1)];

  const descricaoDesenho = $derived(
    passo === 0
      ? `Esquema do diborano: dois boros no centro, quatro hidrogênios terminais e dois hidrogênios em ponte, um acima e um abaixo. Cada B traz ${VALENCIA.B} elétrons e cada H ${VALENCIA.H}: ${c.total} no total.`
      : passo === 1
        ? `As quatro ligações B–H terminais estão destacadas, com 2 elétrons cada: ${c.eletronsTerminais} elétrons. Sobram ${c.eletronsNasPontes}.`
        : comuns
          ? `Erro proposital: se cada ponte fossem duas ligações comuns, seriam ${c.terminais + 2 * c.pontes} ligações e ${2 * (c.terminais + 2 * c.pontes)} elétrons, mas só existem ${c.total}.`
          : pontesVisiveis
            ? `Cada ponte B–H–B é uma região única com ${c.eletronsPorPonte} elétrons espalhados por três átomos.`
            : 'Previsão aberta: quantos elétrons cabem em cada ponte?',
  );
</script>

<section class="diborano cartao" data-area="elementos" aria-label={descricao}>
  <div class="passos" role="group" aria-label="Etapas da contagem">
    {#each PASSOS as p, i (p)}
      <button type="button" class="opcao" aria-pressed={passo === i} onclick={() => (passo = i)}>{i + 1}. {p}</button>
    {/each}
  </div>

  <div class="corpo">
    <svg viewBox="40 10 340 220" role="img" aria-label={descricaoDesenho} class="desenho">
      <!-- pontes: uma região curva por ponte (três centros) -->
      {#if pontesVisiveis && !comuns}
        {#each [0, 1] as k (k)}
          <path d={FAIXAS[k].d} class="ponte" />
          <text x={HP[k].x} y={k === 0 ? FAIXAS[k].yExterno - 6 : FAIXAS[k].yExterno + 18} class="eletrons" text-anchor="middle">{c.eletronsPorPonte} e⁻</text>
        {/each}
      {:else if passo === 2 && comuns}
        {#each [0, 1] as k (k)}
          {#each B as b (b.x)}
            <line x1={b.x} y1={b.y} x2={HP[k].x} y2={HP[k].y} class="errada" />
          {/each}
        {/each}
      {:else}
        {#each [0, 1] as k (k)}
          {#each B as b (b.x)}
            <line x1={b.x} y1={b.y} x2={HP[k].x} y2={HP[k].y} class="incerta" />
          {/each}
        {/each}
      {/if}

      <!-- ligações terminais (comuns, 2 centros e 2 elétrons) -->
      {#each HT as h (h.x + '-' + h.y)}
        <line x1={B[h.b].x} y1={B[h.b].y} x2={h.x} y2={h.y} class="terminal" class:ativa={passo >= 1} />
        {#if passo === 1}
          <text x={(B[h.b].x + h.x) / 2 + (h.b ? 10 : -10)} y={(B[h.b].y + h.y) / 2 + 4} class="eletrons" text-anchor="middle">2 e⁻</text>
        {/if}
      {/each}

      <!-- átomos -->
      {#each B as b (b.x)}
        <circle cx={b.x} cy={b.y} r="20" class="atomo b" />
        <text x={b.x} y={b.y + 5} class="sim" text-anchor="middle">B</text>
        {#if passo === 0}<text x={b.x} y={b.y + 40} class="val" text-anchor="middle">{VALENCIA.B} e⁻</text>{/if}
      {/each}
      {#each [...HT, ...HP] as h (h.x + '-' + h.y)}
        <circle cx={h.x} cy={h.y} r="14" class="atomo" />
        <text x={h.x} y={h.y + 5} class="sim" text-anchor="middle">H</text>
      {/each}
    </svg>

    <div class="lado" aria-live="polite">
      {#if passo === 0}
        <p class="conta">2 × {VALENCIA.B} + 6 × {VALENCIA.H} = <strong>{c.total} elétrons</strong> de valência</p>
        <p>Cada boro traz 3 elétrons e cada hidrogênio, 1.</p>
      {:else if passo === 1}
        <p class="conta">4 ligações × 2 = <strong>{c.eletronsTerminais}</strong>; sobram {c.total} − {c.eletronsTerminais} = <strong>{c.eletronsNasPontes}</strong></p>
        <p>As quatro ligações B–H das pontas são comuns: dois átomos e dois elétrons.</p>
      {:else if palpite === null}
        <p>Sobram {c.eletronsNasPontes} elétrons para {c.pontes} pontes. Preveja: quantos em cada ponte B–H–B?</p>
        <div class="opcoes" role="group" aria-label="Seu palpite">
          {#each [1, 2, 4] as n (n)}
            <button type="button" class="botao botao-area" onclick={() => (palpite = n)}>{n} elétron{n > 1 ? 's' : ''}</button>
          {/each}
        </div>
      {:else}
        <p class="resultado">{palpite === c.eletronsPorPonte ? 'Acertou.' : `Não: ${c.eletronsNasPontes} ÷ ${c.pontes} = ${c.eletronsPorPonte}.`}</p>
        {#if comuns}
          <p>Se cada ponte fosse duas ligações B–H comuns, seriam {c.terminais + 2 * c.pontes} ligações × 2 = <strong>{2 * (c.terminais + 2 * c.pontes)} elétrons</strong>. Só existem {c.total}: faltariam {2 * (c.terminais + 2 * c.pontes) - c.total}.</p>
        {:else}
          <p>Cada ponte tem <strong>{c.eletronsPorPonte} elétrons para três átomos</strong> (B, H, B): ligação de três centros e dois elétrons.</p>
        {/if}
        <div class="opcoes">
          <button type="button" class="botao opcao" aria-pressed={comuns} onclick={() => (comuns = !comuns)}>E se as pontes fossem ligações comuns?</button>
          <button type="button" class="botao opcao" onclick={() => { palpite = null; comuns = false; }}>Prever de novo</button>
        </div>
      {/if}
      <p class="nota">Esquema plano e fora de escala: comprimentos e ângulos ainda sem fonte. {textoFonte(c.fonte)}.</p>
    </div>
  </div>
</section>

<style>
  .diborano {
    display: grid;
    gap: var(--espaco-3);
    min-width: 0;
  }
  .passos,
  .opcoes {
    display: flex;
    flex-wrap: wrap;
    gap: var(--espaco-2);
  }
  .opcao {
    min-height: 2.75rem;
    padding: 2px var(--espaco-3);
    font: inherit;
    font-size: var(--tamanho-legenda);
    color: var(--texto);
    background: var(--superficie);
    border: var(--borda-fina) solid var(--borda);
    border-radius: var(--raio-pilula);
    cursor: pointer;
  }
  .opcao[aria-pressed='true'] {
    background: var(--area-suave);
    border-color: var(--area);
    box-shadow: inset 0 0 0 1px var(--area);
  }
  .corpo {
    display: grid;
    gap: var(--espaco-4);
    grid-template-columns: minmax(0, 1fr);
  }
  @media (min-width: 760px) {
    .corpo {
      grid-template-columns: minmax(0, 1.3fr) minmax(0, 1fr);
      align-items: start;
    }
  }
  .desenho {
    width: 100%;
    max-width: 30rem;
    height: auto;
    display: block;
  }
  .atomo {
    fill: var(--superficie);
    stroke: var(--texto);
    stroke-width: 1.5;
  }
  .atomo.b {
    fill: var(--area-suave);
    stroke: var(--area);
    stroke-width: 2;
  }
  .sim {
    font-size: 17px;
    font-weight: 700;
    fill: var(--texto);
  }
  .val,
  .eletrons {
    font-size: 15px;
    fill: var(--texto);
    font-weight: 600;
    paint-order: stroke;
    stroke: var(--superficie);
    stroke-width: 4px;
  }
  .terminal {
    stroke: var(--texto-secundario);
    stroke-width: 2;
  }
  .terminal.ativa {
    stroke: var(--texto);
    stroke-width: 3;
  }
  .incerta {
    stroke: var(--texto-secundario);
    stroke-width: 1.5;
    stroke-dasharray: 3 4;
  }
  .errada {
    stroke: var(--texto);
    stroke-width: 2.5;
    stroke-dasharray: 8 4;
  }
  .ponte {
    fill: color-mix(in srgb, var(--area) 30%, transparent);
    stroke: var(--area);
    stroke-width: 2;
  }
  .lado {
    display: grid;
    gap: var(--espaco-2);
    align-content: start;
    min-height: 11rem;
    min-width: 0;
  }
  .lado p {
    margin: 0;
  }
  .conta {
    font-family: var(--fonte-mono);
  }
  .resultado {
    font-weight: 700;
  }
  .nota {
    font-size: var(--tamanho-legenda);
    line-height: var(--linha-legenda);
    color: var(--texto-secundario);
  }
  button:focus-visible {
    outline: var(--contorno-foco) solid var(--destaque);
    outline-offset: 2px;
  }
</style>

<script lang="ts">
  // ============================================================
  // RegrasDeSelecao.svelte — cena "por que umas bandas são fracas e outras fortes".
  //
  // Uma régua logarítmica de ε (L mol⁻¹ cm⁻¹, de 0,1 a 100 000) com as quatro faixas típicas da Tab. 20.4 do
  // Housecroft (p. 571). O aluno descreve a transição com três chaves (d–d ou transferência de carga; o spin muda?;
  // o complexo tem centro de inversão?) e vê em que faixa ela cai. Tocar numa faixa abre o cartão com a regra que
  // pesa, o mecanismo que a relaxa e os números do Miessler (p. 405–406 e 421), que divergem um pouco do Housecroft.
  // Química: faixaDeEpsilon() e DADOS.regras_de_selecao em src/lib/espectroscopia-e-magnetismo.ts.
  //
  // Teclado: as chaves são botões (aria-pressed); as faixas são botões (Enter abre o cartão).
  // Props: descricao (obrigatório).
  // ============================================================
  import CartaoItem from '../visuais/CartaoItem.svelte';
  import { DADOS, faixaDeEpsilon } from '../../lib/espectroscopia-e-magnetismo';

  interface Props {
    descricao: string;
  }
  let { descricao }: Props = $props();

  const RS = DADOS.regras_de_selecao;
  type Faixa = (typeof RS.faixas_epsilon)[number];

  let tc = $state(false);
  let mudaSpin = $state(false);
  let centro = $state(true);
  const atual = $derived(faixaDeEpsilon({ tipo: tc ? 'tc' : 'dd', mudaSpin: !tc && mudaSpin, centrossimetrico: centro }));

  // o que o cartão diz de cada faixa (palavras próprias, com a página)
  const EXPLICA: Record<string, { pesa: string; relaxa: string }> = {
    spin_proibida: {
      pesa: 'Proibida pelas duas regras: muda a multiplicidade e é g → g.',
      relaxa: 'Só o acoplamento spin–órbita a deixa acontecer; na 1ª série, ε < 1 (Miessler p. 406). Ex.: o rosa pálido do [Mn(H₂O)₆]²⁺ (p. 411).',
    },
    dd_centrossimetrico: {
      pesa: 'Permitida pelo spin, mas g → g: proibida por Laporte.',
      relaxa: 'A vibração tira o centro de inversão por instantes (acoplamento vibrônico). O Miessler dá ε ≈ 5–50 (p. 406) e "≤ 20" (p. 421).',
    },
    dd_nao_centrossimetrico: {
      pesa: 'Permitida pelo spin; sem centro de inversão, Laporte pesa menos.',
      relaxa: 'Em Td a mistura d–p é permitida pela simetria: bandas mais intensas que em Oh (Miessler p. 406 e 420).',
    },
    transferencia_de_carga: {
      pesa: 'O elétron passa entre orbitais de caráter ligante e metálico: nenhuma das duas regras proíbe.',
      relaxa: 'Totalmente permitida; o Miessler diz que ε ≥ 50 000 é comum (p. 421). Ex.: o roxo do MnO₄⁻.',
    },
  };

  // ---------- régua logarítmica ----------
  const LOGMIN = -1;
  const LOGMAX = 5;
  let largura = $state(0);
  const W = $derived(Math.max(300, largura));
  const estreita = $derived(W < 620);
  const ESQ = $derived(estreita ? 12 : 230);
  const DIR = 16;
  const LIN = $derived(estreita ? 58 : 44);
  const TOPO = 8;
  const H = $derived(TOPO + RS.faixas_epsilon.length * LIN + 40);
  const yE = $derived(TOPO + RS.faixas_epsilon.length * LIN + 8);
  const gx = (lg: number) => ESQ + ((lg - LOGMIN) / (LOGMAX - LOGMIN)) * (W - ESQ - DIR);
  const lim = (v: number | null, ponta: number) => (v === null ? ponta : Math.log10(v));
  const fmtE = (v: number | null) => (v === null ? '' : v.toLocaleString('pt-BR'));
  const rotFaixa = (f: Faixa) => (f.epsilon[0] === null ? `< ${fmtE(f.epsilon[1])}` : `${fmtE(f.epsilon[0])}–${fmtE(f.epsilon[1])}`);

  let cartao: CartaoItem | undefined = $state();
  let sel = $state<Faixa | null>(null);
  function abrir(el: Element, f: Faixa) {
    sel = f;
    cartao?.abrir(el as HTMLElement);
  }
  function tecla(ev: KeyboardEvent, f: Faixa) {
    if (ev.key === 'Enter' || ev.key === ' ') {
      ev.preventDefault();
      abrir(ev.currentTarget as Element, f);
    }
  }
</script>

<section class="regras cartao" data-area="coordenacao" aria-label={descricao}>
  <div class="chaves">
    <div class="grupo" role="group" aria-label="Tipo de transição">
      <button type="button" class="pilula" aria-pressed={!tc} onclick={() => (tc = false)}>d–d</button>
      <button type="button" class="pilula" aria-pressed={tc} onclick={() => (tc = true)}>Transferência de carga</button>
    </div>
    <div class="grupo" role="group" aria-label="Multiplicidade de spin">
      <button type="button" class="pilula" aria-pressed={!mudaSpin} disabled={tc} onclick={() => (mudaSpin = false)}>Mesmo spin</button>
      <button type="button" class="pilula" aria-pressed={mudaSpin} disabled={tc} onclick={() => (mudaSpin = true)}>Spin muda</button>
    </div>
    <div class="grupo" role="group" aria-label="Centro de inversão">
      <button type="button" class="pilula" aria-pressed={centro} disabled={tc || mudaSpin} onclick={() => (centro = true)}>Com centro (Oh)</button>
      <button type="button" class="pilula" aria-pressed={!centro} disabled={tc || mudaSpin} onclick={() => (centro = false)}>Sem centro (Td)</button>
    </div>
  </div>

  <div class="desenho" bind:clientWidth={largura}>
    {#if largura > 0}
      <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} role="group" aria-label="Faixas típicas de absortividade molar, escala logarítmica">
        {#each RS.faixas_epsilon as f, j}
          {@const y = TOPO + j * LIN + (estreita ? 34 : LIN / 2)}
          {@const x0 = gx(lim(f.epsilon[0], LOGMIN))}
          {@const x1 = gx(lim(f.epsilon[1], LOGMAX))}
          <g class="faixa" class:ativa={f.id === atual.id} role="button" tabindex="0" aria-label={`${f.tipo}: ε ${rotFaixa(f)}${f.id === atual.id ? ' (a sua transição)' : ''}`} onclick={(ev) => abrir(ev.currentTarget, f)} onkeydown={(ev) => tecla(ev, f)}>
            <rect class="alvo" x={2} y={y - (estreita ? 32 : 18)} width={W - 4} height={estreita ? 50 : 36} rx="8" />
            <text class="rot" x={estreita ? ESQ : ESQ - 12} y={estreita ? y - 16 : y + 4} text-anchor={estreita ? 'start' : 'end'}>{f.tipo}</text>
            <rect class="barra" class:aberta={f.epsilon[0] === null} x={x0} y={y - 8} width={Math.max(4, x1 - x0)} height="16" rx="3" />
            <text class="val" x={Math.min(x1 + 6, W - DIR - 4)} y={y + 4} text-anchor={x1 + 70 > W - DIR ? 'end' : 'start'}>{rotFaixa(f)}</text>
            {#if f.id === atual.id}
              <text class="voce" x={x0 + 4} y={y + 4} aria-hidden="true">▶</text>
            {/if}
          </g>
        {/each}
        <line class="eixo" x1={gx(LOGMIN)} x2={gx(LOGMAX)} y1={yE} y2={yE} />
        {#each [-1, 0, 1, 2, 3, 4, 5] as lg}
          <line class="eixo" x1={gx(lg)} x2={gx(lg)} y1={yE} y2={yE + 4} />
          <text class="tique" x={gx(lg)} y={yE + 18} text-anchor="middle">{(10 ** lg).toLocaleString('pt-BR')}</text>
        {/each}
      </svg>
    {/if}
  </div>
  <p class="leitura" aria-live="polite">A sua transição: <strong>{atual.tipo}</strong>, ε típico {rotFaixa(atual)} L mol⁻¹ cm⁻¹ (ex.: {atual.exemplo}).</p>
  <p class="sec">Faixas: Housecroft, Tab. 20.4 (p. 571). ▶ marca a faixa escolhida pelas chaves.</p>

  <CartaoItem bind:this={cartao} rotulo={sel ? `Faixa: ${sel.tipo}` : 'Faixa'} titulo={sel?.tipo ?? ''}>
    {#if sel}
      <p>{EXPLICA[sel.id].pesa}</p>
      <p class="sec">{EXPLICA[sel.id].relaxa}</p>
    {/if}
  </CartaoItem>
</section>

<style>
  .regras {
    display: grid;
    gap: var(--espaco-3);
    min-width: 0;
  }
  .chaves {
    display: flex;
    flex-wrap: wrap;
    gap: var(--espaco-3);
  }
  .grupo {
    display: flex;
    flex-wrap: wrap;
    gap: var(--espaco-1);
  }
  .pilula {
    min-height: var(--altura-toque);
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
    font-weight: 700;
  }
  .pilula:disabled {
    cursor: not-allowed;
    opacity: 0.6;
  }
  .pilula:focus-visible {
    outline: var(--contorno-foco) solid var(--destaque);
    outline-offset: 2px;
  }
  .desenho {
    min-width: 0;
  }
  svg {
    display: block;
  }
  .faixa {
    cursor: pointer;
  }
  .faixa:focus-visible {
    outline: var(--contorno-foco) solid var(--destaque);
    outline-offset: -2px;
  }
  .alvo {
    fill: transparent;
  }
  .faixa.ativa .alvo {
    fill: var(--area-suave);
    stroke: var(--area);
    stroke-width: 1.5;
  }
  .barra {
    fill: var(--area);
    opacity: 0.75;
  }
  .barra.aberta {
    opacity: 0.45;
  }
  .rot {
    fill: var(--texto);
    font-family: var(--fonte-texto);
    font-size: 13px;
  }
  .faixa.ativa .rot {
    font-weight: 700;
  }
  .val,
  .tique {
    fill: var(--texto-secundario);
    font-family: var(--fonte-mono);
    font-size: 13px;
  }
  .voce {
    fill: var(--superficie);
    font-size: 12px;
  }
  .eixo {
    stroke: var(--texto-secundario);
  }
  .leitura,
  .sec {
    margin: 0;
  }
  .leitura {
    min-height: 3rem;
  }
  .sec {
    color: var(--texto-secundario);
    font-size: var(--tamanho-legenda);
  }
</style>

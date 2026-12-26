<script lang="ts">
  // ============================================================
  // LuminescenciaLn.svelte — cena "cor e luminescência": Eu³⁺ (vermelho) e Tb³⁺ (verde). ESQUEMA.
  //
  // O que tem página (Housecroft p. 745–746): luz UV leva o Ln³⁺ a um estado excitado; ele volta ao
  // fundamental emitindo (fluorescência) ou por um caminho sem emissão; a emissão vem de transições 4f–4f
  // (finas, quase sem efeito do ligante); Eu³⁺ emite no vermelho e Tb³⁺ no verde; não há f–f para f⁰, f⁷ e f¹⁴.
  // O que NÃO tem fonte no acervo: o caminho "o ligante absorve e passa a energia ao Ln³⁺" (efeito antena).
  // Ele aparece como opção "pelo ligante", desenhado e rotulado como ESQUEMA, com a nota de fonte pendente,
  // e a figura não atribui esse nome a nenhum livro. Os níveis não têm energia nem comprimento de onda:
  // só a ordem (fundamental embaixo, excitado em cima).
  //
  // Controles: íon (Eu³⁺/Tb³⁺) e caminho (direto/pelo ligante), ambos com ← →. Tocar no ligante, no íon ou
  // na seta de emissão abre o cartão colado (Tab até eles, Enter).
  // Props: descricao (obrigatório).
  // ============================================================
  import CartaoItem from '../visuais/CartaoItem.svelte';
  import { FONTE_LUMINESCENCIA } from '../../lib/lantanideos';

  interface Props {
    descricao: string;
  }
  let { descricao }: Props = $props();

  type Ion = 'Eu' | 'Tb';
  type Caminho = 'direto' | 'ligante';
  let ion = $state<Ion>('Eu');
  let caminho = $state<Caminho>('direto');
  const ION = {
    Eu: { nome: 'Eu³⁺', conf: '4f⁶', cor: 'vermelho', classe: 'verm' },
    Tb: { nome: 'Tb³⁺', conf: '4f⁸', cor: 'verde', classe: 'verde' },
  } as const;
  const info = $derived(ION[ion]);

  type Alvo = 'ligante' | 'ion' | 'emissao';
  const TEXTOS: Record<Alvo, { titulo: string; texto: string; fonte: string }> = {
    ligante: {
      titulo: 'Ligante (esquema)',
      texto: 'Neste caminho, o ligante absorve a luz numa banda larga e passa a energia ao íon. É um esquema: este caminho ainda não tem fonte com página no acervo do site.',
      fonte: 'sem fonte conferida',
    },
    ion: {
      titulo: 'Íon Ln³⁺',
      texto: 'Os níveis 4f mudam pouco com o ligante porque os 4f ficam escondidos; o estado excitado volta ao fundamental emitindo luz ou por um caminho sem emissão.',
      fonte: 'Housecroft p. 745–746',
    },
    emissao: {
      titulo: 'Emissão 4f–4f',
      texto: 'Transição entre níveis 4f: linha fina. Eu³⁺ emite no vermelho e Tb³⁺ no verde, os dois emissores de importância comercial (telas, lâmpadas fluorescentes).',
      fonte: 'Housecroft p. 746',
    },
  };
  let cartao: CartaoItem | undefined = $state();
  let sel = $state<Alvo | null>(null);
  function abrir(a: Alvo, alvo: Element) {
    sel = a;
    cartao?.abrir(alvo as HTMLElement);
  }
  function teclaAlvo(ev: KeyboardEvent, a: Alvo) {
    if (ev.key === 'Enter' || ev.key === ' ') {
      ev.preventDefault();
      abrir(a, ev.currentTarget as Element);
    }
  }
  function teclaRadio<T extends string>(ev: KeyboardEvent, atual: T, opcoes: readonly T[], definir: (v: T) => void) {
    if (!['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown'].includes(ev.key)) return;
    ev.preventDefault();
    const k = opcoes.indexOf(atual);
    definir(opcoes[(k + 1) % opcoes.length]);
    const grupo = (ev.currentTarget as HTMLElement).parentElement;
    queueMicrotask(() => grupo?.querySelector<HTMLElement>('[aria-checked="true"]')?.focus());
  }

  // ---------- geometria do esquema ----------
  const W = 600;
  const H = 280;
  const LX = 150; // coluna do ligante
  const IX = 400; // coluna do íon
  const Y0 = 230; // fundamental
  const YL = 60; // excitado do ligante
  const YI = 100; // excitado emissor do íon
</script>

<section class="lumin cartao" data-area="elementos" aria-label={descricao}>
  <div class="controles">
    <div class="seletor" role="radiogroup" aria-label="Íon">
      {#each ['Eu', 'Tb'] as const as k}
        <button type="button" role="radio" aria-checked={ion === k} tabindex={ion === k ? 0 : -1} onclick={() => (ion = k)} onkeydown={(ev) => teclaRadio(ev, ion, ['Eu', 'Tb'] as const, (v) => (ion = v))}>{ION[k].nome}</button>
      {/each}
    </div>
    <div class="seletor" role="radiogroup" aria-label="Como o íon é excitado">
      {#each [{ v: 'direto', t: 'UV direto no íon' }, { v: 'ligante', t: 'Pelo ligante (esquema)' }] as const as op}
        <button type="button" role="radio" aria-checked={caminho === op.v} tabindex={caminho === op.v ? 0 : -1} onclick={() => (caminho = op.v)} onkeydown={(ev) => teclaRadio(ev, caminho, ['direto', 'ligante'] as const, (v) => (caminho = v))}>{op.t}</button>
      {/each}
    </div>
    <span class="selo">esquema, níveis sem escala</span>
  </div>

  <svg class="esquema" viewBox="0 0 {W} {H}" role="group" aria-label={`Esquema de níveis: ${caminho === 'direto' ? 'luz UV excita o íon diretamente' : 'o ligante absorve e passa a energia ao íon (esquema)'}; o ${info.nome} emite uma linha fina no ${info.cor}.`}>
    <defs>
      <marker id="lum-seta" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
        <path d="M0 0L10 5L0 10Z" fill="context-stroke" />
      </marker>
    </defs>

    <!-- ligante -->
    <g class="alvo" class:fraco={caminho === 'direto'} role="button" tabindex="0" aria-label="Ligante (esquema)" onclick={(ev) => abrir('ligante', ev.currentTarget)} onkeydown={(ev) => teclaAlvo(ev, 'ligante')}>
      <rect class="fundo-alvo" x={LX - 80} y={YL - 30} width="160" height={Y0 - YL + 50} rx="10" />
      <line class="nivel" x1={LX - 60} x2={LX + 60} y1={Y0} y2={Y0} />
      <rect class="banda" x={LX - 60} y={YL - 10} width="120" height="20" rx="4" />
      <text class="rot" x={LX} y={YL - 16} text-anchor="middle">ligante</text>
    </g>

    <!-- íon -->
    <g class="alvo" role="button" tabindex="0" aria-label={`Íon ${info.nome}`} onclick={(ev) => abrir('ion', ev.currentTarget)} onkeydown={(ev) => teclaAlvo(ev, 'ion')}>
      <rect class="fundo-alvo" x={IX - 80} y={YL - 30} width="160" height={Y0 - YL + 50} rx="10" />
      {#each [0, 8, 16] as d}<line class="nivel" x1={IX - 60} x2={IX + 60} y1={Y0 - d} y2={Y0 - d} />{/each}
      <line class="nivel forte" x1={IX - 60} x2={IX + 60} y1={YI} y2={YI} />
      <line class="nivel" x1={IX - 60} x2={IX + 60} y1={YL} y2={YL} />
      <text class="rot" x={IX} y={YL - 16} text-anchor="middle">{info.nome} ({info.conf})</text>
    </g>

    <!-- excitação -->
    {#if caminho === 'direto'}
      <line class="seta uv" x1={IX - 40} x2={IX - 40} y1={Y0 - 4} y2={YL + 4} marker-end="url(#lum-seta)" />
      <text class="rot-seta" x={IX - 48} y={(Y0 + YL) / 2} text-anchor="end">UV</text>
    {:else}
      <line class="seta uv" x1={LX - 30} x2={LX - 30} y1={Y0 - 4} y2={YL + 12} marker-end="url(#lum-seta)" />
      <text class="rot-seta" x={LX - 38} y={(Y0 + YL) / 2} text-anchor="end">UV</text>
      <line class="seta transf" x1={LX + 62} x2={IX - 64} y1={YL} y2={YL} marker-end="url(#lum-seta)" />
      <text class="rot-seta" x={(LX + IX) / 2} y={YL - 8} text-anchor="middle">passa energia (esquema)</text>
    {/if}
    <!-- relaxação sem emissão até o nível emissor -->
    <line class="seta sem" x1={IX + 10} x2={IX + 10} y1={YL + 4} y2={YI - 4} marker-end="url(#lum-seta)" />
    <text class="rot-seta" x={IX + 70} y={YI + 30} text-anchor="end">sem emissão</text>

    <!-- emissão -->
    <g class="alvo" role="button" tabindex="0" aria-label={`Emissão 4f–4f do ${info.nome}, no ${info.cor}`} onclick={(ev) => abrir('emissao', ev.currentTarget)} onkeydown={(ev) => teclaAlvo(ev, 'emissao')}>
      <line class="seta emite {info.classe}" x1={IX + 40} x2={IX + 40} y1={YI + 4} y2={Y0 - 4} marker-end="url(#lum-seta)" />
      <rect class="fundo-alvo vazio" x={IX + 28} y={YI} width="70" height={Y0 - YI} />
      <text class="rot-seta forte" x={IX + 50} y={(YI + Y0) / 2 + 30}>{info.cor}</text>
    </g>
  </svg>

  <!-- banda larga × linha fina, só a forma -->
  <svg class="bandas" viewBox="0 0 {W} 70" role="img" aria-label="Esquema: absorção larga do ligante comparada à linha fina de emissão 4f–4f.">
    <line class="base" x1="20" x2={W - 20} y1="60" y2="60" />
    <path class="larga" d="M40 60 C 90 60, 110 12, 160 12 S 230 60, 280 60" />
    <text class="rot-seta" x="160" y="48" text-anchor="middle">banda larga</text>
    <line class="fina {info.classe}" x1="440" x2="440" y1="60" y2="8" />
    <text class="rot-seta" x="452" y="30">linha fina (4f–4f)</text>
  </svg>
  <p class="sec">
    {FONTE_LUMINESCENCIA.split(';')[0]}. O caminho "pelo ligante" é só esquema: fonte com página pendente.
  </p>

  <CartaoItem bind:this={cartao} rotulo={sel ? TEXTOS[sel].titulo : 'Detalhe'} titulo={sel ? TEXTOS[sel].titulo : ''}>
    {#if sel}
      <p>{TEXTOS[sel].texto}</p>
      <p class="sec">{TEXTOS[sel].fonte}</p>
    {/if}
  </CartaoItem>
</section>

<style>
  .lumin {
    display: grid;
    gap: var(--espaco-3);
    min-width: 0;
  }
  .sec {
    margin: 0;
    color: var(--texto-secundario);
    font-size: var(--tamanho-rotulo);
  }
  .controles {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: var(--espaco-2) var(--espaco-3);
  }
  .seletor {
    display: inline-flex;
    border: var(--borda-fina) solid var(--borda);
    border-radius: var(--raio-pilula);
    padding: 2px;
  }
  .seletor button {
    min-height: var(--altura-toque);
    min-width: 5.5rem;
    padding: 0 var(--espaco-3);
    font: inherit;
    font-size: var(--tamanho-rotulo);
    color: var(--texto);
    background: none;
    border: 0;
    border-radius: var(--raio-pilula);
    cursor: pointer;
  }
  .seletor button[aria-checked='true'] {
    background: var(--area-suave);
    color: var(--area);
    font-weight: 700;
    box-shadow: inset 0 0 0 2px var(--area);
  }
  .seletor button:focus-visible {
    outline: var(--contorno-foco) solid var(--destaque);
    outline-offset: 2px;
  }
  .selo {
    margin-left: auto;
    padding: 2px var(--espaco-2);
    font-size: var(--tamanho-rotulo);
    font-weight: 700;
    border: var(--borda-fina) dashed var(--texto-secundario);
    border-radius: var(--raio-pilula);
  }
  .esquema,
  .bandas {
    display: block;
    width: 100%;
    height: auto;
  }
  .alvo {
    cursor: pointer;
  }
  .alvo.fraco {
    opacity: 0.45;
  }
  .alvo:focus-visible {
    outline: var(--contorno-foco) solid var(--destaque);
    outline-offset: 2px;
  }
  .fundo-alvo {
    fill: var(--fundo);
    stroke: var(--borda);
  }
  .fundo-alvo.vazio {
    fill: transparent;
    stroke: none;
  }
  .alvo:hover .fundo-alvo:not(.vazio) {
    stroke: var(--area);
  }
  .nivel {
    stroke: var(--texto);
    stroke-width: 2;
  }
  .nivel.forte {
    stroke-width: 3;
  }
  .banda {
    fill: var(--area-suave);
    stroke: var(--area);
    stroke-width: 1.5;
  }
  .rot,
  .rot-seta {
    font-family: var(--fonte-texto);
    font-size: 13px;
    fill: var(--texto);
  }
  .rot {
    font-weight: 700;
  }
  .rot-seta {
    fill: var(--texto-secundario);
  }
  .rot-seta.forte {
    fill: var(--texto);
    font-weight: 700;
  }
  .seta {
    stroke-width: 2.5;
    fill: none;
  }
  .uv {
    stroke: var(--redox);
  }
  .transf {
    stroke: var(--texto-secundario);
    stroke-dasharray: 6 4;
  }
  .sem {
    stroke: var(--texto-secundario);
    stroke-dasharray: 2 4;
  }
  .emite {
    stroke-width: 4;
  }
  .verm {
    stroke: var(--erro);
  }
  .verde {
    stroke: var(--acidos);
  }
  .base {
    stroke: var(--borda);
  }
  .larga {
    fill: var(--area-suave);
    stroke: var(--area);
    stroke-width: 2;
  }
  .fina {
    stroke-width: 3;
  }
</style>

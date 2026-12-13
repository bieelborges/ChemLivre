<script lang="ts">
  // ============================================================
  // EspectroECor.svelte — cena "a cor é o que sobra da luz branca".
  //
  // Uma banda de absorção sobre a faixa do visível: o aluno a arrasta (ou move com setas) e troca a largura.
  // Ao lado, duas respostas: a cor CALCULADA (Beer–Lambert em cada λ + funções de cor CIE 1931, o mesmo modelo
  // testado na bancada [Co(acac)₃], src/lab/modelos/cor.ts) e a cor "complementar" da Tab. 11.1 (Miessler, p. 396).
  // Elas nem sempre coincidem: a cor depende da forma e da largura da banda, não só do máximo (o livro avisa, p. 396).
  // A banda é uma gaussiana ILUSTRATIVA (a tela diz isso); o caso real citado é o [Cu(H₂O)₆]²⁺ (máximo ≈ 800 nm).
  // Química: corDaBanda, curvaDeBanda, corPelaTabela em src/lib/espectroscopia-e-magnetismo.ts.
  //
  // Teclado: o máximo da banda é um controle deslizante (← → 5 nm; Shift = 25 nm); largura e exemplo por botões.
  // Props: descricao (obrigatório).
  // ============================================================
  import { corDoComprimentoDeOnda, hex } from '../../lab/modelos/cor';
  import { DADOS, cmParaNm, corDaBanda, corPelaTabela, nmParaCm } from '../../lib/espectroscopia-e-magnetismo';

  interface Props {
    descricao: string;
  }
  let { descricao }: Props = $props();

  const LMIN = 380;
  const LMAX = 900;
  const VIS = 780;
  const LARGURAS = [
    { id: 'estreita', rotulo: 'Banda estreita', cm: 2000 },
    { id: 'larga', rotulo: 'Banda larga', cm: 5000 },
  ];
  const cu = DADOS.espectros.itens.find((e) => e.id === 'Cu_H2O_6')!;

  let lambda = $state(500);
  let larguraId = $state('estreita');
  const fwhm = $derived(LARGURAS.find((l) => l.id === larguraId)!.cm);
  const cor = $derived(corDaBanda(lambda, fwhm));
  const tabela = $derived(corPelaTabela(lambda));

  // ---------- desenho ----------
  let largura = $state(0);
  const W = $derived(Math.max(300, largura));
  const H = 170;
  const ESQ = 16;
  const DIR = 16;
  const TOPO = 12;
  const FAIXA = 26; // altura da faixa de cores
  const yFaixa = H - 40 - FAIXA;
  const px = (l: number) => ESQ + ((l - LMIN) / (LMAX - LMIN)) * (W - ESQ - DIR);
  // absorbância relativa da gaussiana (em número de onda) em cada λ, para desenhar a curva
  const curva = $derived.by(() => {
    const nu0 = nmParaCm(lambda);
    const s = fwhm / 2.3548;
    const pts: string[] = [];
    for (let l = LMIN; l <= LMAX; l += 2) {
      const a = Math.exp(-0.5 * ((nmParaCm(l) - nu0) / s) ** 2);
      pts.push(`${pts.length ? 'L' : 'M'}${px(l).toFixed(1)},${(yFaixa - 4 - a * (yFaixa - TOPO - 8)).toFixed(1)}`);
    }
    return pts.join('');
  });
  const tiras = Array.from({ length: (VIS - LMIN) / 4 }, (_, i) => LMIN + i * 4);

  // ---------- arrastar e teclado ----------
  let svgEl: SVGSVGElement | undefined = $state();
  let arr = false;
  const limitar = (l: number) => Math.round(Math.min(LMAX - 20, Math.max(400, l)) / 5) * 5;
  function pos(ev: PointerEvent) {
    if (!svgEl) return;
    const r = svgEl.getBoundingClientRect();
    lambda = limitar(LMIN + ((ev.clientX - r.left - ESQ) / (W - ESQ - DIR)) * (LMAX - LMIN));
  }
  function tecla(ev: KeyboardEvent) {
    const p = ev.shiftKey ? 25 : 5;
    if (ev.key === 'ArrowRight' || ev.key === 'ArrowUp') lambda = limitar(lambda + p);
    else if (ev.key === 'ArrowLeft' || ev.key === 'ArrowDown') lambda = limitar(lambda - p);
    else return;
    ev.preventDefault();
  }
  const fmt = (v: number) => Math.round(v).toLocaleString('pt-BR');
</script>

<section class="cor cartao" data-area="coordenacao" aria-label={descricao}>
  <div class="topo">
    <div class="grupo" role="group" aria-label="Largura da banda">
      {#each LARGURAS as l}
        <button type="button" class="pilula" aria-pressed={larguraId === l.id} onclick={() => (larguraId = l.id)}>{l.rotulo}</button>
      {/each}
    </div>
    <button type="button" class="pilula" onclick={() => { lambda = cu.maximo_nm!; larguraId = 'larga'; }}>Exemplo: [Cu(H₂O)₆]²⁺</button>
  </div>

  <div class="desenho" bind:clientWidth={largura}>
    {#if largura > 0}
      <svg bind:this={svgEl} width={W} height={H} viewBox={`0 0 ${W} ${H}`} role="group" aria-label="Banda de absorção sobre o espectro visível">
        {#each tiras as l}
          <rect x={px(l)} y={yFaixa} width={px(l + 4) - px(l) + 0.5} height={FAIXA} fill={hex(corDoComprimentoDeOnda(l + 2))} />
        {/each}
        <rect class="ir" x={px(VIS)} y={yFaixa} width={px(LMAX) - px(VIS)} height={FAIXA} />
        <text class="ir-txt" x={(px(VIS) + px(LMAX)) / 2} y={yFaixa + 17} text-anchor="middle">infravermelho</text>
        {#each [400, 500, 600, 700, 800, 900] as t}
          <text class="tique" x={px(t)} y={yFaixa + FAIXA + 16} text-anchor="middle">{t}</text>
        {/each}
        <text class="tique" x={(ESQ + W - DIR) / 2} y={H - 4} text-anchor="middle">λ / nm</text>
        <g
          class="cursor"
          role="slider"
          tabindex="0"
          aria-label="Máximo da banda de absorção"
          aria-valuemin={400}
          aria-valuemax={LMAX - 20}
          aria-valuenow={lambda}
          aria-valuetext={`${lambda} nm (${fmt(nmParaCm(lambda))} cm⁻¹)`}
          onkeydown={tecla}
          onpointerdown={(ev) => {
            arr = true;
            (ev.currentTarget as Element).setPointerCapture(ev.pointerId);
            pos(ev);
          }}
          onpointermove={(ev) => arr && pos(ev)}
          onpointerup={() => (arr = false)}
          onpointercancel={() => (arr = false)}
        >
          <rect class="captura" x={ESQ} y={TOPO} width={W - ESQ - DIR} height={yFaixa + FAIXA - TOPO} />
          <path class="banda" d={curva} />
          <line class="cursor-linha" x1={px(lambda)} x2={px(lambda)} y1={TOPO} y2={yFaixa + FAIXA} />
          <rect class="alca" x={px(lambda) - 8} y={TOPO} width="16" height="16" rx="4" />
        </g>
      </svg>
    {/if}
  </div>

  <div class="respostas" aria-live="polite">
    <div class="resposta">
      <span class="amostra" style:background={cor} aria-hidden="true"></span>
      <p>Cor calculada (CIE 1931): <span class="mono">{cor}</span><br /><span class="sec">máximo em {lambda} nm ({fmt(nmParaCm(lambda))} cm⁻¹)</span></p>
    </div>
    <div class="resposta">
      <p>
        Pela Tab. 11.1:
        {#if tabela}
          absorve <strong>{tabela.cor}</strong>, aparece <strong>{tabela.complementar}</strong>.
        {:else}
          o máximo está fora do visível; a tabela não responde, mas a cauda da banda ainda tira cor.
        {/if}
      </p>
    </div>
  </div>
  <p class="sec">
    Banda gaussiana ilustrativa (largura escolhida para a figura, não medida). [Cu(H₂O)₆]²⁺ absorve de ≈ {cu.faixa_nm![0]} a {cu.faixa_nm![1]} nm, máximo perto de {cu.maximo_nm} nm, e é {cu.cor} (Miessler, p. 396).
    Largura a meia altura: {fmt(fwhm)} cm⁻¹ (≈ {fmt(cmParaNm(nmParaCm(lambda) - fwhm / 2) - cmParaNm(nmParaCm(lambda) + fwhm / 2))} nm neste λ).
  </p>
</section>

<style>
  .cor {
    display: grid;
    gap: var(--espaco-3);
    min-width: 0;
  }
  .topo {
    display: flex;
    flex-wrap: wrap;
    justify-content: space-between;
    gap: var(--espaco-2);
  }
  .grupo {
    display: flex;
    flex-wrap: wrap;
    gap: var(--espaco-1);
  }
  .pilula {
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
  .pilula[aria-pressed='true'] {
    background: var(--area-suave);
    border: 2px solid var(--area);
    font-weight: 700;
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
    touch-action: none;
  }
  .ir {
    fill: var(--borda);
  }
  .ir-txt,
  .tique {
    fill: var(--texto-secundario);
    font-family: var(--fonte-texto);
    font-size: 13px;
  }
  .cursor {
    cursor: ew-resize;
  }
  .cursor:focus-visible {
    outline: var(--contorno-foco) solid var(--destaque);
    outline-offset: 2px;
  }
  .captura {
    fill: transparent;
  }
  .banda {
    fill: none;
    stroke: var(--texto);
    stroke-width: 2.5;
  }
  .cursor-linha {
    stroke: var(--texto);
    stroke-dasharray: 4 3;
  }
  .alca {
    fill: var(--destaque);
  }
  .respostas {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(16rem, 1fr));
    gap: var(--espaco-3);
    min-height: 4rem;
  }
  .resposta {
    display: flex;
    align-items: center;
    gap: var(--espaco-2);
    min-width: 0;
  }
  .resposta p {
    margin: 0;
  }
  .amostra {
    flex: none;
    width: 3.5rem;
    height: 3.5rem;
    border-radius: var(--raio-md);
    border: var(--borda-fina) solid var(--borda);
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

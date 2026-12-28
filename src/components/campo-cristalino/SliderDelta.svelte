<script lang="ts">
  // ============================================================
  // SliderDelta.svelte — ÂNCORA do módulo 10: o desdobramento octaédrico Δo, elétron a elétron.
  //
  // O aluno escolhe um íon aquoso (Δo e P da Tabela 10.6, Miessler p. 365), PREVÊ spin alto ou baixo
  // (só para d⁴–d⁷, onde há escolha), põe os elétrons um a um e vê a EECC sendo somada (Tab. 10.7, p. 366).
  // Depois pode mexer em Δo (botões ‹ › em degraus; o controle deslizante é alternativa) e ver o arranjo virar
  // quando a barra de Δo passa a barra de P, desenhadas NA MESMA ESCALA ao lado dos níveis.
  //
  // Decisões do contrato (docs/contratos/campo-cristalino-e-campo-ligante.md):
  //  · compara-se só Δo com P; a energia de troca (Pe) fica no "Entenda melhor";
  //  · Δo < P → spin ALTO (a p. 365 tem erro de tradução; o modelo usa a forma correta);
  //  · P ausente no livro NÃO é inventado: o veredito avisa "o livro não traz P";
  //  · [Cr(H₂O)₆]³⁺ usa 17 400 cm⁻¹ (Tab. 10.6); o 15 250 da Tab. 10.12 fica na comparação de ligantes;
  //  · d¹ (Ti³⁺) mostra a cor, com o aviso "modelo d¹; para dⁿ veja o módulo 11".
  // Toda a química vem de src/lib/campo-cristalino.ts; aqui só se desenha.
  //
  // Teclado: só botões e um controle deslizante nativo (setas). O desenho é imagem (role="img"), sem foco dentro.
  //
  // Props:
  //   descricao (obrigatório) frase para leitor de tela
  //   n   (opcional) dⁿ inicial: escolhe o primeiro íon da tabela com esse dⁿ
  //   ion (opcional) íon inicial, ex.: 'Fe²⁺' (vence `n`)
  // ============================================================
  import { untrack } from 'svelte';
  import {
    AVISO_D1,
    CM_POR_KJMOL,
    E_EG,
    E_T2G,
    IONS_DO_SLIDER,
    cm,
    comentarPalpite,
    corModeloD1,
    descreverEletron,
    eecc,
    energiaDe,
    momentoSpinOnly,
    num,
    ordemDeEntrada,
    preenchimento,
    sobrescrito,
    spinDeDesenho,
    temDoisArranjos,
    type Spin,
  } from '../../lib/campo-cristalino';
  import { hex } from '../../lab/modelos/cor';

  interface Props {
    descricao: string;
    n?: number;
    ion?: string;
  }
  let { descricao, n, ion }: Props = $props();

  // ---------- escolha inicial (fixa ao montar) ----------
  const inicial = untrack(
    () => IONS_DO_SLIDER.find((i) => i.ion === ion) ?? IONS_DO_SLIDER.find((i) => i.dn === n) ?? IONS_DO_SLIDER.find((i) => i.ion === 'Fe²⁺')!,
  );

  // faixa do controle de Δo (cm⁻¹) e passo dos botões
  const D_MIN = 5000;
  const D_MAX = 36000;
  const PASSO = 500;

  let atual = $state(inicial);
  let delta = $state(inicial.delta_o_cm!);
  let colocados = $state(0);
  let palpite = $state<Spin | null>(null);
  let retorno = $state(''); // comentário sobre o palpite, escrito quando o último elétron entra

  const dn = $derived(atual.dn);
  const p = $derived(preenchimento(dn, delta, atual.P_cm));
  const spinDesenho = $derived(spinDeDesenho(p));
  const ordem = $derived(ordemDeEntrada(dn, spinDesenho));
  const visiveis = $derived(ordem.slice(0, colocados));
  const cheio = $derived(colocados >= dn);
  /** há escolha de verdade (d⁴–d⁷) e o livro traz P: então o aluno prevê antes de encher */
  const precisaPrever = $derived(temDoisArranjos(dn) && atual.P_cm !== null);
  const bloqueado = $derived(precisaPrever && palpite === null);
  const somaParcial = $derived(energiaDe(visiveis));
  const final = $derived(eecc(dn, spinDesenho));
  const cor = $derived(dn === 1 ? corModeloD1(delta) : null);

  function escolherIon(i: (typeof IONS_DO_SLIDER)[number]) {
    atual = i;
    delta = i.delta_o_cm!;
    colocados = 0;
    palpite = null;
    retorno = '';
  }
  function mudarDelta(novo: number) {
    delta = Math.min(D_MAX, Math.max(D_MIN, Math.round(novo / 50) * 50));
    retorno = ''; // o comentário do palpite valia para o Δo anterior
  }
  function prever(s: Spin) {
    palpite = s;
  }
  function proximo() {
    if (bloqueado || cheio) return;
    colocados += 1;
    if (colocados >= dn) comentar();
  }
  function encher() {
    if (bloqueado) return;
    colocados = dn;
    comentar();
  }
  function esvaziar() {
    colocados = 0;
    retorno = '';
  }
  // o comentário sai do modelo (comentarPalpite): ele sabe da exceção medida do Co³⁺ (p. 365) e não diz "errou" a quem prevê o spin medido
  function comentar() {
    if (!palpite) return;
    retorno = comentarPalpite(palpite, p, atual, delta)?.texto ?? '';
  }

  // ---------- desenho (em px reais, para o texto não encolher no celular) ----------
  let largura = $state(0);
  const ALTURA = 300;
  const M_TOPO = 26;
  const M_BASE = 30;
  const P_MAX = Math.max(...IONS_DO_SLIDER.map((i) => i.P_cm ?? 0));
  // a escala precisa caber: eg no Δo máximo (0,6 Δmax acima do baricentro) e a barra de P partindo de t₂g no Δo mínimo
  const ACIMA = Math.max(E_EG * D_MAX, P_MAX + E_T2G * D_MIN); // cm⁻¹ acima do baricentro
  const ABAIXO = -E_T2G * D_MAX; // cm⁻¹ abaixo do baricentro
  const K = (ALTURA - M_TOPO - M_BASE) / (ACIMA + ABAIXO); // px por cm⁻¹
  const Y_BARI = M_TOPO + ACIMA * K;
  const y = (energiaCm: number) => Y_BARI - energiaCm * K;

  const ORB = 34; // largura de um orbital
  const VAO = 10;
  const X0 = 34; // começo dos níveis (deixa lugar para a seta "energia")
  const xT2g = (o: number) => X0 + o * (ORB + VAO);
  const xEg = (o: number) => X0 + (ORB + VAO) / 2 + o * (ORB + VAO);
  const FIM_NIVEIS = X0 + 3 * ORB + 2 * VAO;
  const xDelta = $derived(Math.min(largura - 70, FIM_NIVEIS + 34));
  const xP = $derived(xDelta + 40);

  // arrastar o nível eg: a altura dele é 0,6·Δo acima do baricentro
  let svgEl: SVGSVGElement | undefined = $state();
  function arrastarEg(e: PointerEvent) {
    if (!svgEl) return;
    const r = svgEl.getBoundingClientRect();
    const py = ((e.clientY - r.top) / r.height) * ALTURA;
    const novo = (Y_BARI - py) / K / E_EG;
    mudarDelta(Math.round(novo / PASSO) * PASSO);
  }
  function tecladoEg(e: KeyboardEvent) {
    const d = e.key === 'ArrowUp' || e.key === 'ArrowRight' ? 1 : e.key === 'ArrowDown' || e.key === 'ArrowLeft' ? -1 : 0;
    if (!d) return;
    e.preventDefault();
    mudarDelta(delta + d * PASSO);
  }
  const yT2g = $derived(y(E_T2G * delta));
  const yEg = $derived(y(E_EG * delta));
  const yPtopo = $derived(atual.P_cm === null ? null : yT2g - atual.P_cm * K);

  /** centro x de um orbital */
  const cx = (nivel: 't2g' | 'eg', o: number) => (nivel === 't2g' ? xT2g(o) : xEg(o)) + ORB / 2;

  const descricaoDesenho = $derived(
    `Níveis d no octaedro para ${atual.complexo}, d${sobrescrito(dn)}: t2g a ${num(E_T2G)} Δo e eg a +${num(E_EG)} Δo do baricentro, ` +
      `Δo = ${cm(delta)} cm⁻¹` +
      (atual.P_cm === null ? ', P não informado pelo livro' : `, P = ${cm(atual.P_cm)} cm⁻¹ (barra ${atual.P_cm > delta ? 'mais longa' : 'mais curta'} que Δo)`) +
      `. ${colocados} de ${dn} elétrons colocados: ${visiveis.filter((e) => e.nivel === 't2g').length} em t2g e ${visiveis.filter((e) => e.nivel === 'eg').length} em eg.`,
  );

  const rgb = (c: [number, number, number]) => hex(c);
  const termos = $derived(visiveis.map((e) => (e.nivel === 't2g' ? '−0,4' : '+0,6')).join(' '));
  const emCm = (x: number) => (Math.abs(x) < 0.5 ? '0' : (x < 0 ? '−' : '') + cm(Math.abs(x)));
</script>

<section class="slider cartao" data-area="coordenacao" aria-label={descricao}>
  <div class="grupo ions" role="group" aria-label="Íon aquoso (Tabela 10.6)">
    {#each IONS_DO_SLIDER as i (i.ion)}
      <button type="button" class="botao chip" aria-pressed={atual.ion === i.ion} onclick={() => escolherIon(i)}>
        <span>{i.ion}</span><span class="dn">d{sobrescrito(i.dn)}</span>
      </button>
    {/each}
  </div>

  <div class="corpo">
    <div class="quadro">
      <div class="controle-delta" role="group" aria-label="Valor de Δo">
        <button type="button" class="botao passo" aria-label={`Diminuir Δo em ${PASSO} cm⁻¹`} onclick={() => mudarDelta(delta - PASSO)} disabled={delta <= D_MIN}>‹</button>
        <p class="valor">
          <span class="mono">Δo = {cm(delta)} cm⁻¹</span>
          <span class="sec">{num(delta / CM_POR_KJMOL, 0)} kJ/mol</span>
        </p>
        <button type="button" class="botao passo" aria-label={`Aumentar Δo em ${PASSO} cm⁻¹`} onclick={() => mudarDelta(delta + PASSO)} disabled={delta >= D_MAX}>›</button>
      </div>
      <button type="button" class="botao opcao pequeno" onclick={() => mudarDelta(atual.delta_o_cm!)} disabled={delta === atual.delta_o_cm}>Valor do livro: {cm(atual.delta_o_cm!)} cm⁻¹</button>

      <div class="desenho" bind:clientWidth={largura}>
        {#if largura > 0}
          <svg bind:this={svgEl} width={largura} height={ALTURA} viewBox={`0 0 ${largura} ${ALTURA}`} role="group" aria-label={descricaoDesenho}>
            <!-- seta "energia" -->
            <line class="eixo" x1="12" y1={ALTURA - M_BASE} x2="12" y2={M_TOPO - 6} />
            <path class="eixo" d={`M7 ${M_TOPO + 2} 12 ${M_TOPO - 6} 17 ${M_TOPO + 2}`} />
            <text class="rot-eixo" x="12" y={ALTURA - 8} text-anchor="middle">E</text>
            <!-- baricentro -->
            <line class="bari" x1={X0 - 6} x2={FIM_NIVEIS + 6} y1={Y_BARI} y2={Y_BARI} />
            <text class="rot-sec" x={X0 - 6} y={Y_BARI - 5}>baricentro</text>
            <!-- níveis -->
            {#each [0, 1, 2] as o (o)}
              <line class="nivel" x1={xT2g(o)} x2={xT2g(o) + ORB} y1={yT2g} y2={yT2g} />
            {/each}
            {#each [0, 1] as o (o)}
              <line class="nivel" x1={xEg(o)} x2={xEg(o) + ORB} y1={yEg} y2={yEg} />
            {/each}
            <text class="rot" x={FIM_NIVEIS + 4} y={yT2g + 16} text-anchor="end">t<tspan dy="3">2g</tspan></text>
            <text class="rot" x={FIM_NIVEIS + 4} y={yEg - 8} text-anchor="end">e<tspan dy="3">g</tspan></text>
            <!-- alça: arraste o nível e_g para cima ou para baixo para mudar Δo -->
            <rect class="alca-eg" x={xEg(0) - 4} y={yEg - 12} width={2 * ORB + VAO + 8} height="24" rx="6" />
            <rect class="pega-eg" x={xEg(0) - 4} y={yEg - 26} width={2 * ORB + VAO + 8} height="52" rx="6" role="slider" tabindex="0" aria-label="Nível eg: arraste ou use as setas para mudar Δo"
              aria-valuemin={D_MIN} aria-valuemax={D_MAX} aria-valuenow={delta} aria-valuetext={`${cm(delta)} centímetros recíprocos`}
              onpointerdown={(e) => { (e.currentTarget as Element).setPointerCapture(e.pointerId); arrastarEg(e); }} onpointermove={(e) => { if (e.buttons) arrastarEg(e); }} onkeydown={tecladoEg} />
            <!-- elétrons: ↑ à esquerda, ↓ à direita do centro do orbital -->
            {#each visiveis as e, k (k)}
              {@const x = cx(e.nivel, e.orbital) + (e.spin === 'cima' ? -6 : 6)}
              {@const yc = e.nivel === 't2g' ? yT2g : yEg}
              <g class="eletron" class:ultimo={k === colocados - 1}>
                {#if e.spin === 'cima'}
                  <line x1={x} x2={x} y1={yc + 3} y2={yc - 19} /><path d={`M${x - 4} ${yc - 13} ${x} ${yc - 19} ${x + 4} ${yc - 13}`} />
                {:else}
                  <line x1={x} x2={x} y1={yc - 19} y2={yc + 3} /><path d={`M${x - 4} ${yc - 3} ${x} ${yc + 3} ${x + 4} ${yc - 3}`} />
                {/if}
              </g>
            {/each}
            <!-- Δo: seta entre t₂g e eg -->
            <line class="cota" x1={xDelta} x2={xDelta} y1={yT2g} y2={yEg} />
            <path class="cota" d={`M${xDelta - 4} ${yEg + 7} ${xDelta} ${yEg} ${xDelta + 4} ${yEg + 7} M${xDelta - 4} ${yT2g - 7} ${xDelta} ${yT2g} ${xDelta + 4} ${yT2g - 7}`} />
            <text class="rot" x={xDelta} y={yT2g + 16} text-anchor="middle">Δo</text>
            <!-- P: barra na MESMA escala, partindo de t₂g -->
            {#if yPtopo !== null}
              <rect class="barra-p" x={xP - 5} width="10" y={yPtopo} height={yT2g - yPtopo} />
              <text class="rot" x={xP} y={yT2g + 16} text-anchor="middle">P</text>
            {:else}
              <text class="rot-sec" x={xP} y={yT2g + 16} text-anchor="middle">sem P</text>
            {/if}
            <line class="guia" x1={xDelta - 10} x2={xP + 10} y1={yT2g} y2={yT2g} />
          </svg>
        {/if}
      </div>
      <p class="nota">Barras de Δo e P na mesma escala (cm⁻¹){atual.P_cm === null ? '; o livro não traz P para este íon' : ''}.</p>
    </div>

    <div class="lado">
      <p class="titulo-lado"><strong>{atual.complexo}</strong>, d{sobrescrito(dn)}</p>

      {#if precisaPrever}
        <div class="prever">
          <p>Antes de encher: spin alto ou baixo?</p>
          <div class="grupo" role="group" aria-label="Seu palpite">
            <button type="button" class="botao botao-area" aria-pressed={palpite === 'alto'} onclick={() => prever('alto')} disabled={palpite !== null}>Spin alto</button>
            <button type="button" class="botao botao-area" aria-pressed={palpite === 'baixo'} onclick={() => prever('baixo')} disabled={palpite !== null}>Spin baixo</button>
          </div>
        </div>
      {/if}

      <div class="grupo" role="group" aria-label="Colocar elétrons">
        <button type="button" class="botao botao-area" onclick={proximo} disabled={bloqueado || cheio}>Próximo elétron</button>
        <button type="button" class="botao opcao" onclick={encher} disabled={bloqueado || cheio}>Todos</button>
        <button type="button" class="botao opcao" onclick={esvaziar} disabled={colocados === 0}>Esvaziar</button>
      </div>

      <p class="mensagem" aria-live="polite">
        {#if bloqueado}Escolha um palpite para liberar os elétrons.{:else if colocados > 0}{descreverEletron(colocados, dn, spinDesenho)}{/if}
      </p>

      <div class="eecc" aria-live="polite">
        <p class="rotulo-bloco">EECC passo a passo</p>
        <p class="termos mono">{colocados === 0 ? '—' : `${termos} = ${num(somaParcial)} Δo`}</p>
        {#if cheio}
          <p class="mono">{final.conta} Δo = {emCm(final.emDeltaO * delta)} cm⁻¹</p>
          <p class="sec">Pares formados: {final.pares} (cada um custa P; a Tab. 10.7 soma esse custo à parte).</p>
        {/if}
      </div>

      {#if cheio}
        <div class="veredito" aria-live="polite">
          {#if p.veredito === 'alto' || p.veredito === 'baixo'}
            <p><strong>Spin {p.veredito}.</strong> {p.motivo}</p>
          {:else}
            <p>{p.motivo}</p>
          {/if}
          {#if retorno}<p class="retorno">{retorno}</p>{/if}
          <p>{p.desemparelhados} elétron(s) desemparelhado(s) → μ (só de spin) = <span class="mono">{num(momentoSpinOnly(p.desemparelhados), 2)} μB</span>{p.desemparelhados === 0 ? ' (diamagnético)' : ''}</p>
        </div>
      {/if}

      {#if atual.observacao}
        <p class="aviso">Nota do livro: {atual.observacao}.</p>
      {/if}
      {#if atual.ion === 'Cr³⁺'}
        <p class="nota">Δo da Tab. 10.6 (17 400 cm⁻¹). A Tab. 10.12 (p. 382), por outro método, dá 15 250 cm⁻¹: as duas estão no livro.</p>
      {/if}

      {#if cor}
        <div class="cor">
          <p class="rotulo-bloco">Cor (modelo d¹)</p>
          <div class="amostras">
            <figure>
              <span class="amostra" style={`background:${rgb(cor.absorvida)}`}></span>
              <figcaption>luz absorvida<br /><span class="mono">{cor.visivel ? `${num(cor.lambdaNm, 0)} nm` : `${num(cor.lambdaNm, 0)} nm, fora do visível`}</span></figcaption>
            </figure>
            <figure>
              <span class="amostra" style={`background:${rgb(cor.observada)}`}></span>
              <figcaption>cor que sobra<br /><span class="sec">banda ilustrativa</span></figcaption>
            </figure>
          </div>
          <p class="nota">λ = 10⁷ / Δo. {AVISO_D1}</p>
        </div>
      {/if}
    </div>
  </div>
  <p class="nota fonte">
    Miessler, 5ª ed.: Δo e P, Tab. 10.6 (p. 365); EECC, Tab. 10.7 (p. 366). Δo × P é um quadro simplificado (p. 365).
  </p>
</section>

<style>
  .slider {
    display: grid;
    gap: var(--espaco-3);
    min-width: 0;
  }
  .grupo {
    display: flex;
    flex-wrap: wrap;
    gap: var(--espaco-2);
  }
  .ions {
    gap: var(--espaco-1);
  }
  .chip {
    padding: var(--espaco-1) var(--espaco-3);
    background: var(--superficie);
    color: var(--texto);
    border: var(--borda-fina) solid var(--borda);
    gap: var(--espaco-1);
  }
  .chip[aria-pressed='true'] {
    background: var(--area-suave);
    color: var(--area);
    border-color: var(--area);
  }
  .dn {
    font-family: var(--fonte-mono);
    font-size: 12px;
    color: var(--texto-secundario);
  }
  .chip[aria-pressed='true'] .dn {
    color: var(--area);
  }
  .corpo {
    display: grid;
    gap: var(--espaco-3);
    grid-template-columns: minmax(0, 1fr);
  }
  @media (min-width: 760px) {
    .corpo {
      grid-template-columns: minmax(0, 1.1fr) minmax(0, 1fr);
      align-items: start;
    }
  }
  .quadro,
  .lado {
    display: grid;
    gap: var(--espaco-2);
    align-content: start;
    min-width: 0;
  }
  .controle-delta {
    display: grid;
    grid-template-columns: auto 1fr auto;
    align-items: center;
    gap: var(--espaco-2);
  }
  .passo {
    min-width: var(--altura-toque);
    padding: 0;
    font-size: var(--tamanho-corpo);
    background: var(--area-suave);
    color: var(--area);
  }
  .valor {
    margin: 0;
    display: grid;
    justify-items: center;
    text-align: center;
  }
  .faixa {
    width: 100%;
    min-height: 24px;
    accent-color: var(--coordenacao);
  }
  @media (pointer: coarse) {
    .faixa {
      min-height: var(--altura-toque);
    }
  }
  .pequeno {
    justify-self: start;
  }
  .desenho {
    min-width: 0;
  }
  .desenho svg {
    display: block;
  }
  .eixo {
    stroke: var(--texto-secundario);
    stroke-width: 1.5;
    fill: none;
  }
  .bari {
    stroke: var(--texto-secundario);
    stroke-dasharray: 4 4;
  }
  .nivel {
    stroke: var(--texto);
    stroke-width: 3;
    stroke-linecap: round;
    transition: all 250ms ease-out;
  }
  .eletron line,
  .eletron path {
    stroke: var(--area);
    stroke-width: 2;
    fill: none;
    stroke-linecap: round;
    stroke-linejoin: round;
  }
  .eletron.ultimo {
    animation: surgir 300ms ease-out;
  }
  @keyframes surgir {
    from {
      opacity: 0;
    }
  }
  .cota {
    stroke: var(--texto);
    stroke-width: 1.5;
    fill: none;
  }
  .barra-p {
    fill: var(--area-suave);
    stroke: var(--area);
    stroke-width: 1.5;
  }
  .guia {
    stroke: var(--borda);
    stroke-dasharray: 2 3;
  }
  .rot,
  .rot-sec,
  .rot-eixo {
    font-size: 12px;
    fill: var(--texto);
    font-family: var(--fonte-mono);
  }
  .rot-sec,
  .rot-eixo {
    fill: var(--texto-secundario);
  }
  .lado p,
  .quadro p {
    margin: 0;
  }
  .titulo-lado {
    color: var(--texto);
  }
  .prever {
    display: grid;
    gap: var(--espaco-1);
  }
  .mensagem {
    min-height: 3em;
    color: var(--texto-corpo);
  }
  .rotulo-bloco {
    font-size: var(--tamanho-rotulo);
    font-weight: 600;
    color: var(--area);
  }
  .eecc,
  .veredito,
  .cor {
    display: grid;
    gap: var(--espaco-1);
    padding: var(--espaco-2);
    border: var(--borda-fina) solid var(--borda);
    border-radius: var(--raio-sm);
  }
  .termos {
    overflow-wrap: anywhere;
  }
  .retorno {
    color: var(--texto);
  }
  .aviso {
    padding: var(--espaco-2);
    border-radius: var(--raio-sm);
    background: var(--aviso-suave);
    color: var(--texto);
    font-size: var(--tamanho-rotulo);
  }
  .amostras {
    display: flex;
    gap: var(--espaco-3);
    flex-wrap: wrap;
  }
  .amostras figure {
    margin: 0;
    display: grid;
    justify-items: center;
    gap: var(--espaco-1);
    text-align: center;
    font-size: var(--tamanho-legenda);
    color: var(--texto-corpo);
  }
  .amostra {
    width: 56px;
    height: 56px;
    border-radius: var(--raio-sm);
    border: var(--borda-fina) solid var(--borda);
  }
  .mono {
    font-family: var(--fonte-mono);
  }
  .sec {
    color: var(--texto-secundario);
    font-size: var(--tamanho-rotulo);
  }
  .nota {
    font-size: var(--tamanho-legenda);
    line-height: var(--linha-legenda);
    color: var(--texto-secundario);
  }
  .fonte {
    margin: 0;
  }
  .opcao {
    background: var(--superficie);
    color: var(--texto);
    border: var(--borda-fina) solid var(--borda);
  }
  .botao:disabled {
    opacity: 0.55;
    cursor: not-allowed;
  }
  .botao:focus-visible,
  .alca-eg { fill: var(--coordenacao-suave); fill-opacity: 0.6; stroke: var(--coordenacao); stroke-dasharray: 4 3; }
  .pega-eg { fill: transparent; cursor: ns-resize; touch-action: none; }
  .pega-eg:focus-visible { outline: var(--contorno-foco, 2px) solid var(--destaque); outline-offset: 2px; }
  .faixa:focus-visible {
    outline: var(--contorno-foco) solid var(--destaque);
    outline-offset: 2px;
  }
  @media (prefers-reduced-motion: reduce) {
    .nivel {
      transition: none;
    }
    .eletron.ultimo {
      animation: none;
    }
  }
</style>

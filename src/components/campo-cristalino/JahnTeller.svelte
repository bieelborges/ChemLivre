<script lang="ts">
  // ============================================================
  // JahnTeller.svelte — o octaedro que se ALONGA em z e o desdobramento que aparece (Miessler, p. 384–385, Fig. 10.29).
  //
  // O aluno escolhe uma configuração, PREVÊ (forte, fraco ou nenhum) e só então pode alongar o octaedro.
  // Ao alongar: dz² desce ½δ₁ e dx²−y² sobe ½δ₁ (eg); dxz e dyz descem ⅓δ₂ e dxy sobe ⅔δ₂ (t2g).
  // O saldo de energia dos elétrons diz se a distorção compensa. δ₁ e δ₂ estão EXAGERADOS no desenho, como o
  // próprio livro avisa; a escala não é a de Δo.
  // z na VERTICAL e x na horizontal (docs/regras/UX_VISUAL.md, regra 8); y em perspectiva.
  // Toda a química (ocupação, saldo, intensidade) vem de src/lib/campo-cristalino.ts.
  //
  // Props:
  //   descricao (obrigatório) frase para leitor de tela
  // ============================================================
  import { DESLOCAMENTO_JT, ganhoJahnTeller, jahnTeller, ocupacaoDistorcida, sobrescrito, type IntensidadeJT, type Spin } from '../../lib/campo-cristalino';

  interface Props {
    descricao: string;
  }
  let { descricao }: Props = $props();

  interface Caso {
    n: number;
    spin: Spin;
    rotulo: string;
    exemplo: string;
  }
  // exemplos citados pelo livro na p. 385 (dados: campo-cristalino.json → jahn_teller.exemplos)
  const CASOS: Caso[] = [
    { n: 9, spin: 'alto', rotulo: `d${sobrescrito(9)}`, exemplo: 'Cu²⁺' },
    { n: 4, spin: 'alto', rotulo: `d${sobrescrito(4)} spin alto`, exemplo: 'Cr²⁺, Mn³⁺' },
    { n: 7, spin: 'baixo', rotulo: `d${sobrescrito(7)} spin baixo`, exemplo: 'Ni³⁺, Co²⁺' },
    { n: 1, spin: 'alto', rotulo: `d${sobrescrito(1)}`, exemplo: '' },
    { n: 6, spin: 'baixo', rotulo: `d${sobrescrito(6)} spin baixo`, exemplo: '' },
    { n: 3, spin: 'alto', rotulo: `d${sobrescrito(3)}`, exemplo: '' },
  ];

  let caso = $state(CASOS[0]);
  let palpite = $state<IntensidadeJT | null>(null);
  let alongado = $state(false);

  const occ = $derived(ocupacaoDistorcida(caso.n, caso.spin));
  const ganho = $derived(ganhoJahnTeller(caso.n, caso.spin));
  const verdade = $derived(jahnTeller(caso.n, caso.spin));

  function escolher(c: Caso) {
    caso = c;
    palpite = null;
    alongado = false;
  }

  // ---------- octaedro (2D, z para cima) ----------
  const CX = 90;
  const CY = 100;
  const R = 58;
  const fz = $derived(alongado ? 1.3 : 1);
  const fe = $derived(alongado ? 0.94 : 1); // as quatro equatoriais encurtam um pouco (p. 384)
  const ligantes = $derived([
    { id: '+z', x: CX, y: CY - R * fz },
    { id: '−z', x: CX, y: CY + R * fz },
    { id: '+x', x: CX + R * fe, y: CY },
    { id: '−x', x: CX - R * fe, y: CY },
    { id: '+y', x: CX + R * fe * 0.5, y: CY - R * fe * 0.33 },
    { id: '−y', x: CX - R * fe * 0.5, y: CY + R * fe * 0.33 },
  ]);

  // ---------- níveis (px; δ exagerados) ----------
  const Y_EG = 56;
  const Y_T2G = 176;
  const D1 = 44; // δ₁ desenhado
  const D2 = 30; // δ₂ desenhado
  const EG = [
    { nome: 'dz²', dy: DESLOCAMENTO_JT.eg[0] * D1 },
    { nome: 'dx²−y²', dy: DESLOCAMENTO_JT.eg[1] * D1 },
  ];
  const T2G = [
    { nome: 'dxz', dy: DESLOCAMENTO_JT.t2g[0] * D2 },
    { nome: 'dyz', dy: DESLOCAMENTO_JT.t2g[1] * D2 },
    { nome: 'dxy', dy: DESLOCAMENTO_JT.t2g[2] * D2 },
  ];
  const ORB = 30;
  const X_NIV = 190;
  const passo = ORB + 10;
  // energia sobe → y desce
  const yEg = (k: number) => Y_EG - (alongado ? EG[k].dy : 0);
  const yT2 = (k: number) => Y_T2G - (alongado ? T2G[k].dy : 0);

  const fr = (x: number) => (x === 0 ? '0' : `${x < 0 ? '−' : '+'}${Math.abs(x) === 0.5 ? '½' : Math.abs(x) === 1 / 3 ? '⅓' : Math.abs(x) === 2 / 3 ? '⅔' : Math.abs(x) === 1 ? '1' : Math.abs(x).toFixed(2)}`);
  const saldo = $derived(
    ganho.delta1 === 0 && ganho.delta2 === 0 ? '0' : [ganho.delta1 !== 0 ? `${fr(ganho.delta1)} δ₁` : '', ganho.delta2 !== 0 ? `${fr(ganho.delta2)} δ₂` : ''].filter(Boolean).join(' '),
  );
  const OPCOES: IntensidadeJT[] = ['forte', 'fraco', 'nenhum'];
  const NOMES: Record<IntensidadeJT, string> = { forte: 'forte', fraco: 'fraco', nenhum: 'nenhum' };

  const descricaoDesenho = $derived(
    `Octaedro ${alongado ? 'alongado ao longo de z' : 'regular'} e níveis d de ${caso.rotulo}: ` +
      `eg com ${occ.eg.join(' e ')} elétrons em dz² e dx²−y²; t2g com ${occ.t2g.join(', ')} em dxz, dyz e dxy` +
      (alongado ? '. Com o alongamento, dz² desce e dx²−y² sobe; dxz e dyz descem e dxy sobe.' : '.'),
  );
</script>

<section class="jt cartao" data-area="coordenacao" aria-label={descricao}>
  <div class="grupo" role="group" aria-label="Configuração">
    {#each CASOS as c (c.rotulo)}
      <button type="button" class="botao chip" aria-pressed={caso === c} onclick={() => escolher(c)}>
        {c.rotulo}{#if c.exemplo}<span class="ex">{c.exemplo}</span>{/if}
      </button>
    {/each}
  </div>

  <div class="corpo">
    <svg viewBox="0 0 345 240" role="img" aria-label={descricaoDesenho}>
      <!-- eixos -->
      <text class="eixo" x={CX + 14} y="16">z</text>
      <text class="eixo" x={CX + R + 16} y={CY + 4}>x</text>
      <text class="eixo" x={CX + R * 0.5 + 10} y={CY - R * 0.33 - 6}>y</text>
      {#each ligantes as l (l.id)}
        <line class="ligacao" class:axial={l.id.endsWith('z')} x1={CX} y1={CY} x2={l.x} y2={l.y} />
      {/each}
      <circle class="metal" cx={CX} cy={CY} r="8" />
      {#each ligantes as l (l.id)}
        <circle class="lig" class:axial={l.id.endsWith('z')} cx={l.x} cy={l.y} r="8" />
      {/each}

      <!-- níveis -->
      {#each EG as o, k (o.nome)}
        <g class="niv" style={`transform: translateY(${yEg(k) - Y_EG}px)`}>
          <line class="nivel" x1={X_NIV + k * passo + passo / 2} x2={X_NIV + k * passo + passo / 2 + ORB} y1={Y_EG} y2={Y_EG} />
          {#if occ.eg[k] >= 1}<path class="e" d={`M${X_NIV + k * passo + passo / 2 + 10} ${Y_EG + 3} v-18 m-4 6 4 -6 4 6`} />{/if}
          {#if occ.eg[k] === 2}<path class="e" d={`M${X_NIV + k * passo + passo / 2 + 20} ${Y_EG - 15} v18 m-4 -6 4 6 4 -6`} />{/if}
          {#if alongado}<text class="rot" x={X_NIV + k * passo + passo / 2 + ORB / 2} y={Y_EG + 16} text-anchor="middle">{o.nome}</text>{/if}
        </g>
      {/each}
      {#each T2G as o, k (o.nome)}
        <g class="niv" style={`transform: translateY(${yT2(k) - Y_T2G}px)`}>
          <line class="nivel" x1={X_NIV + k * passo} x2={X_NIV + k * passo + ORB} y1={Y_T2G} y2={Y_T2G} />
          {#if occ.t2g[k] >= 1}<path class="e" d={`M${X_NIV + k * passo + 10} ${Y_T2G + 3} v-18 m-4 6 4 -6 4 6`} />{/if}
          {#if occ.t2g[k] === 2}<path class="e" d={`M${X_NIV + k * passo + 20} ${Y_T2G - 15} v18 m-4 -6 4 6 4 -6`} />{/if}
          {#if alongado}<text class="rot" x={X_NIV + k * passo + ORB / 2} y={Y_T2G + 16} text-anchor="middle">{o.nome}</text>{/if}
        </g>
      {/each}
      {#if !alongado}
        <text class="rot" x={X_NIV + passo + passo / 2 + ORB + 6} y={Y_EG + 4}>e<tspan dy="3">g</tspan></text>
        <text class="rot" x={X_NIV + 2 * passo + ORB + 6} y={Y_T2G + 4}>t<tspan dy="3">2g</tspan></text>
      {/if}
    </svg>

    <div class="lado">
      <p>{caso.rotulo}{caso.exemplo ? ` (${caso.exemplo})` : ''}: o octaedro vai se distorcer?</p>
      <div class="grupo" role="group" aria-label="Seu palpite">
        {#each OPCOES as op (op)}
          <button type="button" class="botao botao-area" aria-pressed={palpite === op} disabled={palpite !== null} onclick={() => (palpite = op)}>
            {op === 'nenhum' ? 'Não' : `Sim, ${op}`}
          </button>
        {/each}
      </div>
      <button type="button" class="botao opcao" aria-pressed={alongado} disabled={palpite === null} onclick={() => (alongado = !alongado)}>
        {alongado ? 'Voltar ao octaedro regular' : 'Alongar em z'}
      </button>
      <p class="mensagem" aria-live="polite">
        {#if palpite === null}
          Escolha um palpite; depois alongue e confira o saldo.
        {:else if alongado}
          Saldo dos elétrons no alongamento: <span class="mono">{saldo}</span>.
          {verdade === 'nenhum'
            ? 'Nada muda: ocupação igual nos níveis que se separam.'
            : verdade === 'forte'
              ? 'eg com ocupação desigual: a distorção baixa a energia em ½δ₁, efeito forte.'
              : 'Só t2g desigual: ganho pequeno (δ₂), efeito fraco.'}
          {palpite === verdade ? 'Seu palpite confere.' : `Você disse "${NOMES[palpite]}"; o livro classifica como ${NOMES[verdade]}.`}
        {:else}
          Agora alongue em z para ver o saldo.
        {/if}
      </p>
      <p class="nota">δ₁ e δ₂ exagerados (como na Fig. 10.29); compressão em z também é possível. Miessler, 5ª ed., p. 384–385.</p>
    </div>
  </div>
</section>

<style>
  .jt {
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
  .ex {
    font-size: 12px;
    color: var(--texto-secundario);
  }
  .chip[aria-pressed='true'] .ex {
    color: var(--area);
  }
  .corpo {
    display: grid;
    gap: var(--espaco-3);
    grid-template-columns: minmax(0, 1fr);
  }
  @media (min-width: 760px) {
    .corpo {
      grid-template-columns: minmax(0, 1.2fr) minmax(0, 1fr);
      align-items: start;
    }
  }
  svg {
    width: 100%;
    min-width: 0;
    max-width: 30rem;
    height: auto;
  }
  .ligacao {
    stroke: var(--texto-secundario);
    stroke-width: 2.5;
    transition: all 400ms ease-out;
  }
  .ligacao.axial {
    stroke: var(--area);
  }
  .metal {
    fill: var(--texto);
  }
  .lig {
    fill: var(--superficie);
    stroke: var(--texto-secundario);
    stroke-width: 2;
    transition: all 400ms ease-out;
  }
  .lig.axial {
    stroke: var(--area);
  }
  .eixo {
    font-size: 13px;
    font-style: italic;
    fill: var(--texto-secundario);
  }
  .niv {
    transition: transform 400ms ease-out;
  }
  .nivel {
    stroke: var(--texto);
    stroke-width: 3;
    stroke-linecap: round;
  }
  .e {
    stroke: var(--area);
    stroke-width: 2;
    fill: none;
    stroke-linecap: round;
    stroke-linejoin: round;
  }
  .rot {
    font-size: 13px;
    font-family: var(--fonte-mono);
    fill: var(--texto);
  }
  .lado {
    display: grid;
    gap: var(--espaco-2);
    align-content: start;
    min-width: 0;
  }
  .lado p {
    margin: 0;
  }
  .mensagem {
    min-height: 4.5em;
    color: var(--texto-corpo);
  }
  .mono {
    font-family: var(--fonte-mono);
  }
  .opcao {
    background: var(--superficie);
    color: var(--texto);
    border: var(--borda-fina) solid var(--borda);
    justify-self: start;
  }
  .botao:disabled {
    opacity: 0.55;
    cursor: not-allowed;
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
    .niv,
    .ligacao,
    .lig {
      transition: none;
    }
  }
</style>

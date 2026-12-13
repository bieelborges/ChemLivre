<script lang="ts">
  // ============================================================
  // FormacaoPorEtapas.svelte — ÂNCORA do módulo 12: a formação de [Cu(NH₃)ₙ]²⁺ por etapas.
  //
  // O aluno move a concentração de NH₃ LIVRE (em log, botões ‹ › ou controle deslizante) e vê, ao mesmo tempo:
  //  · o gráfico de distribuição α₀…α₅ × log[NH₃], com o cursor na posição escolhida;
  //  · um "béquer" com 40 íons de cobre, cada um com o número de NH₃ que carrega (contar os pontinhos
  //    em volta é a pista que NÃO depende de cor).
  // Prever antes de ver: as curvas e o béquer começam escondidos; o aluno leva o cursor até onde acha que
  // [Cu(NH₃)₂]²⁺ domina e toca em "É aqui". Depois, exploração livre.
  //
  // Química toda em src/lib/equilibrio-complexos.ts (K₁…K₅ da p. 385 do Miessler, lidos do JSON).
  // Decisões: tudo em CONCENTRAÇÃO (declarado); K₆ não tem número no livro, então o modelo para em n = 5;
  // a nota "Sobre os dados" mostra a divergência do K₁ (20 000 na p. 385 × 17 000 na Tab. 10.1).
  //
  // Props: descricao (obrigatório) frase para leitor de tela.
  // ============================================================
  import CartaoItem from '../visuais/CartaoItem.svelte';
  import {
    CONVENCAO,
    CU_NH3,
    cientifico,
    curvas,
    especieDominante,
    faixaDominante,
    formulaCuNH3,
    fracoes,
    ligandoMedio,
    num,
    particulasNoBequer,
  } from '../../lib/equilibrio-complexos';

  interface Props {
    descricao: string;
  }
  let { descricao }: Props = $props();

  // ---------- faixa de log[NH₃] e espécie-alvo da previsão ----------
  const X_MIN = -7;
  const X_MAX = 1;
  const PASSO = 0.1;
  const ALVO = 2; // prever onde [Cu(NH₃)₂]²⁺ domina
  const N_ESPECIES = CU_NH3.beta.length + 1; // M, ML, …, ML₅
  const TOTAL = 40; // íons de cobre no béquer

  const betas = CU_NH3.beta;
  const pontos = curvas(betas, X_MIN, X_MAX, 0.05);
  const faixaAlvo = faixaDominante(betas, ALVO, X_MIN, X_MAX)!;

  let x = $state(-6);
  let revelado = $state(false);
  let retorno = $state('');

  const L = $derived(10 ** x);
  const alfas = $derived(fracoes(betas, L));
  const nBarra = $derived(ligandoMedio(betas, L));
  const dominante = $derived(especieDominante(betas, L));
  const contagem = $derived(particulasNoBequer(alfas, TOTAL));

  function mover(novo: number) {
    x = Math.min(X_MAX, Math.max(X_MIN, Math.round(novo * 10) / 10));
  }
  function conferir() {
    const d = especieDominante(betas, L);
    const faixa = `de log[NH₃] ≈ ${num(faixaAlvo.de)} a ${num(faixaAlvo.ate)}`;
    retorno =
      d === ALVO
        ? `Acertou: aqui ${formulaCuNH3(ALVO)} é a espécie mais abundante. Ela domina ${faixa}.`
        : `Aqui domina ${formulaCuNH3(d)}. ${formulaCuNH3(ALVO)} domina ${faixa}: ${d < ALVO ? 'falta' : 'sobra'} NH₃.`;
    revelado = true;
  }
  function mostrarSemPrever() {
    revelado = true;
    retorno = '';
  }

  // ---------- cores e traços: a cor nunca é a única pista (rótulo na curva + traço + pontinhos no béquer) ----------
  const CORES = ['var(--texto-secundario)', 'var(--coordenacao)', 'var(--acidos)', 'var(--redox)', 'var(--elementos)', 'var(--solidos)'];
  const TRACOS = ['', '7 4', '', '2 4', '', '7 4 2 4'];

  // ---------- gráfico (px reais, para o texto não encolher no celular) ----------
  let largura = $state(0);
  const ALT = 240;
  const M = { esq: 44, dir: 12, topo: 14, baixo: 40 };
  const W = $derived(Math.max(300, largura));
  const gx = (v: number) => M.esq + ((v - X_MIN) / (X_MAX - X_MIN)) * (W - M.esq - M.dir);
  const gy = (a: number) => ALT - M.baixo - a * (ALT - M.topo - M.baixo);
  const caminho = (i: number) => pontos.map((p, k) => `${k ? 'L' : 'M'}${gx(p.x).toFixed(1)} ${gy(p.alfas[i]).toFixed(1)}`).join('');
  /** ponto de máximo de cada curva, para escrever o rótulo n = i junto dele */
  const picos = Array.from({ length: N_ESPECIES }, (_, i) => pontos.reduce((m, p) => (p.alfas[i] > m.alfas[i] ? p : m), pontos[0]));
  const marcasX = Array.from({ length: X_MAX - X_MIN + 1 }, (_, k) => X_MIN + k);

  // ---------- béquer: posições fixas, espécies trocam ----------
  const COLS = 8;
  const LINS = TOTAL / COLS;
  // ordem embaralhada fixa (gerador simples com semente) para o béquer parecer uma solução, não um gráfico de barras
  const ordem = (() => {
    const v = Array.from({ length: TOTAL }, (_, i) => i);
    let s = 7;
    for (let i = v.length - 1; i > 0; i--) {
      s = (s * 9301 + 49297) % 233280;
      const j = Math.floor((s / 233280) * (i + 1));
      [v[i], v[j]] = [v[j], v[i]];
    }
    return v;
  })();
  const especieDaPosicao = $derived.by(() => {
    const lista: number[] = [];
    contagem.forEach((c, i) => {
      for (let k = 0; k < c; k++) lista.push(i);
    });
    return ordem.map((o) => lista[o]);
  });
  const BW = 300;
  const BH = 200;
  const posicao = (k: number) => {
    const c = k % COLS;
    const l = Math.floor(k / COLS);
    const desloc = l % 2 ? 14 : 0; // fileiras alternadas, como num empacotamento
    return { cx: 34 + c * 31 + desloc, cy: 52 + l * 31 };
  };
  const ligante = (n: number, k: number) => {
    const ang = -Math.PI / 2 + (2 * Math.PI * k) / 6;
    return { x: 9 * Math.cos(ang), y: 9 * Math.sin(ang) };
  };

  const descricaoGrafico = $derived(
    revelado
      ? `Distribuição das espécies de cobre com amônia em log[NH₃] = ${num(x)}. ` +
          alfas.map((a, i) => `${formulaCuNH3(i)}: ${num(a * 100, 0)}%`).join('; ') +
          `. Espécie dominante: ${formulaCuNH3(dominante)}. Número médio de NH₃ por cobre: ${num(nBarra, 2)}.`
      : `Gráfico escondido até a previsão. Cursor em log[NH₃] = ${num(x)}.`,
  );

  let cartaoDados: CartaoItem | undefined = $state();
</script>

<section class="ancora cartao" data-area="coordenacao" aria-label={descricao}>
  <p class="convencao rotulo">Cu²⁺ + NH₃ em água · constantes em concentração</p>

  {#if !revelado}
    <p class="tarefa">Preveja: leve o cursor até onde {formulaCuNH3(ALVO)} é a espécie mais abundante.</p>
  {/if}

  <div class="controle" role="group" aria-label="Concentração de NH₃ livre">
    <button type="button" class="botao passo" aria-label="Menos NH₃ (diminuir log[NH₃] em 0,1)" onclick={() => mover(x - PASSO)} disabled={x <= X_MIN}>‹</button>
    <p class="valor">
      <span class="mono">log[NH₃] = {num(x)}</span>
      <span class="sec">[NH₃] = {cientifico(L, 1)} mol/L</span>
    </p>
    <button type="button" class="botao passo" aria-label="Mais NH₃ (aumentar log[NH₃] em 0,1)" onclick={() => mover(x + PASSO)} disabled={x >= X_MAX}>›</button>
  </div>
  <input
    class="faixa"
    type="range"
    min={X_MIN}
    max={X_MAX}
    step={PASSO}
    value={x}
    aria-label="log da concentração de NH₃ livre (alternativa aos botões)"
    aria-valuetext={`log de NH₃ igual a ${num(x)}`}
    oninput={(e) => mover(+e.currentTarget.value)}
  />

  <div class="acoes">
    {#if !revelado}
      <button type="button" class="botao botao-principal" onclick={conferir}>É aqui</button>
      <button type="button" class="botao botao-secundario" onclick={mostrarSemPrever}>Mostrar sem prever</button>
    {:else}
      <button type="button" class="botao botao-secundario" onclick={(e) => cartaoDados?.abrir(e.currentTarget)}>Sobre os dados</button>
    {/if}
  </div>
  <p class="retorno" aria-live="polite">{retorno}</p>

  <div class="corpo">
    <div class="grafico" bind:clientWidth={largura}>
      {#if largura > 0}
        <svg width={W} height={ALT} viewBox={`0 0 ${W} ${ALT}`} role="img" aria-label={descricaoGrafico}>
          <!-- grade e eixos -->
          {#each [0, 0.5, 1] as a}
            <line class="grade" x1={M.esq} x2={W - M.dir} y1={gy(a)} y2={gy(a)} />
            <text class="marca" x={M.esq - 6} y={gy(a)} text-anchor="end" dominant-baseline="middle">{num(a, a === 0.5 ? 1 : 0)}</text>
          {/each}
          {#each marcasX as m}
            <line class="eixo" x1={gx(m)} x2={gx(m)} y1={ALT - M.baixo} y2={ALT - M.baixo + 4} />
            <text class="marca" x={gx(m)} y={ALT - M.baixo + 16} text-anchor="middle">{num(m, 0)}</text>
          {/each}
          <line class="eixo" x1={M.esq} x2={W - M.dir} y1={ALT - M.baixo} y2={ALT - M.baixo} />
          <text class="rot-eixo" x={(M.esq + W - M.dir) / 2} y={ALT - 6} text-anchor="middle">log[NH₃ livre]</text>
          <text class="rot-eixo" transform={`translate(12 ${(M.topo + ALT - M.baixo) / 2}) rotate(-90)`} text-anchor="middle">fração α</text>

          {#if revelado}
            {#each picos as p, i}
              <path class="curva" d={caminho(i)} style={`stroke: ${CORES[i]}`} stroke-dasharray={TRACOS[i]} />
              <text class="rot-curva" x={gx(p.x)} y={gy(p.alfas[i]) - 6} text-anchor="middle" style={`fill: ${CORES[i]}`}>{i}</text>
            {/each}
          {:else}
            <text class="escondido" x={(M.esq + W - M.dir) / 2} y={gy(0.55)} text-anchor="middle">curvas escondidas até a previsão</text>
          {/if}

          <!-- cursor -->
          <line class="cursor" x1={gx(x)} x2={gx(x)} y1={M.topo} y2={ALT - M.baixo} />
          {#if revelado}
            {#each alfas as a, i}
              {#if a > 0.01}<circle class="no-cursor" cx={gx(x)} cy={gy(a)} r="4" style={`fill: ${CORES[i]}`} />{/if}
            {/each}
          {/if}
        </svg>
      {/if}
      <p class="nota-curvas">O número em cada curva é n, o total de NH₃ no cobre.</p>
    </div>

    <div class="bequer">
      <svg viewBox={`0 0 ${BW} ${BH + 20}`} width="100%" role="img" aria-label={revelado ? `Béquer com ${TOTAL} íons de cobre: ${contagem.map((c, i) => `${c} com ${i} NH₃`).join(', ')}.` : 'Béquer escondido até a previsão.'}>
        <path class="vidro" d={`M10 18 L10 ${BH} Q10 ${BH + 14} 24 ${BH + 14} L${BW - 24} ${BH + 14} Q${BW - 10} ${BH + 14} ${BW - 10} ${BH} L${BW - 10} 18`} />
        <line class="nivel" x1="12" x2={BW - 12} y1="32" y2="32" />
        {#if revelado}
          {#each especieDaPosicao as n, k (k)}
            {@const p = posicao(k)}
            <g transform={`translate(${p.cx} ${p.cy})`}>
              {#each Array.from({ length: n }) as _, j}
                {@const q = ligante(n, j)}
                <line class="haste" x1="0" y1="0" x2={q.x} y2={q.y} />
                <circle class="nh3" cx={q.x} cy={q.y} r="2.6" />
              {/each}
              <circle class="cu" r="5" style={`fill: ${CORES[n]}`} />
            </g>
          {/each}
        {:else}
          <text class="escondido" x={BW / 2} y={BH / 2 + 20} text-anchor="middle">?</text>
        {/if}
      </svg>
      <ul class="contagem" aria-label="Fração de cada espécie no cursor">
        {#each alfas as a, i}
          <li class:dominante={revelado && i === dominante}>
            <svg width="22" height="22" viewBox="-11 -11 22 22" aria-hidden="true">
              {#each Array.from({ length: i }) as _, j}
                {@const q = ligante(i, j)}
                <line class="haste" x1="0" y1="0" x2={q.x} y2={q.y} />
                <circle class="nh3" cx={q.x} cy={q.y} r="2.2" />
              {/each}
              <circle class="cu" r="4.2" style={`fill: ${CORES[i]}`} />
            </svg>
            <span class="formula">{formulaCuNH3(i)}</span>
            <span class="mono pct">{revelado ? `${num(a * 100, 0)}%` : '—'}</span>
          </li>
        {/each}
      </ul>
      <p class="mono media">n̄ = {revelado ? num(nBarra, 2) : '—'} NH₃ por Cu</p>
    </div>
  </div>

  <CartaoItem bind:this={cartaoDados} rotulo="Sobre os dados do gráfico" titulo="Sobre os dados">
    <p>K₁…K₅ = {CU_NH3.K.map((k) => cientifico(k)).join('; ')} (Miessler, 5ª ed., p. 385).</p>
    <p>K₆: o livro diz só “{CU_NH3.K6}”; por isso o modelo para em n = 5.</p>
    <p>A Tab. 10.1 (p. 350) traz K₁ = {cientifico(CU_NH3.K1_tab10_1)}, não {cientifico(CU_NH3.K[0])}: são fontes e forças iônicas diferentes. Aqui fica o sistema completo da p. 385.</p>
    <p class="sec">{CONVENCAO}</p>
  </CartaoItem>
</section>

<style>
  .ancora {
    display: grid;
    gap: var(--espaco-3);
    min-width: 0;
  }
  .convencao,
  .tarefa,
  .retorno,
  .nota-curvas,
  .media,
  .valor {
    margin: 0;
  }
  .convencao {
    color: var(--texto-secundario);
    font-size: var(--tamanho-rotulo);
  }
  .retorno {
    min-height: 1.5em; /* reserva o lugar: os controles não pulam (regra 5) */
  }
  .controle {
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
    display: grid;
    justify-items: center;
    text-align: center;
  }
  .sec {
    color: var(--texto-secundario);
    font-size: var(--tamanho-rotulo);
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
  .acoes {
    display: flex;
    flex-wrap: wrap;
    gap: var(--espaco-2);
    min-height: var(--altura-toque);
  }
  .corpo {
    display: grid;
    gap: var(--espaco-4);
    grid-template-columns: minmax(0, 1fr);
  }
  @media (min-width: 760px) {
    .corpo {
      grid-template-columns: minmax(0, 1.6fr) minmax(0, 1fr);
      align-items: start;
    }
  }
  .grafico,
  .bequer {
    min-width: 0;
  }
  svg {
    display: block;
  }
  .grade {
    stroke: var(--borda);
  }
  .eixo {
    stroke: var(--texto-secundario);
  }
  .marca,
  .rot-eixo {
    fill: var(--texto-secundario);
    font-family: var(--fonte-texto);
    font-size: 13px;
  }
  .curva {
    fill: none;
    stroke-width: 2.5;
  }
  .rot-curva {
    font-family: var(--fonte-mono);
    font-size: 14px;
    font-weight: 700;
  }
  .cursor {
    stroke: var(--texto);
    stroke-width: 1.5;
    stroke-dasharray: 3 3;
  }
  .no-cursor {
    stroke: var(--superficie);
    stroke-width: 1.5;
  }
  .escondido {
    fill: var(--texto-secundario);
    font-family: var(--fonte-texto);
    font-size: 14px;
  }
  .nota-curvas {
    color: var(--texto-secundario);
    font-size: var(--tamanho-rotulo);
  }
  .vidro {
    fill: var(--fundo);
    stroke: var(--texto-secundario);
    stroke-width: 2;
  }
  .nivel {
    stroke: var(--borda);
    stroke-width: 2;
  }
  .haste {
    stroke: var(--texto-secundario);
    stroke-width: 1.2;
  }
  .nh3 {
    fill: var(--texto);
  }
  .cu {
    stroke: var(--superficie);
    stroke-width: 1;
  }
  .contagem {
    list-style: none;
    margin: var(--espaco-2) 0 0;
    padding: 0;
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(9.5rem, 1fr));
    gap: var(--espaco-1) var(--espaco-2);
  }
  .contagem li {
    display: grid;
    grid-template-columns: 22px 1fr auto;
    align-items: center;
    gap: var(--espaco-1);
    padding: 2px var(--espaco-1);
    border-radius: var(--raio-sm);
    font-size: var(--tamanho-rotulo);
  }
  .contagem li.dominante {
    background: var(--area-suave);
    outline: var(--borda-fina) solid var(--area);
    font-weight: 700;
  }
  .pct {
    font-size: var(--tamanho-rotulo);
  }
  .media {
    margin-top: var(--espaco-2);
  }
  @media (prefers-reduced-motion: no-preference) {
    .cursor,
    .no-cursor {
      transition: all 120ms ease-out;
    }
  }
</style>

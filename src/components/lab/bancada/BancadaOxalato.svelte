<script lang="ts">
  // ============================================================
  // BancadaOxalato.svelte — bancada 2 do laboratório virtual.
  // K3[Al(C2O4)3]·xH2O e análise permanganométrica. Estado e regras em
  // src/lab/motor/oxalato.svelte.ts; aqui ficam só os controles, o erlenmeyer/bureta
  // (SVG leve), a curva E × V, o zoom molecular (SVG girável) e os resultados.
  // Sem campos de digitar: sliders e botões, tudo pelo teclado.
  // ============================================================
  import { onDestroy } from 'svelte';
  import dados from '../../../data/lab/oxalato-aluminato-bancada.json';
  import { BancadaOxalato, ETAPAS, ORDEM_SINTESE, SIM, TEORICO, TRATAMENTOS, type Modo, type TipoTitulacao } from '../../../lab/motor/oxalato.svelte';
  import { concentracaoKMnO4, curva } from '../../../lab/modelos/permanganometria';
  import { fracaoAguaPrevista, fracaoOxalatoPrevista } from '../../../lab/modelos/formula-hidratacao';
  import { massaMolarSal } from '../../../lab/modelos/oxalato-sintese';

  const b = new BancadaOxalato(2026);
  const fmt = (x: number, c: number) => x.toFixed(c).replace('.', ',').replace('-', '−');
  const modos: { id: Modo; nome: string }[] = [
    { id: 'tutorial', nome: 'Com tutorial' }, { id: 'sozinho', nome: 'Sozinho' },
    { id: 'livre', nome: 'Bancada livre' }, { id: 'demonstracao', nome: 'Demonstração' },
  ];

  // ---------- demonstração ----------
  let relogio: ReturnType<typeof setInterval> | null = null;
  function demonstrar() {
    b.recomecar();
    b.trocarModo('demonstracao');
    const passos = b.roteiroDemonstracao();
    let k = 0;
    const intervalo = window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 250 : 1000;
    relogio = setInterval(() => { if (k >= passos.length || b.modo !== 'demonstracao') return parar(); passos[k++](); }, intervalo);
  }
  function parar() { if (relogio) clearInterval(relogio); relogio = null; }
  function escolherModo(m: Modo) { parar(); if (m === 'demonstracao') return demonstrar(); b.trocarModo(m); }
  onDestroy(parar);

  const atualId = $derived(b.concluido ? '' : b.atual.id);
  const foco = (id: string) => (b.modo === 'tutorial' || b.modo === 'demonstracao') && atualId === id;

  // ---------- balança e titulação ----------
  let tipoSel = $state<TipoTitulacao>('padrao');
  let massaSel = $state(0.125);
  let massaAgua = $state(1.0);
  let previsaoSel = $state(15);
  const faixa = $derived(tipoSel === 'padrao' ? { min: 0.06, max: 0.2, alvo: dados.padronizacao_kmno4.massa_alvo_g } : { min: 0.1, max: 0.3, alvo: dados.analise_amostra.massa_alvo_g });
  function trocarTipo(t: TipoTitulacao) { tipoSel = t; massaSel = t === 'padrao' ? 0.125 : 0.2; }

  // ---------- gráfico E × V ----------
  const G = { L: 320, H: 210, e: 44, d: 10, t: 10, bt: 34, vMax: 40, eMin: -0.8, eMax: 1.6 };
  const gx = (v: number) => G.e + (v / G.vMax) * (G.L - G.e - G.d);
  const gy = (E: number) => G.H - G.bt - ((E - G.eMin) / (G.eMax - G.eMin)) * (G.H - G.t - G.bt);
  const caminho = (pts: { v: number; E: number }[]) => pts.map((p, i) => `${i ? 'L' : 'M'}${gx(p.v).toFixed(1)} ${gy(p.E).toFixed(1)}`).join(' ');
  const pVivo = $derived(b.tit ? { nOxalato_mol: (b.tit.veqVerdadeiro_mL * SIM.c_kmno4_verdadeira_mol_L * 2.5) / 1000, volumeInicial_mL: 38, cKMnO4: SIM.c_kmno4_verdadeira_mol_L, h: 0.84 } : null);
  const caminhoVivo = $derived(pVivo && b.tit ? caminho(curva(pVivo, b.tit.vol_mL, Math.max(2, Math.round(b.tit.vol_mL * 4))).filter((p) => p.v > 0)) : '');
  const caminhoHipotese = $derived(caminho(curva(b.curvaHipotese(), G.vMax, 160).filter((p) => p.v > 0)));
  const mostraHipotese = $derived(b.previsao !== null);

  // ---------- zoom molecular: octaedro com 3 oxalatos (versão leve, SVG) ----------
  let angulo = $state(25);
  let quiral = $state<'Δ' | 'Λ'>('Δ');
  const eixos: Record<string, [number, number, number]> = { '+x': [1, 0, 0], '-x': [-1, 0, 0], '+y': [0, 1, 0], '-y': [0, -1, 0], '+z': [0, 0, 1], '-z': [0, 0, -1] };
  // três quelatos cis; cada eixo ± entra uma vez. Λ = imagem no espelho (x → −x).
  const pares: [string, string][] = [['+x', '+y'], ['-y', '+z'], ['-z', '-x']];
  function projeta(v: [number, number, number]) {
    const a = (angulo * Math.PI) / 180, espelho = quiral === 'Λ' ? -1 : 1;
    const x = espelho * v[0], y = v[1], z = v[2];
    const xr = x * Math.cos(a) + z * Math.sin(a), zr = -x * Math.sin(a) + z * Math.cos(a);
    const tilt = 0.45; // inclinação fixa para ver em perspectiva leve
    return { X: 160 + 85 * xr, Y: 120 - 85 * (y * Math.cos(tilt) - zr * Math.sin(tilt)), prof: zr };
  }
  const oxigenios = $derived(Object.entries(eixos).map(([k, v]) => ({ k, ...projeta(v) })));
  const centro = $derived(projeta([0, 0, 0]));
  const quelatos = $derived(pares.map(([p, q]) => { const A = projeta(eixos[p]), B = projeta(eixos[q]); return { A, B, cx: (A.X + B.X) / 2 + (centro.X - (A.X + B.X) / 2) * -0.35, cy: (A.Y + B.Y) / 2 + (centro.Y - (A.Y + B.Y) / 2) * -0.35 }; }));
  const teclaAngulo = (e: KeyboardEvent) => { if (e.key === 'ArrowLeft') angulo = (angulo + 350) % 360; if (e.key === 'ArrowRight') angulo = (angulo + 10) % 360; };

</script>

<div class="bancada">
  <div class="topo">
    <div class="modos" role="group" aria-label="Modo do experimento">
      {#each modos as m}
        <button type="button" class="botao botao-secundario" aria-pressed={b.modo === m.id} onclick={() => escolherModo(m.id)}>{m.nome}</button>
      {/each}
    </div>
    <p class="mono progresso" aria-live="polite">
      Etapa {Math.min(b.etapa + 1, ETAPAS.length)}/{ETAPAS.length}{#if b.modo === 'sozinho'} · {'★'.repeat(b.estrelas)}{'☆'.repeat(3 - b.estrelas)}{/if}
    </p>
  </div>

  <div class="balao" aria-live="polite">
    {#if b.concluido}
      <p><strong>Experimento concluído.</strong> Compare sua fórmula com a que a literatura registra e releia os resíduos.</p>
    {:else if b.modo === 'tutorial' || b.modo === 'demonstracao' || b.ajudaVisivel}
      <p><strong>{b.atual.titulo}:</strong> {b.atual.instrucao}</p>
    {:else if b.modo === 'sozinho'}
      <p><strong>Objetivo:</strong> sintetizar o sal, padronizar o KMnO₄, achar a fórmula pelos dados e fechar com segurança e resíduos.</p>
      <button type="button" class="botao botao-secundario" onclick={() => b.pedirAjuda()}>Pedir ajuda</button>
    {:else}
      <p><strong>Bancada livre:</strong> tudo liberado, sem roteiro.</p>
    {/if}
  </div>
  {#if b.mensagem}<p class={`msg ${b.mensagem.tipo}`} role="status">{b.mensagem.texto}</p>{/if}

  <p class="legenda aviso-prov">Quantidades e condições são <strong>provisórias</strong> ([PENDENTE_FONTE]): serão trocadas pelas do artigo primário (Bailar e Jones, <em>Inorganic Syntheses</em>, vol. 1, p. 36, a conferir). Na vida real, leia as fichas de segurança <em>antes</em> de começar; a etapa final reúne os links.</p>

  <!-- 1. SÍNTESE -->
  <section class="cartao" class:foco={foco('sintese') || foco('rendimento')} aria-labelledby="t-sin">
    <h3 id="t-sin">1. Síntese e rendimento</h3>
    <p>O Al é anfótero: em base vira [Al(OH)₄]⁻ e solta H₂. O ácido oxálico troca as hidroxilas por três oxalatos bidentados e o etanol diminui a solubilidade do sal.</p>
    <p class="conta mono">{dados.sintese.equacoes.global}</p>
    <ol class="passos">
      {#each dados.sintese.passos as p, i}
        {@const feito = b.passosFeitos.includes(p.id)}
        <li>
          <button type="button" class="mini" aria-pressed={feito} disabled={feito} onclick={() => b.fazerPasso(p.id)}>{feito ? '✓' : `${i + 1}.`} {p.titulo}</button>
          {#if feito}<span class="legenda">{p.texto}</span>{/if}
        </li>
      {/each}
    </ol>
    <p class="mono conta">Al {fmt(TEORICO.nAl * 1000, 1)} mmol · KOH {fmt(TEORICO.nKOH * 1000, 1)} mmol (÷3 = {fmt((TEORICO.nKOH / 3) * 1000, 1)}) · ácido {fmt(TEORICO.nAcido * 1000, 1)} mmol (÷3 = {fmt((TEORICO.nAcido / 3) * 1000, 1)})<br />limitante: {TEORICO.limitante} · teórico (x = 3): {fmt(TEORICO.teorico_g, 3)} g</p>
    <div class="linha-botoes">
      <button type="button" class="botao botao-secundario" disabled={b.passosFeitos.length < ORDEM_SINTESE.length} onclick={() => b.pesarProduto()}>Pesar o produto seco</button>
      {#if b.massaProduto !== null}<span class="mono">{fmt(b.massaProduto, 4)} g · rendimento {fmt(b.rendimentoPct ?? 0, 1)}%</span>{/if}
    </div>
    <p class="legenda">A massa obtida é simulada (rendimento didático, não do artigo).</p>
  </section>

  <!-- 2. TITULAÇÃO -->
  <section class="cartao principal" class:foco={foco('padronizacao') || foco('amostra') || foco('previsao')} aria-labelledby="t-tit">
    <h3 id="t-tit">2. Permanganometria</h3>
    <p class="mono conta">{dados.permanganometria.equacao}</p>
    <p>O MnO₄⁻ é roxo e o Mn²⁺ é incolor: <strong>o próprio reagente é o indicador</strong>. O Mn²⁺ formado catalisa a reação, por isso as primeiras gotas descoram devagar e as seguintes, rápido; a quente (≈ 60 °C) tudo anda melhor.</p>
    <div class="linha-botoes" role="group" aria-label="O que titular">
      <button type="button" class="mini" aria-pressed={tipoSel === 'padrao'} onclick={() => trocarTipo('padrao')}>Padronizar KMnO₄ (Na₂C₂O₄)</button>
      <button type="button" class="mini" aria-pressed={tipoSel === 'amostra'} onclick={() => trocarTipo('amostra')}>Titular o produto</button>
    </div>
    <label class="campo">
      <span>Massa na balança: <span class="mono">{fmt(massaSel, 3)} g</span> (≈ {fmt(faixa.alvo, 3)} g)</span>
      <input type="range" min={faixa.min} max={faixa.max} step="0.001" bind:value={massaSel} aria-valuetext={`${fmt(massaSel, 3)} gramas`} />
    </label>
    <div class="linha-botoes">
      <button type="button" class="botao botao-secundario" onclick={() => b.iniciarTitulacao(tipoSel, massaSel)}>Pesar e dissolver (30 mL água + 8 mL H₂SO₄ 2 mol/L)</button>
      <button type="button" class="botao botao-secundario" disabled={!b.tit} onclick={() => b.aquecer()}>Aquecer a ≈ 60 °C {b.tit?.aquecido ? '✓' : ''}</button>
    </div>
    <div class="linha-botoes" role="group" aria-label="Bureta">
      <button type="button" class="mini" onclick={() => b.adicionar(1)}>+1 mL</button>
      <button type="button" class="mini" onclick={() => b.adicionar(0.1)}>+0,1 mL</button>
      <button type="button" class="mini" onclick={() => b.adicionar(SIM.volume_gota_mL)}>+1 gota</button>
      <button type="button" class="botao botao-principal" disabled={!b.tit} onclick={() => b.anotarPontoFinal()}>Anotar o ponto final</button>
    </div>
    <div class="bancada-leve">
      <svg viewBox="0 0 320 170" role="img" aria-label={b.tit ? `Erlenmeyer com ${fmt(b.tit.vol_mL, 2)} mL de KMnO₄ adicionados; solução ${b.rosa ? 'rosa persistente (ponto final passou)' : 'incolor'}` : 'Erlenmeyer vazio'}>
        <rect x="40" y="8" width="12" height="110" rx="3" class="vidro" />
        <rect x="41.5" y={8 + (b.tit ? (b.tit.vol_mL / 50) * 110 : 0)} width="9" height={b.tit ? 110 - (b.tit.vol_mL / 50) * 110 : 110} fill="rgb(120 40 140)" opacity="0.55" />
        <text class="marca" x="58" y="14">0</text><text class="marca" x="58" y="118">50 mL</text>
        <path d="M130 70 L130 100 L95 150 L215 150 L180 100 L180 70 Z" class="vidro" />
        {#if b.tit}<path d="M123 120 L100 150 L210 150 L187 120 Z" fill={b.rosa ? 'rgb(214 112 160)' : 'transparent'} opacity="0.85" />{/if}
        <text class="marca" x="230" y="100">{b.tit ? `${fmt(b.tit.vol_mL, 2)} mL` : '—'}</text>
        <text class="marca" x="230" y="120">{b.tit ? (b.rosa ? 'rosa persistente' : b.tit.aquecido ? (b.tit.vol_mL < 0.3 ? 'descora devagar' : 'descora rápido (Mn²⁺)') : 'frio') : ''}</text>
      </svg>
    </div>

    <!-- previsão antes de ver -->
    <div class="previsao">
      <h4>Prever antes de ver</h4>
      <label class="campo">
        <span>Meu palpite para o volume do salto (amostra de 0,200 g, K₃[Al(C₂O₄)₃]·3H₂O): <span class="mono">{fmt(previsaoSel, 1)} mL</span></span>
        <input type="range" min="1" max="40" step="0.5" bind:value={previsaoSel} aria-valuetext={`${fmt(previsaoSel, 1)} mililitros`} />
      </label>
      <button type="button" class="botao botao-secundario" disabled={b.cKMnO4 === null} onclick={() => b.registrarPrevisao(previsaoSel)}>Conferir meu palpite</button>
      {#if b.cKMnO4 === null}<span class="legenda">Padronize o KMnO₄ primeiro (3 massas).</span>{/if}
    </div>

    <svg viewBox={`0 0 ${G.L} ${G.H}`} role="img" aria-label={b.tit ? `Curva de titulação E × V até ${fmt(b.tit.vol_mL, 1)} mL` : 'Curva de titulação, ainda sem pontos'}>
      <line class="eixo" x1={G.e} y1={G.H - G.bt} x2={G.L - G.d} y2={G.H - G.bt} />
      <line class="eixo" x1={G.e} y1={G.t} x2={G.e} y2={G.H - G.bt} />
      {#each [0, 10, 20, 30, 40] as t}<text class="marca" x={gx(t)} y={G.H - G.bt + 14} text-anchor="middle">{t}</text>{/each}
      {#each [-0.5, 0, 0.5, 1, 1.5] as t}<text class="marca" x={G.e - 5} y={gy(t) + 4} text-anchor="end">{fmt(t, 1)}</text>{/each}
      <text class="marca" x={(G.L + G.e) / 2} y={G.H - 4} text-anchor="middle">V (KMnO₄) / mL</text>
      <text class="marca" x="4" y="10">E / V</text>
      {#if mostraHipotese}<path d={caminhoHipotese} class="hipotese" fill="none" />{/if}
      {#if caminhoVivo}<path d={caminhoVivo} class="reta" fill="none" />{/if}
    </svg>
    <p class="legenda">Idealização termodinâmica (Nernst; E° do MnO₄⁻/Mn²⁺ do módulo de Redox; E° do CO₂/H₂C₂O₄ [PENDENTE_FONTE]). A curva real é mais arredondada porque a reação é lenta e catalisada pelo Mn²⁺. Tracejado: previsão para a fórmula hipotética.</p>

    <h4>Caderno</h4>
    <table>
      <thead><tr><th>Tipo</th><th>massa (g)</th><th>V (mL)</th><th>resultado</th></tr></thead>
      <tbody>
        {#each b.padroes as r}<tr><td>Na₂C₂O₄</td><td class="mono">{fmt(r.massa_g, 4)}</td><td class="mono">{fmt(r.volume_mL, 2)}</td><td class="mono">c = {fmt(concentracaoKMnO4(r.massa_g, r.volume_mL) * 1000, 2)} mmol/L</td></tr>{/each}
        {#each b.amostras as r}<tr><td>produto</td><td class="mono">{fmt(r.massa_g, 4)}</td><td class="mono">{fmt(r.volume_mL, 2)}</td><td></td></tr>{/each}
      </tbody>
    </table>
    {#if b.padronizadoPorReta}
      <p class="mono">Reta V × massa: R² = {fmt(b.padronizadoPorReta.reta.r2, 4)} · c(KMnO₄) = {fmt(b.padronizadoPorReta.c * 1000, 2)} mmol/L{#if b.padronizado} · replicatas: RSD {fmt(b.padronizado.rsdPct, 2)}%{/if}</p>
      <p class="legenda">Valor verdadeiro da simulação: {fmt(SIM.c_kmno4_verdadeira_mol_L * 1000, 2)} mmol/L (erro de {fmt(b.erroPadronizacaoPct ?? 0, 1)}%).</p>
    {/if}
    {#if b.wOxalatoMedida !== null && b.amostras.length}
      <p class="mono">Oxalato no produto: {fmt(100 * b.wOxalatoMedida, 1)}% em massa (média de {b.amostras.length}).</p>
    {/if}
  </section>

  <!-- 3. ÁGUA DE HIDRATAÇÃO -->
  <section class="cartao" class:foco={foco('agua')} aria-labelledby="t-agua">
    <h3 id="t-agua">3. Água de hidratação (perda de massa)</h3>
    <label class="campo">
      <span>Massa do produto macerado: <span class="mono">{fmt(massaAgua, 3)} g</span></span>
      <input type="range" min="0.9" max="1.1" step="0.001" bind:value={massaAgua} aria-valuetext={`${fmt(massaAgua, 3)} gramas`} />
    </label>
    <div class="linha-botoes">
      <button type="button" class="botao botao-secundario" onclick={() => b.iniciarSecagem(massaAgua)}>Pesar no béquer</button>
      <button type="button" class="botao botao-secundario" disabled={b.m0Agua === null || b.massaConstante} onclick={() => b.aquecerCiclo()}>Estufa (120–140 °C) e pesar</button>
    </div>
    <p class="mono">{#each b.pesagens as m, i}{i ? ' → ' : ''}{fmt(m, 4)}{/each}{#if b.massaConstante} g · <strong>massa constante</strong>{/if}</p>
    {#if b.fAguaMedida !== null}<p class="mono">Perda: {fmt(100 * b.fAguaMedida, 2)}% da massa inicial.</p>{/if}
    <p class="legenda">O sal seco ao ar guarda água na rede; ela sai na estufa, sem decompor o oxalato. A perda é simulada com uma razão didática por ciclo.</p>
  </section>

  <!-- 4. FÓRMULA -->
  <section class="cartao" class:foco={foco('formula')} aria-labelledby="t-for">
    <h3 id="t-for">4. Proponha a fórmula</h3>
    <p>[K<sub>2n−3</sub>][Al(C₂O₄)<sub>n</sub>]·x H₂O: a carga do complexo é 2n − 3 (Al³⁺ e n oxalatos 2−), e os K⁺ a compensam.</p>
    <div class="linha-botoes" role="group" aria-label="Oxalatos por alumínio">
      <span>n = <span class="mono">{b.nOx}</span></span>
      <button type="button" class="mini" aria-label="Menos um oxalato" onclick={() => (b.nOx = Math.max(2, b.nOx - 1))}>−</button>
      <button type="button" class="mini" aria-label="Mais um oxalato" onclick={() => (b.nOx = Math.min(4, b.nOx + 1))}>+</button>
    </div>
    <div class="linha-botoes" role="group" aria-label="Águas de hidratação">
      <span>x = <span class="mono">{b.xAgua}</span></span>
      <button type="button" class="mini" aria-label="Menos uma água" onclick={() => (b.xAgua = Math.max(0, b.xAgua - 1))}>−</button>
      <button type="button" class="mini" aria-label="Mais uma água" onclick={() => (b.xAgua = Math.min(8, b.xAgua + 1))}>+</button>
    </div>
    <p class="mono conta">K{2 * b.nOx - 3}[Al(C₂O₄){b.nOx}]·{b.xAgua}H₂O · M = {fmt(massaMolarSal(b.nOx, b.xAgua), 1)} g/mol<br />previsto: oxalato {fmt(100 * fracaoOxalatoPrevista(b.nOx, b.xAgua), 1)}% · água {fmt(100 * fracaoAguaPrevista(b.nOx, b.xAgua), 1)}%{#if b.wOxalatoMedida !== null && b.fAguaMedida !== null}<br />medido: oxalato {fmt(100 * b.wOxalatoMedida, 1)}% · água {fmt(100 * b.fAguaMedida, 1)}%{/if}</p>
    <button type="button" class="botao botao-principal" onclick={() => b.conferirFormula()}>Conferir com meus dados</button>
    <p class="legenda">Nenhum dado mede o Al: a fórmula é uma hipótese testada contra duas frações mássicas (oxalato e água). O grau de hidratação do artigo está [PENDENTE_FONTE].</p>
  </section>

  <!-- 5. ZOOM MOLECULAR -->
  <section class="cartao" aria-labelledby="t-mol">
    <h3 id="t-mol">5. Zoom molecular: [Al(C₂O₄)₃]³⁻</h3>
    <p>Octaedro com o Al(III) no centro e seis O de três oxalatos bidentados (cada um fecha um anel de 5 membros). Os três anéis formam uma hélice: o íon é quiral, Δ ou Λ, imagens no espelho uma da outra.</p>
    <div class="linha-botoes" role="group" aria-label="Quiralidade">
      <button type="button" class="mini" aria-pressed={quiral === 'Δ'} onclick={() => (quiral = 'Δ')}>Δ</button>
      <button type="button" class="mini" aria-pressed={quiral === 'Λ'} onclick={() => (quiral = 'Λ')}>Λ</button>
    </div>
    <svg viewBox="0 0 320 240" role="img" aria-label={`[Al(C₂O₄)₃]³⁻ ${quiral}: octaedro com três oxalatos bidentados, girado ${angulo} graus`} tabindex="0" onkeydown={teclaAngulo}>
      {#each quelatos as q}<path d={`M${q.A.X} ${q.A.Y} Q${q.cx} ${q.cy} ${q.B.X} ${q.B.Y}`} class="quelato" fill="none" />{/each}
      {#each oxigenios as o}<line x1={centro.X} y1={centro.Y} x2={o.X} y2={o.Y} class="ligacao" />{/each}
      {#each oxigenios as o}<circle cx={o.X} cy={o.Y} r={7 + o.prof * 2} class="oxigenio" />{/each}
      <circle cx={centro.X} cy={centro.Y} r="12" class="aluminio" /><text class="marca" x={centro.X} y={centro.Y + 4} text-anchor="middle">Al</text>
    </svg>
    <label class="campo">
      <span>Girar: <span class="mono">{angulo}°</span></span>
      <input type="range" min="0" max="350" step="10" bind:value={angulo} aria-valuetext={`${angulo} graus`} />
    </label>
    <p class="legenda">Versão leve em SVG (esquemática: os arcos mostram quais O pertencem ao mesmo oxalato). Estrutura cristalina: Chohan e Pritchard, <em>Acta Cryst.</em> C59, m187, 2003. [PENDENTE_FONTE: página de Miessler, cap. 9]</p>
  </section>

  <!-- 6. SEGURANÇA E RESÍDUOS -->
  <section class="cartao" class:foco={foco('seguranca')} aria-labelledby="t-seg">
    <h3 id="t-seg">6. Segurança e tratamento de resíduos (etapa obrigatória)</h3>
    <ul class="fichas">
      {#each dados.reagentes_seguranca.lista as r}
        <li><a href={r.url} target="_blank" rel="noopener">{r.nome}</a> <span class="legenda">(PubChem, seção GHS)</span></li>
      {/each}
    </ul>
    <p class="legenda">A classificação oficial está em cada link; o documento que vale no laboratório é a FISPQ do fornecedor.</p>
    <button type="button" class="botao botao-secundario" disabled={b.fichasLidas} onclick={() => b.lerFichas()}>{b.fichasLidas ? 'Fichas lidas ✓' : 'Li as fichas e vou usar EPI e capela'}</button>
    {#each dados.residuos.itens as r}
      <div class="residuo" role="group" aria-label={`Destino de: ${r.nome}`}>
        <p><strong>{r.nome}</strong></p>
        <div class="linha-botoes">
          {#each TRATAMENTOS as t}
            <button type="button" class="mini" aria-pressed={b.residuos[r.id] === t.id} onclick={() => b.destinar(r.id, t.id)}>{t.nome}</button>
          {/each}
        </div>
      </div>
    {/each}
  </section>

  <button type="button" class="botao botao-secundario recomecar" onclick={() => { parar(); b.recomecar(); }}>Recomeçar o experimento</button>
</div>

<style>
  .bancada { display: grid; gap: var(--espaco-4); }
  .topo { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: var(--espaco-3); }
  .modos, .linha-botoes { display: flex; flex-wrap: wrap; gap: var(--espaco-2); align-items: center; }
  .modos [aria-pressed='true'], .mini[aria-pressed='true'] { outline: var(--contorno-foco) solid var(--destaque); }
  .progresso { margin: 0; }
  .balao { padding: var(--espaco-3); border-radius: var(--raio-md); background: var(--destaque-suave); color: var(--texto); display: grid; gap: var(--espaco-2); justify-items: start; }
  .balao p, .cartao p { margin: 0; }
  .cartao { display: grid; gap: var(--espaco-2); align-content: start; }
  .cartao h3, .cartao h4 { margin: 0; }
  .foco { outline: var(--contorno-foco) solid var(--destaque); outline-offset: var(--contorno-foco); }
  .fichas { list-style: none; margin: 0; padding: 0; display: grid; gap: var(--espaco-1); }
  .passos { margin: 0; padding-left: var(--espaco-4); display: grid; gap: var(--espaco-1); }
  .campo { display: grid; gap: var(--espaco-1); }
  input[type='range'] { padding: 0; border: 0; accent-color: var(--destaque); min-height: var(--altura-toque); }
  .mini { min-height: var(--altura-toque); padding: 0 var(--espaco-3); border: var(--borda-fina) solid var(--borda); border-radius: var(--raio-pilula); background: var(--superficie); color: var(--texto); font: inherit; font-size: var(--tamanho-rotulo); cursor: pointer; }
  .mini:disabled { opacity: 0.7; cursor: default; }
  .msg { margin: 0; padding: var(--espaco-2) var(--espaco-3); border-radius: var(--raio-sm); }
  .msg.erro { background: var(--erro-suave); color: var(--erro); }
  .msg.aviso { background: var(--aviso-suave); color: var(--aviso); }
  .msg.certo { background: var(--destaque-suave); color: var(--destaque-texto); }
  .conta { padding: var(--espaco-2) var(--espaco-3); border-radius: var(--raio-sm); background: var(--fundo); font-size: var(--tamanho-rotulo); }
  .previsao { display: grid; gap: var(--espaco-2); padding: var(--espaco-3); border-radius: var(--raio-md); background: var(--fundo); }
  .residuo { display: grid; gap: var(--espaco-1); padding-top: var(--espaco-2); border-top: var(--borda-fina) solid var(--borda); }
  table { border-collapse: collapse; width: 100%; }
  th, td { text-align: left; padding: var(--espaco-1) var(--espaco-2); border-bottom: var(--borda-fina) solid var(--borda); }
  svg { width: 100%; height: auto; max-width: 480px; }
  .eixo { stroke: var(--texto-secundario); stroke-width: 1.5; }
  .marca { fill: var(--texto-secundario); font-family: var(--fonte-mono); font-size: var(--tamanho-legenda); }
  .reta { stroke: var(--destaque); stroke-width: 2; }
  .hipotese { stroke: var(--texto-secundario); stroke-width: 1.5; stroke-dasharray: 5 4; }
  .vidro { fill: none; stroke: var(--texto); stroke-width: 2; }
  .quelato { stroke: var(--destaque); stroke-width: 3; }
  .ligacao { stroke: var(--texto-secundario); stroke-width: 1.5; }
  .oxigenio { fill: var(--superficie); stroke: var(--texto); stroke-width: 2; }
  .aluminio { fill: var(--destaque-suave); stroke: var(--texto); stroke-width: 2; }
  .aviso-prov { margin: 0; }
  .recomecar { justify-self: start; }
</style>

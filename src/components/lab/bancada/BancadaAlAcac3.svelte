<script lang="ts">
  // ============================================================
  // BancadaAlAcac3.svelte — bancada I-1 do laboratório virtual: [Al(acac)3].
  // Estado e regras em src/lab/motor/al-acac.svelte.ts; aqui ficam só os controles, os gráficos
  // em SVG (pH × V, fração × pH), o zoom molecular (AlO6, três quelatos, D3) e a comparação d⁰ × d⁶.
  // Sem campos de digitar: sliders e botões, tudo pelo teclado.
  // ============================================================
  import { onDestroy } from 'svelte';
  import dados from '../../../data/lab/al-acac3-bancada.json';
  import {
    BancadaAlAcac, ETAPAS, ORDEM_SINTESE, C_NH3, PARAMS, PH_99, RESIDUOS_EXIGIDOS, SIM, TEORICO, TRATAMENTOS, V_EQ_mL, V0_mL,
    type Modo, type Previsao,
  } from '../../../lab/motor/al-acac.svelte';
  import { alfaAcac } from '../../../lab/modelos/al-acac-equilibrio';
  import { COMPARACAO } from '../../../lab/modelos/al-acac-comparacao';

  const b = new BancadaAlAcac(2026);
  const fmt = (x: number, c: number) => x.toFixed(c).replace('.', ',').replace('-', '−');
  const modos: { id: Modo; nome: string }[] = [
    { id: 'tutorial', nome: 'Com tutorial' }, { id: 'sozinho', nome: 'Sozinho' },
    { id: 'livre', nome: 'Bancada livre' }, { id: 'demonstracao', nome: 'Demonstração' },
  ];
  const opcoesPrevisao: { id: Previsao; nome: string }[] = [
    { id: 'sobe', nome: 'O pH sobe' }, { id: 'cai', nome: 'O pH cai' }, { id: 'igual', nome: 'O pH fica igual' },
  ];

  // ---------- demonstração ----------
  let relogio: ReturnType<typeof setInterval> | null = null;
  function demonstrar() {
    b.recomecar();
    b.trocarModo('demonstracao');
    const passos = b.roteiroDemonstracao();
    let k = 0;
    const intervalo = window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 120 : 450;
    relogio = setInterval(() => { if (k >= passos.length || b.modo !== 'demonstracao') return parar(); passos[k++](); }, intervalo);
  }
  function parar() { if (relogio) clearInterval(relogio); relogio = null; }
  function escolherModo(m: Modo) { parar(); if (m === 'demonstracao') return demonstrar(); b.trocarModo(m); }
  onDestroy(parar);

  const atualId = $derived(b.concluido ? '' : b.atual.id);
  const foco = (id: string) => (b.modo === 'tutorial' || b.modo === 'demonstracao') && atualId === id;

  // ---------- gráfico pH × V (pontos anotados no papel indicador) ----------
  const G = { L: 320, H: 200, e: 40, d: 10, t: 10, bt: 32, vMax: 16, pMax: 14 };
  const gx = (v: number) => G.e + (v / G.vMax) * (G.L - G.e - G.d);
  const gy = (p: number) => G.H - G.bt - (p / G.pMax) * (G.H - G.t - G.bt);
  const caminhoPh = $derived(b.pontos.map((p, i) => `${i ? 'L' : 'M'}${gx(p.v).toFixed(1)} ${gy(p.pH).toFixed(1)}`).join(' '));

  // ---------- gráfico fração × pH ----------
  let phSel = $state(5);
  const F = { L: 320, H: 190, e: 40, d: 10, t: 10, bt: 32 };
  const fx = (pH: number) => F.e + (pH / 12) * (F.L - F.e - F.d);
  const fy = (f: number) => F.H - F.bt - f * (F.H - F.t - F.bt);
  const phs = Array.from({ length: 121 }, (_, i) => i / 10);
  const caminhoComplexo = phs.map((p, i) => `${i ? 'L' : 'M'}${fx(p).toFixed(1)} ${fy(b.fracaoEmPh(p)).toFixed(1)}`).join(' ');
  const caminhoAlfa = phs.map((p, i) => `${i ? 'L' : 'M'}${fx(p).toFixed(1)} ${fy(alfaAcac(p, PARAMS.pKa)).toFixed(1)}`).join(' ');
  const fracaoSel = $derived(b.fracaoEmPh(phSel));

  // ---------- zoom molecular: octaedro AlO6 com 3 acac⁻ (SVG) ----------
  let angulo = $state(25);
  let quiral = $state<'Δ' | 'Λ'>('Δ');
  let mostrarEixos = $state(false);
  const eixos: Record<string, [number, number, number]> = { '+x': [1, 0, 0], '-x': [-1, 0, 0], '+y': [0, 1, 0], '-y': [0, -1, 0], '+z': [0, 0, 1], '-z': [0, 0, -1] };
  // três quelatos cis; cada eixo ± entra uma vez. C3 do arranjo: (1,−1,−1); C2: pelo meio de cada quelato.
  const pares: [string, string][] = [['+x', '+y'], ['-y', '+z'], ['-z', '-x']];
  const eixoC3: [number, number, number] = [1, -1, -1];
  const eixosC2: [number, number, number][] = [[1, 1, 0], [0, -1, 1], [-1, 0, -1]];
  function projeta(v: [number, number, number]) {
    const a = (angulo * Math.PI) / 180, espelho = quiral === 'Λ' ? -1 : 1;
    const x = espelho * v[0], y = v[1], z = v[2];
    const xr = x * Math.cos(a) + z * Math.sin(a), zr = -x * Math.sin(a) + z * Math.cos(a);
    const tilt = 0.45;
    return { X: 160 + 80 * xr, Y: 120 - 80 * (y * Math.cos(tilt) - zr * Math.sin(tilt)), prof: zr };
  }
  const oxigenios = $derived(Object.entries(eixos).map(([k, v]) => ({ k, ...projeta(v) })));
  const centro = $derived(projeta([0, 0, 0]));
  // anel de 6 membros: O–C–CH–C–O fechando no Al; a ponte (C–CH–C) é desenhada como arco afastado do centro
  const quelatos = $derived(pares.map(([p, q]) => {
    const A = projeta(eixos[p]), B = projeta(eixos[q]);
    const mx = (A.X + B.X) / 2, my = (A.Y + B.Y) / 2;
    return { A, B, cx: mx + (mx - centro.X) * 0.9, cy: my + (my - centro.Y) * 0.9 };
  }));
  const linhaEixo = (v: [number, number, number]) => { const a = projeta(v), c = projeta([-v[0], -v[1], -v[2]]); return { x1: a.X, y1: a.Y, x2: c.X, y2: c.Y }; };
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
      <p><strong>Experimento concluído.</strong> Compare o seu rendimento com o do artigo e releia os resíduos.</p>
    {:else if b.modo === 'tutorial' || b.modo === 'demonstracao' || b.ajudaVisivel}
      <p><strong>{b.atual.titulo}:</strong> {b.atual.instrucao}</p>
    {:else if b.modo === 'sozinho'}
      <p><strong>Objetivo:</strong> sintetizar o [Al(acac)₃], achar o salto de pH, calcular o rendimento, entender o efeito do pH e fechar com segurança e resíduos.</p>
      <button type="button" class="botao botao-secundario" onclick={() => b.pedirAjuda()}>Pedir ajuda</button>
    {:else}
      <p><strong>Bancada livre:</strong> tudo liberado, sem roteiro; a recristalização opcional aparece aqui.</p>
    {/if}
  </div>
  {#if b.mensagem}<p class={`msg ${b.mensagem.tipo}`} role="status">{b.mensagem.texto}</p>{/if}

  <p class="legenda">Quantidades e condições são <strong>provisórias</strong> ([PENDENTE_FONTE]): serão trocadas pelas do artigo primário (Boita e Jones, <em>Inorganic Syntheses</em>, vol. 2, p. 25, a conferir). As constantes do equilíbrio (pKa do Hacac, constante de formação) também estão pendentes: a simulação usa valores didáticos. Na vida real, leia as fichas de segurança <em>antes</em> de começar.</p>

  <!-- 1. PREVISÃO -->
  <section class="cartao" class:foco={foco('previsao')} aria-labelledby="t-prev">
    <h3 id="t-prev">1. Prever antes de ver</h3>
    <p>O Hacac é um ácido fraco e o complexo se forma quando ele perde o próton: Al³⁺ + 3 Hacac ⇌ [Al(acac)₃] + 3 H⁺. Se eu só misturar o sal de Al com o Hacac, <strong>sem base</strong>, o que acontece com o pH?</p>
    <div class="linha-botoes" role="group" aria-label="Previsão do pH sem base">
      {#each opcoesPrevisao as o}
        <button type="button" class="mini" aria-pressed={b.previsao === o.id} onclick={() => b.prever(o.id)}>{o.nome}</button>
      {/each}
    </div>
  </section>

  <!-- 2. SÍNTESE -->
  <section class="cartao principal" class:foco={foco('sintese') || foco('salto')} aria-labelledby="t-sin">
    <h3 id="t-sin">2. Síntese: precipitar o complexo neutro</h3>
    <p>O [Al(acac)₃] é neutro e pouco solúvel em água: ao subir o pH ele se forma e precipita. Os cálculos do roteiro:</p>
    <p class="conta mono">{dados.sintese.equacoes.global}<br />Al {fmt(TEORICO.nAl * 1000, 2)} mmol · Hacac {fmt(TEORICO.nHacac * 1000, 2)} mmol (÷3 = {fmt((TEORICO.nHacac / 3) * 1000, 2)})<br />limitante: {TEORICO.limitante} · teórico: {fmt(TEORICO.teorico_g, 3)} g</p>
    <ol class="passos">
      {#each dados.sintese.passos as p, i}
        {@const feito = b.passosFeitos.includes(p.id)}
        <li>
          <button type="button" class="mini" aria-pressed={feito} disabled={feito} onclick={() => b.fazerPasso(p.id)}>{feito ? '✓' : `${i + 1}.`} {p.titulo}</button>
          {#if feito}<span class="legenda">{p.texto}</span>{/if}
        </li>
      {/each}
    </ol>

    <h4>Gotejar a amônia ({fmt(C_NH3, 1)} mol/L) e ler o papel indicador</h4>
    <div class="linha-botoes" role="group" aria-label="Bureta de amônia">
      <button type="button" class="mini" onclick={() => b.adicionarBase(1)}>+1 mL</button>
      <button type="button" class="mini" onclick={() => b.adicionarBase(0.5)}>+0,5 mL</button>
      <button type="button" class="mini" onclick={() => b.adicionarBase(0.1)}>+0,1 mL</button>
      <button type="button" class="mini" onclick={() => b.adicionarBase(SIM.volume_gota_mL)}>+1 gota</button>
      <button type="button" class="mini" disabled={b.passosFeitos.includes('base')} onclick={() => b.refazerBase()}>Refazer a adição</button>
    </div>
    <p class="mono">Adicionado: {fmt(b.vBase, 2)} mL · papel indicador: pH ≈ {fmt(b.phLido, 1)}</p>
    <svg viewBox={`0 0 ${G.L} ${G.H}`} role="img" aria-label={`Gráfico do pH lido no papel × volume de amônia, ${b.pontos.length} pontos; último ponto pH ${fmt(b.phLido, 1)} em ${fmt(b.vBase, 2)} mL`}>
      <line class="eixo" x1={G.e} y1={G.H - G.bt} x2={G.L - G.d} y2={G.H - G.bt} />
      <line class="eixo" x1={G.e} y1={G.t} x2={G.e} y2={G.H - G.bt} />
      <rect x={G.e} y={gy(8)} width={G.L - G.e - G.d} height={gy(7) - gy(8)} class="faixa" />
      {#each [0, 4, 8, 12, 16] as t}<text class="marca" x={gx(t)} y={G.H - G.bt + 14} text-anchor="middle">{t}</text>{/each}
      {#each [0, 4, 7, 10, 14] as t}<text class="marca" x={G.e - 5} y={gy(t) + 4} text-anchor="end">{t}</text>{/each}
      <text class="marca" x={(G.L + G.e) / 2} y={G.H - 4} text-anchor="middle">V (NH₃) / mL</text>
      <text class="marca" x="4" y="10">pH</text>
      <path d={caminhoPh} class="reta" fill="none" />
      {#each b.pontos as p}<circle cx={gx(p.v)} cy={gy(p.pH)} r="2.5" class="ponto" />{/each}
    </svg>
    <p class="legenda">A faixa sombreada marca pH 7 a 8 (alvo do roteiro). O papel lê em passos de 0,5. Perto do salto, vá em gotas.</p>
    <div class="linha-botoes">
      <button type="button" class="botao botao-secundario" onclick={() => b.analisarSalto()}>Achar o volume do salto</button>
      {#if b.saltoMedido !== null}<span class="mono">salto ≈ {fmt(b.saltoMedido, 2)} mL · esperado {fmt(V_EQ_mL, 2)} mL</span>{/if}
    </div>
    <p class="legenda">Conta do esperado: cada Al libera 3 H⁺, então n(NH₃) = 3 · n(Al). Mistura inicial de {fmt(V0_mL, 1)} mL.</p>
  </section>

  <!-- 3. RENDIMENTO -->
  <section class="cartao" class:foco={foco('rendimento')} aria-labelledby="t-rend">
    <h3 id="t-rend">3. Rendimento</h3>
    <div class="linha-botoes">
      <button type="button" class="botao botao-secundario" disabled={b.passosFeitos.length < ORDEM_SINTESE.length} onclick={() => b.pesarProduto()}>Pesar o produto seco</button>
      {#if b.massaProduto !== null}<span class="mono">{fmt(b.massaProduto, 4)} g · rendimento {fmt(b.rendimentoPct ?? 0, 1)}%</span>{/if}
    </div>
    <p class="legenda">A massa obtida é simulada (rendimento didático, não do artigo). Teste de pureza (provisório, [PENDENTE_FONTE]): uma alíquota deve dissolver por inteiro num solvente orgânico apolar.</p>
    {#if b.modo === 'livre'}
      <div class="previsao">
        <h4>Recristalização (opcional)</h4>
        <p>Dissolver o sólido a quente e deixá-lo cristalizar de novo tira impurezas que ficam na água-mãe, ao custo de perder um pouco de produto. O solvente do artigo está [PENDENTE_FONTE]; a recuperação usada aqui é didática.</p>
        <button type="button" class="botao botao-secundario" onclick={() => b.recristalizarProduto()}>Recristalizar</button>
        {#if b.massaRecristalizada !== null}<p class="mono">Massa após recristalizar: {fmt(b.massaRecristalizada, 3)} g</p>{/if}
      </div>
    {/if}
  </section>

  <!-- 4. pH E FORMAÇÃO DO COMPLEXO -->
  <section class="cartao" class:foco={foco('ph')} aria-labelledby="t-eq">
    <h3 id="t-eq">4. Por que o pH decide</h3>
    <p>Só o acac⁻ (a base conjugada do Hacac) se liga ao Al. Em pH baixo quase todo o ligante está como Hacac; em pH alto, como acac⁻. O complexo neutro se forma quando há acac⁻ suficiente.</p>
    <label class="campo">
      <span>pH: <span class="mono">{fmt(phSel, 1)}</span> · acac⁻ <span class="mono">{fmt(100 * alfaAcac(phSel, PARAMS.pKa), 2)}%</span> do ligante livre · Al como [Al(acac)₃] <span class="mono">{fmt(100 * fracaoSel, 1)}%</span></span>
      <input type="range" min="0" max="12" step="0.1" bind:value={phSel} aria-valuetext={`pH ${fmt(phSel, 1)}; ${fmt(100 * fracaoSel, 1)} por cento do alumínio como complexo`} />
    </label>
    <svg viewBox={`0 0 ${F.L} ${F.H}`} role="img" aria-label={`Fração do alumínio como complexo neutro em função do pH; em pH ${fmt(phSel, 1)} é ${fmt(100 * fracaoSel, 1)} por cento`}>
      <line class="eixo" x1={F.e} y1={F.H - F.bt} x2={F.L - F.d} y2={F.H - F.bt} />
      <line class="eixo" x1={F.e} y1={F.t} x2={F.e} y2={F.H - F.bt} />
      {#each [0, 3, 6, 9, 12] as t}<text class="marca" x={fx(t)} y={F.H - F.bt + 14} text-anchor="middle">{t}</text>{/each}
      {#each [0, 0.5, 1] as t}<text class="marca" x={F.e - 5} y={fy(t) + 4} text-anchor="end">{fmt(t, 1)}</text>{/each}
      <text class="marca" x={(F.L + F.e) / 2} y={F.H - 4} text-anchor="middle">pH</text>
      <path d={caminhoAlfa} class="hipotese" fill="none" />
      <path d={caminhoComplexo} class="reta" fill="none" />
      <line class="eixo" x1={fx(phSel)} y1={F.t} x2={fx(phSel)} y2={F.H - F.bt} stroke-dasharray="3 3" />
      <circle cx={fx(phSel)} cy={fy(fracaoSel)} r="4" class="ponto" />
    </svg>
    <p class="legenda">Linha cheia: fração do Al como [Al(acac)₃]. Tracejada: fração do ligante como acac⁻ (só depende do pKa). Modelo simplificado: ignora hidrólise do Al³⁺ e complexos com 1 e 2 acac; pKa do Hacac e constante de formação [PENDENTE_FONTE], valores didáticos.</p>
    <button type="button" class="botao botao-secundario" onclick={() => b.marcarPh(phSel)}>Este é o menor pH com 99% de complexo</button>
    {#if b.phOk}<p class="mono">Resposta do modelo: pH ≈ {fmt(PH_99, 1)}</p>{/if}
  </section>

  <!-- 5. COMPARAÇÃO -->
  <section class="cartao" class:foco={foco('comparacao')} aria-labelledby="t-comp">
    <h3 id="t-comp">5. Mesmo ligante, outro metal: d⁰ × d⁶</h3>
    <table>
      <caption class="legenda">Octaedros com três acac⁻. EECC em unidades de Δo (sem energia de emparelhamento).</caption>
      <thead><tr><th>Complexo</th><th>Elétrons d</th><th>Spin</th><th>EECC</th><th>Elétrons desemparelhados</th><th>Cor</th><th>M (g/mol)</th></tr></thead>
      <tbody>
        {#each COMPARACAO as c}
          <tr><td class="mono">{c.formula}</td><td class="mono">d{c.nd}</td><td>{c.nd === 0 ? '—' : c.baixoSpin ? 'baixo' : 'alto'}</td><td class="mono">{fmt(c.eecc_Do, 1)} Δo</td><td class="mono">{c.desemparelhados}</td><td>{c.cor}</td><td class="mono">{fmt(c.massaMolar, 2)}</td></tr>
        {/each}
      </tbody>
    </table>
    <p>Qual dos dois complexos ganha energia de estabilização do campo cristalino?</p>
    <div class="linha-botoes" role="group" aria-label="Resposta da comparação">
      {#each COMPARACAO as c}
        <button type="button" class="mini" aria-pressed={b.respostaComp === c.id} onclick={() => b.responder(c.id)}>{c.formula}</button>
      {/each}
    </div>
    <p class="legenda">Dados do cobalto: bancada 1 (síntese, rendimento de literatura 95% e cor). Regra de spin e EECC: Miessler, Fischer e Tarr, cap. 10 [PENDENTE_FONTE: página impressa]. O Al(III) é um ácido duro e o O do acac⁻ uma base dura: a ligação é sobretudo eletrostática, sem contribuição de campo cristalino.</p>
  </section>

  <!-- 6. ZOOM MOLECULAR -->
  <section class="cartao" aria-labelledby="t-mol">
    <h3 id="t-mol">6. Zoom molecular: [Al(acac)₃]</h3>
    <p>O Al(III) fica no centro de um octaedro de seis O. Cada acac⁻ liga por dois O e fecha um anel de seis membros (quelato). Os três anéis formam uma hélice: o complexo tem simetria D₃, é quiral (Δ ou Λ) e o par de enantiômeros cristaliza junto.</p>
    <div class="linha-botoes" role="group" aria-label="Quiralidade e eixos">
      <button type="button" class="mini" aria-pressed={quiral === 'Δ'} onclick={() => (quiral = 'Δ')}>Δ</button>
      <button type="button" class="mini" aria-pressed={quiral === 'Λ'} onclick={() => (quiral = 'Λ')}>Λ</button>
      <button type="button" class="mini" aria-pressed={mostrarEixos} onclick={() => (mostrarEixos = !mostrarEixos)}>Eixos de simetria D₃</button>
    </div>
    <svg viewBox="0 0 320 250" role="img" aria-label={`[Al(acac)₃] ${quiral}: octaedro AlO₆ com três acetilacetonatos bidentados, girado ${angulo} graus${mostrarEixos ? '; eixo C3 e três eixos C2 visíveis' : ''}`} tabindex="0" onkeydown={teclaAngulo}>
      {#each quelatos as q}<path d={`M${q.A.X} ${q.A.Y} Q${q.cx} ${q.cy} ${q.B.X} ${q.B.Y}`} class="quelato" fill="none" />{/each}
      {#if mostrarEixos}
        <line {...linhaEixo(eixoC3)} class="c3" />
        {#each eixosC2 as e}<line {...linhaEixo(e)} class="c2" />{/each}
        <text class="marca" x="8" y="240">traço cheio: C₃ · tracejado: três C₂</text>
      {/if}
      {#each oxigenios as o}<line x1={centro.X} y1={centro.Y} x2={o.X} y2={o.Y} class="ligacao" />{/each}
      {#each oxigenios as o}<circle cx={o.X} cy={o.Y} r={7 + o.prof * 2} class="oxigenio" />{/each}
      <circle cx={centro.X} cy={centro.Y} r="12" class="aluminio" /><text class="marca" x={centro.X} y={centro.Y + 4} text-anchor="middle">Al</text>
    </svg>
    <label class="campo">
      <span>Girar: <span class="mono">{angulo}°</span></span>
      <input type="range" min="0" max="350" step="10" bind:value={angulo} aria-valuetext={`${angulo} graus`} />
    </label>
    <p class="legenda">Versão leve em SVG (esquemática: cada arco é a ponte C–CH–C de um acac⁻ entre dois O). Geometria e simetria D₃: Miessler, Fischer e Tarr, cap. 4 e 9 [PENDENTE_FONTE: página impressa]. As setas do teclado ← → também giram.</p>
  </section>

  <!-- 7. SEGURANÇA E RESÍDUOS -->
  <section class="cartao" class:foco={foco('seguranca')} aria-labelledby="t-seg">
    <h3 id="t-seg">7. Segurança e tratamento de resíduos (etapa obrigatória)</h3>
    <ul class="fichas">
      {#each dados.reagentes_seguranca.lista as r}
        <li><a href={r.url} target="_blank" rel="noopener">{r.nome}</a> <span class="legenda">(PubChem, seção GHS{typeof r.cid === 'number' ? `, CID ${r.cid}` : ''})</span></li>
      {/each}
    </ul>
    <p class="legenda">A classificação oficial está em cada link (alguns por busca de nome; o CID está [PENDENTE_FONTE]); o documento que vale no laboratório é a FISPQ do fornecedor.</p>
    <button type="button" class="botao botao-secundario" disabled={b.fichasLidas} onclick={() => b.lerFichas()}>{b.fichasLidas ? 'Fichas lidas ✓' : 'Li as fichas e vou usar EPI e capela'}</button>
    {#each (b.modo === 'livre' ? dados.residuos.itens : RESIDUOS_EXIGIDOS) as r}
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
  .ponto { fill: var(--destaque); }
  .faixa { fill: var(--destaque-suave); opacity: 0.7; }
  .hipotese { stroke: var(--texto-secundario); stroke-width: 1.5; stroke-dasharray: 5 4; }
  .quelato { stroke: var(--destaque); stroke-width: 3; }
  .ligacao { stroke: var(--texto-secundario); stroke-width: 1.5; }
  .oxigenio { fill: var(--superficie); stroke: var(--texto); stroke-width: 2; }
  .aluminio { fill: var(--destaque-suave); stroke: var(--texto); stroke-width: 2; }
  .c3 { stroke: var(--texto); stroke-width: 2; }
  .c2 { stroke: var(--texto-secundario); stroke-width: 1.5; stroke-dasharray: 4 3; }
  .recomecar { justify-self: start; }
</style>

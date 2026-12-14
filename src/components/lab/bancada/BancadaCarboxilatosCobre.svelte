<script lang="ts">
  // ============================================================
  // BancadaCarboxilatosCobre.svelte — bancada I-3 do laboratório virtual.
  // Citrato de cobre(II): síntese, água de hidratação e gravimetria de Cu como CuO.
  // Estado e regras em src/lab/motor/cobre.svelte.ts; aqui ficam controles, gráfico da reta
  // m(CuO) × m(amostra), zoom molecular (SVG girável) e segurança/resíduos.
  // Sem campos de digitar: sliders e botões, tudo pelo teclado.
  // ============================================================
  import { onDestroy } from 'svelte';
  import dados from '../../../data/lab/carboxilatos-cobre-bancada.json';
  import { BancadaCobre, ETAPAS, ORDEM_SINTESE, TRATAMENTOS, V_NAOH_mL, type Modo } from '../../../lab/motor/cobre.svelte';
  import { MM, fatorGravimetrico, fracaoAguaPrevista, fracaoCuPrevista, massaMolarCitrato, volumeNaOH_mL } from '../../../lab/modelos/cobre-carboxilato';

  const b = new BancadaCobre(2026);
  const fmt = (x: number, c: number) => x.toFixed(c).replace('.', ',').replace('-', '−');
  const modos: { id: Modo; nome: string }[] = [
    { id: 'tutorial', nome: 'Com tutorial' }, { id: 'sozinho', nome: 'Sozinho' },
    { id: 'livre', nome: 'Bancada livre' }, { id: 'demonstracao', nome: 'Demonstração' },
  ];
  void V_NAOH_mL;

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

  // ---------- controles ----------
  let previsaoBase = $state(10);
  let massaAgua = $state(1.0);
  let massaCal = $state(1.0);
  const mAcido = dados.sintese.reagentes[0].massa_g;
  const cBase = dados.sintese.reagentes[1].c_mol_L;

  // ---------- gráfico m(CuO) × m(amostra) ----------
  const G = { L: 320, H: 220, e: 46, d: 12, t: 12, bt: 36, xMax: 1.4, yMax: 0.8 };
  const gx = (v: number) => G.e + (v / G.xMax) * (G.L - G.e - G.d);
  const gy = (v: number) => G.H - G.bt - (v / G.yMax) * (G.H - G.t - G.bt);
  const retaLinha = $derived(b.gravimetria ? { x1: gx(0), y1: gy(b.gravimetria.reta.intercepto), x2: gx(G.xMax), y2: gy(b.gravimetria.reta.inclinacao * G.xMax + b.gravimetria.reta.intercepto) } : null);

  // ---------- zoom molecular ----------
  type V3 = [number, number, number];
  let angulo = $state(30);
  let vista = $state<'monomero' | 'dimero'>('monomero');
  function projeta(v: V3) {
    const a = (angulo * Math.PI) / 180, tilt = 0.45;
    const xr = v[0] * Math.cos(a) + v[2] * Math.sin(a), zr = -v[0] * Math.sin(a) + v[2] * Math.cos(a);
    return { X: 160 + 80 * xr, Y: 120 - 80 * (v[1] * Math.cos(tilt) - zr * Math.sin(tilt)), prof: zr };
  }
  interface Atomo { id: string; el: 'Cu' | 'O' | 'C'; p: V3; rot?: string }
  interface Lig { a: string; b: string; tipo: 'curta' | 'longa' | 'cc' | 'cova' }
  const mono: { at: Atomo[]; lig: Lig[] } = {
    at: [
      { id: 'cu', el: 'Cu', p: [0, 0, 0] },
      { id: 'o1', el: 'O', p: [0.8, 0, 0], rot: 'O carboxilato (κO)' }, { id: 'o2', el: 'O', p: [-0.8, 0, 0], rot: 'H₂O' },
      { id: 'o3', el: 'O', p: [0, 0, 0.8], rot: 'H₂O' }, { id: 'o4', el: 'O', p: [0, 0, -0.8], rot: 'H₂O' },
      { id: 'o5', el: 'O', p: [0, 1.25, 0], rot: 'H₂O' }, { id: 'o6', el: 'O', p: [0, -1.25, 0], rot: 'H₂O' },
      { id: 'c', el: 'C', p: [1.4, 0.15, 0] }, { id: 'ol', el: 'O', p: [1.85, 0.5, 0], rot: 'O livre' },
    ],
    lig: [
      { a: 'cu', b: 'o1', tipo: 'curta' }, { a: 'cu', b: 'o2', tipo: 'curta' }, { a: 'cu', b: 'o3', tipo: 'curta' }, { a: 'cu', b: 'o4', tipo: 'curta' },
      { a: 'cu', b: 'o5', tipo: 'longa' }, { a: 'cu', b: 'o6', tipo: 'longa' }, { a: 'o1', b: 'c', tipo: 'cova' }, { a: 'c', b: 'ol', tipo: 'cova' },
    ],
  };
  const dimero = (() => {
    const at: Atomo[] = [{ id: 'cuA', el: 'Cu', p: [0, 0.45, 0] }, { id: 'cuB', el: 'Cu', p: [0, -0.45, 0] }, { id: 'wA', el: 'O', p: [0, 1.5, 0], rot: 'H₂O axial' }, { id: 'wB', el: 'O', p: [0, -1.5, 0], rot: 'H₂O axial' }];
    const lig: Lig[] = [{ a: 'cuA', b: 'cuB', tipo: 'cc' }, { a: 'cuA', b: 'wA', tipo: 'longa' }, { a: 'cuB', b: 'wB', tipo: 'longa' }];
    for (let k = 0; k < 4; k++) {
      const t = Math.PI / 4 + (k * Math.PI) / 2, r = 1.05, x = r * Math.cos(t), z = r * Math.sin(t);
      at.push({ id: `oa${k}`, el: 'O', p: [x, 0.7, z] }, { id: `ob${k}`, el: 'O', p: [x, -0.7, z] }, { id: `c${k}`, el: 'C', p: [x * 1.45, 0, z * 1.45] });
      lig.push({ a: 'cuA', b: `oa${k}`, tipo: 'curta' }, { a: 'cuB', b: `ob${k}`, tipo: 'curta' }, { a: `oa${k}`, b: `c${k}`, tipo: 'cova' }, { a: `ob${k}`, b: `c${k}`, tipo: 'cova' });
    }
    return { at, lig };
  })();
  const cena = $derived(vista === 'monomero' ? mono : dimero);
  const pontos = $derived(Object.fromEntries(cena.at.map((a) => [a.id, projeta(a.p)])));
  const ordem = $derived([...cena.at].sort((x, y) => pontos[x.id].prof - pontos[y.id].prof));
  const raio = { Cu: 13, O: 7, C: 5 };
  const descMol = $derived(vista === 'monomero'
    ? `Cu²⁺ com seis O: quatro ligações curtas no plano (uma de carboxilato κO, três de água) e duas longas, tracejadas, no eixo; girado ${angulo} graus`
    : `Dímero de acetato: dois Cu ligados por quatro acetatos em ponte μ, uma água axial em cada Cu; girado ${angulo} graus`);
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
      <p><strong>Experimento concluído.</strong> Compare sua fórmula com a que o artigo registra e releia os resíduos.</p>
    {:else if b.modo === 'tutorial' || b.modo === 'demonstracao' || b.ajudaVisivel}
      <p><strong>{b.atual.titulo}:</strong> {b.atual.instrucao}</p>
    {:else if b.modo === 'sozinho'}
      <p><strong>Objetivo:</strong> sintetizar o carboxilato, achar a fórmula pela água e pelo cobre (como CuO) e fechar com segurança e resíduos.</p>
      <button type="button" class="botao botao-secundario" onclick={() => b.pedirAjuda()}>Pedir ajuda</button>
    {:else}
      <p><strong>Bancada livre:</strong> tudo liberado, sem roteiro.</p>
    {/if}
  </div>
  {#if b.mensagem}<p class={`msg ${b.mensagem.tipo}`} role="status">{b.mensagem.texto}</p>{/if}

  <p class="legenda">Quantidades e condições são <strong>provisórias</strong> ([PENDENTE_FONTE]): serão trocadas pelas do artigo primário (Yoder et al., <em>J. Chem. Educ.</em> 1995, 72, 268, a conferir). A fórmula escondida do produto e o grau de hidratação são escolhas didáticas da simulação, não dados da literatura. Leia as fichas de segurança <em>antes</em> de começar; a etapa final reúne os links.</p>

  <!-- 1. SÍNTESE -->
  <section class="cartao" class:foco={foco('sintese') || foco('estequiometria') || foco('pesar')} aria-labelledby="t-sin">
    <h3 id="t-sin">1. Síntese e estequiometria</h3>
    <p>O ácido cítrico tem três grupos COOH. A base os transforma em carboxilatos, que ligam ao Cu²⁺ pelo oxigênio (κO). Com 2 Cu para cada citrato, a conta fecha com os 0,024 mol de cobre e ≈ 0,012 mol de ácido.</p>
    <p class="conta mono">{dados.sintese.equacoes.neutralizacao}<br />{dados.sintese.equacoes.complexacao}</p>
    <ol class="passos">
      {#each dados.sintese.passos as p, i}
        {@const feito = b.passosFeitos.includes(p.id)}
        <li>
          <button type="button" class="mini" aria-pressed={feito} disabled={feito} onclick={() => b.fazerPasso(p.id)}>{feito ? '✓' : `${i + 1}.`} {p.titulo}</button>
          {#if feito}<span class="legenda">{p.texto}</span>{/if}
        </li>
      {/each}
    </ol>
    <div class="previsao">
      <h4>Prever antes de ver</h4>
      <label class="campo">
        <span>Volume de NaOH {fmt(cBase, 1)} mol/L para {fmt(mAcido, 1)} g de ácido cítrico: <span class="mono">{fmt(previsaoBase, 1)} mL</span></span>
        <input type="range" min="1" max="40" step="0.5" bind:value={previsaoBase} aria-valuetext={`${fmt(previsaoBase, 1)} mililitros`} />
      </label>
      <button type="button" class="botao botao-secundario" disabled={b.passosFeitos.length < ORDEM_SINTESE.length && b.modo !== 'livre'} onclick={() => b.registrarPrevisaoBase(previsaoBase)}>Conferir meu palpite</button>
      {#if b.passosFeitos.length < ORDEM_SINTESE.length && b.modo !== 'livre'}<span class="legenda">Faça os passos da síntese primeiro.</span>{/if}
    </div>
    <p class="mono conta">ácido {fmt(1000 * mAcido / MM.citrico, 2)} mmol · Cu²⁺ {fmt(1000 * dados.sintese.reagentes[2].n_mol!, 1)} mmol (÷2 = {fmt(500 * dados.sintese.reagentes[2].n_mol!, 1)}) · CuSO₄·5H₂O: {fmt(dados.sintese.reagentes[2].n_mol! * MM.cuSO4_5H2O, 2)} g · NaOH: {fmt(volumeNaOH_mL(mAcido, cBase), 1)} mL</p>
    <div class="linha-botoes">
      <button type="button" class="botao botao-secundario" disabled={!b.previsaoBaseOk && b.modo !== 'livre'} onclick={() => b.pesarProduto()}>Pesar o produto seco</button>
      {#if b.massaProduto !== null}<span class="mono">{fmt(b.massaProduto, 4)} g</span>{/if}
    </div>
    <p class="legenda">A massa obtida é simulada (rendimento didático, não do artigo).</p>
  </section>

  <!-- 2. ÁGUA -->
  <section class="cartao" class:foco={foco('agua')} aria-labelledby="t-agua">
    <h3 id="t-agua">2. Água de hidratação (perda de massa)</h3>
    <label class="campo">
      <span>Massa do produto em pó: <span class="mono">{fmt(massaAgua, 3)} g</span></span>
      <input type="range" min="0.9" max="1.1" step="0.001" bind:value={massaAgua} aria-valuetext={`${fmt(massaAgua, 3)} gramas`} />
    </label>
    <div class="linha-botoes">
      <button type="button" class="botao botao-secundario" disabled={b.massaProduto === null && b.modo !== 'livre'} onclick={() => b.iniciarSecagem(massaAgua)}>Pesar no béquer</button>
      <button type="button" class="botao botao-secundario" disabled={b.m0Agua === null || b.massaConstante} onclick={() => b.aquecerCiclo()}>Estufa (≈ {dados.agua_hidratacao.temperatura_estufa_C.valor} °C) e pesar</button>
    </div>
    <p class="mono">{#each b.pesagens as m, i}{i ? ' → ' : ''}{fmt(m, 4)}{/each}{#if b.massaConstante} g · <strong>massa constante</strong>{/if}</p>
    {#if b.fAguaMedida !== null}<p class="mono">Perda: {fmt(100 * b.fAguaMedida, 2)}% da massa inicial.</p>{/if}
    <p class="legenda">Temperatura e tempo provisórios [PENDENTE_FONTE]. Cuidado: se a perda incluir mais que água, o "x" calculado fica errado; por isso a fórmula é testada com um segundo dado, o cobre.</p>
  </section>

  <!-- 3. GRAVIMETRIA -->
  <section class="cartao principal" class:foco={foco('calcinacao')} aria-labelledby="t-cal">
    <h3 id="t-cal">3. Gravimetria de Cu como CuO</h3>
    <p>Na mufla o carbono sai como CO₂ e a água como vapor; o cobre fica como <strong>CuO</strong>, forma estável e de composição definida. Fator gravimétrico: F = M(Cu)/M(CuO) = <span class="mono">{fmt(fatorGravimetrico, 4)}</span>; %Cu = 100 · m(CuO) · F ÷ m(amostra). Pesar várias massas e traçar a reta dilui o erro de uma só pesagem.</p>
    <label class="campo">
      <span>Massa de amostra no cadinho: <span class="mono">{fmt(massaCal, 3)} g</span></span>
      <input type="range" min="0.4" max="1.6" step="0.01" bind:value={massaCal} aria-valuetext={`${fmt(massaCal, 2)} gramas`} />
    </label>
    <div class="linha-botoes">
      <button type="button" class="botao botao-secundario" disabled={!!b.cadinho} onclick={() => b.iniciarCalcinacao(massaCal)}>Pesar no cadinho</button>
      <button type="button" class="botao botao-secundario" disabled={!b.cadinho || b.cadinhoConstante} onclick={() => b.calcinarCiclo()}>Mufla (≈ {dados.gravimetria.temperatura_mufla_C.valor} °C), esfriar e pesar</button>
      <button type="button" class="botao botao-principal" disabled={!b.cadinho} onclick={() => b.registrarCadinho()}>Anotar massa constante</button>
    </div>
    {#if b.cadinho}<p class="mono">{#each b.cadinho.pesagens as m, i}{i ? ' → ' : ''}{fmt(m, 4)}{/each} g{#if b.cadinhoConstante} · <strong>massa constante</strong>{/if}</p>{/if}
    <svg viewBox={`0 0 ${G.L} ${G.H}`} role="img" aria-label={b.pontos.length ? `Reta de m(CuO) por m(amostra) com ${b.pontos.length} pontos` : 'Gráfico de m(CuO) por m(amostra), ainda sem pontos'}>
      <line class="eixo" x1={G.e} y1={G.H - G.bt} x2={G.L - G.d} y2={G.H - G.bt} />
      <line class="eixo" x1={G.e} y1={G.t} x2={G.e} y2={G.H - G.bt} />
      {#each [0, 0.4, 0.8, 1.2] as t}<text class="marca" x={gx(t)} y={G.H - G.bt + 14} text-anchor="middle">{fmt(t, 1)}</text>{/each}
      {#each [0, 0.2, 0.4, 0.6] as t}<text class="marca" x={G.e - 5} y={gy(t) + 4} text-anchor="end">{fmt(t, 1)}</text>{/each}
      <text class="marca" x={(G.L + G.e) / 2} y={G.H - 6} text-anchor="middle">m(amostra) / g</text>
      <text class="marca" x="4" y="10">m(CuO) / g</text>
      {#if retaLinha}<line class="reta" x1={retaLinha.x1} y1={retaLinha.y1} x2={retaLinha.x2} y2={retaLinha.y2} />{/if}
      {#each b.pontos as p}<circle cx={gx(p.amostra_g)} cy={gy(p.cuo_g)} r="4" class="ponto" />{/each}
    </svg>
    <table>
      <thead><tr><th>amostra (g)</th><th>CuO (g)</th><th>% Cu (esta pesagem)</th></tr></thead>
      <tbody>{#each b.pontos as p}<tr><td class="mono">{fmt(p.amostra_g, 4)}</td><td class="mono">{fmt(p.cuo_g, 4)}</td><td class="mono">{fmt((100 * p.cuo_g * fatorGravimetrico) / p.amostra_g, 2)}</td></tr>{/each}</tbody>
    </table>
    {#if b.gravimetria}
      <p class="mono">Reta: R² = {fmt(b.gravimetria.reta.r2, 4)} · fração de CuO = {fmt(b.gravimetria.fracaoCuO, 4)} · <strong>Cu = {fmt(b.gravimetria.percentCu, 2)}%</strong></p>
      <p class="legenda">Valor escondido da simulação: {fmt(100 * fracaoCuPrevista(2, 2), 2)}% (erro de {fmt(b.erroCuPct ?? 0, 1)}%). Valor didático, não é o do artigo.</p>
    {/if}
  </section>

  <!-- 4. FÓRMULA -->
  <section class="cartao" class:foco={foco('formula') || foco('rendimento')} aria-labelledby="t-for">
    <h3 id="t-for">4. Proponha a fórmula e feche o rendimento</h3>
    <p>Cu<sub>n</sub>(C₆H<sub>8−2n</sub>O₇)·x H₂O: n = 1 (dois H do citrato ainda no ligante) ou n = 2 (o OH do citrato também liga o metal).</p>
    <div class="linha-botoes" role="group" aria-label="Cu por citrato">
      <span>n = <span class="mono">{b.nCu}</span></span>
      <button type="button" class="mini" aria-label="Um Cu por citrato" onclick={() => (b.nCu = 1)}>1</button>
      <button type="button" class="mini" aria-label="Dois Cu por citrato" onclick={() => (b.nCu = 2)}>2</button>
    </div>
    <div class="linha-botoes" role="group" aria-label="Águas de hidratação">
      <span>x = <span class="mono">{b.xAgua}</span></span>
      <button type="button" class="mini" aria-label="Menos uma água" onclick={() => (b.xAgua = Math.max(0, b.xAgua - 1))}>−</button>
      <button type="button" class="mini" aria-label="Mais uma água" onclick={() => (b.xAgua = Math.min(8, b.xAgua + 1))}>+</button>
    </div>
    <p class="mono conta">M = {fmt(massaMolarCitrato(b.nCu, b.xAgua), 1)} g/mol<br />previsto: Cu {fmt(100 * fracaoCuPrevista(b.nCu, b.xAgua), 1)}% · água {fmt(100 * fracaoAguaPrevista(b.nCu, b.xAgua), 1)}%{#if b.wCuMedida !== null && b.fAguaMedida !== null}<br />medido: Cu {fmt(100 * b.wCuMedida, 1)}% · água {fmt(100 * b.fAguaMedida, 1)}%{/if}</p>
    <div class="linha-botoes">
      <button type="button" class="botao botao-principal" onclick={() => b.conferirFormula()}>Conferir com meus dados</button>
      <button type="button" class="botao botao-secundario" disabled={!b.formulaOk} onclick={() => b.calcularRendimento()}>Calcular o rendimento</button>
    </div>
    {#if b.rendimentoVisto && b.rendimentoPct !== null}<p class="mono">Limitante: {b.teoricoProposto.limitante} · teórico {fmt(b.teoricoProposto.teorico_g, 3)} g · rendimento {fmt(b.rendimentoPct, 1)}%</p>{/if}
    <p class="legenda">A fórmula é uma hipótese testada contra duas frações mássicas (cobre e água); só valem as combinações dentro da tolerância de {fmt(100 * dados.simulacao.tolerancia_formula, 0)}%. O grau de hidratação real está [PENDENTE_FONTE].</p>
  </section>

  <!-- 5. ZOOM MOLECULAR -->
  <section class="cartao" aria-labelledby="t-mol">
    <h3 id="t-mol">5. Zoom molecular</h3>
    <div class="linha-botoes" role="group" aria-label="O que mostrar">
      <button type="button" class="mini" aria-pressed={vista === 'monomero'} onclick={() => (vista = 'monomero')}>Cu²⁺ e carboxilato κO</button>
      <button type="button" class="mini" aria-pressed={vista === 'dimero'} onclick={() => (vista = 'dimero')}>Acetato dimérico (ponte μ)</button>
    </div>
    {#if vista === 'monomero'}
      <p>O Cu²⁺ (d⁹) é Jahn–Teller: o octaedro alonga, com duas ligações longas trans (tracejadas) e quatro curtas no plano. O carboxilato liga por um só O (κO); o outro O do COO⁻ fica livre.</p>
    {:else}
      <p>No acetato de cobre(II) hidratado, quatro acetatos em ponte μ unem dois Cu, que ficam próximos; os spins d⁹ se acoplam (veja o módulo de magnetismo). Cada Cu ainda recebe uma água axial. Distância Cu–Cu: {dados.molecula.dimero.distancia_Cu_Cu}.</p>
    {/if}
    <svg viewBox="0 0 320 240" role="img" aria-label={descMol} tabindex="0" onkeydown={teclaAngulo}>
      {#each cena.lig as l}
        <line x1={pontos[l.a].X} y1={pontos[l.a].Y} x2={pontos[l.b].X} y2={pontos[l.b].Y} class={`lig ${l.tipo}`} />
      {/each}
      {#each ordem as a}
        <circle cx={pontos[a.id].X} cy={pontos[a.id].Y} r={raio[a.el] + pontos[a.id].prof * 1.5} class={`atomo ${a.el}`} />
        {#if a.el === 'Cu'}<text class="marca" x={pontos[a.id].X} y={pontos[a.id].Y + 4} text-anchor="middle">Cu</text>{/if}
      {/each}
      {#if vista === 'monomero'}
        <text class="marca" x={pontos.o1.X + 8} y={pontos.o1.Y - 10}>κO</text>
        <text class="marca" x={pontos.o5.X + 10} y={pontos.o5.Y + 4}>longa</text>
      {:else}
        <text class="marca" x={(pontos.cuA.X + pontos.cuB.X) / 2 + 14} y={(pontos.cuA.Y + pontos.cuB.Y) / 2 + 4}>Cu···Cu</text>
      {/if}
    </svg>
    <label class="campo">
      <span>Girar: <span class="mono">{angulo}°</span></span>
      <input type="range" min="0" max="350" step="10" bind:value={angulo} aria-valuetext={`${angulo} graus`} />
    </label>
    <p class="legenda">Esquema sem escala (distâncias e ângulos não são dados). Jahn–Teller do Cu(II): Miessler, Fischer e Tarr, <em>Química Inorgânica</em>, 5ª ed., cap. 10, p. 385. Estrutura do acetato: van Niekerk e Schoening, <em>Acta Cryst.</em> 1953, 6, 227 [PENDENTE_FONTE: conferir].</p>
  </section>

  <!-- 6. SEGURANÇA E RESÍDUOS -->
  <section class="cartao" class:foco={foco('seguranca')} aria-labelledby="t-seg">
    <h3 id="t-seg">6. Segurança e resíduo de cobre (etapa obrigatória)</h3>
    <ul class="fichas">
      {#each dados.reagentes_seguranca.lista as r}
        <li><a href={r.url} target="_blank" rel="noopener">{r.nome}</a> <span class="legenda">(PubChem, seção GHS)</span></li>
      {/each}
    </ul>
    <p class="legenda">A classificação oficial está em cada link; o documento que vale no laboratório é a FISPQ do fornecedor.</p>
    <button type="button" class="botao botao-secundario" disabled={b.fichasLidas} onclick={() => b.lerFichas()}>{b.fichasLidas ? 'Fichas lidas ✓' : 'Li as fichas e vou usar EPI, capela e longe de chama (éter)'}</button>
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
  .ponto { fill: var(--destaque); stroke: var(--texto); stroke-width: 1; }
  .lig { stroke: var(--texto-secundario); stroke-width: 2; }
  .lig.longa { stroke-dasharray: 5 4; }
  .lig.cc { stroke: var(--destaque); stroke-width: 3; stroke-dasharray: 2 3; }
  .lig.cova { stroke: var(--texto); }
  .atomo { stroke: var(--texto); stroke-width: 2; fill: var(--superficie); }
  .atomo.Cu { fill: var(--destaque-suave); }
  .atomo.C { fill: var(--texto-secundario); }
  .recomecar { justify-self: start; }
  @media (prefers-reduced-motion: reduce) { * { transition: none; animation: none; } }
</style>

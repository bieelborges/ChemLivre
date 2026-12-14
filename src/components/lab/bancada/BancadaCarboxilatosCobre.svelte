<script lang="ts">
  // ============================================================
  // BancadaCarboxilatosCobre.svelte — a bancada I-3 do laboratório virtual.
  // Citrato de cobre(II): síntese, água de hidratação (perda de massa na
  // estufa) e gravimetria de Cu como CuO (mufla). O estado e as regras
  // moram em src/lab/motor/cobre.svelte.ts; aqui ficam a metodologia
  // escrita, o caderno, os gráficos, as perguntas e (sob demanda) a cena 3D.
  // ============================================================
  import { onDestroy } from 'svelte';
  import dados from '../../../data/lab/carboxilatos-cobre-bancada.json';
  import { BancadaCobre, ETAPAS, M_ACIDO_g, M_COBRE_g, SIM, TEMPO_AQUECER_MIN, V_NAOH_mL, type Modo } from '../../../lab/motor/cobre.svelte';
  import { MM, fatorGravimetrico, massaMolarCitrato } from '../../../lab/modelos/cobre-carboxilato';
  import PerguntasCobre from './PerguntasCobre.svelte';

  const b = new BancadaCobre(2026);
  const fmt = (x: number, casas: number) => x.toFixed(casas).replace('.', ',').replace('-', '−');
  const modos: { id: Modo; nome: string }[] = [
    { id: 'tutorial', nome: 'Com tutorial' },
    { id: 'sozinho', nome: 'Sozinho' },
    { id: 'livre', nome: 'Bancada livre' },
    { id: 'demonstracao', nome: 'Demonstração' },
  ];
  const ERROS: Record<string, string> = {
    contaminacao: 'Contaminou o vidro de relógio ou pôs o reagente no erlenmeyer errado.',
    'sem-indicador': 'Titulou sem indicador (sem ver o ponto final).',
    'excesso-base': 'Passou do ponto final da neutralização.',
    fervura: 'Deixou ferver: perdeu produto por espirro.',
    'sem-agitacao': 'Aqueceu sem agitação.',
    'filtrou-quente': 'Tentou filtrar sem esfriar.',
    'perdeu-cristal': 'Não enxaguou o erlenmeyer: cristais ficaram nas paredes.',
    'eter-chama': 'Abriu o éter com a chapa ligada.',
    queimadura: 'Tirou um item quente do forno sem a pinça.',
    'vidro-na-mufla': 'Pôs vidro na mufla.',
    'pesou-quente': 'Pesou um item ainda quente (convecção).',
    'sem-massa-constante': 'Tentou registrar sem massa constante.',
    'cobre-na-pia': 'Mandou resíduo com cobre ou solvente para a pia.',
  };

  // ---------- modo demonstração: executa o roteiro passo a passo ----------
  let relogio: ReturnType<typeof setInterval> | null = null;
  function demonstrar() {
    b.recomecar();
    b.trocarModo('demonstracao');
    cena3D ??= import('./Bancada3DCobre.svelte');
    const passos = b.roteiroDemonstracao();
    let k = 0;
    const intervalo = window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 300 : 1600;
    relogio = setInterval(() => {
      if (k >= passos.length || b.modo !== 'demonstracao') return parar();
      passos[k++]();
    }, intervalo);
  }
  function parar() {
    if (relogio) clearInterval(relogio);
    relogio = null;
  }
  function escolherModo(m: Modo) {
    parar();
    if (m === 'demonstracao') return demonstrar();
    b.trocarModo(m);
  }
  onDestroy(parar);

  // ---------- caderno: exportar CSV ----------
  function exportarCSV() {
    const linhas = [
      'tipo;ciclo ou massa da amostra (g);massa (g)',
      ...b.pesagens.map((m, k) => `água (estufa);${k};${fmt(m, 4)}`),
      ...b.pontos.map((p) => `CuO (mufla);${fmt(p.amostra_g, 4)};${fmt(p.cuo_g, 4)}`),
    ];
    const url = URL.createObjectURL(new Blob([linhas.join('\n')], { type: 'text/csv' }));
    const a = document.createElement('a');
    a.href = url;
    a.download = 'caderno-carboxilato-cobre.csv';
    a.click();
    URL.revokeObjectURL(url);
  }

  // ---------- bancada 3D (pesada): só carrega quando o aluno entra ----------
  let cena3D = $state<Promise<typeof import('./Bancada3DCobre.svelte')> | null>(null);

  // ---------- gráficos ----------
  const G = { L: 300, H: 190, e: 44, d: 10, t: 10, b: 32 };
  const escala = (v: number, a: number, z: number, p: number, q: number) => p + ((v - a) / (z - a || 1)) * (q - p);
  const ptsAgua = $derived(b.pesagens.map((m, k) => ({ k, m })));
  const yMinA = $derived(b.pesagens.length ? Math.min(...b.pesagens) - 0.01 : 0);
  const yMaxA = $derived(b.pesagens.length ? Math.max(...b.pesagens) + 0.01 : 1);
  const gxA = (k: number) => escala(k, 0, Math.max(6, b.pesagens.length - 1), G.e, G.L - G.d);
  const gyA = (m: number) => escala(m, yMinA, yMaxA, G.H - G.b, G.t);
  const xMaxC = $derived(Math.max(1.2, ...b.pontos.map((p) => p.amostra_g)) + 0.1);
  const yMaxC = $derived(Math.max(0.5, ...b.pontos.map((p) => p.cuo_g)) + 0.05);
  const gxC = (m: number) => escala(m, 0, xMaxC, G.e, G.L - G.d);
  const gyC = (m: number) => escala(m, 0, yMaxC, G.H - G.b, G.t);

  const atualId = $derived(b.concluido ? '' : b.atual.id);
  const nAcido = M_ACIDO_g / MM.citrico;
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
      <p><strong>Experimento concluído.</strong> Veja o resultado, o que deu errado pelo caminho e responda às perguntas no fim da página.</p>
    {:else if b.modo === 'tutorial' || b.modo === 'demonstracao' || b.ajudaVisivel}
      <p><strong>{b.atual.titulo}:</strong> {b.atual.instrucao}</p>
    {:else if b.modo === 'sozinho'}
      <p><strong>Objetivo:</strong> sintetizar um carboxilato de cobre(II), medir a água de hidratação (estufa) e o teor de cobre como CuO (mufla) e propor a fórmula.</p>
      <button type="button" class="botao botao-secundario" onclick={() => b.pedirAjuda()}>Pedir ajuda</button>
    {:else}
      <p><strong>Bancada livre:</strong> tudo liberado, sem roteiro.</p>
    {/if}
  </div>

  {#if b.mensagem}
    <p class={`msg ${b.mensagem.tipo}`} role="status">{b.mensagem.texto}</p>
  {/if}

  <!-- SEGURANÇA -->
  <section class="cartao" class:foco={atualId === 'fichas' && b.modo === 'tutorial'} aria-labelledby="t-seg">
    <h3 id="t-seg">1. Segurança</h3>
    <ul class="fichas">
      {#each dados.reagentes_seguranca.lista as r}
        <li><a href={r.url} target="_blank" rel="noopener">{r.nome}</a> <span class="legenda">(PubChem CID {r.cid})</span></li>
      {/each}
    </ul>
    <p class="legenda">Classificação GHS oficial em cada link; a FISPQ do fornecedor é o documento que vale no laboratório. Na bancada 3D, marque a ficha de cada frasco.</p>
  </section>

  <!-- METODOLOGIA ESCRITA -->
  <section class="cartao metodo" aria-labelledby="t-met">
    <h3 id="t-met">2. Metodologia passo a passo</h3>
    <p class="legenda">
      Roteiro de síntese e análise de carboxilatos de cobre(II) na linha de C. H. Yoder et al., <em>J. Chem. Educ.</em> <strong>1995</strong>, 72, 268
      (artigo ainda a conferir). As quantidades abaixo são <strong>provisórias</strong> (<code>[PENDENTE_FONTE]</code>) e escritas com palavras próprias;
      massas molares pelos pesos atômicos IUPAC/CIAAW.
    </p>

    <h4>Parte A. Síntese do citrato de cobre(II)</h4>
    <ol>
      <li>Pese <strong>{fmt(M_ACIDO_g, 2)} g de ácido cítrico</strong> e dissolva num erlenmeyer na menor água possível.</li>
      <li>Junte duas gotas de <strong>fenolftaleína</strong> e goteje <strong>NaOH 2 mol/L</strong> até o rosa persistir: os três COOH viram carboxilato.</li>
      <li>Pese <strong>{fmt(M_COBRE_g, 2)} g de CuSO₄·5H₂O</strong> e dissolva em outro erlenmeyer (sobre a chapa), na menor água possível: aquo-íon azul.</li>
      <li>Despeje o citrato sobre o cobre e aqueça com <strong>agitação e aquecimento brando</strong> (≈ 60 °C) por <strong>{TEMPO_AQUECER_MIN} min</strong>.</li>
      <li>Resfrie em <strong>banho de gelo</strong> até o sólido aparecer; filtre a vácuo em funil de Büchner.</li>
      <li>Lave com <strong>etanol</strong> e depois <strong>éter</strong> (longe de chama), seque no <strong>dessecador</strong> e pese.</li>
    </ol>
    <p class="conta mono">
      n(ácido) = m/M = {fmt(M_ACIDO_g, 2)} g ÷ {fmt(MM.citrico, 2)} g/mol = {fmt(nAcido, 5)} mol<br />
      H3C6H5O7 + 3 NaOH → Na3C6H5O7 + 3 H2O ⇒ n(NaOH) = 3 × {fmt(nAcido, 5)} = {fmt(3 * nAcido, 5)} mol<br />
      V(NaOH) = {fmt(3 * nAcido, 5)} mol ÷ 2 mol/L = {fmt(V_NAOH_mL, 2)} mL<br />
      n(Cu²⁺) = 0,024 mol ⇒ m(CuSO₄·5H₂O) = 0,024 × {fmt(MM.cuSO4_5H2O, 2)} = {fmt(M_COBRE_g, 3)} g
    </p>

    <h4>Parte B. Água de hidratação (estufa)</h4>
    <ol>
      <li>Pulverize o produto seco e pese ≈ 1 g (0,5 a 1,5 g) num pesa-filtro.</li>
      <li>Aqueça na estufa (≈ {dados.agua_hidratacao.temperatura_estufa_C.valor} °C, valor provisório), esfrie no dessecador com o pesa-filtro tampado e pese.</li>
      <li>Repita até a massa ficar constante (diferença entre pesagens &lt; {fmt(SIM.tolerancia_massa_constante_g, 4)} g).</li>
    </ol>
    <p class="conta mono">f = (m₀ − m)/m₀ · x = f · M(sal anidro) ÷ [M(H₂O) · (1 − f)]</p>

    <h4>Parte C. Gravimetria de Cu como CuO (mufla)</h4>
    <ol>
      <li>Pese pelo menos três massas diferentes (0,4 a 1,6 g) em cadinhos.</li>
      <li>Calcine na mufla (≈ {dados.gravimetria.temperatura_mufla_C.valor} °C, valor provisório) por ciclos de 2 h; entre os ciclos, tire com a pinça, esfrie no dessecador e pese (nunca quente).</li>
      <li>Repita até massa constante. A inclinação da reta m(CuO) × m(amostra) é a fração de CuO; o cobre sai pelo fator gravimétrico.</li>
    </ol>
    <p class="conta mono">
      F = M(Cu) ÷ M(CuO) = {fmt(MM.Cu, 3)} ÷ {fmt(MM.CuO, 3)} = {fmt(fatorGravimetrico, 4)}<br />
      %Cu = 100 · F · (m_CuO ÷ m_amostra)
    </p>

    <h4>Parte D. Fórmula, rendimento e resíduos</h4>
    <p>Compare o % Cu e o % de água medidos com os previstos para Cu<sub>n</sub>(C₆H<sub>8−2n</sub>O₇)·xH₂O (n = 1 ou 2) e escolha o par (n, x) que fecha. O teórico usa o reagente limitante. O filtrado com Cu²⁺, as lavagens e o CuO são
      resíduos: <strong>cobre nunca vai para a pia</strong>.</p>
    <p class="conta mono">
      M(n = 2, x = 2) = {fmt(massaMolarCitrato(2, 2), 2)} g/mol (exemplo de cálculo) · rendimento = m_obtida ÷ m_teórica × 100
    </p>
  </section>

  <!-- BANCADA 3D -->
  <section class="cartao principal" aria-labelledby="t-3d">
    <h3 id="t-3d">3. Bancada em 3D</h3>
    {#if !cena3D}
      <div class="poster">
        <p>Toque nos objetos da bancada: pese na balança, titule o ácido, aqueça na chapa, esfrie no gelo, filtre a vácuo, seque, e leve amostras à
          estufa e à mufla. Abra os fornos por dentro e a lupa no cristal.</p>
        <button type="button" class="botao botao-principal" onclick={() => (cena3D = import('./Bancada3DCobre.svelte'))}>Entrar na bancada 3D</button>
        <p class="legenda">Carrega o 3D só neste clique. Se o aparelho não tiver WebGL, a metodologia escrita acima e o caderno abaixo continuam valendo.</p>
      </div>
    {:else}
      {#await cena3D}
        <p class="legenda" role="status">Carregando a bancada…</p>
      {:then mod}
        <mod.default {b} />
      {:catch}
        <p class="legenda" role="status">O 3D não carregou neste aparelho.</p>
      {/await}
    {/if}
  </section>

  <!-- CADERNO, GRÁFICOS E RESULTADO -->
  <div class="grade">
    <section class="cartao" aria-labelledby="t-cad">
      <h3 id="t-cad">Caderno de laboratório</h3>
      <table>
        <thead><tr><th>Medida</th><th>Valor</th></tr></thead>
        <tbody>
          <tr><td>Produto seco</td><td class="mono">{b.massaProduto === null ? '—' : `${fmt(b.massaProduto, 4)} g`}</td></tr>
          <tr><td>Amostra para a água (m₀)</td><td class="mono">{b.m0Agua === null ? '—' : `${fmt(b.m0Agua, 4)} g`}</td></tr>
          {#each b.pesagens.slice(1) as m, k}<tr><td>Estufa, ciclo {k + 1}</td><td class="mono">{fmt(m, 4)} g</td></tr>{/each}
          {#each b.pontos as p, k}<tr><td>CuO {k + 1}: {fmt(p.amostra_g, 4)} g de amostra</td><td class="mono">{fmt(p.cuo_g, 4)} g</td></tr>{/each}
          <tr><td>Tempo de bancada</td><td class="mono">{fmt(b.tempoMin / 60, 1)} h</td></tr>
        </tbody>
      </table>
      <button type="button" class="botao botao-secundario" onclick={exportarCSV} disabled={b.pesagens.length + b.pontos.length === 0}>Exportar CSV</button>
    </section>

    <section class="cartao" aria-labelledby="t-g1">
      <h3 id="t-g1">Água: massa × ciclo de estufa</h3>
      <svg viewBox={`0 0 ${G.L} ${G.H}`} role="img" aria-label={b.pesagens.length ? `Massa do pesa-filtro em ${b.pesagens.length} pesagens, caindo até ficar constante` : 'Ainda sem pesagens da estufa'}>
        <line class="eixo" x1={G.e} y1={G.H - G.b} x2={G.L - G.d} y2={G.H - G.b} />
        <line class="eixo" x1={G.e} y1={G.t} x2={G.e} y2={G.H - G.b} />
        <text class="marca" x={(G.L + G.e) / 2} y={G.H - 4} text-anchor="middle">ciclo de estufa (0 = antes)</text>
        <text class="marca" x={4} y={G.t + 8}>m (g)</text>
        {#if ptsAgua.length > 1}<polyline class="reta" points={ptsAgua.map((p) => `${gxA(p.k)},${gyA(p.m)}`).join(' ')} />{/if}
        {#each ptsAgua as p}<circle class="ponto" cx={gxA(p.k)} cy={gyA(p.m)} r="4" />{/each}
      </svg>
      {#if b.fAguaMedida !== null}
        <p class="mono">perda de água: {fmt(100 * b.fAguaMedida, 2)}% da massa</p>
      {/if}
    </section>

    <section class="cartao" aria-labelledby="t-g2">
      <h3 id="t-g2">Gravimetria: m(CuO) × m(amostra)</h3>
      <svg viewBox={`0 0 ${G.L} ${G.H}`} role="img" aria-label={b.gravimetria ? `Reta de CuO: inclinação ${fmt(b.gravimetria.reta.inclinacao, 4)}, R² ${fmt(b.gravimetria.reta.r2, 4)}` : 'Ainda sem pontos suficientes de calcinação'}>
        <line class="eixo" x1={G.e} y1={G.H - G.b} x2={G.L - G.d} y2={G.H - G.b} />
        <line class="eixo" x1={G.e} y1={G.t} x2={G.e} y2={G.H - G.b} />
        <text class="marca" x={(G.L + G.e) / 2} y={G.H - 4} text-anchor="middle">m(amostra) (g)</text>
        <text class="marca" x={4} y={G.t + 8}>m(CuO) (g)</text>
        {#if b.gravimetria}<line class="reta" x1={gxC(0)} y1={gyC(b.gravimetria.reta.intercepto)} x2={gxC(xMaxC)} y2={gyC(b.gravimetria.reta.intercepto + b.gravimetria.reta.inclinacao * xMaxC)} />{/if}
        {#each b.pontos as p}<circle class="ponto" cx={gxC(p.amostra_g)} cy={gyC(p.cuo_g)} r="4" />{/each}
      </svg>
      {#if b.gravimetria}
        <p class="mono">fração de CuO {fmt(b.gravimetria.fracaoCuO, 4)} · %Cu = {fmt(b.gravimetria.percentCu, 2)}% · R² {fmt(b.gravimetria.reta.r2, 4)}</p>
      {/if}
    </section>
  </div>

  {#if b.concluido}
    <section class="cartao" aria-labelledby="t-res">
      <h3 id="t-res">Resultado</h3>
      <p class="mono">
        {fmt(b.nCu, 0)} Cu por citrato, x = {b.xAgua} H₂O · rendimento {b.rendimentoPct === null ? '—' : fmt(b.rendimentoPct, 1) + '%'} · tempo de bancada {fmt(b.tempoMin / 60, 1)} h
      </p>
      <p class="legenda"><strong>Na pesquisa real:</strong> os valores deste artigo (Yoder et al., J. Chem. Educ. 1995, 72, 268) ainda precisam ser conferidos; as quantidades, temperaturas e a fórmula do produto aqui são provisórias.</p>
      <h4>O que deu errado pelo caminho</h4>
      {#if b.erros.length === 0}
        <p>Nenhum erro de bancada registrado.</p>
      {:else}
        <ul class="fichas">
          {#each b.erros as e}<li>{ERROS[e] ?? e}</li>{/each}
        </ul>
      {/if}
    </section>
  {/if}

  <section class="cartao" aria-labelledby="t-perg">
    <h3 id="t-perg">Perguntas</h3>
    <PerguntasCobre {b} />
  </section>

  <button type="button" class="botao botao-secundario recomecar" onclick={() => { parar(); b.recomecar(); }}>Recomeçar o experimento</button>
</div>

<style>
  .bancada { display: grid; gap: var(--espaco-4); }
  .topo { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: var(--espaco-3); }
  .modos { display: flex; flex-wrap: wrap; gap: var(--espaco-2); }
  .modos [aria-pressed='true'] { outline: var(--contorno-foco) solid var(--destaque); }
  .progresso { margin: 0; }
  .balao { padding: var(--espaco-3); border-radius: var(--raio-md); background: var(--destaque-suave); color: var(--texto); display: grid; gap: var(--espaco-2); justify-items: start; }
  .balao p { margin: 0; }
  .grade { display: grid; gap: var(--espaco-3); grid-template-columns: repeat(auto-fit, minmax(min(100%, calc(var(--espaco-6) * 5)), 1fr)); }
  .cartao { display: grid; gap: var(--espaco-2); align-content: start; }
  .cartao h3 { margin: 0; }
  .foco { outline: var(--contorno-foco) solid var(--destaque); outline-offset: var(--contorno-foco); }
  .fichas { list-style: none; margin: 0; padding: 0; display: grid; gap: var(--espaco-1); }
  .msg { margin: 0; padding: var(--espaco-2) var(--espaco-3); border-radius: var(--raio-sm); }
  .msg.erro { background: var(--erro-suave); color: var(--erro); }
  .msg.aviso { background: var(--aviso-suave); color: var(--aviso); }
  .msg.certo { background: var(--destaque-suave); color: var(--destaque-texto); }
  table { border-collapse: collapse; width: 100%; }
  th, td { text-align: left; padding: var(--espaco-1) var(--espaco-2); border-bottom: var(--borda-fina) solid var(--borda); }
  svg { width: 100%; height: auto; }
  .eixo { stroke: var(--texto-secundario); stroke-width: 1.5; }
  .marca { fill: var(--texto-secundario); font-family: var(--fonte-mono); font-size: var(--tamanho-legenda); }
  .reta { stroke: var(--destaque); stroke-width: 2; fill: none; }
  .ponto { fill: var(--superficie); stroke: var(--texto); stroke-width: 2; }
  .metodo h4 { margin: var(--espaco-2) 0 0; }
  .metodo ol { margin: 0; padding-left: var(--espaco-4); display: grid; gap: var(--espaco-1); }
  .metodo p { margin: 0; }
  .conta { padding: var(--espaco-2) var(--espaco-3); border-radius: var(--raio-sm); background: var(--fundo); font-size: var(--tamanho-rotulo); }
  .principal { gap: var(--espaco-3); }
  .poster { display: grid; gap: var(--espaco-2); justify-items: start; padding: var(--espaco-5) var(--espaco-4); border-radius: var(--raio-md); background: var(--fundo); }
  .poster p { margin: 0; max-width: 60ch; }
  @media (max-width: 700px) { .principal { padding-inline: var(--espaco-1); } }
  .recomecar { justify-self: start; }
</style>

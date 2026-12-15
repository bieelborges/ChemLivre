<script lang="ts">
  // ============================================================
  // BancadaCarboxilatosCobre.svelte — a bancada I-3 do laboratório virtual.
  // Citrato de cobre(II): síntese, água de hidratação (perda de massa na
  // estufa) e gravimetria de Cu como CuO (mufla). O estado e as regras
  // moram em src/lab/motor/cobre.svelte.ts. Ordem da tela: a bancada 3D no
  // topo; depois o fluxograma da metodologia, a segurança, o caderno e os
  // gráficos, e por fim a discussão do experimento.
  // ============================================================
  import 'katex/dist/katex.min.css';
  import dados from '../../../data/lab/carboxilatos-cobre-bancada.json';
  import { BancadaCobre, ETAPAS, FICHAS_OBRIGATORIAS, M_ACIDO_g, M_COBRE_g, ORDEM_SINTESE, SIM, TEMPO_AQUECER_MIN, V_NAOH_mL, type Modo } from '../../../lab/motor/cobre.svelte';
  import { MM, fatorGravimetrico, fracaoAguaPrevista, massaMolarCitrato } from '../../../lab/modelos/cobre-carboxilato';
  import FluxogramaMetodo from './FluxogramaMetodo.svelte';
  import FormulaPopover from './FormulaPopover.svelte';
  import ListaSeguranca from './ListaSeguranca.svelte';
  import DiscussaoExperimento from './DiscussaoExperimento.svelte';
  // o quadro só aparece dentro da cena 3D (chunk carregado sob demanda); importá-los aqui garante que o CSS deles entre no pacote da página
  import './QuadroAmpliado.svelte';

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

  // ---------- modos: a demonstração é narrada pelo ReprodutorDemonstracao, dentro da bancada 3D ----------
  function escolherModo(m: Modo) {
    if (m === 'demonstracao') {
      b.recomecar(true);
      b.trocarModo('demonstracao');
      cena3D ??= import('./Bancada3DCobre.svelte');
      return;
    }
    b.trocarModo(m);
  }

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

  const nAcido = M_ACIDO_g / MM.citrico;
  const km = (x: number, c: number) => fmt(x, c).replace(',', '{,}').replace('−', '-'); // decimal para KaTeX

  // ---------- fluxograma da metodologia (etapa atual e concluídas ligadas ao motor) ----------
  const etapasFluxo = [
    { id: 'fichas', titulo: 'Fichas de segurança', resumo: 'Ler a ficha de cada frasco antes de pesar.', fase: 'Preparo', perigo: true },
    { id: 'estequiometria', titulo: 'Prever a base', resumo: 'Que volume de NaOH neutraliza o ácido?', fase: 'Preparo',
      detalhe: String.raw`$n(\text{ácido}) = \dfrac{m}{M} = \dfrac{${km(M_ACIDO_g, 2)}\ \text{g}}{${km(MM.citrico, 2)}\ \text{g/mol}} = ${km(nAcido, 5)}\ \text{mol}$. São 3 COOH por molécula: $n(\text{NaOH}) = 3 \times ${km(nAcido, 5)} = ${km(3 * nAcido, 5)}\ \text{mol}$, e $V = \dfrac{n}{c} = \dfrac{${km(3 * nAcido, 5)}\ \text{mol}}{2\ \text{mol/L}} = ${km(V_NAOH_mL, 2)}\ \text{mL}$.` },
    { id: 'titular', titulo: 'Neutralizar o ácido', resumo: 'Fenolftaleína e NaOH até o rosa persistir.', fase: 'Síntese', perigo: true,
      detalhe: String.raw`$\ce{H3C6H5O7 + 3 NaOH -> Na3C6H5O7 + 3 H2O}$ (equação balanceada por contagem de átomos, escrita própria).` },
    { id: 'dissolver', titulo: 'Dissolver o cobre', resumo: 'CuSO₄·5H₂O na menor água, no erlenmeyer da chapa.', fase: 'Síntese',
      detalhe: String.raw`$n(\ce{Cu^2+}) = 0{,}024\ \text{mol}$, logo $m = n \cdot M = 0{,}024 \times ${km(MM.cuSO4_5H2O, 2)} = ${km(M_COBRE_g, 3)}\ \text{g}$ de $\ce{CuSO4.5H2O}$ [PENDENTE_FONTE: quantidade do artigo].` },
    { id: 'misturar', titulo: 'Juntar e aquecer', resumo: `≈ 60 °C, com agitação, por ${TEMPO_AQUECER_MIN} min.`, fase: 'Síntese', perigo: true },
    { id: 'resfriar', titulo: 'Banho de gelo', resumo: `Até T ≤ ${SIM.T_resfriado_max_C} °C e o sólido aparecer.`, fase: 'Síntese' },
    { id: 'filtrar', titulo: 'Filtrar a vácuo', resumo: 'Funil de Büchner; enxágue com o filtrado.', fase: 'Síntese' },
    { id: 'lavar', titulo: 'Lavar: etanol e éter', resumo: 'Éter só longe de chama e com a chapa desligada.', fase: 'Síntese', perigo: true },
    { id: 'secar', titulo: 'Secar no dessecador', resumo: `≈ ${SIM.tempo_dessecador_secagem_min} min, tampa fechada.`, fase: 'Síntese' },
    { id: 'pesar', titulo: 'Pesar o produto', resumo: 'Porta da balança fechada, leitura estável.', fase: 'Análise' },
    { id: 'agua', titulo: 'Água de hidratação', resumo: 'Estufa, dessecador e pesagem até massa constante.', fase: 'Análise', perigo: true,
      detalhe: String.raw`$f = \dfrac{m_0 - m}{m_0}$ e $x = \dfrac{f \cdot M(\text{sal anidro})}{M(\ce{H2O}) \cdot (1 - f)}$. Massa constante: diferença entre duas pesagens a frio menor que $${km(SIM.tolerancia_massa_constante_g, 4)}\ \text{g}$.` },
    { id: 'calcinacao', titulo: 'Cu como CuO', resumo: 'Mufla, 3 ou mais massas, cada uma até massa constante.', fase: 'Análise', perigo: true,
      detalhe: String.raw`$F = \dfrac{M(\text{Cu})}{M(\text{CuO})} = \dfrac{${km(MM.Cu, 3)}}{${km(MM.CuO, 3)}} = ${km(fatorGravimetrico, 4)}$ e $\%\text{Cu} = 100 \cdot F \cdot \dfrac{m_{\text{CuO}}}{m_{\text{amostra}}}$, com a razão tirada da inclinação da reta.` },
    { id: 'formula', titulo: 'Propor a fórmula', resumo: 'Compare % Cu e % água medidos com o previsto.', fase: 'Conclusão',
      detalhe: String.raw`Exemplo: $M(n=2,\ x=2) = ${km(massaMolarCitrato(2, 2), 2)}\ \text{g/mol}$. Escolha o par $(n, x)$ cujo % de Cu e de água fecha com o medido.` },
    { id: 'rendimento', titulo: 'Rendimento', resumo: 'Massa obtida ÷ massa teórica (reagente limitante).', fase: 'Conclusão',
      detalhe: String.raw`$\eta = \dfrac{m_{\text{obtida}}}{m_{\text{teórica}}} \times 100$; a massa teórica vem do menor $n$ entre o ácido e o $\ce{Cu^2+}$ dividido pelo coeficiente.` },
    { id: 'seguranca', titulo: 'Resíduos', resumo: 'Cada resíduo na bombona certa; cobre nunca na pia.', fase: 'Resíduos', perigo: true },
  ];
  const idAtualFluxo = $derived.by(() => {
    if (b.concluido) return null;
    return b.atual.id === 'sintese' ? (ORDEM_SINTESE[b.passosFeitos.length] ?? 'secar') : b.atual.id;
  });
  const concluidasFluxo = $derived.by(() => {
    const feitas = ETAPAS.slice(0, b.etapa).map((e) => e.id).filter((x) => x !== 'sintese');
    const sint = b.etapa > ETAPAS.findIndex((e) => e.id === 'sintese') ? ORDEM_SINTESE : b.passosFeitos;
    return [...feitas, ...sint];
  });

  // ---------- segurança ----------
  const reagentesSeg = dados.reagentes_seguranca.lista.map((r) => ({ nome: r.nome, formula: r.formula, ghs: r.ghs, cid: null, url: r.url }));
  const fichasOk = $derived(FICHAS_OBRIGATORIAS.every((f) => b.fichasVistas.includes(f)));

  // ---------- discussão: textos em dados.discussao; o dado do aluno é montado aqui ----------
  const dadoDoAluno = $derived.by((): Record<string, string | undefined> => {
    const g = b.gravimetria;
    const fA = b.fAguaMedida;
    return {
      'm-neutralizar': b.naoh_mL > 0 ? `Na sua bancada: ${fmt(b.naoh_mL, 2)} mL de NaOH 2 mol/L para ${fmt(M_ACIDO_g, 2)} g de ácido; o previsto é ${fmt(V_NAOH_mL, 2)} mL.` : undefined,
      'm-excesso': b.erros.includes('excesso-base') ? 'Na sua bancada: você passou do ponto final e precisou refazer o citrato.' : b.indicador && b.naoh_mL > 0 ? `Na sua bancada: o rosa apareceu com ${fmt(b.naoh_mL, 2)} mL (previsto ${fmt(V_NAOH_mL, 2)} mL).` : undefined,
      'm-gelo': b.erros.includes('filtrou-quente') ? 'Na sua bancada: você tentou filtrar sem esfriar e a bancada recusou.' : b.rendimentoPct !== null ? `Na sua bancada: rendimento de ${fmt(b.rendimentoPct, 1)} %.` : undefined,
      'm-quente': b.erros.includes('pesou-quente') ? 'Na sua bancada: você tentou pesar um item quente e a leitura saiu errada.' : b.pesagens.length > 1 ? `Na sua bancada: ${b.pesagens.length} pesagens a frio da amostra de água, de ${fmt(b.pesagens[0], 4)} g a ${fmt(b.pesagens[b.pesagens.length - 1], 4)} g.` : undefined,
      't-agua': fA !== null ? `Na sua bancada: ${fmt(100 * fA, 1)} % de água; a fórmula com x = ${b.xAgua} prevê ${fmt(100 * fracaoAguaPrevista(b.nCu, b.xAgua), 1)} %.` : undefined,
      't-reta': g ? `Na sua bancada: inclinação ${fmt(g.fracaoCuO, 4)}, logo %Cu = 100 × ${fmt(fatorGravimetrico, 4)} × ${fmt(g.fracaoCuO, 4)} = ${fmt(g.percentCu, 1)} % (R² = ${fmt(g.reta.r2, 4)}).` : undefined,
    };
  });
  const cartoes = $derived(dados.discussao.cartoes.map((c) => ({ ...c, tipo: c.tipo as 'metodologia' | 'teoria', dado: dadoDoAluno[c.id] })));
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

  {#if b.concluido}
    <div class="balao" aria-live="polite"><p><strong>Experimento concluído.</strong> Veja o resultado, o que deu errado pelo caminho e a discussão no fim da página.</p></div>
  {:else if !cena3D}
    <div class="balao" aria-live="polite">
      {#if b.modo === 'tutorial' || b.ajudaVisivel}
        <p><strong>{b.atual.titulo}:</strong> {b.atual.instrucao}</p>
      {:else if b.modo === 'sozinho'}
        <p><strong>Objetivo:</strong> sintetizar um carboxilato de cobre(II), medir a água de hidratação (estufa) e o teor de cobre como CuO (mufla) e propor a fórmula.</p>
        <button type="button" class="botao botao-secundario" onclick={() => b.pedirAjuda()}>Pedir ajuda</button>
      {:else}
        <p><strong>Bancada livre:</strong> tudo liberado, sem roteiro.</p>
      {/if}
    </div>
    {#if b.mensagem}<p class={`msg ${b.mensagem.tipo}`} role="status">{b.mensagem.texto}</p>{/if}
  {:else if b.modo === 'sozinho' && !b.ajudaVisivel}
    <div class="balao" aria-live="polite">
      <p><strong>Objetivo:</strong> sintetizar um carboxilato de cobre(II), medir a água de hidratação (estufa) e o teor de cobre como CuO (mufla) e propor a fórmula.</p>
      <button type="button" class="botao botao-secundario" onclick={() => b.pedirAjuda()}>Pedir ajuda</button>
    </div>
  {/if}

  <!-- BANCADA 3D (principal, no topo) -->
  <section class="principal" aria-label="Bancada em 3D">
    {#if !cena3D}
      <div class="poster">
        <p>Toque nos objetos da bancada: pese na balança, neutralize o ácido, aqueça na chapa, esfrie no gelo, filtre a vácuo, seque, e leve amostras à
          estufa e à mufla. Abra os fornos por dentro e a lupa no cristal. Os quadros nas paredes explicam cada parte.</p>
        <button type="button" class="botao botao-principal" onclick={() => (cena3D = import('./Bancada3DCobre.svelte'))}>Entrar na bancada 3D</button>
        <p class="legenda">Carrega o 3D só neste clique. Se o aparelho não tiver WebGL, o fluxograma, o caderno e a discussão abaixo continuam valendo.</p>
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

  <!-- METODOLOGIA EM FLUXOGRAMA -->
  <section class="cartao" aria-labelledby="t-met">
    <h3 id="t-met">Metodologia</h3>
    <p class="legenda">
      Toque numa etapa com <em>ver a conta</em> para ver o cálculo. Roteiro na linha de C. H. Yoder et al., <em>J. Chem. Educ.</em> <strong>1995</strong>, 72, 268
      (artigo a conferir); quantidades e temperaturas provisórias (<code>[PENDENTE_FONTE]</code>); massas molares IUPAC/CIAAW.
    </p>
    <FluxogramaMetodo etapas={etapasFluxo} atual={idAtualFluxo} concluidas={concluidasFluxo} />
  </section>

  <!-- SEGURANÇA -->
  <ListaSeguranca reagentes={reagentesSeg} confirmado={fichasOk} aoConfirmar={() => FICHAS_OBRIGATORIAS.forEach((f) => b.marcarFicha(f))} />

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
        <p class="mono">perda de água: {fmt(100 * b.fAguaMedida, 2)}% da massa
          <FormulaPopover rotulo="f = (m₀ − m)/m₀" calculo={String.raw`$f = \dfrac{${km(b.m0Agua ?? 0, 4)} - ${km(b.pesagens[b.pesagens.length - 1], 4)}}{${km(b.m0Agua ?? 0, 4)}} = ${km(b.fAguaMedida, 4)}$ (${km(100 * b.fAguaMedida, 2)} %)`} /></p>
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
        <p class="mono">fração de CuO {fmt(b.gravimetria.fracaoCuO, 4)} · %Cu = {fmt(b.gravimetria.percentCu, 2)}% · R² {fmt(b.gravimetria.reta.r2, 4)}
          <FormulaPopover rotulo="%Cu = 100·F·inclinação" calculo={String.raw`$\%\text{Cu} = 100 \times ${km(fatorGravimetrico, 4)} \times ${km(b.gravimetria.fracaoCuO, 4)} = ${km(b.gravimetria.percentCu, 2)}\ \%$`} /></p>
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

  <section class="cartao" aria-label="Discussão do experimento">
    <DiscussaoExperimento {cartoes} />
  </section>

  <button type="button" class="botao botao-secundario recomecar" onclick={() => b.recomecar()}>Recomeçar o experimento</button>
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
  .principal { display: grid; gap: var(--espaco-3); }
  .poster { display: grid; gap: var(--espaco-2); justify-items: start; padding: var(--espaco-5) var(--espaco-4); border-radius: var(--raio-md); background: var(--fundo); }
  .poster p { margin: 0; max-width: 60ch; }
  @media (max-width: 700px) { .principal { padding-inline: var(--espaco-1); } }
  .recomecar { justify-self: start; }
</style>

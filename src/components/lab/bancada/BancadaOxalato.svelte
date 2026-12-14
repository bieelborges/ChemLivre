<script lang="ts">
  // ============================================================
  // BancadaOxalato.svelte — a bancada 2 do laboratório virtual.
  // Síntese do K3[Al(C2O4)3]·3H2O e análise por permanganometria
  // (padronização, oxalato, água de hidratação, fórmula). O estado e as
  // regras moram em src/lab/motor/oxalato.svelte.ts; aqui ficam a
  // metodologia escrita, o caderno, o gráfico, as perguntas e (sob
  // demanda) a cena 3D.
  // ============================================================
  import { onDestroy } from 'svelte';
  import dados from '../../../data/lab/oxalato-aluminato-bancada.json';
  import { BancadaOxalato, ETAPAS, FICHAS, LIM, TEORICO, type Modo } from '../../../lab/motor/oxalato.svelte';
  import { MM, massaMolarSal } from '../../../lab/modelos/oxalato-sintese';
  import { RAZAO_OXALATO_POR_MNO4 } from '../../../lab/modelos/permanganometria';
  import PerguntasOxalato from './PerguntasOxalato.svelte';

  const b = new BancadaOxalato(2026);
  const fmt = (x: number, casas: number) => x.toFixed(casas).replace('.', ',').replace('-', '−');
  const modos: { id: Modo; nome: string }[] = [
    { id: 'tutorial', nome: 'Com tutorial' },
    { id: 'sozinho', nome: 'Sozinho' },
    { id: 'livre', nome: 'Bancada livre' },
    { id: 'demonstracao', nome: 'Demonstração' },
  ];
  const S = dados.sintese.reagentes;
  const mmSal3 = massaMolarSal(3, 3);
  const cNominal = dados.padronizacao_kmno4.c_nominal_mol_L;
  const mPadrao = dados.padronizacao_kmno4.massa_alvo_g;
  const vEsperadoPadrao = ((mPadrao / MM.oxalatoDeSodio) / RAZAO_OXALATO_POR_MNO4 / cNominal) * 1000;

  // ---------- modo demonstração: executa o roteiro passo a passo ----------
  let relogio: ReturnType<typeof setInterval> | null = null;
  function demonstrar() {
    b.recomecar();
    b.trocarModo('demonstracao');
    const passos = b.roteiroDemonstracao();
    let k = 0;
    const intervalo = window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 200 : 700;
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
      'tipo;massa (g);volume de KMnO4 (mL)',
      ...b.padroes.map((p) => `padrão;${fmt(p.massa_g, 4)};${fmt(p.volume_mL, 2)}`),
      ...b.amostras.map((p) => `amostra;${fmt(p.massa_g, 4)};${fmt(p.volume_mL, 2)}`),
      ...b.pesagens.map((m, k) => `estufa ciclo ${k};${fmt(m, 4)};`),
    ];
    const url = URL.createObjectURL(new Blob([linhas.join('\n')], { type: 'text/csv' }));
    const a = document.createElement('a');
    a.href = url;
    a.download = 'caderno-oxalato-aluminato.csv';
    a.click();
    URL.revokeObjectURL(url);
  }

  // ---------- bancada 3D (pesada): só carrega quando o aluno entra ----------
  let cena3D = $state<Promise<typeof import('./Bancada3DOxalato.svelte')> | null>(null);

  // ---------- gráfico: volume gasto × massa de Na2C2O4 ----------
  const G = { L: 300, H: 200, e: 44, d: 10, t: 10, b: 32 };
  const mMax = $derived(Math.max(0.2, ...b.padroes.map((p) => p.massa_g)) * 1.1);
  const vMax = $derived(Math.max(30, ...b.padroes.map((p) => p.volume_mL)) * 1.1);
  const gx = (m: number) => G.e + (m / mMax) * (G.L - G.e - G.d);
  const gy = (v: number) => G.H - G.b - (v / vMax) * (G.H - G.t - G.b);
  const reta = $derived(b.padronizadoPorReta?.reta ?? null);

  const atualId = $derived(b.concluido ? '' : b.atual.id);
  const foco = (id: string) => (b.modo === 'tutorial' || b.modo === 'demonstracao') && atualId === id;
  const nomeParaId: Record<string, string> = { KOH: 'KOH', 'alumínio (raspas)': 'Al', 'ácido oxálico': 'acido', etanol: 'etanol', 'oxalato de sódio': 'oxalatoNa', KMnO4: 'kmno4', H2SO4: 'h2so4' };
</script>

<div class="bancada">
  <!-- cabeçalho: modos e progresso -->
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

  <!-- balão do tutorial / objetivo -->
  <div class="balao" aria-live="polite">
    {#if b.concluido}
      <p><strong>Experimento concluído.</strong> Veja o resultado e responda às perguntas no fim da página.</p>
    {:else if b.modo === 'tutorial' || b.modo === 'demonstracao' || b.ajudaVisivel}
      <p><strong>{b.atual.titulo}:</strong> {b.atual.instrucao}</p>
    {:else if b.modo === 'sozinho'}
      <p><strong>Objetivo:</strong> sintetizar o K₃[Al(C₂O₄)₃]·xH₂O, padronizar o KMnO₄, medir o oxalato e a água do produto e propor a fórmula.</p>
      <button type="button" class="botao botao-secundario" onclick={() => b.pedirAjuda()}>Pedir ajuda</button>
    {:else}
      <p><strong>Bancada livre:</strong> tudo liberado, sem roteiro.</p>
    {/if}
  </div>

  {#if b.mensagem}
    <p class={`msg ${b.mensagem.tipo}`} role="status">{b.mensagem.texto}</p>
  {/if}

  <!-- SEGURANÇA -->
  <section class="cartao" class:foco={foco('seguranca')} aria-labelledby="t-seg">
    <h3 id="t-seg">1. Segurança</h3>
    <ul class="fichas">
      {#each dados.reagentes_seguranca.lista as r}
        <li><a href={r.url} target="_blank" rel="noopener" onclick={() => nomeParaId[r.nome] && b.abrirFicha(nomeParaId[r.nome])}>{r.nome}</a> <span class="legenda">(PubChem CID {r.cid})</span></li>
      {/each}
    </ul>
    <p class="legenda">Classificação GHS oficial em cada link; a FISPQ do fornecedor é o documento que vale no laboratório. Na bancada 3D, cada frasco tem a sua ficha. Abertas: {b.fichasAbertas.length}/{FICHAS.length}{b.fichasLidas ? ' ✓' : ''}.</p>
  </section>

  <!-- METODOLOGIA -->
  <section class="cartao metodo" aria-labelledby="t-met">
    <h3 id="t-met">2. Metodologia passo a passo</h3>
    <p class="legenda">
      Quantidades <strong>provisórias</strong> ([PENDENTE_FONTE]) para conferir em J. C. Bailar Jr. e E. M. Jones, <em>Inorganic Syntheses</em>, vol. 1, 1939, p. 36;
      texto em palavras próprias; massas molares pelos pesos atômicos IUPAC/CIAAW. Padronização e estequiometria: Skoog, <em>Fundamentos de Química Analítica</em>, 8ª ed., caps. 19–20 (página a conferir).
    </p>

    <h4>Etapa 1. Síntese do sal de potássio</h4>
    <p>O alumínio, anfótero, dissolve no KOH quente e vira [Al(OH)₄]⁻ (com H₂). O ácido oxálico troca as hidroxilas por oxalato e o complexo cristaliza quando o meio esfria e recebe etanol.</p>
    <ol>
      <li>Pese <strong>{fmt(S[1].massa_g!, 1)} g de KOH</strong> e dissolva em <strong>{S[1].volume_agua_mL} mL de água</strong> no béquer; junte <strong>{fmt(S[0].massa_g!, 1)} g de Al</strong> em raspas.</li>
      <li>Ferva na chapa por cerca de <strong>{LIM.dissolver_min} min</strong>, até o Al sumir (bolhas de H₂).</li>
      <li>Filtre <strong>ainda quente</strong> no funil de Büchner.</li>
      <li>Junte, aos poucos, <strong>{fmt(S[2].massa_g!, 1)} g de ácido oxálico</strong> (assumido di-hidratado), agitando.</li>
      <li>Deixe esfriar até perto da ambiente, junte <strong>{S[3].volume_mL} mL de etanol</strong> e leve ao <strong>banho de gelo por cerca de {LIM.gelo_min} min</strong>.</li>
      <li>Filtre os cristais, lave com etanol gelado e seque ao ar.</li>
    </ol>
    <p class="conta mono">n(Al) = {fmt(S[0].massa_g! / MM.Al, 4)} mol · n(KOH) = {fmt(S[1].massa_g! / MM.KOH, 4)} mol · n(H₂C₂O₄·2H₂O) = {fmt(S[2].massa_g! / MM.acidoDiHidratado, 4)} mol<br />
      Al + 3 KOH + 3 H₂C₂O₄ → K₃[Al(C₂O₄)₃] + 3/2 H₂ + 3 H₂O (1 : 3 : 3)<br />
      limitante pela proporção: {TEORICO.limitante} → n(sal) = {fmt(TEORICO.nProduto, 4)} mol × {fmt(mmSal3, 2)} g/mol (com 3 H₂O) = {fmt(TEORICO.teorico_g, 2)} g teóricos<br />
      rendimento = m obtida ÷ m teórica × 100{#if b.rendimentoPct !== null} = {fmt(b.massaProduto ?? 0, 3)} g ÷ {fmt(b.teoricoReal.teorico_g, 3)} g = {fmt(b.rendimentoPct, 1)}%{/if}</p>

    <h4>Etapa 2. Padronizar o KMnO₄ com oxalato de sódio</h4>
    <p>O permanganato não é padrão primário. O oxalato de sódio é: pesa-se, dissolve-se em água com H₂SO₄ e aquece-se a ≈ {dados.padronizacao_kmno4.temperatura_C} °C (a frio, a reação é lenta). A primeira gota demora a descorar; depois o Mn²⁺ formado catalisa. O ponto final é o rosa que fica por {dados.padronizacao_kmno4.criterio_ponto_final.replace('cor rósea que persiste pelo menos ', '')}.</p>
    <ol>
      <li>Pese cerca de <strong>{fmt(mPadrao, 3)} g de Na₂C₂O₄</strong> (faça pelo menos 3 massas diferentes) e ponha no Erlenmeyer com <strong>{dados.padronizacao_kmno4.agua_mL} mL de água</strong> e <strong>{dados.padronizacao_kmno4.h2so4_mL} mL de H₂SO₄ {fmt(dados.padronizacao_kmno4.h2so4_mol_L, 0)} mol/L</strong>.</li>
      <li>Aqueça na chapa a ≈ 60 °C, leve sob a bureta e titule até o rosa persistir.</li>
    </ol>
    <p class="conta mono">5 C₂O₄²⁻ + 2 MnO₄⁻ + 16 H⁺ → 10 CO₂ + 2 Mn²⁺ + 8 H₂O (n(oxalato) = 2,5 · n(MnO₄⁻))<br />
      esperado para {fmt(mPadrao, 3)} g com c ≈ {fmt(cNominal, 3)} mol/L: V = ({fmt(mPadrao, 3)} g ÷ {fmt(MM.oxalatoDeSodio, 2)} g/mol) ÷ 2,5 ÷ {fmt(cNominal, 3)} mol/L = {fmt(vEsperadoPadrao, 1)} mL<br />
      c = (m/M) ÷ 2,5 ÷ V{#if b.cKMnO4 !== null} = {fmt(b.cKMnO4, 4)} mol/L (a sua, pela reta V × m){/if}</p>

    <h4>Etapa 3. Oxalato e água no produto</h4>
    <ol>
      <li>Antes de titular a amostra, <strong>preveja</strong> o volume (caderno, na bancada 3D).</li>
      <li>Titule cerca de <strong>{fmt(dados.analise_amostra.massa_alvo_g, 3)} g do produto</strong>, em duplicata, como no padrão.</li>
      <li>Macere cerca de <strong>{fmt(dados.hidratacao.massa_alvo_g, 3)} g</strong>, aqueça na estufa a {dados.hidratacao.estufa_C[0]}–{dados.hidratacao.estufa_C[1]} °C e pese a cada ciclo até a massa ficar constante.</li>
    </ol>
    <p class="conta mono">w(C₂O₄) = 2,5 · c · V · M(C₂O₄) ÷ m{#if b.wOxalatoMedida !== null} = {fmt(100 * b.wOxalatoMedida, 1)}%{/if}<br />
      w(H₂O) = (m₀ − m_final) ÷ m₀{#if b.fAguaMedida !== null} = {fmt(100 * b.fAguaMedida, 1)}%{/if}<br />
      K<sub>2n−3</sub>[Al(C₂O₄)<sub>n</sub>]·xH₂O: ache n e x que reproduzem as duas frações (caderno, na bancada 3D).</p>
  </section>

  <!-- BANCADA 3D: o recurso principal (carrega só quando o aluno entra) -->
  <section class="cartao principal" aria-labelledby="t-3d">
    <h3 id="t-3d">3. Bancada 3D</h3>
    {#if !cena3D}
      <div class="poster">
        <p>Toque nos objetos da bancada: pese os reagentes na balança, ferva o Al com KOH na chapa, filtre a vácuo, esfrie no gelo, seque na estufa,
          padronize o KMnO₄ girando a torneira da bureta e destine cada resíduo à bombona certa.</p>
        <button type="button" class="botao botao-principal" onclick={() => (cena3D = import('./Bancada3DOxalato.svelte'))}>Entrar na bancada 3D</button>
        <p class="legenda">Carrega o 3D só agora (cerca de 700 KB).</p>
      </div>
    {:else}
      {#await cena3D}
        <p class="legenda" role="status">Carregando a bancada…</p>
      {:then mod}
        <mod.default {b} />
      {:catch}
        <p class="legenda" role="status">O 3D não carregou neste aparelho (precisa de WebGL). A metodologia acima e as perguntas abaixo continuam valendo.</p>
      {/await}
    {/if}
  </section>

  <!-- CADERNO, GRÁFICO E RESULTADO -->
  <div class="grade">
    <section class="cartao" aria-labelledby="t-cad">
      <h3 id="t-cad">Caderno de laboratório</h3>
      <table>
        <thead><tr><th>tipo</th><th>massa (g)</th><th>V KMnO₄ (mL)</th></tr></thead>
        <tbody>
          {#each b.padroes as p}<tr><td>padrão</td><td class="mono">{fmt(p.massa_g, 4)}</td><td class="mono">{fmt(p.volume_mL, 2)}</td></tr>{/each}
          {#each b.amostras as p}<tr><td>amostra</td><td class="mono">{fmt(p.massa_g, 4)}</td><td class="mono">{fmt(p.volume_mL, 2)}</td></tr>{/each}
          {#if b.massaProduto !== null}<tr><td>produto seco</td><td class="mono">{fmt(b.massaProduto, 4)}</td><td></td></tr>{/if}
          {#each b.pesagens as m, k}<tr><td>estufa, ciclo {k}</td><td class="mono">{fmt(m, 4)}</td><td></td></tr>{/each}
        </tbody>
      </table>
      <button type="button" class="botao botao-secundario" onclick={exportarCSV} disabled={b.padroes.length + b.amostras.length + b.pesagens.length === 0}>Exportar CSV</button>
    </section>

    <section class="cartao" aria-labelledby="t-reta">
      <h3 id="t-reta">Reta da padronização</h3>
      <svg viewBox={`0 0 ${G.L} ${G.H}`} role="img" aria-label={reta ? `Reta V por massa: inclinação ${fmt(reta.inclinacao, 1)} mL por g, R² ${fmt(reta.r2, 4)}` : 'Reta ainda sem pontos suficientes'}>
        <line class="eixo" x1={G.e} y1={G.H - G.b} x2={G.L - G.d} y2={G.H - G.b} />
        <line class="eixo" x1={G.e} y1={G.t} x2={G.e} y2={G.H - G.b} />
        {#each [0, 0.05, 0.1, 0.15, 0.2] as t}{#if t <= mMax}<text class="marca" x={gx(t)} y={G.H - G.b + 14} text-anchor="middle">{fmt(t, 2)}</text>{/if}{/each}
        {#each [0, 10, 20, 30] as t}{#if t <= vMax}<text class="marca" x={G.e - 5} y={gy(t) + 4} text-anchor="end">{t}</text>{/if}{/each}
        <text class="marca" x={(G.L + G.e) / 2} y={G.H - 4} text-anchor="middle">m (Na₂C₂O₄) / g</text>
        {#if reta}<line class="reta" x1={gx(0)} y1={gy(reta.intercepto)} x2={gx(mMax)} y2={gy(reta.intercepto + reta.inclinacao * mMax)} />{/if}
        {#each b.padroes as p}<circle class="ponto" cx={gx(p.massa_g)} cy={gy(p.volume_mL)} r="4" />{/each}
      </svg>
      {#if reta && b.padronizadoPorReta}
        <p class="mono">inclinação {fmt(reta.inclinacao, 1)} mL/g · R² {fmt(reta.r2, 4)} · c(KMnO₄) = {fmt(b.padronizadoPorReta.c, 4)} mol/L</p>
        <p><strong>Erro frente ao valor da simulação:</strong> <span class="mono">{fmt(b.erroPadronizacaoPct ?? 0, 2)}%</span>.</p>
      {:else}
        <p class="legenda">Titule o padrão com 3 ou mais massas diferentes para ver a reta.</p>
      {/if}
      {#if b.formulaOk}
        <p><strong>Fórmula conferida:</strong> K<sub>{2 * b.nOx - 3}</sub>[Al(C₂O₄)<sub>{b.nOx}</sub>]·{b.xAgua}H₂O, com oxalato {fmt(100 * (b.wOxalatoMedida ?? 0), 1)}% e água {fmt(100 * (b.fAguaMedida ?? 0), 1)}% medidos.</p>
        <p class="legenda"><strong>Na literatura:</strong> o sal conhecido é o K₃[Al(C₂O₄)₃]·xH₂O (Bailar e Jones, a conferir); a estrutura do ânion está em Chohan e Pritchard, Acta Cryst. C59 (2003).</p>
      {/if}
    </section>
  </div>

  <!-- PERGUNTAS -->
  <section class="cartao" aria-labelledby="t-perg">
    <h3 id="t-perg">Perguntas</h3>
    <PerguntasOxalato {b} />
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
  .fichas { list-style: none; margin: 0; padding: 0; display: grid; gap: var(--espaco-1); grid-template-columns: repeat(auto-fit, minmax(14rem, 1fr)); }
  .msg { margin: 0; padding: var(--espaco-2) var(--espaco-3); border-radius: var(--raio-sm); }
  .msg.erro { background: var(--erro-suave); color: var(--erro); }
  .msg.aviso { background: var(--aviso-suave); color: var(--aviso); }
  .msg.certo { background: var(--destaque-suave); color: var(--destaque-texto); }
  table { border-collapse: collapse; width: 100%; }
  th, td { text-align: left; padding: var(--espaco-1) var(--espaco-2); border-bottom: var(--borda-fina) solid var(--borda); }
  svg { width: 100%; height: auto; }
  .eixo { stroke: var(--texto-secundario); stroke-width: 1.5; }
  .marca { fill: var(--texto-secundario); font-family: var(--fonte-mono); font-size: var(--tamanho-legenda); }
  .reta { stroke: var(--destaque); stroke-width: 2; }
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

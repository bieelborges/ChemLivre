<script lang="ts">
  // ============================================================
  // BancadaCoAcac.svelte — a bancada 1 do laboratório virtual.
  // Síntese do [Co(acac)3] (Bauer e Drinkard, 1960) e curva de
  // calibração por UV-Vis em etanol. O estado e as regras moram em
  // src/lab/motor/bancada.svelte.ts; aqui ficam só os controles,
  // o caderno, a curva, a lupa e (sob demanda) a cena 3D.
  // ============================================================
  import { onDestroy } from 'svelte';
  import dadosBancada from '../../../data/lab/co-acac3-bancada.json';
  import co from '../../../data/co-acac3.json';
  import { Bancada, ETAPAS, AMOSTRA, MM, type Modo } from '../../../lab/motor/bancada.svelte';
  import { corDaSolucao, epsilonEm, hex } from '../../../lab/modelos/cor';
    import Perguntas from './Perguntas.svelte';

  const b = new Bancada(2026);
  // a síntese agora é leitura do procedimento (sem contas a digitar): as etapas de cálculo do roteiro ficam cumpridas
  $effect(() => {
    if (!b.molsOk || !b.teoricoOk) {
      b.molsOk = true;
      b.teoricoOk = true;
      b.conferir();
    }
  });
  const curva = co.curva_visivel_etanol.pontos;
  const fmt = (x: number, casas: number) => x.toFixed(casas).replace('.', ',').replace('-', '−');
  const corDe = (cMmol: number) => hex(corDaSolucao(curva, cMmol / 1000, 1));

  let novoPadrao = $state('2');
  const modos: { id: Modo; nome: string }[] = [
    { id: 'tutorial', nome: 'Com tutorial' },
    { id: 'sozinho', nome: 'Sozinho' },
    { id: 'livre', nome: 'Bancada livre' },
    { id: 'demonstracao', nome: 'Demonstração' },
  ];

  // ---------- modo demonstração: executa o roteiro passo a passo ----------
  let relogio: ReturnType<typeof setInterval> | null = null;
  function demonstrar() {
    b.recomecar();
    b.trocarModo('demonstracao');
    const passos = b.roteiroDemonstracao();
    let k = 0;
    const intervalo = window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 300 : 1200;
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
    const linhas = ['c (mmol/L);A (595 nm)', ...b.medicoes.map((m) => `${fmt(m.c_mmol, 2)};${fmt(m.A, 4)}`)];
    const url = URL.createObjectURL(new Blob([linhas.join('\n')], { type: 'text/csv' }));
    const a = document.createElement('a');
    a.href = url;
    a.download = 'caderno-co-acac3.csv';
    a.click();
    URL.revokeObjectURL(url);
  }

  // ---------- bancada 3D (pesada): só carrega quando o aluno entra ----------
  let cena3D = $state<Promise<typeof import('./Bancada3D.svelte')> | null>(null);

  // ---------- gráfico da curva ----------
  const G = { L: 300, H: 200, e: 40, d: 10, t: 10, b: 32, cMax: 10, aMax: 1.3 };
  const gx = (c: number) => G.e + (c / G.cMax) * (G.L - G.e - G.d);
  const gy = (a: number) => G.H - G.b - (a / G.aMax) * (G.H - G.t - G.b);

  const atualId = $derived(b.concluido ? '' : b.atual.id);
  const foco = (id: string) => (b.modo === 'tutorial' || b.modo === 'demonstracao') && atualId === id;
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
      <p><strong>Objetivo:</strong> sintetizar o [Co(acac)₃] (cálculos) e determinar a concentração do produto por uma curva de calibração em 595 nm.</p>
      <button type="button" class="botao botao-secundario" onclick={() => b.pedirAjuda()}>Pedir ajuda</button>
    {:else}
      <p><strong>Bancada livre:</strong> tudo liberado, sem roteiro.</p>
    {/if}
  </div>

  {#if b.mensagem}
    <p class={`msg ${b.mensagem.tipo}`} role="status">{b.mensagem.texto}</p>
  {/if}

  <div class="grade">
    <!-- 1. SEGURANÇA -->
    <section class="cartao" class:foco={foco('seguranca')} aria-labelledby="t-seg">
      <h3 id="t-seg">1. Segurança</h3>
      <ul class="fichas">
        {#each dadosBancada.reagentes_seguranca.lista as r}
          <li><a href={r.url} target="_blank" rel="noopener">{r.nome}</a> <span class="legenda">(PubChem CID {r.cid})</span></li>
        {/each}
      </ul>
      <p class="legenda">Classificação GHS oficial em cada link; a FISPQ do fornecedor é o documento que vale no laboratório.</p>
      <button type="button" class="botao botao-secundario" disabled={b.segurancaOk} onclick={() => b.confirmarSeguranca()}>
        {b.segurancaOk ? 'Fichas lidas ✓' : 'Li as fichas e vou usar EPI e capela'}
      </button>
    </section>

    <!-- 2. SÍNTESE (cálculos) -->

  </div>

  <!-- 2. SÍNTESE: metodologia passo a passo (texto, sem recurso interativo) -->
  <section class="cartao metodo" aria-labelledby="t-sin">
    <h3 id="t-sin">2. Síntese: metodologia passo a passo</h3>
    <p class="legenda">
      Procedimento de H. F. Bauer e W. C. Drinkard, <em>J. Am. Chem. Soc.</em> <strong>1960</strong>, 82, 5031–5032,
      descrito com palavras próprias. Massas molares pelos pesos atômicos IUPAC/CIAAW.
    </p>

    <h4>Etapa 1. Intermediário: Na₃[Co(CO₃)₃]·3H₂O (tris(carbonato)cobaltato(III) de sódio)</h4>
    <p>O Co(II) é oxidado a Co(III) pelo H₂O₂ num meio com excesso de bicarbonato, que fornece os ligantes carbonato.</p>
    <ol>
      <li>Dissolva <strong>29,1 g de Co(NO₃)₂·6H₂O</strong> em água até completar <strong>50 mL</strong> e junte
        <strong>10 mL de H₂O₂ 30%</strong> (em excesso).</li>
      <li>Em outro recipiente, prepare uma pasta de <strong>42,0 g de NaHCO₃</strong> em <strong>50 mL de água</strong>
        e resfrie em banho de gelo.</li>
      <li>Goteje a solução de cobalto sobre a pasta fria, <strong>sob agitação constante</strong>.</li>
      <li>Mantenha a mistura a <strong>0 °C por 1 h</strong>, ainda agitando. Forma-se um sólido verde-oliva.</li>
      <li>Filtre. Lave o sólido no próprio filtro com <strong>3 porções de 10 mL de água fria</strong>, depois bem com
        <strong>etanol absoluto</strong> e por fim com <strong>éter seco</strong>.</li>
      <li>Resultado do artigo: <strong>33,3 g (92%)</strong>; o sólido se decompõe a 93 °C.</li>
    </ol>
    <p class="conta mono">n(Co(NO₃)₂·6H₂O) = m/M = 29,1 g ÷ {fmt(MM.nitrato, 2)} g/mol = {fmt(29.1 / MM.nitrato, 3)} mol (o artigo: 0,10 mol)<br />
      n(NaHCO₃) = 42,0 g ÷ 84,01 g/mol = 0,500 mol (o artigo: 0,50 mol), 5 vezes a quantidade de cobalto</p>

    <h4>Etapa 2. Produto: [Co(acac)₃] (tris(acetilacetonato)cobalto(III))</h4>
    <p>Em meio ácido, a acetilacetona (Hacac) desloca os carbonatos, que saem como CO₂; o HNO₃ fornece os prótons.</p>
    <ol>
      <li>Misture <strong>3,6 g do intermediário</strong> (0,01 mol), <strong>3,0 g de acetilacetona</strong> (0,03 mol)
        e <strong>2,0 mL de HNO₃ 70%</strong> numa mistura de <strong>acetona e água a 60%</strong>.</li>
      <li>Aqueça em <strong>refluxo por 30 min</strong>.</li>
      <li>Evapore a solução até aparecer um <strong>precipitado verde</strong>.</li>
      <li>Resfrie e filtre.</li>
      <li>Recristalize em <strong>acetona e água</strong>.</li>
      <li>Resultado do artigo: <strong>3,4 g (95% do teórico)</strong>; decompõe a 220 °C.</li>
    </ol>
    <p class="conta mono">Na₃[Co(CO₃)₃]·3H₂O + 3 Hacac + 3 HNO₃ → [Co(acac)₃] + 3 NaNO₃ + 3 CO₂ + 6 H₂O<br />
      n(intermediário) = 3,6 g ÷ {fmt(MM.intermediario, 2)} g/mol = {fmt(3.6 / MM.intermediario, 5)} mol<br />
      proporção 1 : 1 → m teórica = {fmt(3.6 / MM.intermediario, 5)} mol × {fmt(MM.produto, 2)} g/mol = {fmt((3.6 / MM.intermediario) * MM.produto, 2)} g<br />
      rendimento = 3,4 g ÷ {fmt((3.6 / MM.intermediario) * MM.produto, 2)} g = {fmt((100 * 3.4) / ((3.6 / MM.intermediario) * MM.produto), 0)}% (o artigo informa 95%)</p>
    <p class="legenda">A equação foi balanceada por contagem de átomos (o artigo não a escreve). O artigo não traz espectro
      UV-Vis; os dados de absorção usados na bancada vêm de Barnum (1961).</p>
  </section>

  <!-- BANCADA 3D: o recurso principal (carrega só quando o aluno entra) -->
  <section class="cartao principal" aria-labelledby="t-3d">
    <h3 id="t-3d">3. Bancada: padrões e espectrofotômetro</h3>
    {#if !cena3D}
      <div class="poster">
        <p>Toque nos objetos da bancada: encha a cubeta, coloque no aparelho, gire o seletor de λ, ajuste 0% T e 100% T e
          abra o espectrofotômetro para ver a luz passar pela rede e pela cubeta.</p>
        <button type="button" class="botao botao-principal" onclick={() => (cena3D = import('./Bancada3D.svelte'))}>Entrar na bancada 3D</button>
        <p class="legenda">Carrega cerca de 700 KB. Sem 3D, use a versão leve logo abaixo.</p>
      </div>
    {:else}
      {#await cena3D}
        <p class="legenda" role="status">Carregando a bancada…</p>
      {:then mod}
        <mod.default {b} />
      {:catch}
        <p class="legenda" role="status">O 3D não carregou neste aparelho; use a versão leve abaixo.</p>
      {/await}
    {/if}
    <details class="leve">
      <summary>Versão leve (sem 3D)</summary>
      <div class="grade">
    <!-- 3. PADRÕES -->
    <section class="cartao" class:foco={foco('padroes')} aria-labelledby="t-pad">
      <h3 id="t-pad">3. Padrões em etanol</h3>
      <label class="campo">
        <span>Concentração (mmol/L)</span>
        <input type="number" min="0.5" max="12" step="0.5" bind:value={novoPadrao} />
        <button type="button" class="botao botao-secundario" onclick={() => b.prepararPadrao(Number(novoPadrao))}>Preparar balão</button>
      </label>
      <ul class="baloes" aria-label="Padrões preparados">
        {#each b.padroes as c, k}
          <li>
            <span class="balao-cor" style={`background: ${corDe(c)}`} aria-hidden="true"></span>
            <span class="mono">{fmt(c, 1)} mmol/L</span>
            <button type="button" class="mini" onclick={() => b.colocar({ tipo: 'padrao', k })} aria-label={`Colocar o padrão de ${fmt(c, 1)} mmol/L na cubeta`}>→ cubeta</button>
          </li>
        {/each}
      </ul>
      <p class="legenda">Cor de cada balão calculada pelo espectro (Beer–Lambert + CIE 1931).</p>
    </section>

    <!-- 4. ESPECTROFOTÔMETRO -->
    <section class="cartao" class:foco={foco('lambda') || foco('zero') || foco('branco') || foco('medir') || foco('amostra')} aria-labelledby="t-esp">
      <h3 id="t-esp">4. Espectrofotômetro (feixe único)</h3>
      <label class="campo">
        <span>λ = <span class="mono">{b.lambdaNm} nm</span> (faixa {dadosBancada.espectrofotometro.faixa_nm[0]}–{dadosBancada.espectrofotometro.faixa_nm[1]} nm)</span>
        <input type="range" min={dadosBancada.espectrofotometro.faixa_nm[0]} max={dadosBancada.espectrofotometro.faixa_nm[1]} step="5" value={b.lambdaNm} oninput={(e) => b.ajustarLambda(Number((e.currentTarget as HTMLInputElement).value))} aria-label="Comprimento de onda" />
      </label>
      <p class="legenda mono">ε({b.lambdaNm} nm) ≈ {fmt(epsilonEm(b.lambdaNm, curva), 0)} L mol⁻¹ cm⁻¹</p>
      <div class="linha-botoes" role="group" aria-label="Cubeta">
        <button type="button" class="mini" aria-pressed={b.cubeta.tipo === 'vazia'} onclick={() => b.colocar({ tipo: 'vazia' })}>Retirar cubeta</button>
        <button type="button" class="mini" aria-pressed={b.cubeta.tipo === 'branco'} onclick={() => b.colocar({ tipo: 'branco' })}>Cubeta com etanol (branco)</button>
        <button type="button" class="mini" aria-pressed={b.cubeta.tipo === 'amostra'} onclick={() => b.colocar({ tipo: 'amostra' })}>Cubeta com o produto</button>
      </div>
      <p class="legenda">Na cubeta: <strong>{b.cubeta.tipo === 'vazia' ? 'nada (bloqueador no feixe)' : b.cubeta.tipo === 'branco' ? 'etanol puro' : b.cubeta.tipo === 'amostra' ? `produto (${AMOSTRA.massa_mg} mg em ${AMOSTRA.volume_mL} mL)` : `padrão de ${fmt(b.padroes[b.cubeta.k], 1)} mmol/L`}</strong></p>
      <div class="linha-botoes">
        <button type="button" class="botao botao-secundario" onclick={() => b.fazerZero()}>Ajustar 0% T {b.zeroFeito ? '✓' : ''}</button>
        <button type="button" class="botao botao-secundario" onclick={() => b.fazerBranco()}>Ajustar 100% T {b.brancoFeito ? '✓' : ''}</button>
        <button type="button" class="botao botao-principal" onclick={() => b.medir()}>Medir</button>
      </div>
      <p class="mostrador mono" aria-live="polite">
        {#if b.ultimaLeitura?.ok}T = {fmt(b.ultimaLeitura.T * 100, 1)}% · A = {fmt(b.ultimaLeitura.A, 3)}{:else}— · —{/if}
      </p>
      <p class="legenda">Ruído de 0,3% T, típico de aparelhos de preço moderado (Skoog, cap. 13, p. 283).</p>
    </section>
      </div>
    </details>
  </section>

  <!-- CADERNO, CURVA E RESULTADO -->
  <div class="grade">
    <section class="cartao" aria-labelledby="t-cad">
      <h3 id="t-cad">Caderno de laboratório</h3>
      <table>
        <thead><tr><th>c (mmol/L)</th><th>A (595 nm)</th></tr></thead>
        <tbody>
          {#each b.medicoes as m}<tr><td class="mono">{fmt(m.c_mmol, 2)}</td><td class="mono">{fmt(m.A, 4)}</td></tr>{/each}
          {#if b.leituraAmostra !== null}<tr><td>produto</td><td class="mono">{fmt(b.leituraAmostra, 4)}</td></tr>{/if}
        </tbody>
      </table>
      <button type="button" class="botao botao-secundario" onclick={exportarCSV} disabled={b.medicoes.length === 0}>Exportar CSV</button>
    </section>

    <section class="cartao" aria-labelledby="t-curva">
      <h3 id="t-curva">Curva de calibração</h3>
      <svg viewBox={`0 0 ${G.L} ${G.H}`} role="img" aria-label={b.reta ? `Curva: inclinação ${fmt(b.reta.inclinacao, 1)} L por mol, R² ${fmt(b.reta.r2, 4)}` : 'Curva de calibração ainda sem pontos suficientes'}>
        <line class="eixo" x1={G.e} y1={G.H - G.b} x2={G.L - G.d} y2={G.H - G.b} />
        <line class="eixo" x1={G.e} y1={G.t} x2={G.e} y2={G.H - G.b} />
        {#each [0, 2, 4, 6, 8, 10] as t}<text class="marca" x={gx(t)} y={G.H - G.b + 14} text-anchor="middle">{t}</text>{/each}
        {#each [0, 0.5, 1] as t}<text class="marca" x={G.e - 5} y={gy(t) + 4} text-anchor="end">{fmt(t, 1)}</text>{/each}
        <text class="marca" x={(G.L + G.e) / 2} y={G.H - 4} text-anchor="middle">c (mmol/L)</text>
        {#if b.reta}<line class="reta" x1={gx(0)} y1={gy(b.reta.intercepto)} x2={gx(G.cMax)} y2={gy(b.reta.intercepto + (b.reta.inclinacao * G.cMax) / 1000)} />{/if}
        {#each b.medicoes as m}<circle class="ponto" cx={gx(m.c_mmol)} cy={gy(m.A)} r="4" />{/each}
        {#if b.cAmostraMedida !== null && b.leituraAmostra !== null}<circle class="amostra" cx={gx(b.cAmostraMedida)} cy={gy(b.leituraAmostra)} r="5" />{/if}
      </svg>
      {#if b.reta}
        <p class="mono">inclinação {fmt(b.reta.inclinacao, 1)} L/mol · intercepto {fmt(b.reta.intercepto, 4)} · R² {fmt(b.reta.r2, 4)}</p>
      {/if}
      {#if b.cAmostraMedida !== null}
        <p><strong>Produto:</strong> <span class="mono">{fmt(b.cAmostraMedida, 2)} mmol/L</span> pela curva (verdadeira: <span class="mono">{fmt(b.cAmostraVerdadeira, 2)} mmol/L</span>, erro de <span class="mono">{fmt((100 * (b.cAmostraMedida - b.cAmostraVerdadeira)) / b.cAmostraVerdadeira, 1)}%</span>).</p>
        <p class="legenda"><strong>Na pesquisa real:</strong> Bauer e Drinkard (J. Am. Chem. Soc. 1960, 82, 5031) obtiveram {fmt(dadosBancada.sintese.produto.rendimento_g, 1)} g de [Co(acac)₃] ({dadosBancada.sintese.produto.rendimento_pct}% do teórico); Barnum (1961) mediu λmáx = 595 nm e log ε = 2,10 em etanol.</p>
      {/if}
    </section>

  </div>

  <!-- PERGUNTAS -->
  <section class="cartao" aria-labelledby="t-perg">
    <h3 id="t-perg">Perguntas</h3>
    <Perguntas {b} />
  </section>

  <button type="button" class="botao botao-secundario recomecar" onclick={() => { parar(); b.recomecar(); }}>Recomeçar o experimento</button>
</div>

<style>
  .bancada {
    display: grid;
    gap: var(--espaco-4);
  }
  .topo {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    justify-content: space-between;
    gap: var(--espaco-3);
  }
  .modos,
  .linha-botoes {
    display: flex;
    flex-wrap: wrap;
    gap: var(--espaco-2);
  }
  .modos [aria-pressed='true'],
  .mini[aria-pressed='true'] {
    outline: var(--contorno-foco) solid var(--destaque);
  }
  .progresso {
    margin: 0;
  }
  .balao {
    padding: var(--espaco-3);
    border-radius: var(--raio-md);
    background: var(--destaque-suave);
    color: var(--texto);
    display: grid;
    gap: var(--espaco-2);
    justify-items: start;
  }
  .balao p {
    margin: 0;
  }
  .grade {
    display: grid;
    gap: var(--espaco-3);
    grid-template-columns: repeat(auto-fit, minmax(min(100%, calc(var(--espaco-6) * 5)), 1fr));
  }
  .cartao {
    display: grid;
    gap: var(--espaco-2);
    align-content: start;
  }
  .cartao h3 {
    margin: 0;
  }
  /* o aparelho/etapa da vez brilha (contorno em --destaque), como pede o guia */
  .foco {
    outline: var(--contorno-foco) solid var(--destaque);
    outline-offset: var(--contorno-foco);
  }
  .fichas,
  .baloes {
    list-style: none;
    margin: 0;
    padding: 0;
    display: grid;
    gap: var(--espaco-1);
  }
  .baloes li {
    display: flex;
    align-items: center;
    gap: var(--espaco-2);
  }
  .balao-cor {
    width: var(--espaco-4);
    height: var(--espaco-4);
    border-radius: var(--raio-pilula);
    border: var(--borda-fina) solid var(--texto-secundario);
  }
  .campo {
    display: grid;
    gap: var(--espaco-1);
  }
  input {
    min-height: var(--altura-toque);
    padding: 0 var(--espaco-2);
    border: var(--borda-fina) solid var(--borda);
    border-radius: var(--raio-sm);
    background: var(--superficie);
    color: var(--texto);
    font: inherit;
  }
  input[type='range'] {
    padding: 0;
    border: 0;
    accent-color: var(--destaque);
  }
  .mini {
    min-height: var(--altura-toque);
    padding: 0 var(--espaco-3);
    border: var(--borda-fina) solid var(--borda);
    border-radius: var(--raio-pilula);
    background: var(--superficie);
    color: var(--texto);
    font: inherit;
    font-size: var(--tamanho-rotulo);
    cursor: pointer;
  }
  .mostrador {
    margin: 0;
    padding: var(--espaco-2) var(--espaco-3);
    border-radius: var(--raio-sm);
    background: var(--fundo);
    color: var(--texto);
    font-size: var(--tamanho-h3);
  }
  .msg {
    margin: 0;
    padding: var(--espaco-2) var(--espaco-3);
    border-radius: var(--raio-sm);
  }
  .msg.erro {
    background: var(--erro-suave);
    color: var(--erro);
  }
  .msg.aviso {
    background: var(--aviso-suave);
    color: var(--aviso);
  }
  .msg.certo {
    background: var(--destaque-suave);
    color: var(--destaque-texto);
  }
  table {
    border-collapse: collapse;
    width: 100%;
  }
  th,
  td {
    text-align: left;
    padding: var(--espaco-1) var(--espaco-2);
    border-bottom: var(--borda-fina) solid var(--borda);
  }
  svg {
    width: 100%;
    height: auto;
  }
  .eixo {
    stroke: var(--texto-secundario);
    stroke-width: 1.5;
  }
  .marca {
    fill: var(--texto-secundario);
    font-family: var(--fonte-mono);
    font-size: var(--tamanho-legenda);
  }
  .reta {
    stroke: var(--destaque);
    stroke-width: 2;
  }
  .ponto {
    fill: var(--superficie);
    stroke: var(--texto);
    stroke-width: 2;
  }
  .amostra {
    fill: var(--aviso);
  }
  .metodo h4 {
    margin: var(--espaco-2) 0 0;
  }
  .metodo ol {
    margin: 0;
    padding-left: var(--espaco-4);
    display: grid;
    gap: var(--espaco-1);
  }
  .metodo p {
    margin: 0;
  }
  .conta {
    padding: var(--espaco-2) var(--espaco-3);
    border-radius: var(--raio-sm);
    background: var(--fundo);
    font-size: var(--tamanho-rotulo);
  }
  .principal {
    gap: var(--espaco-3);
  }
  .poster {
    display: grid;
    gap: var(--espaco-2);
    justify-items: start;
    padding: var(--espaco-5) var(--espaco-4);
    border-radius: var(--raio-md);
    background: var(--fundo);
  }
  .poster p {
    margin: 0;
    max-width: 60ch;
  }
  .leve summary {
    cursor: pointer;
    min-height: var(--altura-toque);
    display: flex;
    align-items: center;
  }
  @media (max-width: 700px) {
    .principal {
      padding-inline: var(--espaco-1);
    }
  }
  .recomecar {
    justify-self: start;
  }
</style>

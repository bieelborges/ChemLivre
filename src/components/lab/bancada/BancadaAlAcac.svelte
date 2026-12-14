<script lang="ts">
  // ============================================================
  // BancadaAlAcac.svelte — a bancada I-1 do laboratório virtual.
  // Síntese do tris(acetilacetonato)alumínio(III) com pHmetro e bureta.
  // O estado e as regras moram em src/lab/motor/al-acac.svelte.ts; aqui
  // ficam os modos, a metodologia escrita, o caderno, a curva, as
  // perguntas e (sob demanda) a cena 3D.
  // ============================================================
  import { onDestroy } from 'svelte';
  import dados from '../../../data/lab/al-acac3-bancada.json';
  import { BancadaAlAcac, ENTRADA, ETAPAS, C_NH3, SIM, TEORICO, V_EQ_mL, type Modo } from '../../../lab/motor/al-acac.svelte';
  import { MM } from '../../../lab/modelos/al-acac-sintese';
  import PerguntasAlAcac from './PerguntasAlAcac.svelte';

  const b = new BancadaAlAcac(2026);
  const fmt = (x: number, casas: number) => x.toFixed(casas).replace('.', ',').replace('-', '−');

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
    const intervalo = window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 120 : 380;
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
    const linhas = ['V NH3 (mL);pH (pHmetro)', ...b.pontos.map((p) => `${fmt(p.v, 2)};${fmt(p.pH, 2)}`)];
    const url = URL.createObjectURL(new Blob([linhas.join('\n')], { type: 'text/csv' }));
    const a = document.createElement('a');
    a.href = url;
    a.download = 'caderno-al-acac3.csv';
    a.click();
    URL.revokeObjectURL(url);
  }

  // ---------- bancada 3D (pesada): só carrega quando o aluno entra ----------
  let cena3D = $state<Promise<typeof import('./Bancada3DAlAcac.svelte')> | null>(null);

  // ---------- gráfico pH × V ----------
  const G = { L: 300, H: 200, e: 40, d: 10, t: 10, b: 32, vMax: 16, pMax: 12 };
  const gx = (v: number) => G.e + (v / G.vMax) * (G.L - G.e - G.d);
  const gy = (p: number) => G.H - G.b - (p / G.pMax) * (G.H - G.t - G.b);
  const caminho = $derived(b.pontos.map((p, k) => `${k ? 'L' : 'M'}${gx(p.v).toFixed(1)},${gy(p.pH).toFixed(1)}`).join(' '));
  const ultimos = $derived(b.pontos.slice(-10));
  const t = $derived(b.teoricoReal);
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
      <p><strong>Objetivo:</strong> sintetizar o [Al(acac)₃] gotejando amônia com o pHmetro (pH 7 a 8), calcular o rendimento e destinar os resíduos.</p>
      <button type="button" class="botao botao-secundario" onclick={() => b.pedirAjuda()}>Pedir ajuda</button>
    {:else}
      <p><strong>Bancada livre:</strong> tudo liberado, sem roteiro. A recristalização aparece só aqui.</p>
    {/if}
  </div>

  {#if b.mensagem}
    <p class={`msg ${b.mensagem.tipo}`} role="status">{b.mensagem.texto}</p>
  {/if}

  <!-- 1. SEGURANÇA -->
  <section class="cartao" aria-labelledby="t-seg">
    <h3 id="t-seg">1. Segurança</h3>
    <ul class="fichas">
      {#each dados.reagentes_seguranca.lista as r}
        <li><a href={r.url} target="_blank" rel="noopener">{r.nome}</a> <span class="legenda">(PubChem{typeof r.cid === 'number' ? ` CID ${r.cid}` : ': busca por nome'})</span></li>
      {/each}
    </ul>
    <p class="legenda">Classificação GHS oficial em cada link; a FISPQ do fornecedor é o documento que vale no laboratório.</p>
    <button type="button" class="botao botao-secundario" disabled={b.fichasLidas} onclick={() => b.lerFichas()}>
      {b.fichasLidas ? 'Fichas lidas ✓' : 'Li as fichas e vou usar EPI e capela'}
    </button>
  </section>

  <!-- 2. METODOLOGIA ESCRITA -->
  <section class="cartao metodo" aria-labelledby="t-sin">
    <h3 id="t-sin">2. Síntese: metodologia passo a passo</h3>
    <p class="legenda">
      Síntese do [Al(acac)₃] na linha de A. C. Boita e E. M. Jones, <em>Inorganic Syntheses</em>, vol. 2, p. 25
      [PENDENTE_FONTE: conferir ano, volume e quantidades], descrita com palavras próprias. As quantidades abaixo são
      provisórias (trocar pelas do artigo). Massas molares pelos pesos atômicos IUPAC/CIAAW.
    </p>
    <p>
      O Al³⁺ é um ácido duro e o acetilacetonato (acac⁻) é um doador O,O duro: eles formam um quelato neutro, de três
      anéis de 6 membros, pouco solúvel em água. Mas o ligante entra como Hacac, um ácido fraco: só vira acac⁻ se uma
      base retirar o H⁺. Por isso o pH sobe aos poucos com a amônia, e o complexo precipita.
    </p>
    <ol>
      <li>Pese ≈ <strong>{fmt(ENTRADA.mSal_g, 1)} g de Al(NO₃)₃·9H₂O</strong> (tare a balança com o vidro de relógio) e dissolva em
        <strong>30 mL de água</strong> no béquer de 100 mL, com a barra magnética girando.</li>
      <li>Mergulhe o eletrodo do <strong>pHmetro calibrado</strong> (tampões 4,00 e 7,00). Junte <strong>{fmt(ENTRADA.vHacac_mL, 1)} mL de acetilacetona</strong>
        sob agitação. O pH <em>cai</em>: cada acac⁻ que se liga libera um H⁺.</li>
      <li>Goteje <strong>NH₃ {fmt(C_NH3, 1)} mol/L</strong> da bureta. Rápido no começo; <strong>gota a gota</strong> perto do salto de pH
        (≈ {fmt(V_EQ_mL, 0)} mL). Pare quando o pHmetro marcar <strong>entre 7 e 8</strong>. Jorro perto do salto forma gel de Al(OH)₃; passar de pH 8 também estraga.</li>
      <li>Resfrie o béquer em <strong>banho de gelo</strong>, filtre a vácuo no funil de Büchner e lave com <strong>10 mL de água gelada</strong>.</li>
      <li>Seque em estufa a <strong>≈ {SIM.secagem_C_roteiro} °C</strong> (acima de {SIM.limite_secagem_C} °C o complexo sublima), pese e calcule o rendimento.</li>
      <li>Teste a pureza: o produto deve dissolver por inteiro em clorofórmio. No modo livre, recristalize (solvente do artigo: [PENDENTE_FONTE]).</li>
    </ol>
    <p class="conta mono">
      n(Al) = m ÷ M = {fmt(ENTRADA.mSal_g, 1)} g ÷ {fmt(MM.nitratoNona, 2)} g/mol = {fmt(TEORICO.nAl * 1000, 2)} mmol<br />
      n(Hacac) = V · ρ ÷ M = {fmt(ENTRADA.vHacac_mL, 1)} mL × 0,975 g/mL ÷ {fmt(MM.Hacac, 2)} g/mol = {fmt(TEORICO.nHacac * 1000, 1)} mmol (≈ {fmt(TEORICO.razaoHacacPorAl, 2)} por Al; precisa de 3)<br />
      Al(NO₃)₃·9H₂O + 3 Hacac + 3 NH₃ → [Al(acac)₃] + 3 NH₄NO₃ + 9 H₂O<br />
      limitante: {TEORICO.limitante} → m teórica = {fmt(TEORICO.nProduto * 1000, 2)} mmol × {fmt(MM.AlAcac3, 2)} g/mol = {fmt(TEORICO.teorico_g, 2)} g<br />
      V(NH₃) no salto = 3 · n(Al) ÷ c = 3 × {fmt(TEORICO.nAl * 1000, 2)} mmol ÷ {fmt(C_NH3, 1)} mol/L = {fmt(V_EQ_mL, 1)} mL<br />
      rendimento = m obtida ÷ m teórica × 100
    </p>
    {#if b.salPesado !== null}
      <p class="conta mono">
        Com as SUAS quantidades: n(Al) = {fmt(t.nAl * 1000, 2)} mmol · n(Hacac) = {fmt(t.nHacac * 1000, 1)} mmol · limitante: {t.limitante} · m teórica = {fmt(t.teorico_g, 3)} g
      </p>
    {/if}
  </section>

  <!-- BANCADA 3D: o recurso principal (carrega só quando o aluno entra) -->
  <section class="cartao principal" aria-labelledby="t-3d">
    <h3 id="t-3d">3. Bancada: pesar, gotejar com o pHmetro, filtrar e secar</h3>
    {#if !cena3D}
      <div class="poster">
        <p>Toque nos objetos da bancada: pese o sal, junte o Hacac, calibre o pHmetro e arraste a torneira da bureta para gotejar a
          amônia vendo o pH subir e o precipitado surgir. Depois filtre no Büchner, seque na estufa e leve os resíduos às bombonas.</p>
        <button type="button" class="botao botao-principal" onclick={() => (cena3D = import('./Bancada3DAlAcac.svelte'))}>Entrar na bancada 3D</button>
        <p class="legenda">Carrega o 3D (cerca de 700 KB além do que a página já tem). Sem 3D, o roteiro escrito acima e as perguntas abaixo continuam valendo.</p>
      </div>
    {:else}
      {#await cena3D}
        <p class="legenda" role="status">Carregando a bancada…</p>
      {:then mod}
        <mod.default {b} />
      {:catch}
        <p class="legenda" role="status">O 3D não carregou neste aparelho (WebGL). Siga o roteiro escrito acima; as perguntas abaixo usam os dados que a bancada anota.</p>
      {/await}
    {/if}
  </section>

  <!-- CADERNO, CURVA E RESULTADO -->
  <div class="grade">
    <section class="cartao" aria-labelledby="t-cad">
      <h3 id="t-cad">Caderno de laboratório</h3>
      <p class="mono">sal: {b.salPesado === null ? '—' : `${fmt(b.salPesado, 4)} g`} · Hacac: {b.vHacacAdic === null ? '—' : `${fmt(b.vHacacAdic, 1)} mL`} · pHmetro {b.phmetroCalibrado ? 'calibrado' : 'sem calibrar'}</p>
      <table>
        <thead><tr><th>V de NH₃ (mL)</th><th>pH (pHmetro)</th></tr></thead>
        <tbody>
          {#each ultimos as p}<tr><td class="mono">{fmt(p.v, 2)}</td><td class="mono">{fmt(p.pH, 2)}</td></tr>{/each}
        </tbody>
      </table>
      <p class="legenda">{b.pontos.length} pontos anotados (a tabela mostra os 10 últimos; o CSV leva todos).</p>
      {#if b.massaProduto !== null}
        <p><strong>Produto:</strong> <span class="mono">{fmt(b.massaProduto, 4)} g</span> de {fmt(t.teorico_g, 3)} g teóricos (limitante: {t.limitante}) = <span class="mono">{fmt(b.rendimentoPct ?? 0, 1)}%</span></p>
      {/if}
      <button type="button" class="botao botao-secundario" onclick={exportarCSV} disabled={b.pontos.length === 0}>Exportar CSV</button>
    </section>

    <section class="cartao" aria-labelledby="t-curva">
      <h3 id="t-curva">Curva de pH</h3>
      <svg viewBox={`0 0 ${G.L} ${G.H}`} role="img" aria-label={b.pontos.length ? `Curva de pH lida pelo pHmetro: ${b.pontos.length} pontos, de ${fmt(b.pontos[0].pH, 1)} a ${fmt(b.pontos[b.pontos.length - 1].pH, 1)}` : 'Curva de pH ainda sem pontos'}>
        <line class="eixo" x1={G.e} y1={G.H - G.b} x2={G.L - G.d} y2={G.H - G.b} />
        <line class="eixo" x1={G.e} y1={G.t} x2={G.e} y2={G.H - G.b} />
        <rect class="faixa" x={G.e} y={gy(8)} width={G.L - G.e - G.d} height={gy(7) - gy(8)} />
        {#each [0, 4, 8, 12, 16] as v}<text class="marca" x={gx(v)} y={G.H - G.b + 14} text-anchor="middle">{v}</text>{/each}
        {#each [0, 4, 8, 12] as p}<text class="marca" x={G.e - 5} y={gy(p) + 4} text-anchor="end">{p}</text>{/each}
        <text class="marca" x={(G.L + G.e) / 2} y={G.H - 4} text-anchor="middle">V de NH₃ (mL)</text>
        <text class="marca" x="4" y={G.t + 8}>pH</text>
        {#if b.pontos.length > 1}<path class="reta" d={caminho} />{/if}
        {#each b.pontos as p, k}{#if k % 3 === 0 || k === b.pontos.length - 1}<circle class="ponto" cx={gx(p.v)} cy={gy(p.pH)} r="2.5" />{/if}{/each}
        {#if b.saltoMedido !== null}<line class="guia" x1={gx(b.saltoMedido)} y1={G.t} x2={gx(b.saltoMedido)} y2={G.H - G.b} />{/if}
      </svg>
      <p class="legenda">Faixa sombreada: pH 7 a 8, onde o roteiro manda parar. {#if b.saltoMedido !== null}Linha tracejada: salto em {fmt(b.saltoMedido, 2)} mL (conta: {fmt(b.vEq, 2)} mL).{/if}</p>
      {#if b.rendimentoPct !== null}
        <p class="legenda"><strong>Na pesquisa real:</strong> o rendimento e as condições vêm do artigo primário (a conferir). Aqui o modelo é didático: ≈ {fmt(SIM.rendimento_didatico * 100, 0)}% sem erros de bancada.</p>
      {/if}
      {#if b.erros.length}
        <p class="msg aviso">Erros de bancada desta execução: {b.erros.map((e) => ({ gel: 'jorro perto do salto (gel de Al(OH)₃)', semResfriar: 'filtrou sem resfriar', secagemQuente: 'secou quente demais', semCapela: 'solvente fora da capela', phAlto: 'passou de pH 8' } as Record<string, string>)[e] ?? e).join('; ')}.</p>
      {/if}
    </section>
  </div>

  <!-- PERGUNTAS -->
  <section class="cartao" aria-labelledby="t-perg">
    <h3 id="t-perg">Perguntas</h3>
    <PerguntasAlAcac {b} />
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
  .modos {
    display: flex;
    flex-wrap: wrap;
    gap: var(--espaco-2);
  }
  .modos [aria-pressed='true'] {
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
  .fichas {
    list-style: none;
    margin: 0;
    padding: 0;
    display: grid;
    gap: var(--espaco-1);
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
    fill: none;
    stroke: var(--destaque);
    stroke-width: 2;
  }
  .ponto {
    fill: var(--superficie);
    stroke: var(--texto);
    stroke-width: 1.5;
  }
  .faixa {
    fill: var(--destaque-suave);
    opacity: 0.7;
  }
  .guia {
    stroke: var(--aviso);
    stroke-dasharray: 4 4;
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
  @media (max-width: 700px) {
    .principal {
      padding-inline: var(--espaco-1);
    }
  }
  .recomecar {
    justify-self: start;
  }
</style>

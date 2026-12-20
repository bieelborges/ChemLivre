<script lang="ts">
  // ============================================================
  // BancadaTitulacao.svelte — a bancada A-2 do laboratório virtual.
  // Padronização do NaOH com KHP e titulação do H₃PO₄ (visual e potenciométrica).
  // O estado e as regras moram em src/lab/motor/titulacao-acido-base.svelte.ts; aqui
  // ficam: modos, a bancada 3D no topo, segurança, fluxograma da metodologia,
  // caderno, curva e a discussão. Os 4 quadros moram na parede da cena 3D.
  // ============================================================
  import 'katex/dist/katex.min.css';
  import dados from '../../../data/lab/titulacao-acido-base.json';
  import { BancadaTitulacao, ETAPAS, M_KHP, N_REPLICAS, NOMES_ERROS, SIM, V1_TEORICO, V2_TEORICO, type Modo } from '../../../lab/motor/titulacao-acido-base.svelte';
  import { derivadas, mediaDesvio } from '../../../lab/modelos/titulacao-acido-base';
  import FluxogramaMetodo, { type EtapaFluxo } from './FluxogramaMetodo.svelte';
  import FormulaPopover from './FormulaPopover.svelte';
  import ListaSeguranca from './ListaSeguranca.svelte';
  import DiscussaoExperimento, { type CartaoDiscussao } from './DiscussaoExperimento.svelte';
  import QuadroAmpliado from './QuadroAmpliado.svelte';

  const b = new BancadaTitulacao(2026);
  const fmt = (x: number, casas: number) => x.toFixed(casas).replace('.', ',').replace('-', '−');
  const tex = (x: number, casas: number) => x.toFixed(casas).replace('.', '{,}').replace('-', '-');

  const modos: { id: Modo; nome: string }[] = [
    { id: 'tutorial', nome: 'Com tutorial' },
    { id: 'sozinho', nome: 'Sozinho' },
    { id: 'livre', nome: 'Bancada livre' },
    { id: 'demonstracao', nome: 'Demonstração' },
  ];

  // ---------- bancada 3D (pesada): só carrega quando o aluno entra ----------
  let cena3D = $state<Promise<typeof import('./Bancada3DTitulacao.svelte')> | null>(null);
  const entrar3D = () => (cena3D ??= import('./Bancada3DTitulacao.svelte'));
  function escolherModo(m: Modo) {
    if (m === 'demonstracao') {
      b.recomecar();
      b.trocarModo('demonstracao');
      entrar3D();
      return;
    }
    b.trocarModo(m);
  }

  // ---------- quadros da parede (texto inteiro) ----------
  let quadroAberto = $state(false);
  let quadroAtual = $state(0);
  const quadros = dados.quadros.itens;
  function abrirQuadro(alvo: string) {
    quadroAtual = Math.max(0, quadros.findIndex((q) => q.alvo === alvo));
    quadroAberto = true;
  }
  const quadroTexto = $derived(`${quadros[quadroAtual].texto}\nFonte: ${quadros[quadroAtual].fonte}`);

  // ---------- caderno: exportar CSV ----------
  function exportarCSV() {
    const linhas = ['V NaOH (mL);pH (pHmetro)', ...b.pontos.map((p) => `${fmt(p.v, 2)};${fmt(p.pH, 2)}`)];
    const url = URL.createObjectURL(new Blob([linhas.join('\n')], { type: 'text/csv' }));
    const a = document.createElement('a');
    a.href = url;
    a.download = 'caderno-titulacao-acido-base.csv';
    a.click();
    URL.revokeObjectURL(url);
  }

  // ---------- segurança: uma linha por reagente ----------
  const pictos: Record<string, string[]> = Object.fromEntries(dados.cena.rotulos_frascos.itens.map((i) => [i.alvo, i.pictogramas]));
  const formulas = ['KHC8H4O4', 'NaOH(aq)', 'H3PO4(aq)', 'C21H14Br4O5S', 'C20H14O4'];
  const ghsPor = ['frasco-khp', 'frasco-naoh', 'frasco-h3po4', 'frasco-bcg', 'frasco-pp'].map((k) => pictos[k]);
  const reagentes = dados.reagentes_seguranca.lista.map((r, k) => ({ nome: r.nome, formula: formulas[k], ghs: ghsPor[k] ?? [], cid: null, url: r.url }));

  // ---------- fluxograma da metodologia (cálculos nos popovers) ----------
  const etapasFluxo: EtapaFluxo[] = [
    { id: 'fichas', fase: 'Preparo', titulo: 'Segurança', resumo: 'Ler as fichas e usar EPI.' },
    { id: 'calibrar', fase: 'Preparo', titulo: 'Calibrar o pHmetro', resumo: 'Tampões 7,00 e 4,01.', detalhe: `O eletrodo de vidro responde de forma linear: a 25 °C, ≈ $59{,}16\\ \\text{mV}$ por unidade de pH (Skoog-Inst5 p. 532–536). Dois tampões fixam a reta do eletrodo real.` },
    { id: 'pesar', fase: 'Preparo', titulo: 'Pesar o KHP (×3)', resumo: '0,70 a 0,95 g cada porção.', detalhe: `Para gastar ≈ 40 mL de NaOH 0,1 mol/L: $m = c\\,V\\,M = 0{,}1\\ \\text{mol/L} \\times 0{,}040\\ \\text{L} \\times ${tex(M_KHP, 1)}\\ \\text{g/mol} \\approx 0{,}82\\ \\text{g}$ (KHP: ${tex(M_KHP, 1)} g/mol, Skoog-Fund8 p. 441).` },
    { id: 'bureta', fase: 'Preparo', titulo: 'Preparar a bureta', resumo: 'Tampar, ambientar, encher, soltar o ar.' },
    { id: 'padronizar', fase: 'Padronização', titulo: 'Titular o KHP', resumo: 'Fenolftaleína, 1º rosa de 30 s.', perigo: true, detalhe: `$\\ce{KHC8H4O4 + OH- -> KC8H4O4- + H2O}$ (1:1). No ponto final: $n(\\text{OH}^-) = n(\\text{KHP})$.` },
    { id: 'media', fase: 'Padronização', titulo: 'Média e desvio', resumo: 'c = m/(M·V) em cada réplica.', detalhe: `$c(\\text{NaOH}) = \\dfrac{m_\\text{KHP}}{M\\,V} = \\dfrac{m}{${tex(M_KHP, 1)}\\ \\text{g/mol} \\times V\\ (\\text{L})}$; depois média $\\bar c$ e desvio $s$ das ${N_REPLICAS} réplicas.` },
    { id: 'alicuota', fase: 'H₃PO₄', titulo: 'Preparar o H₃PO₄', resumo: '20,00 mL + 30 mL de água + bromocresol.', detalhe: `$n(\\text{H}_3\\text{PO}_4) = 0{,}1000\\ \\text{mol/L} \\times 0{,}02000\\ \\text{L} = 2{,}000\\ \\text{mmol}$. A água só cobre o eletrodo; não muda $n$.` },
    { id: 'previsao', fase: 'H₃PO₄', titulo: 'Prever os saltos', resumo: '2 ou 3 saltos de pH?' },
    { id: 'v1', fase: 'H₃PO₄', titulo: 'Titular até V₁', resumo: 'Bromocresol: amarelo → verde-azulado.', perigo: true, detalhe: `$\\ce{H3PO4 + OH- -> H2PO4- + H2O}$. Ponto final em pH ≈ ${tex((2.16 + 7.21) / 2, 1)}, a média dos dois primeiros pKa.` },
    { id: 'v2', fase: 'H₃PO₄', titulo: 'Titular até V₂', resumo: 'Fenolftaleína: primeiro rosa.', perigo: true, detalhe: `$\\ce{H2PO4- + OH- -> HPO4^2- + H2O}$. Sem o 3º salto ($K_{a3} \\approx K_w$): $V_2 = 2\\,V_1$.` },
    { id: 'curva', fase: 'Resultado', titulo: 'Analisar a curva', resumo: 'dpH/dV e d²pH/dV².', detalhe: `Os pontos de equivalência são picos de $\\dfrac{d\\,\\text{pH}}{dV}$ e cruzamentos de zero de $\\dfrac{d^2\\text{pH}}{dV^2}$ (derivadas por diferenças finitas entre pontos vizinhos).` },
    { id: 'resultado', fase: 'Resultado', titulo: 'c(H₃PO₄)', resumo: 'Conta com V₂ e comparação com V₁.', detalhe: `$c(\\text{H}_3\\text{PO}_4) = \\dfrac{c(\\text{NaOH})\\,V_2}{2 \\times 20{,}00\\ \\text{mL}}$ (cada H₃PO₄ gasta 2 OH⁻ até V₂).` },
    { id: 'residuos', fase: 'Resultado', titulo: 'Neutralizar e destinar', resumo: 'pH 6–8; bombonas A e B.', perigo: true },
  ];
  const atualId = $derived(b.concluido ? null : b.atual.id);
  const concluidas = $derived(ETAPAS.slice(0, Math.min(b.etapa, ETAPAS.length)).map((e) => e.id));

  // ---------- "suas contas": popovers com as SUAS quantidades quando já existem ----------
  const md = $derived(b.replicas.length ? mediaDesvio(b.replicas.map((r) => r.c)) : null);
  const calcPadrao = $derived(
    b.replicas.length
      ? b.replicas.map((r, k) => `$c_${k + 1} = \\dfrac{${tex(r.m, 4)}\\ \\text{g}}{${tex(M_KHP, 1)}\\ \\text{g/mol} \\times ${tex(r.V / 1000, 5)}\\ \\text{L}} = ${tex(r.c, 4)}\\ \\text{mol/L}$`).join('\n')
      : '$c = \\dfrac{m}{M\\,V}$ (titule o KHP para calcular).',
  );
  const calcMedia = $derived(md ? `$\\bar c = ${tex(md.media, 4)}\\ \\text{mol/L}$, $s = ${tex(md.dp, 4)}$, RSD $= ${tex(md.rsd, 2)}\\,\\%$` : '$\\bar c$ e $s$ das réplicas (faltam réplicas).');
  const calcH3po4 = $derived(
    b.resultado && b.v1Vis !== null && b.v2Vis !== null && b.cNaOH !== null
      ? `$c = \\dfrac{${tex(b.cNaOH, 4)} \\times ${tex(b.v2Vis, 2)}}{2 \\times 20{,}00} = ${tex(b.resultado.cV2, 4)}\\ \\text{mol/L}$ (por $V_2$) e $c = \\dfrac{${tex(b.cNaOH, 4)} \\times ${tex(b.v1Vis, 2)}}{20{,}00} = ${tex(b.resultado.cV1, 4)}\\ \\text{mol/L}$ (por $V_1$)`
      : '$c(\\text{H}_3\\text{PO}_4) = \\dfrac{c(\\text{NaOH})\\,V_2}{2 \\times 20{,}00}$ (anote V₁ e V₂).',
  );

  // ---------- discussão: cartões do JSON + o dado do aluno ----------
  const dadoDoAluno = $derived.by((): Record<string, string | undefined> => ({
    'm-padrao': b.cNaOH !== null ? `Você padronizou o NaOH em ${fmt(b.cNaOH, 4)} mol/L${b.carbonatado ? ', mas deixou o frasco aberto: ele absorveu CO₂.' : '.'}` : undefined,
    't-saltos': b.v1Vis !== null && b.v2Vis !== null ? `Você mediu V₁ = ${fmt(b.v1Vis, 2)} mL e V₂ = ${fmt(b.v2Vis, 2)} mL: razão ${fmt(b.v2Vis / b.v1Vis, 2)} (esperada ≈ 2).` : undefined,
    'm-bolha': b.erros.includes('bolha') || b.erros.includes('paralaxe')
      ? `Nesta execução houve ${[b.erros.includes('bolha') ? 'bolha na ponta' : '', b.erros.includes('paralaxe') ? 'leitura com paralaxe' : ''].filter(Boolean).join(' e ')}: o V lido saiu maior ou menor que o entregue.`
      : b.replicas.length ? 'Você soltou o ar da ponta e leu o menisco na altura do olho.' : undefined,
  }));
  const cartoes = $derived<CartaoDiscussao[]>(dados.discussao.cartoes.map((c) => ({ ...(c as unknown as CartaoDiscussao), dado: dadoDoAluno[c.id] })));

  // ---------- gráficos: pH × V e dpH/dV ----------
  const G = { L: 300, H: 200, e: 40, d: 10, t: 10, b: 32, vMax: 50, pMax: 14 };
  const gx = (v: number) => G.e + (v / G.vMax) * (G.L - G.e - G.d);
  const gy = (p: number) => G.H - G.b - (p / G.pMax) * (G.H - G.t - G.b);
  const caminho = $derived(b.pontos.map((p, k) => `${k ? 'L' : 'M'}${gx(p.v).toFixed(1)},${gy(p.pH).toFixed(1)}`).join(' '));
  const der = $derived(derivadas(b.pontos));
  const d1Max = $derived(Math.max(1, ...der.map((x) => x.d1)));
  const gyd = (d: number) => G.H - G.b - (d / d1Max) * (G.H - G.t - G.b);
  const caminhoD = $derived(der.map((p, k) => `${k ? 'L' : 'M'}${gx(p.v).toFixed(1)},${gyd(p.d1).toFixed(1)}`).join(' '));
  const ultimos = $derived(b.pontos.slice(-6));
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

  {#if b.modo !== 'demonstracao'}
    <div class="balao" aria-live="polite">
      {#if b.concluido}
        <p><strong>Experimento concluído.</strong> Veja o resultado e abra a discussão no fim da página.</p>
      {:else if b.modo === 'tutorial' || b.ajudaVisivel}
        <p><strong>{b.atual.titulo}:</strong> {b.atual.instrucao}</p>
      {:else if b.modo === 'sozinho'}
        <p><strong>Objetivo:</strong> padronizar o NaOH com KHP (3 réplicas) e titular o H₃PO₄ (V₁, V₂ e curva de pH), com resíduos nas bombonas certas.</p>
        <button type="button" class="botao botao-secundario" onclick={() => b.pedirAjuda()}>Pedir ajuda</button>
      {:else}
        <p><strong>Bancada livre:</strong> tudo liberado, sem roteiro.</p>
      {/if}
    </div>
  {/if}

  {#if b.mensagem && !cena3D}
    <p class={`msg ${b.mensagem.tipo}`} role="status">{b.mensagem.texto}</p>
  {/if}

  <!-- BANCADA 3D: o recurso principal (carrega só quando o aluno entra) -->
  <section class="principal" aria-label="Bancada 3D">
    {#if !cena3D}
      <div class="poster">
        <p><strong>A sala do experimento.</strong> Pese o KHP, padronize o NaOH na bureta e titule o H₃PO₄ vendo a cor do indicador e a curva do pHmetro. No fim, leve os resíduos às bombonas.</p>
        <button type="button" class="botao botao-principal" onclick={entrar3D}>Entrar na bancada 3D</button>
        <p class="legenda">Carrega o 3D (cerca de 700 KB além do que a página já tem). Os quatro quadros ficam nas paredes da sala; aqui também:</p>
        <div class="lousas" role="group" aria-label="Quadros da sala">
          {#each quadros as q}
            <button type="button" class="botao botao-secundario" onclick={() => abrirQuadro(q.alvo)}>{q.titulo}</button>
          {/each}
        </div>
      </div>
    {:else}
      {#await cena3D}
        <p class="legenda" role="status">Carregando a bancada…</p>
      {:then mod}
        <mod.default {b} aoQuadro={abrirQuadro} />
      {:catch}
        <p class="legenda" role="status">O 3D não carregou neste aparelho (WebGL). O fluxograma, as contas e a discussão abaixo continuam valendo.</p>
        <div class="lousas" role="group" aria-label="Quadros">
          {#each quadros as q}
            <button type="button" class="botao botao-secundario" onclick={() => abrirQuadro(q.alvo)}>{q.titulo}</button>
          {/each}
        </div>
      {/await}
    {/if}
  </section>

  <!-- SEGURANÇA: uma linha por reagente -->
  <ListaSeguranca {reagentes} confirmado={b.fichasLidas} aoConfirmar={() => b.lerFichas()} />

  <!-- METODOLOGIA: fluxograma; tocar na caixa abre a conta -->
  <section class="cartao" aria-labelledby="t-met">
    <h3 id="t-met">Metodologia</h3>
    <p class="legenda">
      Padronização do NaOH com KHP e titulação do H₃PO₄ na linha do cap. 16 e da Fig. 15.4 de Skoog et al., <em>Fundamentos de Química Analítica</em>;
      as massas do protocolo não constam do texto impresso, então a massa é ajustada para gastar 35–45 mL de base. Toque numa caixa para ver a conta.
    </p>
    <FluxogramaMetodo etapas={etapasFluxo} atual={atualId} {concluidas} />
    <p class="contas">
      <span class="legenda">Suas contas:</span>
      <FormulaPopover rotulo="c(NaOH) por réplica" calculo={calcPadrao} />
      <FormulaPopover rotulo="média e desvio" calculo={calcMedia} />
      <FormulaPopover rotulo="c(H₃PO₄)" calculo={calcH3po4} />
    </p>
  </section>

  <!-- CADERNO E CURVA (compactos) -->
  <div class="grade">
    <section class="cartao" aria-labelledby="t-cad">
      <h3 id="t-cad">Caderno de laboratório</h3>
      <p class="mono">KHP: {b.massas.length ? b.massas.map((m) => `${fmt(m, 4)} g`).join(' · ') : '—'} · pHmetro {b.phmetroCalibrado ? 'calibrado' : 'sem calibrar'}</p>
      <table>
        <thead><tr><th>Réplica</th><th>m (g)</th><th>V (mL)</th><th>c (mol/L)</th></tr></thead>
        <tbody>
          {#each b.replicas as r, k}<tr><td class="mono">{k + 1}</td><td class="mono">{fmt(r.m, 4)}</td><td class="mono">{fmt(r.V, 2)}</td><td class="mono">{fmt(r.c, 4)}</td></tr>{/each}
        </tbody>
      </table>
      {#if md}<p><strong>NaOH:</strong> <span class="mono">{fmt(md.media, 4)} mol/L</span> (s = {fmt(md.dp, 4)}; RSD {fmt(md.rsd, 2)}%)</p>{/if}
      <table>
        <thead><tr><th>V de NaOH (mL)</th><th>pH (pHmetro)</th></tr></thead>
        <tbody>
          {#each ultimos as p}<tr><td class="mono">{fmt(p.v, 2)}</td><td class="mono">{fmt(p.pH, 2)}</td></tr>{/each}
        </tbody>
      </table>
      <p class="legenda">{b.pontos.length} pontos anotados (a tabela mostra os 6 últimos; o CSV leva todos).</p>
      {#if b.v1Vis !== null}
        <p><strong>Visual:</strong> V₁ = <span class="mono">{fmt(b.v1Vis, 2)} mL</span>{#if b.v2Vis !== null} · V₂ = <span class="mono">{fmt(b.v2Vis, 2)} mL</span> (V₂/V₁ = {fmt(b.v2Vis / b.v1Vis, 2)}){/if}</p>
      {/if}
      {#if b.analise}
        <p><strong>Curva:</strong> V₁ = <span class="mono">{fmt(b.analise.v1, 2)} mL</span> · V₂ = <span class="mono">{fmt(b.analise.v2, 2)} mL</span></p>
      {/if}
      {#if b.resultado}
        <p><strong>c(H₃PO₄):</strong> <span class="mono">{fmt(b.resultado.cV2, 4)} mol/L</span> (frasco: {fmt(SIM.c_h3po4_mol_L, 4)}; erro {fmt(b.resultado.erroPct, 1)}%)</p>
      {/if}
      <button type="button" class="botao botao-secundario" onclick={exportarCSV} disabled={b.pontos.length === 0}>Exportar CSV</button>
    </section>

    <section class="cartao" aria-labelledby="t-curva">
      <h3 id="t-curva">Curva de titulação</h3>
      <svg viewBox={`0 0 ${G.L} ${G.H}`} role="img" aria-label={b.pontos.length ? `Curva de pH × volume de NaOH: ${b.pontos.length} pontos, de pH ${fmt(b.pontos[0].pH, 1)} a ${fmt(b.pontos[b.pontos.length - 1].pH, 1)}` : 'Curva de pH ainda sem pontos'}>
        <line class="eixo" x1={G.e} y1={G.H - G.b} x2={G.L - G.d} y2={G.H - G.b} />
        <line class="eixo" x1={G.e} y1={G.t} x2={G.e} y2={G.H - G.b} />
        {#each [0, 10, 20, 30, 40, 50] as v}<text class="marca" x={gx(v)} y={G.H - G.b + 14} text-anchor="middle">{v}</text>{/each}
        {#each [0, 4, 8, 12] as p}<text class="marca" x={G.e - 5} y={gy(p) + 4} text-anchor="end">{p}</text>{/each}
        <text class="marca" x={(G.L + G.e) / 2} y={G.H - 4} text-anchor="middle">V de NaOH (mL)</text>
        <text class="marca" x="4" y={G.t + 8}>pH</text>
        {#if b.pontos.length > 1}<path class="reta" d={caminho} />{/if}
        {#each b.pontos as p, k}{#if k % 4 === 0 || k === b.pontos.length - 1}<circle class="ponto" cx={gx(p.v)} cy={gy(p.pH)} r="2.5" />{/if}{/each}
        {#if b.analise}
          <line class="guia" x1={gx(b.analise.v1)} y1={G.t} x2={gx(b.analise.v1)} y2={G.H - G.b} />
          <line class="guia" x1={gx(b.analise.v2)} y1={G.t} x2={gx(b.analise.v2)} y2={G.H - G.b} />
        {/if}
      </svg>
      {#if der.length > 3}
        <svg viewBox={`0 0 ${G.L} ${G.H}`} role="img" aria-label="Primeira derivada dpH/dV pelo volume: picos nos dois pontos de equivalência">
          <line class="eixo" x1={G.e} y1={G.H - G.b} x2={G.L - G.d} y2={G.H - G.b} />
          <line class="eixo" x1={G.e} y1={G.t} x2={G.e} y2={G.H - G.b} />
          {#each [0, 10, 20, 30, 40, 50] as v}<text class="marca" x={gx(v)} y={G.H - G.b + 14} text-anchor="middle">{v}</text>{/each}
          <text class="marca" x={(G.L + G.e) / 2} y={G.H - 4} text-anchor="middle">V de NaOH (mL)</text>
          <text class="marca" x="4" y={G.t + 8}>dpH/dV</text>
          <path class="reta" d={caminhoD} />
        </svg>
      {/if}
      <p class="legenda">Linhas tracejadas: V₁ e V₂ achados pelos picos de dpH/dV. {#if b.resultado}Teórico para as quantidades do roteiro: V₁ ≈ {fmt(V1_TEORICO, 1)} mL e V₂ ≈ {fmt(V2_TEORICO, 1)} mL.{/if}</p>
      {#if b.erros.length}
        <p class="msg aviso">Erros de bancada desta execução: {b.erros.map((e) => NOMES_ERROS[e] ?? e).join('; ')}.</p>
      {/if}
    </section>
  </div>

  <!-- DISCUSSÃO DO EXPERIMENTO -->
  <section class="cartao" aria-label="Discussão do experimento">
    <p class="legenda" id="t-disc">A explicação de cada cartão usa o que você fez na bancada.</p>
    <DiscussaoExperimento {cartoes} />
  </section>

  <button type="button" class="botao botao-secundario recomecar" onclick={() => b.recomecar()}>Recomeçar o experimento</button>
</div>

<QuadroAmpliado titulo={quadros[quadroAtual].titulo} texto={quadroTexto} bind:aberto={quadroAberto} />

<style>
  .bancada {
    display: grid;
    gap: var(--espaco-3);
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
    padding: var(--espaco-2) var(--espaco-3);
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
  .cartao > p {
    margin: 0;
  }
  .contas {
    display: flex;
    flex-wrap: wrap;
    gap: var(--espaco-2);
    align-items: center;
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
    max-height: 220px;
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
  .principal {
    display: grid;
    grid-template-columns: minmax(0, 1fr);
  }
  .poster {
    display: grid;
    min-width: 0;
    gap: var(--espaco-2);
    justify-items: start;
    padding: var(--espaco-4);
    border-radius: var(--raio-md);
    background: var(--fundo);
  }
  .poster p {
    margin: 0;
    max-width: 62ch;
  }
  .lousas {
    display: flex;
    flex-wrap: wrap;
    gap: var(--espaco-2);
  }
  @media (max-width: 700px) {
    .principal {
      margin-inline: calc(var(--espaco-2) * -1);
    }
  }
  .recomecar {
    justify-self: start;
  }
</style>

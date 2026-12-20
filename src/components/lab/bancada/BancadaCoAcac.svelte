<script lang="ts">
  // ============================================================
  // BancadaCoAcac.svelte — a bancada 1 do laboratório virtual.
  // Síntese do [Co(acac)3] (Bauer e Drinkard, 1960) e curva de
  // calibração por UV-Vis em etanol. O estado e as regras moram em
  // src/lab/motor/bancada.svelte.ts; aqui ficam: modos, a bancada 3D
  // no topo, segurança, fluxograma da metodologia (contas em popovers),
  // caderno, curva e a discussão. As 4 lousas moram na parede da cena 3D.
  // ============================================================
  import 'katex/dist/katex.min.css';
  import dadosBancada from '../../../data/lab/co-acac3-bancada.json';
  import co from '../../../data/co-acac3.json';
  import { Bancada, ETAPAS, AMOSTRA, MM, type Modo } from '../../../lab/motor/bancada.svelte';
  import { corDaSolucao, epsilonEm, hex } from '../../../lab/modelos/cor';
  import FluxogramaMetodo, { type EtapaFluxo } from './FluxogramaMetodo.svelte';
  import FormulaPopover from './FormulaPopover.svelte';
  import ListaSeguranca from './ListaSeguranca.svelte';
  import DiscussaoExperimento, { type CartaoDiscussao } from './DiscussaoExperimento.svelte';
  import QuadroAmpliado from './QuadroAmpliado.svelte';

  const b = new Bancada(2026);
  // a síntese é leitura do procedimento (sem contas a digitar): as etapas de cálculo do roteiro ficam cumpridas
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
  const tex = (x: number, casas: number) => x.toFixed(casas).replace('.', '{,}').replace('-', '-');

  const modos: { id: Modo; nome: string }[] = [
    { id: 'tutorial', nome: 'Com tutorial' },
    { id: 'sozinho', nome: 'Sozinho' },
    { id: 'livre', nome: 'Bancada livre' },
    { id: 'demonstracao', nome: 'Demonstração' },
  ];

  // ---------- bancada 3D (pesada): só carrega quando o aluno entra ----------
  let cena3D = $state<Promise<typeof import('./Bancada3D.svelte')> | null>(null);
  const entrar3D = () => (cena3D ??= import('./Bancada3D.svelte'));

  // demonstração: o reprodutor (legendas, pausa, passo a passo) mora dentro da bancada 3D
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
  const quadros = dadosBancada.quadros.itens;
  function abrirQuadro(alvo: string) {
    quadroAtual = Math.max(0, quadros.findIndex((q) => q.alvo === alvo));
    quadroAberto = true;
  }
  const quadroTexto = $derived(`${quadros[quadroAtual].texto}\nFonte: ${quadros[quadroAtual].fonte}`);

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

  // ---------- segurança: uma linha por reagente (pictogramas: conferir no link; não copiados) ----------
  const formulas = ['Co(NO3)2·6H2O', 'H2O2', 'NaHCO3', 'C5H8O2', 'HNO3', 'C2H6O', 'C4H10O', 'C3H6O', 'Co(C5H7O2)3'];
  const reagentes = dadosBancada.reagentes_seguranca.lista.map((r, k) => ({
    nome: r.nome,
    formula: formulas[k] ?? '',
    ghs: [] as string[],
    cid: String(r.cid),
    url: r.url,
  }));

  // ---------- fluxograma da metodologia (contas nos popovers) ----------
  const nCo = 29.1 / MM.nitrato;
  const nInter = 3.6 / MM.intermediario;
  const mTeor = nInter * MM.produto;
  const eps = co.escolha_bancada.epsilon_L_mol_cm;
  const perda = dadosBancada.espectrofotometro.perda_por_reflexao.fracao;
  const etapasFluxo: EtapaFluxo[] = [
    { id: 'seguranca', fase: 'Preparo', titulo: 'Segurança', resumo: 'Ler as fichas, EPI e capela.', perigo: true },
    {
      id: 'mols', fase: 'Síntese', titulo: 'Intermediário', perigo: true,
      resumo: '29,1 g de Co(NO₃)₂·6H₂O + H₂O₂, gotejados sobre NaHCO₃ a 0 °C.',
      detalhe: `Na₃[Co(CO₃)₃]·3H₂O: o H₂O₂ oxida Co(II) a Co(III) em meio de bicarbonato. Solução de cobalto (29,1 g em 50 mL + 10 mL de H₂O₂ 30%) gotejada sobre pasta fria de 42,0 g de NaHCO₃ em 50 mL de água, sob agitação, 1 h a 0 °C; filtrar e lavar (3 × 10 mL de água fria, etanol, éter).\n$n(\\text{Co}) = m/M$\n$= 29{,}1\\ \\text{g} / ${tex(MM.nitrato, 2)}\\ \\text{g/mol}$\n$= ${tex(nCo, 3)}\\ \\text{mol}$ (o artigo: 0,10 mol)\n$n(\\text{NaHCO}_3) = 42{,}0 / 84{,}01 = 0{,}500\\ \\text{mol}$, 5 vezes o cobalto. Artigo: 33,3 g (92%).`,
    },
    {
      id: 'teorico', fase: 'Síntese', titulo: 'Produto [Co(acac)₃]', perigo: true,
      resumo: '3,6 g do intermediário + Hacac + HNO₃, refluxo de 30 min.',
      detalhe: `Em meio ácido a acetilacetona desloca os carbonatos (saem como CO₂). Refluxo em acetona e água a 60%; evaporar até precipitado verde; resfriar, filtrar e recristalizar. Equação completa no quadro “A síntese”.\n$n = m/M = 3{,}6\\ \\text{g} / ${tex(MM.intermediario, 2)}\\ \\text{g/mol}$\n$= ${tex(nInter, 5)}\\ \\text{mol}$ (proporção 1 : 1)\n$m_\\text{teórica} = n \\times M_{\\text{produto}}$\n$= ${tex(nInter, 5)} \\times ${tex(MM.produto, 2)} = ${tex(mTeor, 2)}\\ \\text{g}$\n$\\eta = 3{,}4 / ${tex(mTeor, 2)} \\approx ${tex((100 * 3.4) / mTeor, 0)}\\,\\%$ (o artigo informa 95%).`,
    },
    {
      id: 'padroes', fase: 'Medição', titulo: 'Padrões em etanol', resumo: 'Pelo menos 4 balões, A entre 0,1 e 1.',
      detalhe: `$c = A/(\\varepsilon\\, b)$, com $\\varepsilon \\approx ${eps}\\ \\text{L mol}^{-1}\\text{cm}^{-1}$ e $b = 1\\ \\text{cm}$: $A = 0{,}1$ pede $c \\approx ${tex(100 / eps, 1)}\\ \\text{mmol/L}$ e $A = 1$ pede $c \\approx ${tex(1000 / eps, 1)}\\ \\text{mmol/L}$.`,
    },
    { id: 'lambda', fase: 'Medição', titulo: 'Seletor em 595 nm', resumo: 'Máximo da banda d–d.', detalhe: `Barnum (1961, Tabela 2, p. 223): $\\lambda_\\text{máx} = 595\\ \\text{nm}$, $\\log \\varepsilon = 2{,}10$, logo $\\varepsilon = 10^{2{,}10} \\approx ${eps}\\ \\text{L mol}^{-1}\\text{cm}^{-1}$.` },
    { id: 'zero', fase: 'Medição', titulo: '0% T', resumo: 'Sem cubeta: bloqueador no feixe.' },
    {
      id: 'branco', fase: 'Medição', titulo: '100% T com o branco', resumo: 'Cubeta só com etanol.',
      detalhe: `Perda por reflexão ≈ ${tex(perda * 100, 1)}% (Skoog, cap. 13, pp. 276–277): sem o branco, $\\Delta A = -\\log(1 - ${tex(perda, 3)}) = ${tex(-Math.log10(1 - perda), 3)}$ em toda leitura.`,
    },
    { id: 'medir', fase: 'Medição', titulo: 'Medir os padrões', resumo: 'Anotar A de cada um.', detalhe: `$A = -\\log T$ e $T = I/I_0$ (Skoog, cap. 13). Ruído de 0,3% T; a precisão é melhor com A entre 0,1 e 1 (p. 283).` },
    {
      id: 'amostra', fase: 'Medição', titulo: 'Medir o produto', resumo: `${fmt(AMOSTRA.massa_mg, 1)} mg em ${fmt(AMOSTRA.volume_mL, 1)} mL de etanol.`,
      detalhe: `Concentração verdadeira da amostra: $c = (m/M)/V = ${tex(b.cAmostraVerdadeira, 2)}\\ \\text{mmol/L}$ (${tex(AMOSTRA.massa_mg, 1)} mg em ${tex(AMOSTRA.volume_mL, 1)} mL, $M = ${tex(MM.produto, 2)}\\ \\text{g/mol}$) (escolha didática, não do artigo).`,
    },
    { id: 'curva', fase: 'Resultado', titulo: 'Curva e resultado', resumo: 'Regressão e concentração do produto.', detalhe: `$A = a\\,c + b_0$; a concentração do produto sai de $c = (A - b_0)/a$. A inclinação $a$ deve valer cerca de $\\varepsilon\\, b$.` },
  ];
  const atualId = $derived(b.concluido ? 'curva' : b.atual.id);
  const concluidas = $derived(ETAPAS.slice(0, Math.min(b.etapa, ETAPAS.length)).map((e) => e.id));

  // ---------- "suas contas": popovers com os SEUS números quando já existem ----------
  const calcReta = $derived(
    b.reta
      ? `$a = ${tex(b.reta.inclinacao, 1)}\\ \\text{L/mol}$, $b_0 = ${tex(b.reta.intercepto, 4)}$, $R^2 = ${tex(b.reta.r2, 4)}$ (esperado: $a \\approx \\varepsilon\\, b = ${eps}$)`
      : 'Meça pelo menos 2 padrões para a regressão linear de A contra c.',
  );
  const calcProduto = $derived(
    b.cAmostraMedida !== null
      ? `$c = (A - b_0)/a = ${tex(b.cAmostraMedida, 2)}\\ \\text{mmol/L}$; verdadeira: ${fmt(b.cAmostraVerdadeira, 2)} mmol/L`
      : 'Meça os padrões e o produto para calcular a concentração pela curva.',
  );

  // ---------- discussão: cartões do JSON + o dado do aluno ----------
  const dadoDoAluno = $derived.by((): Record<string, string | undefined> => {
    const As = b.medicoes.map((m) => m.A);
    return {
      'm-branco': b.brancoFeito ? `Você ajustou o 100% T com o etanol; o aparelho descontou a reflexão (≈ ${fmt(-Math.log10(1 - perda), 3)} de A).` : 'Você ainda não ajustou o 100% T: a leitura ainda carrega a perda por reflexão.',
      'm-zero': b.zeroFeito ? 'Você fez o 0% T sem cubeta.' : undefined,
      'm-faixa': As.length ? `Seus padrões deram A de ${fmt(Math.min(...As), 3)} a ${fmt(Math.max(...As), 3)}${As.every((a) => a >= 0.1 && a <= 1) ? ': todos dentro da faixa boa.' : ': há pontos fora de 0,1 a 1, onde o ruído pesa mais.'}` : undefined,
      'm-595': b.reta ? `A inclinação da sua curva: ${fmt(b.reta.inclinacao, 1)} L/mol (o esperado, ε·b, é ${eps}).` : undefined,
      't-beer': b.reta ? `Sua reta: A = ${fmt(b.reta.inclinacao, 1)}·c ${b.reta.intercepto < 0 ? '−' : '+'} ${fmt(Math.abs(b.reta.intercepto), 4)}, com R² = ${fmt(b.reta.r2, 4)}.` : undefined,
      't-reflexao': b.reta ? `O intercepto da sua curva é ${fmt(b.reta.intercepto, 4)}${b.brancoFeito ? ' (com o branco, perto de zero).' : ' (sem o branco, deslocado cerca de +0,04).'}` : undefined,
    };
  });
  const cartoes = $derived<CartaoDiscussao[]>(
    dadosBancada.discussao.cartoes.map((c) => ({ ...(c as unknown as CartaoDiscussao), dado: dadoDoAluno[c.id] })),
  );

  // ---------- gráfico da curva ----------
  const G = { L: 300, H: 200, e: 40, d: 10, t: 10, b: 32, cMax: 10, aMax: 1.3 };
  const gx = (c: number) => G.e + (c / G.cMax) * (G.L - G.e - G.d);
  const gy = (a: number) => G.H - G.b - (a / G.aMax) * (G.H - G.t - G.b);

  const foco = (id: string) => (b.modo === 'tutorial' || b.modo === 'demonstracao') && !b.concluido && b.atual.id === id;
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
        {#if b.atual.id === 'seguranca'}
          <button type="button" class="botao botao-secundario" onclick={() => b.confirmarSeguranca()}>Li as fichas e vou usar EPI e capela</button>
        {/if}
      {:else if b.modo === 'sozinho'}
        <p><strong>Objetivo:</strong> entender a síntese do [Co(acac)₃] e determinar a concentração do produto por uma curva de calibração em 595 nm.</p>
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
        <p><strong>A sala do experimento.</strong> Toque nos objetos: encha a cubeta, coloque no aparelho, gire o seletor de λ, ajuste 0% T e 100% T e abra o espectrofotômetro para ver a luz passar pela rede e pela cubeta.</p>
        <button type="button" class="botao botao-principal" onclick={entrar3D}>Entrar na bancada 3D</button>
        <p class="legenda">Carrega cerca de 700 KB. As quatro lousas ficam nas paredes da sala; aqui também:</p>
        <div class="lousas" role="group" aria-label="Lousas da sala">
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
        <p class="legenda" role="status">O 3D não carregou neste aparelho; use a versão leve abaixo.</p>
        <div class="lousas" role="group" aria-label="Lousas">
          {#each quadros as q}
            <button type="button" class="botao botao-secundario" onclick={() => abrirQuadro(q.alvo)}>{q.titulo}</button>
          {/each}
        </div>
      {/await}
    {/if}
    <details class="leve">
      <summary>Versão leve (sem 3D)</summary>
      <div class="grade">
        <!-- PADRÕES -->
        <section class="cartao" class:foco={foco('padroes')} aria-labelledby="t-pad">
          <h3 id="t-pad">Padrões em etanol</h3>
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

        <!-- ESPECTROFOTÔMETRO -->
        <section class="cartao" class:foco={foco('lambda') || foco('zero') || foco('branco') || foco('medir') || foco('amostra')} aria-labelledby="t-esp">
          <h3 id="t-esp">Espectrofotômetro (feixe único)</h3>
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

  <!-- SEGURANÇA: uma linha por reagente -->
  <ListaSeguranca {reagentes} confirmado={b.segurancaOk} aoConfirmar={() => b.confirmarSeguranca()} />

  <!-- METODOLOGIA: fluxograma; tocar na caixa abre a conta -->
  <section class="cartao" aria-labelledby="t-sin">
    <h3 id="t-sin">Metodologia</h3>
    <p class="legenda">
      Síntese: H. F. Bauer e W. C. Drinkard, <em>J. Am. Chem. Soc.</em> <strong>1960</strong>, 82, 5031–5032, descrita com palavras próprias.
      Dados de absorção: Barnum (1961). Massas molares pelos pesos atômicos IUPAC/CIAAW. Toque numa caixa com “ver a conta”.
    </p>
    <FluxogramaMetodo etapas={etapasFluxo} atual={atualId} {concluidas} />
    <p class="contas">
      <span class="legenda">Suas contas:</span>
      <FormulaPopover rotulo="curva A × c" calculo={calcReta} />
      <FormulaPopover rotulo="concentração do produto" calculo={calcProduto} />
    </p>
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

  <!-- DISCUSSÃO DO EXPERIMENTO -->
  <section class="cartao" aria-label="Discussão do experimento">
    <p class="legenda">A explicação de cada cartão usa o que você fez na bancada.</p>
    <DiscussaoExperimento {cartoes} />
  </section>

  <button type="button" class="botao botao-secundario recomecar" onclick={() => b.recomecar()}>Recomeçar o experimento</button>
</div>

<QuadroAmpliado titulo={quadros[quadroAtual].titulo} texto={quadroTexto} bind:aberto={quadroAberto} />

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
    min-width: 0;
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
  .contas {
    display: flex;
    flex-wrap: wrap;
    gap: var(--espaco-2);
    align-items: center;
    margin: 0;
  }
  .lousas {
    display: flex;
    flex-wrap: wrap;
    gap: var(--espaco-2);
  }
  .cartao > p {
    margin: 0;
  }
  .recomecar {
    justify-self: start;
  }
</style>

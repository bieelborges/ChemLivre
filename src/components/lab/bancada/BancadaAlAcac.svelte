<script lang="ts">
  // ============================================================
  // BancadaAlAcac.svelte — a bancada I-1 do laboratório virtual.
  // Síntese do tris(acetilacetonato)alumínio(III) com pHmetro e bureta.
  // O estado e as regras moram em src/lab/motor/al-acac.svelte.ts; aqui
  // ficam: modos, a bancada 3D no topo, segurança, fluxograma da metodologia,
  // caderno, curva e a discussão. As 4 lousas moram na parede da cena 3D.
  // ============================================================
  import 'katex/dist/katex.min.css';
  import dados from '../../../data/lab/al-acac3-bancada.json';
  import { BancadaAlAcac, ENTRADA, ETAPAS, C_NH3, SIM, TEORICO, V_EQ_mL, phSalDeAl, type Modo } from '../../../lab/motor/al-acac.svelte';
  import { MM } from '../../../lab/modelos/al-acac-sintese';
  import { COMPARACAO } from '../../../lab/modelos/al-acac-comparacao';
  import { phComBase } from '../../../lab/modelos/al-acac-equilibrio';
  import FluxogramaMetodo, { type EtapaFluxo } from './FluxogramaMetodo.svelte';
  import FormulaPopover from './FormulaPopover.svelte';
  import ListaSeguranca from './ListaSeguranca.svelte';
  import DiscussaoExperimento, { type CartaoDiscussao } from './DiscussaoExperimento.svelte';
  import QuadroAmpliado from './QuadroAmpliado.svelte';

  const b = new BancadaAlAcac(2026);
  const fmt = (x: number, casas: number) => x.toFixed(casas).replace('.', ',').replace('-', '−');
  const tex = (x: number, casas: number) => x.toFixed(casas).replace('.', '{,}').replace('-', '-');

  const modos: { id: Modo; nome: string }[] = [
    { id: 'tutorial', nome: 'Com tutorial' },
    { id: 'sozinho', nome: 'Sozinho' },
    { id: 'livre', nome: 'Bancada livre' },
    { id: 'demonstracao', nome: 'Demonstração' },
  ];

  // ---------- bancada 3D (pesada): só carrega quando o aluno entra ----------
  let cena3D = $state<Promise<typeof import('./Bancada3DAlAcac.svelte')> | null>(null);
  const entrar3D = () => (cena3D ??= import('./Bancada3DAlAcac.svelte'));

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
  const quadros = dados.quadros.itens;
  function abrirQuadro(alvo: string) {
    const k = quadros.findIndex((q) => q.alvo === alvo);
    quadroAtual = Math.max(0, k);
    quadroAberto = true;
  }
  const quadroTexto = $derived(`${quadros[quadroAtual].texto}\nFonte: ${quadros[quadroAtual].fonte}`);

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

  // ---------- segurança: uma linha por reagente ----------
  const pictos: Record<string, string[]> = Object.fromEntries(dados.cena.rotulos_frascos.itens.map((i) => [i.alvo, i.pictogramas]));
  const formulas = ['Al(NO3)3·9H2O', 'C5H8O2', 'NH3(aq)', 'CHCl3', 'Al(C5H7O2)3', 'Co(C5H7O2)3'];
  const ghsPor = [pictos['frasco-sal'], pictos['frasco-hacac'], pictos['frasco-nh3'], pictos['frasco-clf'], [], pictos['frasco-co']];
  const reagentes = dados.reagentes_seguranca.lista.map((r, k) => ({
    nome: r.nome,
    formula: formulas[k],
    ghs: ghsPor[k] ?? [],
    cid: typeof r.cid === 'number' ? String(r.cid) : null,
    url: r.url,
  }));

  // ---------- fluxograma da metodologia (cálculos nos popovers) ----------
  const nAlmmol = TEORICO.nAl * 1000;
  const etapasFluxo: EtapaFluxo[] = [
    { id: 'fichas', fase: 'Preparo', titulo: 'Segurança', resumo: 'Ler as fichas, EPI e capela.' },
    { id: 'calibrar', fase: 'Preparo', titulo: 'Calibrar o pHmetro', resumo: 'Tampões 4,00 e 7,00.', detalhe: `O eletrodo de vidro responde de forma linear: $E = E_0 - 0{,}059\\,\\text{pH}$ a 25 °C (≈ 59 mV por unidade) [PENDENTE_FONTE: Skoog, cap. 23, página]. Dois tampões fixam $E_0$ e a inclinação do eletrodo real.` },
    { id: 'pesar', fase: 'Preparo', titulo: 'Pesar o sal', resumo: `≈ ${fmt(ENTRADA.mSal_g, 1)} g de Al(NO₃)₃·9H₂O.`, detalhe: `$n(\\text{Al}) = \\dfrac{m}{M} = \\dfrac{${tex(ENTRADA.mSal_g, 1)}\\ \\text{g}}{${tex(MM.nitratoNona, 2)}\\ \\text{g/mol}} = ${tex(nAlmmol, 2)}\\ \\text{mmol}$ (massas atômicas IUPAC/CIAAW). A quantidade do roteiro é provisória [PENDENTE_FONTE].` },
    { id: 'dissolver', fase: 'Preparo', titulo: 'Dissolver', resumo: '30 mL de água, agitação.' },
    { id: 'previsao', fase: 'Reação', titulo: 'Prever o pH', resumo: 'Subir, cair ou ficar igual?' },
    { id: 'hacac', fase: 'Reação', titulo: 'Juntar o Hacac', resumo: `≈ ${fmt(ENTRADA.vHacac_mL, 1)} mL sob agitação.`, perigo: true, detalhe: `$n(\\text{Hacac}) = \\dfrac{V\\,\\rho}{M} = \\dfrac{${tex(ENTRADA.vHacac_mL, 1)}\\ \\text{mL} \\times 0{,}975\\ \\text{g/mL}}{${tex(MM.Hacac, 2)}\\ \\text{g/mol}} = ${tex(TEORICO.nHacac * 1000, 1)}\\ \\text{mmol}$, cerca de ${tex(TEORICO.razaoHacacPorAl, 2)} por Al (a reação pede 3).` },
    { id: 'base', fase: 'Reação', titulo: 'Gotejar NH₃ até pH 7 a 8', resumo: 'Gota a gota perto do salto.', perigo: true, detalhe: `$\\ce{Al(NO3)3*9H2O + 3 Hacac + 3 NH3 -> [Al(acac)3] + 3 NH4NO3 + 9 H2O}$\n$V(\\text{NH}_3) = \\dfrac{3\\,n(\\text{Al})}{c} = \\dfrac{3 \\times ${tex(nAlmmol, 2)}\\ \\text{mmol}}{${tex(C_NH3, 1)}\\ \\text{mol/L}} = ${tex(V_EQ_mL, 1)}\\ \\text{mL}$` },
    { id: 'salto', fase: 'Reação', titulo: 'Achar o salto de pH', resumo: 'Comparar a curva com a conta.', detalhe: `O salto aparece quando $n(\\text{NH}_3) = 3\\,n(\\text{Al})$, isto é, perto de ${tex(V_EQ_mL, 1)}\\ \\text{mL}$ com as quantidades do roteiro; com as suas, use a sua massa de sal.` },
    { id: 'resfriar', fase: 'Isolamento', titulo: 'Resfriar', resumo: 'Banho de gelo.' },
    { id: 'filtrar', fase: 'Isolamento', titulo: 'Filtrar a vácuo', resumo: 'Funil de Büchner.' },
    { id: 'lavar', fase: 'Isolamento', titulo: 'Lavar', resumo: '10 mL de água gelada.' },
    { id: 'secar', fase: 'Isolamento', titulo: 'Secar na estufa', resumo: `≈ ${SIM.secagem_C_roteiro} °C, abaixo de ${SIM.limite_secagem_C} °C.`, detalhe: `Acima de ${SIM.limite_secagem_C} °C o complexo molecular sublima e a massa cai (limite didático do site; temperatura real: [PENDENTE_FONTE]).` },
    { id: 'rendimento', fase: 'Resultado', titulo: 'Rendimento', resumo: 'Massa obtida ÷ teórica.', detalhe: `Limitante: ${TEORICO.limitante}. $m_\\text{teórica} = n \\times M = ${tex(TEORICO.nProduto * 1000, 2)}\\ \\text{mmol} \\times ${tex(MM.AlAcac3, 2)}\\ \\text{g/mol} = ${tex(TEORICO.teorico_g, 2)}\\ \\text{g}$\n$\\eta = \\dfrac{m_\\text{obtida}}{m_\\text{teórica}} \\times 100$` },
    { id: 'ph', fase: 'Resultado', titulo: 'pH do complexo', resumo: 'Onde 99% do Al é complexo.', detalhe: `$\\ce{Al^3+ + 3 Hacac <=> [Al(acac)3] + 3 H+}$: só com pH alto sobra acac⁻ para o Al³⁺ (Hacac é ácido fraco).` },
    { id: 'comparacao', fase: 'Resultado', titulo: 'd⁰ × d⁶', resumo: 'Al(III) × Co(III).', detalhe: `$\\text{EECC} = -0{,}4\\,n(t_{2g}) + 0{,}6\\,n(e_g)$ em $\\Delta_o$: Co(III) d⁶ de baixo spin dá $-2{,}4\\,\\Delta_o$; Al(III) d⁰ dá $0$.` },
    { id: 'residuos', fase: 'Resultado', titulo: 'Pureza e resíduos', resumo: 'Clorofórmio e bombonas.', perigo: true },
  ];
  const atualId = $derived(b.concluido ? null : b.atual.id);
  const concluidas = $derived(ETAPAS.slice(0, Math.min(b.etapa, ETAPAS.length)).map((e) => e.id));

  // ---------- "suas contas": popovers com as SUAS quantidades quando já existem ----------
  const t = $derived(b.teoricoReal);
  const calcNAl = $derived(`$n(\\text{Al}) = \\dfrac{m}{M} = \\dfrac{${tex(b.salPesado ?? ENTRADA.mSal_g, 4)}\\ \\text{g}}{${tex(MM.nitratoNona, 2)}\\ \\text{g/mol}} = ${tex(t.nAl * 1000, 2)}\\ \\text{mmol}$`);
  const calcNHacac = $derived(`$n(\\text{Hacac}) = \\dfrac{V\\,\\rho}{M} = ${tex(t.nHacac * 1000, 1)}\\ \\text{mmol}$ (${tex(t.razaoHacacPorAl, 2)} por Al; precisa de 3)`);
  const calcLimitante = $derived(`Limitante: ${t.limitante}. $m_\\text{teórica} = ${tex(t.nProduto * 1000, 2)}\\ \\text{mmol} \\times ${tex(MM.AlAcac3, 2)}\\ \\text{g/mol} = ${tex(t.teorico_g, 3)}\\ \\text{g}$`);
  const calcVeq = $derived(`$V(\\text{NH}_3) = \\dfrac{3\\,n(\\text{Al})}{c} = \\dfrac{3 \\times ${tex(t.nAl * 1000, 2)}\\ \\text{mmol}}{${tex(C_NH3, 1)}\\ \\text{mol/L}} = ${tex(b.vEq, 2)}\\ \\text{mL}$`);
  const calcRend = $derived(
    b.massaProduto !== null
      ? `$\\eta = \\dfrac{${tex(b.massaProduto, 4)}\\ \\text{g}}{${tex(t.teorico_g, 3)}\\ \\text{g}} \\times 100 = ${tex(b.rendimentoPct ?? 0, 1)}\\,\\%$`
      : `$\\eta = \\dfrac{m_\\text{obtida}}{m_\\text{teórica}} \\times 100$ (pese o produto seco para calcular).`,
  );

  // ---------- discussão: cartões do JSON + o dado do aluno ----------
  const dadoDoAluno = $derived.by((): Record<string, string | undefined> => {
    const ec = COMPARACAO.map((c) => `${c.formula}: ${fmt(c.eecc_Do, 1)} Δo`).join(' · ');
    return {
      'm-calibrar': b.phmetroCalibrado ? 'Você calibrou o pHmetro: o visor seguiu o pH real.' : `Você ainda não calibrou: sem calibração o visor deste experimento erra cerca de ${fmt(SIM.desvio_phmetro_sem_calibrar, 2)} unidade de pH.`,
      't-hacac': b.passosFeitos.includes('hacac') ? `No modelo, o pH foi de ${fmt(phSalDeAl(t.nAl), 2)} (sal em água) para ${fmt(phComBase(0, b.params), 2)} depois do Hacac.` : undefined,
      'm-devagar': b.erros.includes('gel') ? 'Na sua execução houve jorro perto do salto: formou gel de Al(OH)₃ e o produto saiu reduzido.' : b.passosFeitos.includes('base') ? 'Você evitou o jorro perto do salto.' : undefined,
      't-amonia': b.saltoMedido !== null ? `Salto medido por você: ${fmt(b.saltoMedido, 2)} mL; a conta 3·n(Al)/c dá ${fmt(b.vEq, 2)} mL.` : undefined,
      'm-gelo': b.erros.includes('semResfriar') ? 'Você filtrou sem resfriar: parte do produto ficou no filtrado.' : b.passosFeitos.includes('filtrar') ? 'Você resfriou antes de filtrar.' : undefined,
      't-cor': `No modelo, a energia de estabilização do campo cristalino (EECC): ${ec}.`,
      'm-secagem': b.tSecagem !== null ? `Você secou a ${fmt(b.tSecagem, 0)} °C${b.erros.includes('secagemQuente') ? ': acima do limite, parte do produto sublimou.' : ': abaixo do limite de sublimação.'}` : undefined,
      't-limitante': `Com as suas quantidades: limitante ${t.limitante}, massa teórica ${fmt(t.teorico_g, 3)} g${b.rendimentoPct !== null ? `; seu rendimento: ${fmt(b.rendimentoPct, 1)}%.` : '.'}`,
    };
  });
  const cartoes = $derived<CartaoDiscussao[]>(
    dados.discussao.cartoes.map((c) => ({ ...(c as unknown as CartaoDiscussao), dado: dadoDoAluno[c.id] })),
  );

  // ---------- gráfico pH × V ----------
  const G = { L: 300, H: 200, e: 40, d: 10, t: 10, b: 32, vMax: 16, pMax: 12 };
  const gx = (v: number) => G.e + (v / G.vMax) * (G.L - G.e - G.d);
  const gy = (p: number) => G.H - G.b - (p / G.pMax) * (G.H - G.t - G.b);
  const caminho = $derived(b.pontos.map((p, k) => `${k ? 'L' : 'M'}${gx(p.v).toFixed(1)},${gy(p.pH).toFixed(1)}`).join(' '));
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
        <p><strong>Objetivo:</strong> sintetizar o [Al(acac)₃] gotejando amônia com o pHmetro (pH 7 a 8), calcular o rendimento e destinar os resíduos.</p>
        <button type="button" class="botao botao-secundario" onclick={() => b.pedirAjuda()}>Pedir ajuda</button>
      {:else}
        <p><strong>Bancada livre:</strong> tudo liberado, sem roteiro. A recristalização aparece só aqui.</p>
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
        <p><strong>A sala do experimento.</strong> Pese o sal, junte o Hacac, calibre o pHmetro e arraste a torneira da bureta para ver o pH subir e o precipitado surgir. Depois filtre, seque e leve os resíduos às bombonas.</p>
        <button type="button" class="botao botao-principal" onclick={entrar3D}>Entrar na bancada 3D</button>
        <p class="legenda">Carrega o 3D (cerca de 700 KB além do que a página já tem). As quatro lousas ficam nas paredes da sala; aqui também:</p>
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
        <p class="legenda" role="status">O 3D não carregou neste aparelho (WebGL). O fluxograma, as contas e a discussão abaixo continuam valendo.</p>
        <div class="lousas" role="group" aria-label="Lousas">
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
  <section class="cartao" aria-labelledby="t-sin">
    <h3 id="t-sin">Metodologia</h3>
    <p class="legenda">
      Síntese na linha de A. C. Boita e E. M. Jones, <em>Inorganic Syntheses</em>, vol. 2, p. 25 [PENDENTE_FONTE: conferir ano, volume e quantidades];
      quantidades provisórias, descritas com palavras próprias. Toque numa caixa com “ver a conta” para ver o cálculo.
    </p>
    <FluxogramaMetodo etapas={etapasFluxo} atual={atualId} {concluidas} />
    <p class="contas">
      <span class="legenda">Suas contas:</span>
      <FormulaPopover rotulo="n(Al)" calculo={calcNAl} />
      <FormulaPopover rotulo="n(Hacac)" calculo={calcNHacac} />
      <FormulaPopover rotulo="limitante e m teórica" calculo={calcLimitante} />
      <FormulaPopover rotulo="V(NH₃) no salto" calculo={calcVeq} />
      <FormulaPopover rotulo="rendimento" calculo={calcRend} />
    </p>
  </section>

  <!-- CADERNO E CURVA (compactos) -->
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
      <p class="legenda">{b.pontos.length} pontos anotados (a tabela mostra os 6 últimos; o CSV leva todos).</p>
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

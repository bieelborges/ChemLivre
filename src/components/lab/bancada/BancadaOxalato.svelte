<script lang="ts">
  // ============================================================
  // BancadaOxalato.svelte — a bancada 2 do laboratório virtual.
  // Síntese do K3[Al(C2O4)3]·3H2O e análise por permanganometria
  // (padronização, oxalato, água de hidratação, fórmula). O estado e as
  // regras moram em src/lab/motor/oxalato.svelte.ts; aqui ficam a
  // metodologia escrita, o caderno, o gráfico, as perguntas e (sob
  // demanda) a cena 3D.
  // ============================================================
  import dados from '../../../data/lab/oxalato-aluminato-bancada.json';
  import { BancadaOxalato, ETAPAS, FICHAS, LIM, TEORICO, type Modo } from '../../../lab/motor/oxalato.svelte';
  import { MM, massaMolarSal } from '../../../lab/modelos/oxalato-sintese';
  import { RAZAO_OXALATO_POR_MNO4 } from '../../../lab/modelos/permanganometria';
  import FluxogramaMetodo from './FluxogramaMetodo.svelte';
  import ListaSeguranca from './ListaSeguranca.svelte';
  import FormulaPopover from './FormulaPopover.svelte';
  import DiscussaoExperimento from './DiscussaoExperimento.svelte';
  import { cartoesOxalato } from '../../../lab/modelos/oxalato-discussao';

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

  // ---------- modos: a demonstração (legendas, pausa, passo a passo) mora na bancada 3D ----------
  function escolherModo(m: Modo) {
    if (m === 'demonstracao') {
      b.recomecar();
      b.trocarModo('demonstracao');
      if (!cena3D) abrir3D(); // o reprodutor precisa da cena
      return;
    }
    b.trocarModo(m);
  }
  const abrir3D = () => (cena3D = import('./Bancada3DOxalato.svelte'));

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

  // ---------- fluxograma ligado ao motor ----------
  const ORDEM_FLUXO = ['pesar', 'ferver', 'filtrar', 'acido', 'cristalizar', 'isolar', 'rendimento', 'padronizar', 'oxalato', 'agua', 'formula', 'residuos'];
  const etapaFluxo = $derived.by((): string | null => {
    if (b.concluido) return null;
    const s = b.passosFeitos.length;
    switch (b.atual.id) {
      case 'sintese': return s === 0 ? (b.noBequer.KOH && b.noBequer.Al ? 'ferver' : 'pesar') : s === 1 ? 'filtrar' : s === 2 ? 'acido' : s === 3 ? 'cristalizar' : 'isolar';
      case 'rendimento': return 'rendimento';
      case 'padronizacao': return 'padronizar';
      case 'previsao': case 'amostra': return 'oxalato';
      case 'agua': return 'agua';
      case 'formula': return 'formula';
      default: return 'residuos';
    }
  });
  const feitasFluxo = $derived(etapaFluxo === null ? ORDEM_FLUXO : ORDEM_FLUXO.slice(0, ORDEM_FLUXO.indexOf(etapaFluxo)));
  const etapasFluxo = $derived([
    { id: 'pesar', fase: 'Síntese', titulo: 'Pesar KOH e Al', resumo: `${fmt(S[1].massa_g!, 1)} g de KOH em ${S[1].volume_agua_mL} mL de água e ${fmt(S[0].massa_g!, 1)} g de Al em raspas.`, detalhe: `$n(\\text{Al}) = ${fmt(S[0].massa_g! / MM.Al, 4).replace(',', '{,}')}\\ \\text{mol}$, $n(\\text{KOH}) = ${fmt(S[1].massa_g! / MM.KOH, 4).replace(',', '{,}')}\\ \\text{mol}$. Quantidades provisórias [PENDENTE_FONTE]; conferir em Bailar e Jones (1939), p. 36.` },
    { id: 'ferver', fase: 'Síntese', titulo: 'Dissolver o Al', perigo: true, resumo: `Ferver cerca de ${LIM.dissolver_min} min até o Al sumir: bolhas de H₂, base quente.`, detalhe: String.raw`$\ce{2 Al + 2 OH- + 6 H2O -> 2 [Al(OH)4]- + 3 H2}$ (alumínio anfótero em base).` },
    { id: 'filtrar', fase: 'Síntese', titulo: 'Filtrar a quente', resumo: 'Büchner, ainda quente: o aluminato dissolvido passa.' },
    { id: 'acido', fase: 'Síntese', titulo: 'Juntar o ácido oxálico', resumo: `${fmt(S[2].massa_g!, 1)} g, aos poucos, agitando.`, detalhe: String.raw`$\ce{[Al(OH)4]- + 3 H2C2O4 -> [Al(C2O4)3]^3- + 4 H2O + 3 H+}$ (esquema; a proporção Al : KOH : H₂C₂O₄ do roteiro é 1 : 3 : 3).` },
    { id: 'cristalizar', fase: 'Síntese', titulo: 'Esfriar, etanol e gelo', resumo: `Perto da ambiente, ${S[3].volume_mL} mL de etanol e cerca de ${LIM.gelo_min} min no gelo.` },
    { id: 'isolar', fase: 'Isolamento', titulo: 'Filtrar, lavar, secar ao ar', resumo: 'Vácuo, etanol gelado na lavagem, depois secar.' },
    { id: 'rendimento', fase: 'Isolamento', titulo: 'Rendimento', resumo: 'Massa obtida contra a teórica do reagente limitante.', detalhe: `$\\eta = \\dfrac{m_\\text{obtida}}{m_\\text{teórica}} \\times 100$ com $m_\\text{teórica} = ${fmt(TEORICO.teorico_g, 2).replace(',', '{,}')}\\ \\text{g}$ (limitante: ${TEORICO.limitante}).` },
    { id: 'padronizar', fase: 'Análise', titulo: 'Padronizar o KMnO₄', perigo: true, resumo: `Na₂C₂O₄ (cerca de ${fmt(mPadrao, 3)} g), H₂SO₄ e ≈ ${dados.padronizacao_kmno4.temperatura_C} °C; pelo menos 3 massas.`, detalhe: String.raw`$\ce{5 C2O4^2- + 2 MnO4- + 16 H+ -> 10 CO2 + 2 Mn^2+ + 8 H2O}$ e ` + `$c = \\dfrac{m/M}{2{,}5\\,V}$. Esperado para ${fmt(mPadrao, 3)} g com c ≈ ${fmt(cNominal, 3)} mol/L: $V \\approx ${fmt(vEsperadoPadrao, 1).replace(',', '{,}')}\\ \\text{mL}$.` },
    { id: 'oxalato', fase: 'Análise', titulo: 'Oxalato do produto', resumo: `Prever o volume e titular cerca de ${fmt(dados.analise_amostra.massa_alvo_g, 3)} g, em duplicata.`, detalhe: String.raw`$w(\text{C}_2\text{O}_4) = \dfrac{2{,}5\,c\,V\,M(\text{C}_2\text{O}_4)}{m}$` },
    { id: 'agua', fase: 'Análise', titulo: 'Água de hidratação', resumo: `Estufa a ${dados.hidratacao.estufa_C[0]}–${dados.hidratacao.estufa_C[1]} °C, pesar até massa constante.`, detalhe: String.raw`$w(\text{H}_2\text{O}) = \dfrac{m_0 - m_\text{final}}{m_0}$` },
    { id: 'formula', fase: 'Resultado', titulo: 'Propor a fórmula', resumo: 'Achar n e x que reproduzem as duas frações.', detalhe: String.raw`$\text{K}_{2n-3}[\text{Al}(\text{C}_2\text{O}_4)_n]\cdot x\,\text{H}_2\text{O}$` },
    { id: 'residuos', fase: 'Resultado', titulo: 'Fichas e resíduos', perigo: true, resumo: 'Ácido para neutralizar, KMnO₄ para reduzir, etanol no frasco de solvente.' },
  ]);

  // ---------- segurança e discussão ----------
  const FORMULAS: Record<string, string> = { KOH: 'KOH', 'alumínio (raspas)': 'Al', 'ácido oxálico': 'H2C2O4', etanol: 'C2H6O', 'oxalato de sódio': 'Na2C2O4', KMnO4: 'KMnO4', H2SO4: 'H2SO4', Na2CO3: 'Na2CO3' };
  // pictogramas GHS: [PENDENTE_FONTE] (conferir na ficha); a lista mostra só o link oficial
  const reagentes = dados.reagentes_seguranca.lista.map((r) => ({ nome: r.nome, formula: FORMULAS[r.nome] ?? r.nome, ghs: [] as string[], cid: typeof r.cid === 'number' ? String(r.cid) : null, url: r.url }));
  const cartoes = $derived(
    cartoesOxalato({
      rendimentoPct: b.rendimentoPct,
      avisos: b.avisosProcesso,
      cMedida: b.cKMnO4,
      cNominal,
      wOxalato: b.wOxalatoMedida,
      wAgua: b.fAguaMedida,
      pesagens: b.pesagens,
      formulaOk: b.formulaOk,
    }),
  );

  const atualId = $derived(b.concluido ? '' : b.atual.id);
  const foco = (id: string) => (b.modo === 'tutorial' || b.modo === 'demonstracao') && atualId === id;
  const nomeParaId: Record<string, string> = { KOH: 'KOH', 'alumínio (raspas)': 'Al', 'ácido oxálico': 'acido', etanol: 'etanol', 'oxalato de sódio': 'oxalatoNa', KMnO4: 'kmno4', H2SO4: 'h2so4' };
</script>

<div class="bancada">
  <!-- BANCADA 3D: o elemento principal da página (o 3D só carrega quando o aluno entra) -->
  <section class="principal" aria-labelledby="t-3d">
    <h2 id="t-3d" class="so-leitor">Bancada 3D</h2>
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
    {#if b.modo === 'sozinho' && !b.ajudaVisivel}
      <p class="balao">Objetivo: sintetizar o K₃[Al(C₂O₄)₃]·xH₂O, padronizar o KMnO₄, medir o oxalato e a água do produto e propor a fórmula. <button type="button" class="botao botao-secundario" onclick={() => b.pedirAjuda()}>Pedir ajuda</button></p>
    {:else if b.modo === 'livre'}
      <p class="balao">Bancada livre: tudo liberado, sem roteiro.</p>
    {:else if b.concluido}
      <p class="balao"><strong>Experimento concluído.</strong> Veja o resultado e a discussão abaixo.</p>
    {/if}
    {#if !cena3D}
      <div class="poster">
        <p>Toque nos objetos da bancada: pese os reagentes, ferva o Al com KOH na chapa, filtre a vácuo, esfrie no gelo, seque na estufa, padronize o KMnO₄ girando a torneira da bureta e destine cada resíduo à bombona certa. Os quatro quadros nas paredes explicam a ideia por trás.</p>
        <button type="button" class="botao botao-principal" onclick={abrir3D}>Entrar na bancada 3D</button>
        <p class="legenda">Carrega o 3D só agora (cerca de 700 KB).</p>
      </div>
    {:else}
      {#await cena3D}
        <p class="legenda" role="status">Carregando a bancada…</p>
      {:then mod}
        <mod.default {b} />
      {:catch}
        <p class="legenda" role="status">O 3D não carregou neste aparelho (precisa de WebGL). O fluxograma e a discussão abaixo continuam valendo.</p>
      {/await}
    {/if}
  </section>

  {#if b.mensagem && !cena3D}
    <p class={`msg ${b.mensagem.tipo}`} role="status">{b.mensagem.texto}</p>
  {/if}

  <!-- METODOLOGIA: fluxograma ligado ao motor (toque numa caixa para ver a conta) -->
  <section class="cartao" aria-labelledby="t-met">
    <h3 id="t-met">Metodologia</h3>
    <p class="legenda">Toque numa etapa para ver a conta. Quantidades <strong>provisórias</strong> ([PENDENTE_FONTE]); método de origem em J. C. Bailar Jr. e E. M. Jones, <em>Inorganic Syntheses</em>, vol. 1, 1939, p. 36 (a conferir); estequiometria da titulação em Skoog, <em>Fundamentos de Química Analítica</em>, 8ª ed., caps. 19–20 (página a conferir). Texto em palavras próprias.</p>
    <FluxogramaMetodo etapas={etapasFluxo} atual={etapaFluxo} concluidas={feitasFluxo} />
  </section>

  <!-- SEGURANÇA -->
  <section class="cartao" class:foco={foco('seguranca')} aria-labelledby="t-seg">
    <h3 id="t-seg">Segurança</h3>
    <ListaSeguranca {reagentes} confirmado={b.fichasLidas} aoConfirmar={() => b.lerFichas()} />
    <p class="legenda">A FISPQ do fornecedor é o documento que vale no laboratório. Fichas abertas na bancada 3D: {b.fichasAbertas.length}/{FICHAS.length}.</p>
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
        <p>Concentração: <FormulaPopover rotulo="c = (m/M) ÷ (2,5 · V)" calculo={String.raw`$c = \dfrac{m/M}{2{,}5\,V}$, com $m$ a massa de Na₂C₂O₄ e $V$ o volume de KMnO₄ (a reta dá a inclinação $V/m$).`} /></p>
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

  <!-- DISCUSSÃO DO EXPERIMENTO -->
  <section class="cartao" aria-label="Discussão do experimento">
    <DiscussaoExperimento {cartoes} />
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
  .marca { fill: var(--texto-secundario); font-family: var(--fonte-mono); font-size: 8.5px; }
  .reta { stroke: var(--destaque); stroke-width: 2; }
  .ponto { fill: var(--superficie); stroke: var(--texto); stroke-width: 2; }
  .metodo h4 { margin: var(--espaco-2) 0 0; }
  .metodo ol { margin: 0; padding-left: var(--espaco-4); display: grid; gap: var(--espaco-1); }
  .metodo p { margin: 0; }
  .conta { padding: var(--espaco-2) var(--espaco-3); border-radius: var(--raio-sm); background: var(--fundo); font-size: var(--tamanho-rotulo); }
  .principal { display: grid; gap: var(--espaco-3); }
  .so-leitor { position: absolute; width: 1px; height: 1px; overflow: hidden; clip-path: inset(50%); white-space: nowrap; }
  .poster { display: grid; gap: var(--espaco-2); justify-items: start; padding: var(--espaco-5) var(--espaco-4); border-radius: var(--raio-md); background: var(--fundo); }
  .poster p { margin: 0; max-width: 60ch; }
  @media (max-width: 700px) { .principal { padding-inline: var(--espaco-1); } }
  .recomecar { justify-self: start; }
</style>

<script lang="ts">
  // ============================================================
  // BancadaMetais.svelte — a bancada A-6b do laboratório virtual.
  // Cd²⁺, Pb²⁺ e Cu²⁺ por redissolução anódica de pulso diferencial (DPASV), com adição de padrão.
  // O estado e as regras moram em src/lab/motor/metais-asv.svelte.ts; aqui ficam: modos, a bancada
  // 3D no topo, segurança, fluxograma da metodologia, caderno, gráficos e a discussão.
  // Os 4 quadros moram na parede da cena 3D.
  // ============================================================
  import 'katex/dist/katex.min.css';
  import dados from '../../../data/lab/metais-asv.json';
  import { BancadaMetais, ETAPAS, NOMES_ERROS, SIM, type Modo } from '../../../lab/motor/metais-asv.svelte';
  import { fatorDiluicao, METAIS, ppbAdicionado } from '../../../lab/modelos/metais-asv';
  import FluxogramaMetodo, { type EtapaFluxo } from './FluxogramaMetodo.svelte';
  import FormulaPopover from './FormulaPopover.svelte';
  import ListaSeguranca from './ListaSeguranca.svelte';
  import DiscussaoExperimento, { type CartaoDiscussao } from './DiscussaoExperimento.svelte';
  import QuadroAmpliado from './QuadroAmpliado.svelte';

  const b = new BancadaMetais(2026);
  const fmt = (x: number, casas: number) => x.toFixed(casas).replace('.', ',').replace('-', '−');
  const tex = (x: number, casas: number) => x.toFixed(casas).replace('.', '{,}').replace('-', '-');

  const modos: { id: Modo; nome: string }[] = [
    { id: 'tutorial', nome: 'Com tutorial' },
    { id: 'sozinho', nome: 'Sozinho' },
    { id: 'livre', nome: 'Bancada livre' },
    { id: 'demonstracao', nome: 'Demonstração' },
  ];

  // ---------- bancada 3D (pesada): só carrega quando o aluno entra ----------
  let cena3D = $state<Promise<typeof import('./Bancada3DMetais.svelte')> | null>(null);
  const entrar3D = () => (cena3D ??= import('./Bancada3DMetais.svelte'));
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
  const corridasOrd = $derived([...b.corridas].sort((x, y) => x.k - y.k));
  function exportarCSV() {
    const linhas = ['adições;ppb adicionado;t dep (s);Cd (µA);Pb (µA);Cu (µA)', ...corridasOrd.map((c) => `${c.k};${fmt(ppbAdicionado(c.k), 2)};${c.tdepS};${fmt(c.alturas.cd, 3)};${fmt(c.alturas.pb, 3)};${fmt(c.alturas.cu, 3)}`)];
    const url = URL.createObjectURL(new Blob([linhas.join('\n')], { type: 'text/csv' }));
    const a = document.createElement('a');
    a.href = url;
    a.download = 'caderno-dpasv.csv';
    a.click();
    URL.revokeObjectURL(url);
  }

  // ---------- segurança: uma linha por reagente ----------
  const pictos: Record<string, string[]> = Object.fromEntries(dados.cena.rotulos_frascos.itens.map((i) => [i.alvo, i.pictogramas]));
  const formulas = ['Cd²⁺/Pb²⁺/Cu²⁺', 'KNO3', 'Cd/Pb/Cu(NO3)2', 'Hg', 'N2(g)'];
  const ghsPor = ['frasco-amostra', 'frasco-eletrolito', 'frasco-padrao', 'frasco-hg', ''].map((k) => pictos[k]);
  const reagentes = dados.reagentes_seguranca.lista.map((r, k) => ({ nome: r.nome, formula: formulas[k], ghs: ghsPor[k] ?? [], cid: null, url: r.url }));

  // ---------- fluxograma da metodologia (cálculos nos popovers) ----------
  const etapasFluxo: EtapaFluxo[] = [
    { id: 'fichas', fase: 'Preparo', titulo: 'Segurança', resumo: 'Fichas; Hg e metais: nada na pia.', perigo: true },
    { id: 'previsao', fase: 'Preparo', titulo: 'Prever o pico', resumo: '2× o tempo: pico dobra?' },
    { id: 'montar', fase: 'Célula', titulo: 'Montar a célula', resumo: '25 mL + KNO₃; 3 eletrodos.', detalhe: `Três eletrodos: trabalho (Hg), referência $\\ce{Ag/AgCl}$ e contra-eletrodo de $\\ce{Pt}$; a corrente não passa pela referência (Skoog-Inst5, p. 568–569).` },
    { id: 'purgar', fase: 'Célula', titulo: 'Purgar com N₂', resumo: 'Borbulhar; depois cobertor.', detalhe: `$\\ce{O2 + 2H+ + 2e- <=> H2O2}$ e $\\ce{H2O2 + 2H+ + 2e- <=> 2H2O}$: duas ondas largas que escondem os picos (Skoog-Inst5, p. 576). Aqui o $\\ce{O2}$ cai como $e^{-t/\\tau}$ com $\\tau = ${tex(SIM.tau_purga_s, 0)}\\ \\text{s}$ (escolha do site).` },
    { id: 'corridas', fase: 'DPASV', titulo: '3 corridas', resumo: 'Depositar, repousar, varrer; +padrão.', perigo: false, detalhe: `Deposição a $-1{,}0\\ \\text{V}$: $\\ce{M^2+ + 2e- -> M(Hg)}$; repouso de $30\\ \\text{s}$; varredura anódica: $\\ce{M(Hg) -> M^2+ + 2e-}$. Altura do pico $\\propto t_{\\text{dep}}\\,c$ (Skoog-Inst5, p. 590). A diluição por adição: $c_{\\text{cél}} = (c\\,V_0 + c_s V_s)/(V_0+V_s)$.` },
    { id: 'resultado', fase: 'Resultado', titulo: 'Reta de adição', resumo: 'c = b/m para cada metal.', detalhe: `Com $x = c_s V_s/V_0$ e $y = h\\,(V_0+V_s)/V_0$, a reta $y = m x + b$ corta o eixo $x$ em $-c$: $c = b/m$.` },
    { id: 'residuos', fase: 'Resultado', titulo: 'Destinar resíduos', resumo: 'Metais e Hg em frascos próprios.', perigo: true },
  ];
  const atualId = $derived(b.concluido ? null : b.atual.id);
  const concluidas = $derived(ETAPAS.slice(0, Math.min(b.etapa, ETAPAS.length)).map((e) => e.id));

  // ---------- "suas contas": popovers com as SUAS quantidades quando já existem ----------
  const calcAdicao = $derived(`$x_k = \\dfrac{${tex(SIM.padrao_misto_ppb, 0)}\\ \\mu\\text{g/L} \\times ${tex(SIM.volume_adicao_mL, 3)}\\ \\text{mL}\\,k}{${tex(SIM.volume_celula_mL, 1)}\\ \\text{mL}}$: $x_1 = ${tex(ppbAdicionado(1), 2)}$ e $x_2 = ${tex(ppbAdicionado(2), 2)}\\ \\mu\\text{g/L}$; fator de diluição $f_2 = ${tex(fatorDiluicao(2), 4)}$.`);
  const calcTeores = $derived(
    b.resultado
      ? b.resultado.map((r) => `${METAIS.find((m) => m.id === r.id)!.simbolo}: $c = b/m = ${tex(r.b, 3)}/${tex(r.m, 4)} = ${tex(r.ppb, 1)}\\ \\mu\\text{g/L}$ (erro ${tex(r.erroPct, 1)}%)`).join('\n')
      : '$c = b/m$ (faça as 3 corridas e calcule).',
  );
  const calcAltura = $derived(`$h \\propto t_{\\text{dep}}\\,c$: para o Pb, $h = ${tex(METAIS[1].sens, 3)}\\ \\mu\\text{A/ppb} \\times c \\times t/60$ no modelo (valor escolhido); com $t = ${tex(b.tdep, 0)}\\ \\text{s}$ o fator de tempo é $${tex(b.tdep / 60, 1)}$.`);

  // ---------- discussão: cartões do JSON + o dado do aluno ----------
  const dadoDoAluno = $derived.by((): Record<string, string | undefined> => ({
    't-ppb': b.resultado ? `Seus três teores saíram com erro de ${fmt(Math.max(...b.resultado.map((r) => r.erroPct)), 1)}% no pior caso, medindo µg/L.` : undefined,
    'm-adicao': b.erros.includes('mudouDeposicao') ? 'Nesta execução você mudou o tempo de deposição entre corridas: veja como a reta e o teor se afastaram.' : b.resultado ? 'Você manteve o mesmo tempo de deposição e a mesma agitação nas 3 corridas.' : undefined,
    's-hg': b.hgUsado ? 'Você usou mercúrio nesta bancada: o frasco selado é o destino do resíduo.' : undefined,
  }));
  const cartoes = $derived<CartaoDiscussao[]>(dados.discussao.cartoes.map((c) => ({ ...(c as unknown as CartaoDiscussao), dado: dadoDoAluno[c.id] })));

  // ---------- gráficos: voltamogramas e alturas × adição ----------
  const G = { L: 300, H: 210, e: 40, d: 10, t: 26, b: 32 };
  const [E0, E1] = SIM.janela_varredura_V;
  const iMax = $derived(Math.max(0.5, ...corridasOrd.flatMap((c) => c.v.i)));
  const gx = (e: number) => G.e + ((e - E0) / (E1 - E0)) * (G.L - G.e - G.d);
  const gy = (i: number) => G.H - G.b - (Math.max(0, i) / (iMax * 1.08)) * (G.H - G.t - G.b);
  const caminho = (c: (typeof corridasOrd)[number]) => c.v.E.map((e, k) => `${k ? 'L' : 'M'}${gx(e).toFixed(1)},${gy(c.v.i[k]).toFixed(1)}`).join(' ');
  const CORES = ['var(--destaque)', 'var(--aviso)', 'var(--erro)'];
  // alturas corrigidas × ppb adicionado
  const xMax = ppbAdicionado(SIM.n_adicoes) * 1.05;
  const yMaxA = $derived(Math.max(0.5, ...corridasOrd.flatMap((c) => METAIS.map((m) => c.alturas[m.id] * fatorDiluicao(c.k)))));
  const ax = (x: number) => G.e + (x / xMax) * (G.L - G.e - G.d);
  const ay = (y: number) => G.H - G.b - (y / (yMaxA * 1.1)) * (G.H - G.t - G.b);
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
        <p><strong>Objetivo:</strong> purgar a célula, fazer 3 corridas de DPASV (amostra e 2 adições de padrão, mesmo tempo de deposição), achar Cd, Pb e Cu e destinar metais e mercúrio.</p>
        <button type="button" class="botao botao-secundario" onclick={() => b.pedirAjuda()}>Pedir ajuda</button>
      {:else}
        <p><strong>Bancada livre:</strong> tudo liberado, sem roteiro. Experimente varrer sem purgar ou mudar o tempo de deposição.</p>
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
        <p><strong>A sala do experimento.</strong> Purgue a célula com N₂, deposite os metais no mercúrio e veja os picos de Cd, Pb e Cu subirem a cada adição de padrão. No fim, leve o mercúrio ao frasco selado.</p>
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
      Redissolução anódica na linha de Skoog et al., <em>Princípios de Análise Instrumental</em>, cap. 25 (Seção 25F), e <em>Fundamentos</em>, cap. 23 (Seção 23E);
      o protocolo exato (eletrólito, filme de Hg, Seção 37M, só no CD-ROM) está [PENDENTE_FONTE]. Toque numa caixa para ver a conta.
    </p>
    <FluxogramaMetodo etapas={etapasFluxo} atual={atualId} {concluidas} />
    <p class="contas">
      <span class="legenda">Suas contas:</span>
      <FormulaPopover rotulo="altura do pico" calculo={calcAltura} />
      <FormulaPopover rotulo="adições de padrão" calculo={calcAdicao} />
      <FormulaPopover rotulo="teores (c = b/m)" calculo={calcTeores} />
    </p>
  </section>

  <!-- CADERNO E GRÁFICOS (compactos) -->
  <div class="grade">
    <section class="cartao" aria-labelledby="t-cad">
      <h3 id="t-cad">Caderno de laboratório</h3>
      <table>
        <thead><tr><th>Corrida</th><th>t dep (s)</th><th>Cd (µA)</th><th>Pb (µA)</th><th>Cu (µA)</th></tr></thead>
        <tbody>
          {#each corridasOrd as c}<tr><td class="mono">+{c.k}</td><td class="mono">{c.tdepS}</td><td class="mono">{fmt(c.alturas.cd, 2)}</td><td class="mono">{fmt(c.alturas.pb, 2)}</td><td class="mono">{fmt(c.alturas.cu, 2)}</td></tr>{/each}
        </tbody>
      </table>
      <p class="mono">O₂ na solução: {fmt(b.o2 * 100, 0)}% · adições: {b.nAdic}/{SIM.n_adicoes}</p>
      {#if b.resultado}
        <table>
          <thead><tr><th>Metal</th><th>c (µg/L)</th><th>verdadeiro</th><th>erro</th><th>R²</th></tr></thead>
          <tbody>
            {#each b.resultado as r}<tr><td>{METAIS.find((m) => m.id === r.id)?.simbolo}</td><td class="mono">{fmt(r.ppb, 1)}</td><td class="mono">{fmt(METAIS.find((m) => m.id === r.id)!.verdadeiro, 1)}</td><td class="mono">{fmt(r.erroPct, 1)}%</td><td class="mono">{fmt(r.r2, 4)}</td></tr>{/each}
          </tbody>
        </table>
      {/if}
      {#if b.previsaoCerta !== null}<p class="legenda">Sua previsão estava {b.previsaoCerta ? 'certa' : 'errada'}: a altura do pico é proporcional ao tempo de deposição (Skoog-Inst5, p. 590).</p>{/if}
      <button type="button" class="botao botao-secundario" onclick={exportarCSV} disabled={b.corridas.length === 0}>Exportar CSV</button>
    </section>

    <section class="cartao" aria-labelledby="t-curva">
      <h3 id="t-curva">Voltamogramas</h3>
      <svg viewBox={`0 0 ${G.L} ${G.H}`} role="img" aria-label={b.corridas.length ? `${b.corridas.length} voltamograma(s) de redissolução anódica com picos de Cd, Pb e Cu` : 'Voltamograma ainda sem corridas'}>
        <line class="eixo" x1={G.e} y1={G.H - G.b} x2={G.L - G.d} y2={G.H - G.b} />
        <line class="eixo" x1={G.e} y1={G.t} x2={G.e} y2={G.H - G.b} />
        {#each [-0.8, -0.6, -0.4, -0.2, 0] as e}<text class="marca" x={gx(e)} y={G.H - G.b + 14} text-anchor="middle">{fmt(e, 1)}</text>{/each}
        <text class="marca" x={(G.L + G.e) / 2} y={G.H - 4} text-anchor="middle">E (V)</text>
        <text class="marca" x={G.e + 6} y={G.t - 12}>i (µA)</text>
        {#each METAIS as m}<text class="marca" x={gx(m.ePico)} y={G.t - 4} text-anchor="middle">{m.simbolo.replace('²⁺', '')}</text>{/each}
        {#each corridasOrd as c}<path class="reta" style={`stroke:${CORES[c.k]}`} d={caminho(c)} />{/each}
      </svg>
      <p class="legenda">Uma curva por corrida (amostra, +1, +2 adições), da menor para a maior.</p>
      {#if corridasOrd.length > 1}
        <svg viewBox={`0 0 ${G.L} ${G.H}`} role="img" aria-label="Altura corrigida dos picos contra o padrão adicionado, por metal">
          <line class="eixo" x1={G.e} y1={G.H - G.b} x2={G.L - G.d} y2={G.H - G.b} />
          <line class="eixo" x1={G.e} y1={G.t} x2={G.e} y2={G.H - G.b} />
          <text class="marca" x={(G.L + G.e) / 2} y={G.H - 4} text-anchor="middle">ppb adicionado</text>
          <text class="marca" x={G.e + 6} y={G.t + 6}>h corrigida (µA)</text>
          {#each METAIS as m, j}
            <polyline fill="none" style={`stroke:${CORES[j]}`} stroke-width="2" points={corridasOrd.map((c) => `${ax(ppbAdicionado(c.k)).toFixed(1)},${ay(c.alturas[m.id] * fatorDiluicao(c.k)).toFixed(1)}`).join(' ')} />
            {#each corridasOrd as c}<circle class="ponto" cx={ax(ppbAdicionado(c.k))} cy={ay(c.alturas[m.id] * fatorDiluicao(c.k))} r="3" />{/each}
          {/each}
        </svg>
        <p class="legenda">Retas por metal (azul Cd, laranja Pb, vermelho Cu): onde cada uma cortaria o eixo horizontal, à esquerda da origem, está −c da amostra.</p>
      {/if}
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

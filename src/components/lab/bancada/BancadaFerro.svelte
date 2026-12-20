<script lang="ts">
  // ============================================================
  // BancadaFerro.svelte — a bancada A-4 do laboratório virtual.
  // Ferro(II) com 1,10-fenantrolina a 510 nm: curva externa × adição de padrão.
  // O estado e as regras moram em src/lab/motor/ferro-fenantrolina.svelte.ts; aqui ficam: modos,
  // a bancada 3D no topo, segurança, fluxograma da metodologia, caderno, as DUAS retas no mesmo
  // gráfico e a discussão. Os 4 quadros moram na parede da cena 3D.
  // ============================================================
  import 'katex/dist/katex.min.css';
  import dados from '../../../data/lab/ferro-fenantrolina.json';
  import { BancadaFerro, ETAPAS, NOMES_ERROS, SIM, type Modo } from '../../../lab/motor/ferro-fenantrolina.svelte';
  import { cPadraoNoBalao } from '../../../lab/modelos/ferro-fenantrolina';
  import FluxogramaMetodo, { type EtapaFluxo } from './FluxogramaMetodo.svelte';
  import FormulaPopover from './FormulaPopover.svelte';
  import ListaSeguranca from './ListaSeguranca.svelte';
  import DiscussaoExperimento, { type CartaoDiscussao } from './DiscussaoExperimento.svelte';
  import QuadroAmpliado from './QuadroAmpliado.svelte';

  const b = new BancadaFerro(2026);
  const fmt = (x: number, casas: number) => x.toFixed(casas).replace('.', ',').replace('-', '−');
  const tex = (x: number, casas: number) => x.toFixed(casas).replace('.', '{,}').replace('-', '-');

  const modos: { id: Modo; nome: string }[] = [
    { id: 'tutorial', nome: 'Com tutorial' },
    { id: 'sozinho', nome: 'Sozinho' },
    { id: 'livre', nome: 'Bancada livre' },
    { id: 'demonstracao', nome: 'Demonstração' },
  ];

  // ---------- bancada 3D (pesada): só carrega quando o aluno entra ----------
  let cena3D = $state<Promise<typeof import('./Bancada3DFerro.svelte')> | null>(null);
  const entrar3D = () => (cena3D ??= import('./Bancada3DFerro.svelte'));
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
    const lin = ['serie;Vs padrao (mL);Fe adicionado no balao (mg/L);A'];
    b.volExt.forEach((v, k) => lin.push(`externa;${fmt(v, 1)};${fmt(cPadraoNoBalao(v), 2)};${b.ext[k] === null ? '' : fmt(b.ext[k] as number, 3)}`));
    b.volAdi.forEach((v, k) => lin.push(`adicao;${fmt(v, 1)};${fmt(cPadraoNoBalao(v), 2)};${b.adi[k] === null ? '' : fmt(b.adi[k] as number, 3)}`));
    if (b.resultado) lin.push(`Fe amostra curva externa (mg/L);${fmt(b.resultado.ext.cx, 2)}`, `Fe amostra adicao de padrao (mg/L);${fmt(b.resultado.adi.cx, 2)}`);
    const url = URL.createObjectURL(new Blob([lin.join('\n')], { type: 'text/csv' }));
    const a = document.createElement('a');
    a.href = url;
    a.download = 'caderno-ferro-fenantrolina.csv';
    a.click();
    URL.revokeObjectURL(url);
  }

  // ---------- segurança: uma linha por reagente ----------
  const pictos: Record<string, string[]> = Object.fromEntries(dados.cena.rotulos_frascos.itens.map((i) => [i.alvo, i.pictogramas]));
  const formulas = dados.cena.rotulos_frascos.itens.map((i) => i.formula);
  const ghsPor = ['frasco-padrao', 'frasco-redutor', 'frasco-fen', 'frasco-tampao', 'frasco-amostra', 'frasco-acido'].map((k) => pictos[k]);
  const reagentes = dados.reagentes_seguranca.lista.map((r, k) => ({ nome: r.nome, formula: formulas[k], ghs: ghsPor[k] ?? [], cid: null, url: r.url }));

  // ---------- fluxograma da metodologia (cálculos nos popovers) ----------
  const etapasFluxo: EtapaFluxo[] = [
    { id: 'fichas', fase: 'Preparo', titulo: 'Segurança', resumo: 'Ler as fichas e usar EPI.', perigo: true },
    { id: 'previsao', fase: 'Preparo', titulo: 'Prever', resumo: 'A curva externa dá mais, menos ou o mesmo?' },
    { id: 'preparar', fase: 'Preparo', titulo: 'Preparar as séries', resumo: '6 + 5 balões de 50 mL; hidroxilamina, fenantrolina, tampão.', perigo: true, detalhe: `$\\ce{Fe^3+ ->[NH2OH] Fe^2+}$ e depois $\\ce{Fe^2+ + 3 phen <=> [Fe(phen)3]^2+}$ ($K_f \\approx 2\\times10^{21}$). Em 50 mL, cada mL do padrão de ${tex(SIM.estoque_padrao_mg_L, 0)}\\ \\text{mg/L}$ soma $0{,}80\\ \\text{mg/L}$.` },
    { id: 'lambda', fase: 'Aparelho', titulo: 'λ = 510 nm', resumo: 'Topo da banda de transferência de carga.' },
    { id: 'zero', fase: 'Aparelho', titulo: '0% T', resumo: 'Sem cubeta: o bloqueador no feixe.' },
    { id: 'branco', fase: 'Aparelho', titulo: '100% T', resumo: 'Branco de reagentes, não água.' },
    { id: 'medir', fase: 'Medidas', titulo: 'Medir os balões', resumo: '11 leituras; faces foscas; A entre 0,1 e 1,5.', detalhe: `$\\dfrac{s_c}{c} = \\dfrac{0{,}434\\,s_T}{T\\,\\log T}$ é mínima em $A = 0{,}434$ e dispara em $A$ alto (Skoog-Inst5 p. 282–284).` },
    { id: 'resultado', fase: 'Resultado', titulo: 'Duas retas', resumo: 'Externa × adição de padrão.', detalhe: `Externa: $c = \\dfrac{A - b}{m}$ com a leitura da amostra. Adição: $c_x = \\dfrac{b}{m}$ no balão e, na amostra, $\\times\\ V_t/V_x$ ($= 50/10$) (Skoog-Fund8 Eq. 26.2, p. 804).` },
    { id: 'residuos', fase: 'Resultado', titulo: 'Destinar os resíduos', resumo: 'Bombonas A e B; nada na pia.', perigo: true },
  ];
  const atualId = $derived(b.concluido ? null : b.atual.id);
  const concluidas = $derived(ETAPAS.slice(0, Math.min(b.etapa, ETAPAS.length)).map((e) => e.id));

  // ---------- "suas contas" ----------
  const calcExt = $derived(
    b.resultado
      ? `$c = \\dfrac{A - b}{m} = \\dfrac{${tex(b.adi[0] as number, 3)} - (${tex(b.resultado.ext.b, 3)})}{${tex(b.resultado.ext.m, 4)}} = ${tex(b.resultado.cxFlaskExt, 2)}\\ \\text{mg/L no balão} \\Rightarrow ${tex(b.resultado.ext.cx, 2)}\\ \\text{mg/L na amostra}$`
      : '$c = \\dfrac{A - b}{m}$ (calcule as retas para ver a sua).',
  );
  const calcAdi = $derived(
    b.resultado
      ? `$c_x = \\dfrac{b}{m} = \\dfrac{${tex(b.resultado.adi.b, 3)}}{${tex(b.resultado.adi.m, 4)}} = ${tex(b.resultado.cxFlaskAdi, 2)}\\ \\text{mg/L no balão} \\Rightarrow ${tex(b.resultado.adi.cx, 2)}\\ \\text{mg/L na amostra}$`
      : '$c_x = \\dfrac{b}{m} \\times \\dfrac{V_t}{V_x}$ (calcule as retas para ver a sua).',
  );

  // ---------- discussão: cartões do JSON + o dado do aluno ----------
  const aMax = $derived(Math.max(0, ...b.ext.filter((x): x is number => x !== null), ...b.adi.filter((x): x is number => x !== null)));
  const dadoDoAluno = $derived.by((): Record<string, string | undefined> => ({
    'm-matriz': b.resultado ? `Na sua execução a inclinação da adição foi ${fmt((b.resultado.adi.m / b.resultado.ext.m) * 100, 0)}% da externa: a externa leu ${fmt(b.resultado.ext.cx, 2)} mg/L e a adição, ${fmt(b.resultado.adi.cx, 2)} (verdadeiro: ${fmt(SIM.cx_verdadeiro_mg_L, 2)}).` : undefined,
    't-cor': b.cadernoCompleto ? `Em 510 nm o seu balão mais forte leu A = ${fmt(aMax, 2)}: tanta absorção com poucos mg/L de ferro vem de ε ≈ 1×10⁴.` : undefined,
    'm-janela': b.erros.includes('saturada') ? 'Você mediu balões com A real acima de 2: o aparelho marcou menos que o real (luz espúria) e a curva entortou.' : b.cadernoCompleto ? `Sua maior leitura foi A = ${fmt(aMax, 2)}${aMax > SIM.a_alerta_alta ? ', acima da janela confiável' : ', dentro da janela confiável'}.` : undefined,
  }));
  const cartoes = $derived<CartaoDiscussao[]>(dados.discussao.cartoes.map((c) => ({ ...(c as unknown as CartaoDiscussao), dado: dadoDoAluno[c.id] })));

  // ---------- gráfico: as DUAS retas nos mesmos eixos (x = Fe do padrão adicionado no balão, mg/L) ----------
  const G = { L: 320, H: 220, e: 40, d: 12, t: 12, b: 34 };
  const pontosExt = $derived(b.volExt.map((v, k) => ({ x: cPadraoNoBalao(v), y: b.ext[k] })).filter((p): p is { x: number; y: number } => p.y !== null));
  const pontosAdi = $derived(b.volAdi.map((v, k) => ({ x: cPadraoNoBalao(v), y: b.adi[k] })).filter((p): p is { x: number; y: number } => p.y !== null));
  const xMin = $derived(b.resultado ? -Math.max(1.5, b.resultado.cxFlaskAdi * 1.15) : -1.5);
  const xMax = $derived(Math.max(1, ...pontosExt.map((p) => p.x), ...pontosAdi.map((p) => p.x)) * 1.05);
  const yMax = $derived(Math.max(0.5, ...pontosExt.map((p) => p.y), ...pontosAdi.map((p) => p.y)) * 1.08);
  const gx = (x: number) => G.e + ((x - xMin) / (xMax - xMin)) * (G.L - G.e - G.d);
  const gy = (y: number) => G.H - G.b - (Math.max(0, y) / yMax) * (G.H - G.t - G.b);
  const reta = (m: number, bb: number, x0: number, x1: number) => `M${gx(x0).toFixed(1)},${gy(m * x0 + bb).toFixed(1)} L${gx(x1).toFixed(1)},${gy(m * x1 + bb).toFixed(1)}`;
  const ticksX = $derived(Array.from({ length: Math.floor(xMax / 2) + 1 }, (_, k) => k * 2));
  const ticksY = $derived([0, 0.5, 1, 1.5, 2].filter((v) => v <= yMax));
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
        <p><strong>Experimento concluído.</strong> Veja as duas retas e abra a discussão no fim da página.</p>
      {:else if b.modo === 'tutorial' || b.ajudaVisivel}
        <p><strong>{b.atual.titulo}:</strong> {b.atual.instrucao}</p>
      {:else if b.modo === 'sozinho'}
        <p><strong>Objetivo:</strong> medir o ferro de uma amostra com matriz pela curva externa e pela adição de padrão, comparar as duas retas e destinar os resíduos.</p>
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
        <p><strong>Dois métodos, uma pergunta: quanto ferro há na amostra quando a matriz atrapalha?</strong> Monte as séries, meça a cor do [Fe(phen)₃]²⁺ em 510 nm e veja a curva externa e a adição de padrão discordarem no mesmo gráfico.</p>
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
      Ferro com 1,10-fenantrolina na linha do cap. 26 (seção 26A) de Skoog et al., <em>Fundamentos de Química Analítica</em>, e adição de padrão do cap. 8;
      os volumes e o tempo do protocolo (Seção 37N-2, só no CD-ROM) estão [PENDENTE_FONTE]. Toque numa caixa para ver a conta.
    </p>
    <FluxogramaMetodo etapas={etapasFluxo} atual={atualId} {concluidas} />
    <p class="contas">
      <span class="legenda">Suas contas:</span>
      <FormulaPopover rotulo="curva externa" calculo={calcExt} />
      <FormulaPopover rotulo="adição de padrão" calculo={calcAdi} />
    </p>
  </section>

  <!-- AS DUAS RETAS E O CADERNO -->
  <div class="grade">
    <section class="cartao" aria-labelledby="t-retas">
      <h3 id="t-retas">As duas retas, nos mesmos eixos</h3>
      <svg viewBox={`0 0 ${G.L} ${G.H}`} role="img" aria-label="Absorbância pelo ferro do padrão adicionado no balão: a reta da curva externa, em água, é mais inclinada que a da adição de padrão, na matriz; a da adição, prolongada até A igual a zero, corta o eixo horizontal em menos o teor da amostra no balão">
        <line class="eixo" x1={G.e} y1={G.H - G.b} x2={G.L - G.d} y2={G.H - G.b} />
        <line class="eixo" x1={gx(0)} y1={G.t} x2={gx(0)} y2={G.H - G.b} />
        {#each ticksX as v}<text class="marca" x={gx(v)} y={G.H - G.b + 14} text-anchor="middle">{v}</text>{/each}
        {#each ticksY as v}<text class="marca" x={gx(0) - 5} y={gy(v) + 4} text-anchor="end">{fmt(v, 1)}</text>{/each}
        <text class="marca" x={(G.L + G.e) / 2} y={G.H - 4} text-anchor="middle">Fe do padrão adicionado no balão (mg/L)</text>
        <text class="marca" x="4" y={G.t + 8}>A</text>
        {#if b.resultado}
          <path class="reta ext" d={reta(b.resultado.ext.m, b.resultado.ext.b, 0, xMax)} />
          <path class="reta adi" d={reta(b.resultado.adi.m, b.resultado.adi.b, -b.resultado.cxFlaskAdi, xMax)} />
          <circle class="alvo" cx={gx(-b.resultado.cxFlaskAdi)} cy={gy(0)} r="5" />
          <text class="marca" x={gx(-b.resultado.cxFlaskAdi)} y={gy(0) - 9} text-anchor="middle">−cx = −{fmt(b.resultado.cxFlaskAdi, 2)}</text>
        {/if}
        {#each pontosExt as p}<circle class="ponto ext" cx={gx(p.x)} cy={gy(p.y)} r="3.5" />{/each}
        {#each pontosAdi as p}<rect class="ponto adi" x={gx(p.x) - 3.5} y={gy(p.y) - 3.5} width="7" height="7" />{/each}
      </svg>
      <p class="legenda"><span class="chave ext">●</span> curva externa (água) · <span class="chave adi">■</span> adição de padrão (matriz). {#if b.resultado}A adição tem {fmt((b.resultado.adi.m / b.resultado.ext.m) * 100, 0)}% da inclinação da externa; R² = {fmt(b.resultado.ext.r2, 4)} e {fmt(b.resultado.adi.r2, 4)}.{:else}As retas aparecem depois de medir os 11 balões e calcular.{/if}</p>
      {#if b.resultado}
        <p><strong>Fe na amostra:</strong> curva externa <span class="mono">{fmt(b.resultado.ext.cx, 2)} mg/L</span> (erro {fmt(b.resultado.ext.erroPct, 1)}%) · adição <span class="mono">{fmt(b.resultado.adi.cx, 2)} ± {fmt(b.resultado.adi.scx, 2)} mg/L</span> (erro {fmt(b.resultado.adi.erroPct, 1)}%) · verdadeiro <span class="mono">{fmt(SIM.cx_verdadeiro_mg_L, 2)} mg/L</span>.</p>
        {#if b.previsaoCerta !== null}<p class="legenda">Sua aposta de que a externa daria um teor {b.previsao === 'mais' ? 'maior' : b.previsao === 'menos' ? 'menor' : 'igual'}: {b.previsaoCerta ? 'acertou' : 'não foi isso'}.</p>{/if}
      {/if}
      {#if b.erros.length}
        <p class="msg aviso">Erros de bancada desta execução: {b.erros.map((e) => NOMES_ERROS[e] ?? e).join('; ')}.</p>
      {/if}
    </section>

    <section class="cartao" aria-labelledby="t-cad">
      <h3 id="t-cad">Caderno de laboratório</h3>
      <table>
        <thead><tr><th>Balão</th><th>Fe adic. (mg/L)</th><th>A</th></tr></thead>
        <tbody>
          {#each b.volExt as v, k}
            <tr><td>externa {fmt(v, 0)} mL</td><td class="mono">{fmt(cPadraoNoBalao(v), 2)}</td><td class="mono">{b.ext[k] === null ? '—' : fmt(b.ext[k] as number, 3)}</td></tr>
          {/each}
          {#each b.volAdi as v, k}
            <tr><td>adição {fmt(v, 0)} mL</td><td class="mono">{fmt(cPadraoNoBalao(v), 2)}</td><td class="mono">{b.adi[k] === null ? '—' : fmt(b.adi[k] as number, 3)}</td></tr>
          {/each}
        </tbody>
      </table>
      <p class="legenda">λ = {b.lambdaNm} nm · branco: {b.brancoTipo === 'reagentes' ? 'reagentes' : b.brancoTipo === 'agua' ? 'água (errado)' : '—'} · {b.nMedidos}/{SIM.n_baloes_externa + SIM.n_baloes_adicao} balões medidos.</p>
      <button type="button" class="botao botao-secundario" onclick={exportarCSV} disabled={b.nMedidos === 0}>Exportar CSV</button>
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
    max-height: 260px;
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
    stroke-width: 2;
  }
  .reta.ext,
  .ponto.ext,
  .chave.ext {
    stroke: var(--texto);
    color: var(--texto);
  }
  .reta.adi,
  .ponto.adi,
  .chave.adi {
    stroke: var(--destaque);
    color: var(--destaque-texto);
  }
  .reta.adi {
    stroke-dasharray: 0;
  }
  .reta.ext {
    stroke-dasharray: 6 4;
  }
  .ponto.ext {
    fill: var(--superficie);
    stroke-width: 1.5;
  }
  .ponto.adi {
    fill: var(--destaque);
    stroke: var(--destaque);
  }
  .alvo {
    fill: var(--superficie);
    stroke: var(--aviso);
    stroke-width: 2;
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

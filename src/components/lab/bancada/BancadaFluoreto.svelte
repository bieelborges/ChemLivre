<script lang="ts">
  // ============================================================
  // BancadaFluoreto.svelte — a bancada A-6a do laboratório virtual.
  // Fluoreto em água com eletrodo íon-seletivo de LaF₃: reta E × log c, TISAB, pH e Al³⁺.
  // O estado e as regras moram em src/lab/motor/fluoreto-ise.svelte.ts; aqui ficam: modos, a bancada
  // 3D no topo, segurança, fluxograma da metodologia, caderno, gráfico e a discussão.
  // Os 4 quadros moram na parede da cena 3D.
  // ============================================================
  import 'katex/dist/katex.min.css';
  import dados from '../../../data/lab/fluoreto-ise.json';
  import { BancadaFluoreto, ETAPAS, NOMES_ERROS, SIM, type Modo } from '../../../lab/motor/fluoreto-ise.svelte';
  import { PADROES } from '../../../lab/modelos/fluoreto-ise';
  import FluxogramaMetodo, { type EtapaFluxo } from './FluxogramaMetodo.svelte';
  import FormulaPopover from './FormulaPopover.svelte';
  import ListaSeguranca from './ListaSeguranca.svelte';
  import DiscussaoExperimento, { type CartaoDiscussao } from './DiscussaoExperimento.svelte';
  import QuadroAmpliado from './QuadroAmpliado.svelte';

  const b = new BancadaFluoreto(2026);
  const fmt = (x: number, casas: number) => x.toFixed(casas).replace('.', ',').replace('-', '−');
  const tex = (x: number, casas: number) => x.toFixed(casas).replace('.', '{,}').replace('-', '-');

  const modos: { id: Modo; nome: string }[] = [
    { id: 'tutorial', nome: 'Com tutorial' },
    { id: 'sozinho', nome: 'Sozinho' },
    { id: 'livre', nome: 'Bancada livre' },
    { id: 'demonstracao', nome: 'Demonstração' },
  ];

  // ---------- bancada 3D (pesada): só carrega quando o aluno entra ----------
  let cena3D = $state<Promise<typeof import('./Bancada3DFluoreto.svelte')> | null>(null);
  const entrar3D = () => (cena3D ??= import('./Bancada3DFluoreto.svelte'));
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
    const linhas = ['c (mg/L);log c;E (mV)', ...PADROES.map((p, k) => `${fmt(p.mgL, 1)};${fmt(Math.log10(p.mgL), 2)};${b.cal[k] === null ? '' : fmt(b.cal[k] as number, 1)}`)];
    if (b.eSem !== null) linhas.push(`amostra sem TISAB;;${fmt(b.eSem, 1)}`);
    if (b.eCom !== null) linhas.push(`amostra com TISAB;;${fmt(b.eCom, 1)}`);
    const url = URL.createObjectURL(new Blob([linhas.join('\n')], { type: 'text/csv' }));
    const a = document.createElement('a');
    a.href = url;
    a.download = 'caderno-fluoreto-ise.csv';
    a.click();
    URL.revokeObjectURL(url);
  }

  // ---------- segurança: uma linha por reagente ----------
  const pictos: Record<string, string[]> = Object.fromEntries(dados.cena.rotulos_frascos.itens.map((i) => [i.alvo, i.pictogramas]));
  const formulas = ['NaF(aq)', 'NaCl/AcO⁻/citrato', 'F⁻ + Al³⁺', 'HNO3(aq)', 'NaOH(aq)'];
  const ghsPor = ['frasco-p10', 'frasco-tisab', 'frasco-amostra', 'frasco-acido', 'frasco-base'].map((k) => pictos[k]);
  const reagentes = dados.reagentes_seguranca.lista.map((r, k) => ({ nome: r.nome, formula: formulas[k], ghs: ghsPor[k] ?? [], cid: null, url: r.url }));

  // ---------- fluxograma da metodologia (cálculos nos popovers) ----------
  const etapasFluxo: EtapaFluxo[] = [
    { id: 'fichas', fase: 'Preparo', titulo: 'Segurança', resumo: 'Ler as fichas; béquer de plástico.', perigo: true },
    { id: 'previsao', fase: 'Preparo', titulo: 'Prever o sinal', resumo: '100× mais F⁻: sobe ou cai?' },
    { id: 'padroes', fase: 'Calibração', titulo: 'Medir 3 padrões', resumo: '25 mL + 25 mL de TISAB; esperar estabilizar.', detalhe: `Diluição 1:1 igual em padrões e amostra: $c_\\text{célula} = c/2$. O TISAB fixa $\\mu$ e o pH, então $\\gamma$ é o mesmo em todos. Resposta (Skoog-Inst5 Eq. 23-16, p. 536): $E = L - 0{,}0592\\,\\log a_{\\ce{F-}}$ (ânion: sinal negativo).` },
    { id: 'reta', fase: 'Calibração', titulo: 'Ajustar a reta', resumo: 'E × log c; inclinação ≈ −59 mV/década.', detalhe: `$E = b + m\\,\\log c$ por mínimos quadrados. Um eletrodo ideal tem $m = -59{,}16\\ \\text{mV}$ a 25 °C; a eficiência é $|m|/59{,}16$.` },
    { id: 'sem', fase: 'Amostra', titulo: 'Amostra sem TISAB', resumo: '1:1 com água: Al³⁺ prende F⁻.', perigo: false, detalhe: `Sem citrato/CDTA, o $\\ce{Al^3+}$ forma complexos $\\ce{AlF_x}$ que o eletrodo não vê, e $\\mu$ diferente da dos padrões muda $\\gamma_{\\ce{F-}}$: a leitura cai na reta num teor menor.` },
    { id: 'com', fase: 'Amostra', titulo: 'Amostra com TISAB', resumo: '1:1 com TISAB: mesmo meio dos padrões.', detalhe: `Com TISAB 1:1 a amostra fica com o mesmo $\\mu$, pH ≈ ${tex(SIM.ph_tisab, 1)} e sem $\\ce{Al^3+}$ livre: o ponto cai na reta dos padrões.` },
    { id: 'resultado', fase: 'Resultado', titulo: 'Ler o teor na reta', resumo: 'c = 10^((E − b)/m); comparar.', detalhe: `$c = 10^{(E-b)/m}$. Como padrões e amostra foram diluídos igual, a concentração lida já é a da água original.` },
    { id: 'residuos', fase: 'Resultado', titulo: 'Destinar resíduos', resumo: 'Fluoretos à bombona própria; nada na pia.', perigo: true },
  ];
  const atualId = $derived(b.concluido ? null : b.atual.id);
  const concluidas = $derived(ETAPAS.slice(0, Math.min(b.etapa, ETAPAS.length)).map((e) => e.id));

  // ---------- "suas contas": popovers com as SUAS quantidades quando já existem ----------
  const calcReta = $derived(
    b.reta
      ? `$E = ${tex(b.reta.b, 1)} ${b.reta.m < 0 ? '-' : '+'} ${tex(Math.abs(b.reta.m), 1)}\\,\\log c$ (mV), $R^2 = ${tex(b.reta.r2, 4)}$; eficiência $= ${tex(Math.abs(b.reta.m), 1)}/59{,}16 = ${tex(b.reta.eficienciaPct, 1)}\\,\\%$`
      : '$E = b + m\\,\\log c$ (anote os 3 padrões e ajuste a reta).',
  );
  const calcTeor = $derived(
    b.resultado
      ? `Sem TISAB: $c = 10^{(${tex(b.eSem as number, 1)} - (${tex(b.reta!.b, 1)}))/(${tex(b.reta!.m, 1)})} = ${tex(b.resultado.cSem, 2)}\\ \\text{mg/L}$ (erro ${tex(b.resultado.erroSem, 0)}%). Com TISAB: $c = ${tex(b.resultado.cCom, 2)}\\ \\text{mg/L}$ (erro ${tex(b.resultado.erroCom, 1)}%).`
      : '$c = 10^{(E-b)/m}$ (anote as duas medidas da amostra).',
  );
  const calcDil = $derived(`$c_\\text{célula} = \\dfrac{c \\times ${tex(SIM.volume_alicota_mL, 0)}\\ \\text{mL}}{${tex(SIM.volume_alicota_mL + SIM.volume_diluente_mL, 0)}\\ \\text{mL}} = c/2$; padrão de 10 mg/L: $${tex(10 / 2 / 18.9984 / 1000, 6)}\\ \\text{mol/L}$ de $\\ce{F-}$ na célula.`);

  // ---------- discussão: cartões do JSON + o dado do aluno ----------
  const dadoDoAluno = $derived.by((): Record<string, string | undefined> => ({
    't-sinal': b.reta ? `Sua reta tem inclinação ${fmt(b.reta.m, 1)} mV/década: de 0,1 a 10 mg/L o potencial caiu ${fmt(Math.abs(b.reta.m) * 2, 0)} mV.` : undefined,
    'm-tisab': b.resultado ? `Você leu ${fmt(b.resultado.cSem, 2)} mg/L sem TISAB e ${fmt(b.resultado.cCom, 2)} mg/L com TISAB (verdadeiro: ${fmt(SIM.cx_verdadeiro_mg_L, 2)} mg/L).` : undefined,
    't-ph': b.erros.includes('phFora') ? 'Nesta execução você anotou com pH fora de 5–8: veja na lupa o F⁻ virar HF ou o OH⁻ somar ao sinal.' : undefined,
  }));
  const cartoes = $derived<CartaoDiscussao[]>(dados.discussao.cartoes.map((c) => ({ ...(c as unknown as CartaoDiscussao), dado: dadoDoAluno[c.id] })));

  // ---------- gráfico: E × log c ----------
  const G = { L: 300, H: 210, e: 44, d: 10, t: 10, b: 32, x0: -1.3, x1: 1.3 };
  const eVals = $derived([...b.cal, b.eSem, b.eCom].filter((x): x is number => x !== null));
  const yMin = $derived(eVals.length ? Math.floor((Math.min(...eVals) - 15) / 20) * 20 : -100);
  const yMax = $derived(eVals.length ? Math.ceil((Math.max(...eVals) + 15) / 20) * 20 : 80);
  const gx = (lc: number) => G.e + ((lc - G.x0) / (G.x1 - G.x0)) * (G.L - G.e - G.d);
  const gy = (e: number) => G.H - G.b - ((e - yMin) / (yMax - yMin)) * (G.H - G.t - G.b);
  const marcasY = $derived([yMin, (yMin + yMax) / 2, yMax]);
  const xs = [-1, 0, 1];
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
        <p><strong>Objetivo:</strong> calibrar o eletrodo com 3 padrões (com TISAB), medir a amostra com Al³⁺ sem e com TISAB e escolher o resultado certo, com resíduos nas bombonas certas.</p>
        <button type="button" class="botao botao-secundario" onclick={() => b.pedirAjuda()}>Pedir ajuda</button>
      {:else}
        <p><strong>Bancada livre:</strong> tudo liberado, sem roteiro. Experimente mudar o pH com ácido e base.</p>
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
        <p><strong>A sala do experimento.</strong> Meça padrões de fluoreto com o eletrodo íon-seletivo, veja a reta E × log c nascer e descubra por que o TISAB é parte do método. No fim, leve os resíduos às bombonas.</p>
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
      Eletrodo íon-seletivo de LaF₃ com TISAB na linha de Skoog et al., <em>Princípios de Análise Instrumental</em>, cap. 23, e <em>Fundamentos</em>, cap. 21;
      a receita exata do TISAB (Seção 37J, só no CD-ROM) está [PENDENTE_FONTE]. Toque numa caixa para ver a conta.
    </p>
    <FluxogramaMetodo etapas={etapasFluxo} atual={atualId} {concluidas} />
    <p class="contas">
      <span class="legenda">Suas contas:</span>
      <FormulaPopover rotulo="diluição 1:1" calculo={calcDil} />
      <FormulaPopover rotulo="a reta" calculo={calcReta} />
      <FormulaPopover rotulo="teor da amostra" calculo={calcTeor} />
    </p>
  </section>

  <!-- CADERNO E GRÁFICO (compactos) -->
  <div class="grade">
    <section class="cartao" aria-labelledby="t-cad">
      <h3 id="t-cad">Caderno de laboratório</h3>
      <table>
        <thead><tr><th>c (mg/L)</th><th>log c</th><th>E (mV)</th></tr></thead>
        <tbody>
          {#each PADROES as p, k}<tr><td class="mono">{fmt(p.mgL, 1)}</td><td class="mono">{fmt(Math.log10(p.mgL), 2)}</td><td class="mono">{b.cal[k] === null ? '—' : fmt(b.cal[k] as number, 1)}</td></tr>{/each}
        </tbody>
      </table>
      {#if b.reta}<p><strong>Reta:</strong> <span class="mono">m = {fmt(b.reta.m, 1)} mV/década · R² = {fmt(b.reta.r2, 4)} · eficiência {fmt(b.reta.eficienciaPct, 1)}%</span></p>{/if}
      <p><strong>Amostra:</strong> <span class="mono">sem TISAB {b.eSem === null ? '—' : `${fmt(b.eSem, 1)} mV`} · com TISAB {b.eCom === null ? '—' : `${fmt(b.eCom, 1)} mV`}</span></p>
      {#if b.resultado}
        <p><strong>Teores:</strong> <span class="mono">sem TISAB {fmt(b.resultado.cSem, 2)} mg/L (erro {fmt(b.resultado.erroSem, 0)}%) · com TISAB {fmt(b.resultado.cCom, 2)} mg/L (erro {fmt(b.resultado.erroCom, 1)}%)</span>; verdadeiro {fmt(SIM.cx_verdadeiro_mg_L, 2)} mg/L.</p>
      {/if}
      {#if b.previsaoCerta !== null}<p class="legenda">Sua previsão estava {b.previsaoCerta ? 'certa' : 'errada'}: para um ânion, 100× mais F⁻ derruba o potencial em ≈ 118 mV.</p>{/if}
      <button type="button" class="botao botao-secundario" onclick={exportarCSV} disabled={b.nCal === 0}>Exportar CSV</button>
    </section>

    <section class="cartao" aria-labelledby="t-curva">
      <h3 id="t-curva">Reta E × log c</h3>
      <svg viewBox={`0 0 ${G.L} ${G.H}`} role="img" aria-label={b.reta ? `Reta de calibração: ${fmt(b.reta.m, 1)} mV por década, R² ${fmt(b.reta.r2, 4)}` : `Gráfico de potencial por log da concentração: ${b.nCal} de 3 padrões`}>
        <line class="eixo" x1={G.e} y1={G.H - G.b} x2={G.L - G.d} y2={G.H - G.b} />
        <line class="eixo" x1={G.e} y1={G.t} x2={G.e} y2={G.H - G.b} />
        {#each xs as x}<text class="marca" x={gx(x)} y={G.H - G.b + 14} text-anchor="middle">{x}</text>{/each}
        {#each marcasY as e}<text class="marca" x={G.e - 5} y={gy(e) + 4} text-anchor="end">{fmt(e, 0)}</text>{/each}
        <text class="marca" x={(G.L + G.e) / 2} y={G.H - 4} text-anchor="middle">log c (mg/L)</text>
        <text class="marca" x={G.e + 6} y={G.t + 6}>E (mV)</text>
        <line class="guia" x1={gx(Math.log10(SIM.cx_verdadeiro_mg_L))} y1={G.t} x2={gx(Math.log10(SIM.cx_verdadeiro_mg_L))} y2={G.H - G.b} />
        {#if b.reta}<line class="reta" x1={gx(G.x0)} y1={gy(b.reta.b + b.reta.m * G.x0)} x2={gx(G.x1)} y2={gy(b.reta.b + b.reta.m * G.x1)} />{/if}
        {#each PADROES as p, k}{#if b.cal[k] !== null}<circle class="ponto" cx={gx(Math.log10(p.mgL))} cy={gy(b.cal[k] as number)} r="3.5" />{/if}{/each}
        {#if b.resultado}
          <rect class="sem" x={gx(Math.log10(b.resultado.cSem)) - 4} y={gy(b.eSem as number) - 4} width="8" height="8" />
          <rect class="com" x={gx(Math.log10(b.resultado.cCom)) - 4} y={gy(b.eCom as number) - 4} width="8" height="8" />
        {/if}
      </svg>
      <p class="legenda">Círculos: padrões. {#if b.resultado}Quadrado vazado: amostra sem TISAB (cai à esquerda, teor menor); quadrado cheio: com TISAB, perto da linha tracejada do teor verdadeiro ({fmt(SIM.cx_verdadeiro_mg_L, 2)} mg/L).{:else}A linha tracejada marca onde estará o teor verdadeiro da amostra, que você ainda não conhece.{/if}</p>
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
  .sem {
    fill: var(--superficie);
    stroke: var(--erro);
    stroke-width: 2;
  }
  .com {
    fill: var(--destaque);
    stroke: var(--texto);
    stroke-width: 1.5;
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

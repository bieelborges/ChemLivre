<script lang="ts">
  // ============================================================
  // BancadaDureza.svelte — a bancada A-3 do laboratório virtual.
  // Padronização do EDTA com CaCO₃ e dureza total da água (EBT, pH 10).
  // O estado e as regras moram em src/lab/motor/dureza-edta.svelte.ts; aqui ficam: modos,
  // a bancada 3D no topo, segurança, fluxograma da metodologia, caderno, curva e a discussão.
  // Os 4 quadros moram na parede da cena 3D.
  // ============================================================
  import 'katex/dist/katex.min.css';
  import dados from '../../../data/lab/dureza-edta.json';
  import { BancadaDureza, DUREZA_VERDADEIRA, ETAPAS, NOMES_ERROS, SIM, V_AMOSTRA_TEORICO, type Modo } from '../../../lab/motor/dureza-edta.svelte';
  import { MM_CACO3, livresNoVolume, volumeEquivalencia, type Frasco } from '../../../lab/modelos/dureza-edta';
  import FluxogramaMetodo, { type EtapaFluxo } from './FluxogramaMetodo.svelte';
  import FormulaPopover from './FormulaPopover.svelte';
  import ListaSeguranca from './ListaSeguranca.svelte';
  import DiscussaoExperimento, { type CartaoDiscussao } from './DiscussaoExperimento.svelte';
  import QuadroAmpliado from './QuadroAmpliado.svelte';

  const b = new BancadaDureza(2026);
  const fmt = (x: number, casas: number) => x.toFixed(casas).replace('.', ',').replace('-', '−');
  const tex = (x: number, casas: number) => x.toFixed(casas).replace('.', '{,}').replace('-', '-');

  const modos: { id: Modo; nome: string }[] = [
    { id: 'tutorial', nome: 'Com tutorial' },
    { id: 'sozinho', nome: 'Sozinho' },
    { id: 'livre', nome: 'Bancada livre' },
    { id: 'demonstracao', nome: 'Demonstração' },
  ];

  // ---------- bancada 3D (pesada): só carrega quando o aluno entra ----------
  let cena3D = $state<Promise<typeof import('./Bancada3DDureza.svelte')> | null>(null);
  const entrar3D = () => (cena3D ??= import('./Bancada3DDureza.svelte'));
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
    const linhas = ['grandeza;valor', `m CaCO3 (g);${b.massa === null ? '' : fmt(b.massa, 4)}`, `V EDTA padronizacao (mL);${b.vPadrao === null ? '' : fmt(b.vPadrao, 2)}`, `c EDTA (mol/L);${b.cEdta === null ? '' : fmt(b.cEdta, 5)}`, `V EDTA amostra (mL);${b.vAmostra === null ? '' : fmt(b.vAmostra, 2)}`, `dureza (mg/L CaCO3);${b.resultado ? fmt(b.resultado.dureza, 1) : ''}`];
    const url = URL.createObjectURL(new Blob([linhas.join('\n')], { type: 'text/csv' }));
    const a = document.createElement('a');
    a.href = url;
    a.download = 'caderno-dureza-edta.csv';
    a.click();
    URL.revokeObjectURL(url);
  }

  // ---------- segurança: uma linha por reagente ----------
  const pictos: Record<string, string[]> = Object.fromEntries(dados.cena.rotulos_frascos.itens.map((i) => [i.alvo, i.pictogramas]));
  const formulas = dados.cena.rotulos_frascos.itens.map((i) => i.formula);
  const ghsPor = ['frasco-caco3', 'frasco-hcl', 'frasco-edta', 'frasco-tampao', 'frasco-ebt', 'frasco-mgedta', 'frasco-amostra'].map((k) => pictos[k]);
  const reagentes = dados.reagentes_seguranca.lista.map((r, k) => ({ nome: r.nome, formula: formulas[k], ghs: ghsPor[k] ?? [], cid: null, url: r.url }));

  // ---------- fluxograma da metodologia (cálculos nos popovers) ----------
  const etapasFluxo: EtapaFluxo[] = [
    { id: 'fichas', fase: 'Preparo', titulo: 'Segurança', resumo: 'Ler as fichas e usar EPI.' },
    { id: 'pesar', fase: 'Preparo', titulo: 'Pesar o CaCO₃', resumo: '0,20 a 0,30 g, padrão primário.', detalhe: `Em $250\\ \\text{mL}$ a $0{,}25\\ \\text{g}$ dão $c = \\dfrac{0{,}25\\ \\text{g}}{${tex(MM_CACO3, 2)}\\ \\text{g/mol} \\times 0{,}250\\ \\text{L}} \\approx 0{,}0100\\ \\text{mol/L}$ de $\\text{Ca}^{2+}$ (Skoog-Fund8 p. 487).` },
    { id: 'padrao', fase: 'Preparo', titulo: 'Preparar o padrão', resumo: 'HCl, aquecer de leve, avolumar.', perigo: true, detalhe: `$\\ce{CaCO3 + 2 H+ -> Ca^2+ + CO2 ^ + H2O}$. O aquecimento brando expulsa o $\\ce{CO2}$ dissolvido antes do balão.` },
    { id: 'bureta', fase: 'Preparo', titulo: 'Preparar a bureta', resumo: 'Encher com EDTA e soltar o ar.' },
    { id: 'padronizar', fase: 'Padronização', titulo: 'Padronizar o EDTA', resumo: '20,00 mL + tampão + Mg-EDTA + EBT.', perigo: true, detalhe: `$\\ce{Ca^2+ + HY^3- -> CaY^2- + H+}$ (1:1) em pH 10 ($\\alpha_4 = 0{,}35$). No ponto final: $c_{EDTA} = \\dfrac{n(\\text{Ca}^{2+})}{V_{EDTA}}$, com $n$ da alíquota de 20,00 mL do balão.` },
    { id: 'previsao', fase: 'Dureza', titulo: 'Prever a dureza', resumo: 'Mole, moderada, dura ou muito dura?' },
    { id: 'amostra', fase: 'Dureza', titulo: 'Titular a água', resumo: '50,00 mL + tampão + EBT, até o azul puro.', perigo: true, detalhe: `$\\ce{M^2+ + HY^3- -> MY^2- + H+}$ para $\\text{M} = \\text{Ca, Mg}$. A cor passa de vinho ($\\ce{MgIn-}$) a azul ($\\ce{HIn^2-}$) no primeiro leve excesso de EDTA.` },
    { id: 'resultado', fase: 'Resultado', titulo: 'Dureza', resumo: 'mg/L de CaCO₃ e classe da água.', detalhe: `$\\text{dureza} = \\dfrac{c_{EDTA}\\,V_{EDTA}\\,M_{CaCO_3}\\,1000}{V_{amostra}}$, com $M = ${tex(MM_CACO3, 2)}\\ \\text{g/mol}$ (Skoog-Fund8 p. 489–490).` },
    { id: 'residuos', fase: 'Resultado', titulo: 'Destinar os resíduos', resumo: 'Bombonas A e B; nada na pia.', perigo: true },
  ];
  const atualId = $derived(b.concluido ? null : b.atual.id);
  const concluidas = $derived(ETAPAS.slice(0, Math.min(b.etapa, ETAPAS.length)).map((e) => e.id));

  // ---------- "suas contas": popovers com as SUAS quantidades quando já existem ----------
  const calcEdta = $derived(
    b.cEdta !== null && b.massa !== null && b.vPadrao !== null
      ? `$c_{EDTA} = \\dfrac{${tex(b.massa, 4)}\\ \\text{g} \\times (20{,}00/250)}{${tex(MM_CACO3, 2)}\\ \\text{g/mol} \\times ${tex(b.vPadrao / 1000, 5)}\\ \\text{L}} = ${tex(b.cEdta, 5)}\\ \\text{mol/L}$`
      : '$c_{EDTA} = \\dfrac{m \\times (20/250)}{M\\,V}$ (padronize o EDTA para calcular).',
  );
  const calcDureza = $derived(
    b.resultado && b.cEdta !== null && b.vAmostra !== null
      ? `$\\dfrac{${tex(b.cEdta, 5)} \\times ${tex(b.vAmostra, 2)} \\times ${tex(MM_CACO3, 2)} \\times 1000}{50{,}00} = ${tex(b.resultado.dureza, 1)}\\ \\text{mg/L de CaCO}_3$`
      : '$\\text{dureza} = \\dfrac{c\\,V\\,M\\,1000}{V_{amostra}}$ (titule a água para calcular).',
  );

  // ---------- discussão: cartões do JSON + o dado do aluno ----------
  const dadoDoAluno = $derived.by((): Record<string, string | undefined> => ({
    't-ph': b.erros.includes('semTampao') ? 'Você titulou sem o tampão: o pH ficou baixo, o α4 minúsculo e o EBT nunca ficou azul.' : b.erros.includes('excessoTampao') ? 'Você pôs tampão demais: em pH ≈ 11,6 o EBT livre ficou alaranjado.' : b.cEdta !== null ? 'Você manteve o tampão em pH 10 (α4 = 0,35): o salto foi nítido e o EBT ficou azul.' : undefined,
    'm-mg': b.cEdta !== null ? (b.erros.includes('semMg') ? 'Você padronizou sem Mg-EDTA: a cor arrastou antes do ponto e o c(EDTA) saiu maior que o verdadeiro.' : 'Você juntou o traço de Mg-EDTA: a cor ficou vinho até o último Ca²⁺ reagir.') : undefined,
    'm-rapido': b.erros.includes('passou') ? 'Nesta execução você passou do ponto final: o V anotado saiu maior que o verdadeiro.' : b.cEdta !== null ? 'Você chegou ao azul sem passar do ponto final.' : undefined,
  }));
  const cartoes = $derived<CartaoDiscussao[]>(dados.discussao.cartoes.map((c) => ({ ...(c as unknown as CartaoDiscussao), dado: dadoDoAluno[c.id] })));

  // ---------- gráfico: pMg livre × V de EDTA, com a faixa de viragem do EBT ----------
  const refAmostra: Frasco = { v0_mL: SIM.volume_amostra_mL + SIM.volume_tampao_mL, vAliquota_mL: SIM.volume_amostra_mL, cCa: SIM.amostra_ca_mmol_L / 1000, cMg: SIM.amostra_mg_mmol_L / 1000, mgEdta_mmol: 0, pH: SIM.ph_tampao };
  const G = { L: 300, H: 200, e: 40, d: 10, t: 10, b: 32, vMax: Math.ceil(V_AMOSTRA_TEORICO * 1.5), pMax: 9 };
  const gx = (v: number) => G.e + (v / G.vMax) * (G.L - G.e - G.d);
  const gy = (p: number) => G.H - G.b - (p / G.pMax) * (G.H - G.t - G.b);
  const veqRef = volumeEquivalencia(refAmostra, SIM.c_edta_real_mol_L);
  const pMgRef = Array.from({ length: 121 }, (_, k) => {
    const v = (k / 120) * G.vMax;
    return { v, p: -Math.log10(Math.max(1e-12, livresNoVolume(refAmostra, SIM.c_edta_real_mol_L, v).mg)) };
  });
  const caminho = pMgRef.map((p, k) => `${k ? 'L' : 'M'}${gx(p.v).toFixed(1)},${gy(Math.min(G.pMax, p.p)).toFixed(1)}`).join(' ');
  const ticksV = Array.from({ length: Math.floor(G.vMax / 5) + 1 }, (_, k) => k * 5);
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
        <p><strong>Objetivo:</strong> padronizar o EDTA com CaCO₃, medir a dureza da água em mg/L de CaCO₃ pelo azul do EBT e destinar os resíduos nas bombonas certas.</p>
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
        <p><strong>A água da torneira deixa crosta na chaleira. Quanto cálcio e magnésio ela tem?</strong> Prepare o padrão de CaCO₃, padronize o EDTA e titule a água vendo o vinho virar azul. No fim, leve os resíduos às bombonas.</p>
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
      Padronização do EDTA com CaCO₃ e dureza total na linha do cap. 17 (seção 17D) de Skoog et al., <em>Fundamentos de Química Analítica</em>;
      as massas e volumes do protocolo (Seção 37E, só no CD-ROM) estão [PENDENTE_FONTE], então usamos quantidades que gastam 8–22 mL de EDTA 0,01 mol/L. Toque numa caixa para ver a conta.
    </p>
    <FluxogramaMetodo etapas={etapasFluxo} atual={atualId} {concluidas} />
    <p class="contas">
      <span class="legenda">Suas contas:</span>
      <FormulaPopover rotulo="c(EDTA)" calculo={calcEdta} />
      <FormulaPopover rotulo="dureza (mg/L de CaCO₃)" calculo={calcDureza} />
    </p>
  </section>

  <!-- CADERNO E CURVA (compactos) -->
  <div class="grade">
    <section class="cartao" aria-labelledby="t-cad">
      <h3 id="t-cad">Caderno de laboratório</h3>
      <table>
        <thead><tr><th>Grandeza</th><th>Valor</th></tr></thead>
        <tbody>
          <tr><td>m (CaCO₃)</td><td class="mono">{b.massa === null ? '—' : `${fmt(b.massa, 4)} g`}</td></tr>
          <tr><td>Padrão no balão</td><td class="mono">{b.cPadrao === null ? '—' : `${fmt(b.cPadrao * 1000, 3)} mmol/L`}</td></tr>
          <tr><td>V EDTA (padrão, 20,00 mL)</td><td class="mono">{b.vPadrao === null ? '—' : `${fmt(b.vPadrao, 2)} mL`}</td></tr>
          <tr><td>c(EDTA)</td><td class="mono">{b.cEdta === null ? '—' : `${fmt(b.cEdta, 5)} mol/L`}</td></tr>
          <tr><td>V EDTA (água, 50,00 mL)</td><td class="mono">{b.vAmostra === null ? '—' : `${fmt(b.vAmostra, 2)} mL`}</td></tr>
        </tbody>
      </table>
      {#if b.resultado}
        <p><strong>Dureza:</strong> <span class="mono">{fmt(b.resultado.dureza, 1)} mg/L de CaCO₃</span> · água <strong>{b.resultado.classe}</strong> (verdadeira: {fmt(DUREZA_VERDADEIRA, 1)}; erro {fmt(b.resultado.erroPct, 1)}%)</p>
        <p class="legenda">Na vida real: as faixas de classificação e o limite da Portaria de potabilidade ainda estão [PENDENTE_FONTE]; só entram depois de conferidos.</p>
      {/if}
      <button type="button" class="botao botao-secundario" onclick={exportarCSV} disabled={b.cEdta === null}>Exportar CSV</button>
    </section>

    <section class="cartao" aria-labelledby="t-curva">
      <h3 id="t-curva">Curva de titulação da água (modelo)</h3>
      <svg viewBox={`0 0 ${G.L} ${G.H}`} role="img" aria-label="pMg livre pelo volume de EDTA: patamar baixo até o ponto de equivalência e salto para pMg acima de 6; a faixa de viragem do EBT fica em pMg 4,4 a 6,4">
        <rect class="faixa" x={G.e} y={gy(6.4)} width={G.L - G.e - G.d} height={gy(4.4) - gy(6.4)} />
        <line class="eixo" x1={G.e} y1={G.H - G.b} x2={G.L - G.d} y2={G.H - G.b} />
        <line class="eixo" x1={G.e} y1={G.t} x2={G.e} y2={G.H - G.b} />
        {#each ticksV as v}<text class="marca" x={gx(v)} y={G.H - G.b + 14} text-anchor="middle">{v}</text>{/each}
        {#each [0, 3, 6, 9] as p}<text class="marca" x={G.e - 5} y={gy(p) + 4} text-anchor="end">{p}</text>{/each}
        <text class="marca" x={(G.L + G.e) / 2} y={G.H - 4} text-anchor="middle">V de EDTA (mL)</text>
        <text class="marca" x="4" y={G.t + 8}>pMg</text>
        <path class="reta" d={caminho} />
        {#if b.vAmostra !== null}
          <line class="guia" x1={gx(b.vAmostra)} y1={G.t} x2={gx(b.vAmostra)} y2={G.H - G.b} />
        {/if}
      </svg>
      <p class="legenda">Curva calculada com K' = α4·K em pH 10 para a água simulada (EDTA 0,01043 mol/L; equivalência em ≈ {fmt(veqRef, 1)} mL). A faixa clara é onde o EBT vira (pMg 5,4 ± 1){#if b.vAmostra !== null}; a linha tracejada é o seu V{/if}.</p>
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

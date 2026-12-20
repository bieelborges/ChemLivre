<script lang="ts">
  // ============================================================
  // BancadaClae.svelte — a bancada A-5 do laboratório virtual.
  // SPE C18 + CLAE-UV isocrática de paracetamol, cafeína e AAS num comprimido: curva externa de 3 níveis.
  // O estado e as regras moram em src/lab/motor/clae-analgesicos.svelte.ts; aqui ficam: modos,
  // a bancada 3D no topo, segurança, fluxograma da metodologia, cromatograma, caderno, retas e discussão.
  // Os 4 quadros moram na parede da cena 3D.
  // ============================================================
  import 'katex/dist/katex.min.css';
  import dados from '../../../data/lab/clae-analgesicos.json';
  import { BancadaClae, ETAPAS, NOME_FRASCO, NOMES_ERROS, SIM, type Modo } from '../../../lab/motor/clae-analgesicos.svelte';
  import { cPadrao, ANALITOS, CURTO, posicoes, rsMinimo, type IdAnalito } from '../../../lab/modelos/clae-analgesicos';
  import FluxogramaMetodo, { type EtapaFluxo } from './FluxogramaMetodo.svelte';
  import FormulaPopover from './FormulaPopover.svelte';
  import ListaSeguranca from './ListaSeguranca.svelte';
  import DiscussaoExperimento, { type CartaoDiscussao } from './DiscussaoExperimento.svelte';
  import QuadroAmpliado from './QuadroAmpliado.svelte';

  const b = new BancadaClae(2026);
  const fmt = (x: number, casas: number) => x.toFixed(casas).replace('.', ',').replace('-', '−');
  const tex = (x: number, casas: number) => x.toFixed(casas).replace('.', '{,}').replace('-', '-');

  const modos: { id: Modo; nome: string }[] = [
    { id: 'tutorial', nome: 'Com tutorial' },
    { id: 'sozinho', nome: 'Sozinho' },
    { id: 'livre', nome: 'Bancada livre' },
    { id: 'demonstracao', nome: 'Demonstração' },
  ];

  // ---------- bancada 3D (pesada): só carrega quando o aluno entra ----------
  let cena3D = $state<Promise<typeof import('./Bancada3DClae.svelte')> | null>(null);
  const entrar3D = () => (cena3D ??= import('./Bancada3DClae.svelte'));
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
  const FR = ['p1', 'p2', 'p3', 'amostra'] as const;
  function exportarCSV() {
    const lin = ['frasco;phi (%);pH;Rs minimo;area paracetamol;area cafeina;area AAS'];
    for (const f of FR) {
      const i = b.injecaoDe(f);
      if (i) lin.push(`${NOME_FRASCO[f]};${fmt(i.cond.phi * 100, 0)};${fmt(i.cond.ph, 1)};${fmt(rsMinimo(i.picos), 2)};${ANALITOS.map((a) => fmt(i.picos.find((p) => p.id === a.id)!.area, 3)).join(';')}`);
    }
    if (b.resultado) for (const r of b.resultado) lin.push(`teor ${r.nome} (mg/comprimido);${fmt(r.mgPorComprimido, 1)};declarado;${r.declarado}`);
    const url = URL.createObjectURL(new Blob([lin.join('\n')], { type: 'text/csv' }));
    const a = document.createElement('a');
    a.href = url;
    a.download = 'caderno-clae-analgesicos.csv';
    a.click();
    URL.revokeObjectURL(url);
  }

  // ---------- segurança: uma linha por reagente ----------
  const pictos: Record<string, string[]> = Object.fromEntries(dados.cena.rotulos_frascos.itens.map((i) => [i.alvo, i.pictogramas]));
  const formulas = dados.cena.rotulos_frascos.itens.map((i) => i.formula);
  const ghsPor = ['frasco-acn', 'frasco-tampao', 'frasco-metanol', 'frasco-padrao', 'frasco-padrao'].map((k) => pictos[k]);
  const reagentes = dados.reagentes_seguranca.lista.map((r, k) => ({ nome: r.nome, formula: formulas[k] ?? '', ghs: ghsPor[k] ?? [], cid: null, url: r.url }));

  // ---------- fluxograma da metodologia (cálculos nos popovers) ----------
  const etapasFluxo: EtapaFluxo[] = [
    { id: 'fichas', fase: 'Preparo', titulo: 'Segurança', resumo: 'Ler as fichas e usar EPI.', perigo: true },
    { id: 'previsao', fase: 'Preparo', titulo: 'Prever', resumo: 'Mais acetonitrila: picos mais cedo ou mais tarde?' },
    { id: 'pesar', fase: 'Preparo', titulo: 'Pesar', resumo: '≈ 600 mg de pó (1 comprimido).' },
    { id: 'extrair', fase: 'Preparo', titulo: 'Dissolver e avolumar', resumo: 'Balão de 250 mL.', detalhe: `$c_{\\text{extrato}} = \\dfrac{m_{\\text{analito}}}{250\\ \\text{mL}}$: p.ex. paracetamol $\\approx ${tex(SIM.analitos[0].verdadeiro_mg / SIM.volume_balao_mL, 2)}\\ \\text{mg/mL}$.` },
    { id: 'spe', fase: 'Preparo', titulo: 'SPE em 3 toques', resumo: 'Condicionar, aplicar 0,5 mL, eluir com 5 mL.', perigo: true, detalhe: `$c_{\\text{eluato}} = c_{\\text{extrato}} \\cdot \\dfrac{0{,}5}{5} \\cdot R$ (recuperação $R \\approx ${tex(SIM.recuperacao_spe_ok * 100, 1)}\\%$ se condicionou; $${tex(SIM.recuperacao_spe_sem_condicionar * 100, 0)}\\%$ se não) (Skoog-Fund8, p. 926–927).` },
    { id: 'filtrar', fase: 'Preparo', titulo: 'Filtrar', resumo: '0,45 µm e vial.' },
    { id: 'fasemovel', fase: 'Cromatografia', titulo: 'Fase móvel', resumo: 'pH, desgaseificar, ligar a bomba.', perigo: true, detalhe: `$\\alpha_0 = \\dfrac{[\\text{H}^+]}{[\\text{H}^+] + K_a}$ é a fração neutra do AAS ($pK_a = 3{,}48$): em pH 2,5, $\\alpha_0 \\approx ${tex(10 ** -2.5 / (10 ** -2.5 + 10 ** -3.48), 2)}$.` },
    { id: 'injetar', fase: 'Cromatografia', titulo: 'Injetar', resumo: 'Alça em LOAD, depois INJECT: 3 padrões e a amostra.', detalhe: `$k = \\dfrac{t_R - t_M}{t_M}$ e $R_s = \\dfrac{2\\,(t_{R,B} - t_{R,A})}{W_A + W_B}$ (Skoog-Inst5, cap. 26). Meta: $R_s \\ge 1{,}5$.` },
    { id: 'resultado', fase: 'Resultado', titulo: 'Quantificar', resumo: 'Reta área × µg/mL; teor por comprimido.', detalhe: `$c = \\dfrac{A - b}{m}$ ($\\mu\\text{g/mL}$ no eluato) e $m_{\\text{comprimido}} = c \\cdot \\dfrac{5}{0{,}5} \\cdot 250 \\cdot \\dfrac{${SIM.massa_comprimido_mg}}{m_{\\text{pesada}}}$.` },
    { id: 'residuos', fase: 'Resultado', titulo: 'Destinar os resíduos', resumo: 'Bombona A e recipiente C; nada na pia.', perigo: true },
  ];
  const atualId = $derived(b.concluido ? null : b.atual.id);
  const concluidas = $derived(ETAPAS.slice(0, Math.min(b.etapa, ETAPAS.length)).map((e) => e.id));

  // ---------- "suas contas" ----------
  const calcReta = $derived.by(() => {
    const r = b.resultado?.find((x) => x.id === 'cafeina');
    return r
      ? `$A = ${tex(r.m, 5)}\\,c + ${tex(r.b, 4)}$ ($R^2 = ${tex(r.r2, 4)}$); cafeína na amostra: $c = ${tex(r.cUgmL, 1)}\\ \\mu\\text{g/mL} \\Rightarrow ${tex(r.mgPorComprimido, 1)}\\ \\text{mg/comprimido}$`
      : '$A = m\\,c + b$ (calcule os teores para ver a sua reta).';
  });
  const calcRs = $derived.by(() => {
    const u = b.ultima;
    if (!u) return '$R_s = \\dfrac{2\\,\\Delta t_R}{W_A + W_B}$ (injete um frasco para ver o seu).';
    const p = [...u.picos].sort((x, y) => x.tR - y.tR);
    return `$R_s = \\dfrac{2\\,(${tex(p[1].tR, 2)} - ${tex(p[0].tR, 2)})}{${tex(p[0].W, 2)} + ${tex(p[1].W, 2)}} = ${tex(2 * (p[1].tR - p[0].tR) / (p[0].W + p[1].W), 1)}$ (${CURTO[p[0].id]} e ${CURTO[p[1].id]}, última injeção)`;
  });

  // ---------- discussão: cartões do JSON + o dado do aluno ----------
  const dadoDoAluno = $derived.by((): Record<string, string | undefined> => {
    const aas = posicoes(b.condicoes).find((p) => p.id === 'aas')!;
    return {
      't-eluente': b.ultima ? `Na sua bancada, com ${fmt(b.phi * 100, 0)}% de acetonitrila o AAS saía em ${fmt(aas.tR, 1)} min e a resolução mínima era ${fmt(b.rsAgora, 1)}.` : undefined,
      'm-ph': b.ph !== null ? `Você usou pH ${fmt(b.ph, 1)}: ${fmt(aas.fracaoNeutra * 100, 0)}% do AAS neutro e k = ${fmt(aas.k, 2)}.` : undefined,
    };
  });
  const cartoes = $derived<CartaoDiscussao[]>(dados.discussao.cartoes.map((c) => ({ ...(c as unknown as CartaoDiscussao), dado: dadoDoAluno[c.id] })));

  // ---------- cromatograma (a mesma curva do monitor 3D, para quem não abre o 3D) ----------
  const GC = { L: 320, H: 150, e: 30, d: 10, t: 10, b: 28 };
  const cro = $derived(b.cromatograma);
  const yMaxC = $derived(Math.max(0.5, ...cro.pontos.map((p) => p.y)) * 1.15);
  const cx = (t: number) => GC.e + (t / cro.tMax) * (GC.L - GC.e - GC.d);
  const cy = (y: number) => GC.H - GC.b - (y / yMaxC) * (GC.H - GC.t - GC.b);
  const caminho = $derived(cro.pontos.map((p, i) => `${i ? 'L' : 'M'}${cx(p.t).toFixed(1)},${cy(p.y).toFixed(1)}`).join(' '));
  const ticksT = $derived(Array.from({ length: Math.floor(cro.tMax / (cro.tMax > 16 ? 5 : 2)) + 1 }, (_, k) => k * (cro.tMax > 16 ? 5 : 2)));
  const COR: Record<string, string> = Object.fromEntries(ANALITOS.map((a) => [a.id, a.cor]));

  // ---------- retas de calibração (uma por composto) ----------
  const GR = { L: 150, H: 110, e: 26, d: 6, t: 8, b: 20 };
  function pontosDe(id: IdAnalito) {
    return (['p1', 'p2', 'p3'] as const).flatMap((f) => {
      const i = b.injecaoDe(f);
      return i ? [{ x: cPadrao(id, SIM.niveis_padrao[['p1', 'p2', 'p3'].indexOf(f)]), y: i.picos.find((p) => p.id === id)!.area }] : [];
    });
  }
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
        <p><strong>Experimento concluído.</strong> Compare os teores com o declarado e abra a discussão no fim da página.</p>
      {:else if b.modo === 'tutorial' || b.ajudaVisivel}
        <p><strong>{b.atual.titulo}:</strong> {b.atual.instrucao}</p>
      {:else if b.modo === 'sozinho'}
        <p><strong>Objetivo:</strong> medir paracetamol, cafeína e AAS de um comprimido por SPE + CLAE-UV, com picos resolvidos (Rs ≥ 1,5), e comparar com o declarado.</p>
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
        <p><strong>Quanto de cafeína e de analgésico há num comprimido? Como separar substâncias que saem juntas?</strong> Limpe a amostra no cartucho, injete no cromatógrafo e mexa na % de acetonitrila: veja os picos andarem e se juntarem.</p>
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
      SPE em C18 (Skoog-Fund8, cap. 30, p. 926–927) e CLAE em fase reversa (Skoog-Inst5, cap. 28, p. 641–677). O protocolo real (massa, fase móvel, λ, volumes do SPE) está [PENDENTE_FONTE]; a simulação usa quantidades didáticas. Toque numa caixa para ver a conta.
    </p>
    <FluxogramaMetodo etapas={etapasFluxo} atual={atualId} {concluidas} />
    <p class="contas">
      <span class="legenda">Suas contas:</span>
      <FormulaPopover rotulo="resolução" calculo={calcRs} />
      <FormulaPopover rotulo="reta e teor" calculo={calcReta} />
    </p>
  </section>

  <!-- CROMATOGRAMA E RESULTADO -->
  <div class="grade">
    <section class="cartao" aria-labelledby="t-cro">
      <h3 id="t-cro">Cromatograma ao vivo</h3>
      <svg viewBox={`0 0 ${GC.L} ${GC.H}`} role="img" aria-label={b.ultima ? `Cromatograma de ${NOME_FRASCO[b.ultima.frasco]} com ${fmt(b.phi * 100, 0)}% de acetonitrila: paracetamol, cafeína e AAS saem em ${cro.picos.map((p) => fmt(p.tR, 1)).join(', ')} minutos` : 'Cromatograma vazio: injete um frasco'}>
        <line class="eixo" x1={GC.e} y1={GC.H - GC.b} x2={GC.L - GC.d} y2={GC.H - GC.b} />
        {#each ticksT as t}<text class="marca" x={cx(t)} y={GC.H - GC.b + 12} text-anchor="middle">{t}</text>{/each}
        <text class="marca" x={(GC.L + GC.e) / 2} y={GC.H - 4} text-anchor="middle">tempo (min)</text>
        {#if b.ultima}
          <path class="reta" d={caminho} />
          {#each cro.picos as p}
            <text class="marca" x={cx(p.tR)} y={GC.t + 6} text-anchor="middle" fill={COR[p.id]}>{CURTO[p.id]}</text>
          {/each}
        {:else}
          <text class="marca" x={GC.L / 2} y={GC.H / 2 - 10} text-anchor="middle">injete um frasco para ver os picos</text>
        {/if}
      </svg>
      <p class="legenda">
        φ = {fmt(b.phi * 100, 0)}% de acetonitrila · pH {b.ph === null ? '--' : fmt(b.ph, 1)} · Rs mínimo {fmt(b.rsAgora, 1)}{b.rsAgora < SIM.rs_linha_de_base ? ' (abaixo de 1,5)' : ''} · pressão {fmt(b.pressao, 0)} bar.
        Mexa em φ no botão do reservatório B (3D) ou aqui:
      </p>
      <label class="faixa">
        <span>acetonitrila: <span class="mono">{fmt(b.phi * 100, 0)}%</span></span>
        <input type="range" min={SIM.phi_min} max={SIM.phi_max} step={SIM.phi_passo} value={b.phi} oninput={(e) => b.ajustarPhi(Number((e.currentTarget as HTMLInputElement).value))} aria-label="Porcentagem de acetonitrila na fase móvel" />
      </label>
      {#if b.erros.length}
        <p class="msg aviso">Erros de bancada desta execução: {b.erros.map((e) => NOMES_ERROS[e] ?? e).join('; ')}.</p>
      {/if}
    </section>

    <section class="cartao" aria-labelledby="t-res">
      <h3 id="t-res">Teor por comprimido</h3>
      {#if b.resultado}
        <table>
          <thead><tr><th>Composto</th><th>Medido</th><th>Declarado</th><th>Verdadeiro</th></tr></thead>
          <tbody>
            {#each b.resultado as r}
              <tr><td>{r.nome}</td><td class="mono">{fmt(r.mgPorComprimido, 1)} mg</td><td class="mono">{fmt(r.declarado, 0)} mg</td><td class="mono">{fmt(r.verdadeiro, 1)} mg</td></tr>
            {/each}
          </tbody>
        </table>
        <p class="legenda">Erros em relação ao verdadeiro: {b.resultado.map((r) => `${CURTO[r.id]} ${fmt(r.erroPct, 1)}%`).join(' · ')}. O comprimido é fictício e o verdadeiro é escolha da simulação; "declarado" é o que a embalagem diria.</p>
        {#if b.previsaoCerta !== null}<p class="legenda">Sua aposta de que os picos saem {b.previsao === 'cedo' ? 'mais cedo' : b.previsao === 'tarde' ? 'mais tarde' : 'no mesmo tempo'} com mais acetonitrila: {b.previsaoCerta ? 'acertou' : 'não foi isso'}.</p>{/if}
        <p class="legenda">Na pesquisa real, a recuperação do SPE e a repetibilidade dos picos [PENDENTE_FONTE: valores do protocolo] limitam o erro a poucos por cento.</p>
      {:else}
        <p class="legenda">Os teores aparecem depois de injetar os 3 padrões e a amostra e calcular (toque no monitor).</p>
      {/if}
      <div class="retas">
        {#each ANALITOS as a}
          {@const pts = pontosDe(a.id as IdAnalito)}
          {@const xm = cPadrao(a.id as IdAnalito, 1.6)}
          {@const ym = Math.max(0.3, ...pts.map((p) => p.y)) * 1.15}
          <figure>
            <svg viewBox={`0 0 ${GR.L} ${GR.H}`} role="img" aria-label={`Reta de calibração do ${a.nome}: área do pico contra concentração`}>
              <line class="eixo" x1={GR.e} y1={GR.H - GR.b} x2={GR.L - GR.d} y2={GR.H - GR.b} />
              <line class="eixo" x1={GR.e} y1={GR.t} x2={GR.e} y2={GR.H - GR.b} />
              {#each pts as p}<circle cx={GR.e + (p.x / xm) * (GR.L - GR.e - GR.d)} cy={GR.H - GR.b - (p.y / ym) * (GR.H - GR.t - GR.b)} r="3.4" fill={a.cor} />{/each}
              {#if b.resultado}
                {@const r = b.resultado.find((q) => q.id === a.id)}
                {#if r}<line x1={GR.e} y1={GR.H - GR.b - ((r.b) / ym) * (GR.H - GR.t - GR.b)} x2={GR.L - GR.d} y2={GR.H - GR.b - ((r.m * xm + r.b) / ym) * (GR.H - GR.t - GR.b)} stroke={a.cor} stroke-width="1.6" />{/if}
              {/if}
              <text class="marca" x={GR.e + 4} y={GR.t + 8}>{CURTO[a.id]}</text>
            </svg>
          </figure>
        {/each}
      </div>
    </section>
  </div>

  <section class="cartao" aria-labelledby="t-cad">
    <h3 id="t-cad">Caderno de laboratório</h3>
    <table>
      <thead><tr><th>Frasco</th><th>φ</th><th>pH</th><th>Rs mín.</th>{#each ANALITOS as a}<th>área {CURTO[a.id]}</th>{/each}</tr></thead>
      <tbody>
        {#each FR as f}
          {@const i = b.injecaoDe(f)}
          <tr>
            <td>{NOME_FRASCO[f]}</td>
            {#if i}
              <td class="mono">{fmt(i.cond.phi * 100, 0)}%</td><td class="mono">{fmt(i.cond.ph, 1)}</td><td class="mono">{fmt(rsMinimo(i.picos), 1)}</td>
              {#each ANALITOS as a}<td class="mono">{fmt(i.picos.find((p) => p.id === a.id)!.area, 3)}</td>{/each}
            {:else}
              <td class="mono" colspan={3 + ANALITOS.length}>—</td>
            {/if}
          </tr>
        {/each}
      </tbody>
    </table>
    <p class="legenda">massa pesada: {b.massaPesada === null ? '—' : `${fmt(b.massaPesada, 1)} mg`} · recuperação do SPE: {b.spe === 'novo' ? '—' : `${fmt(b.recuperacao * 100, 1)}%`} · λ = {SIM.lambda_nm} nm (único canal).</p>
    <button type="button" class="botao botao-secundario" onclick={exportarCSV} disabled={b.injecoes.length === 0}>Exportar CSV</button>
  </section>

  <!-- DISCUSSÃO DO EXPERIMENTO -->
  <section class="cartao" aria-label="Discussão do experimento">
    <p class="legenda" id="t-disc">A explicação de cada cartão usa o que você fez na bancada. Gradiente de acetonitrila fica só como cartão: a bancada é isocrática.</p>
    <DiscussaoExperimento {cartoes} />
  </section>

  <button type="button" class="botao botao-secundario recomecar" onclick={() => b.recomecar()}>Recomeçar o experimento</button>
</div>

<QuadroAmpliado titulo={quadros[quadroAtual].titulo} texto={quadroTexto} bind:aberto={quadroAberto} />

<style>
  .bancada {
    display: grid;
    grid-template-columns: minmax(0, 1fr);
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
    min-width: 0;
    overflow-x: auto;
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
  .retas {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(150px, 1fr));
    gap: var(--espaco-2);
  }
  .retas figure {
    margin: 0;
  }
  .faixa {
    display: grid;
    gap: var(--espaco-1);
    max-width: 320px;
  }
  .faixa input {
    accent-color: var(--destaque);
  }
  .recomecar {
    justify-self: start;
  }
</style>

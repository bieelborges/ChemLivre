<script lang="ts">
  // ============================================================
  // MesaCalculo.svelte — "mesa de cálculo" interativa (sem formulário).
  // O aluno:
  //  1) coloca uma fórmula na mesa (n = m/M, c = n/V, ρ = m/V, w, diluição…);
  //  2) TOCA na grandeza que quer descobrir: a fórmula se rearranja sozinha;
  //  3) ARRASTA (ou toca e depois toca no espaço) os cartões de grandeza
  //     para os espaços vazios;
  //  4) vê a conta, as conversões e as unidades se cancelando; o resultado
  //     vira um NOVO cartão, que pode entrar na próxima fórmula (a cadeia).
  // As contas estão em src/lab/modelos/grandezas.ts (testadas).
  // Reutilizável: cada bancada passa seus cartões, fórmulas e desafios.
  // ============================================================
  import {
    FORMULAS,
    NOME_DIM,
    cabe,
    converter,
    isolar,
    massaMolarDetalhada,
    proporcao,
    resolver,
    sig,
    num,
    UNIDADES,
    type Formula,
    type Grandeza,
    type Resolucao,
  } from '../../lab/modelos/grandezas';

  export interface FormulaQuimica {
    id: string;
    especie: string;
    formula: string;
  }
  export interface Objetivo {
    id: string;
    texto: string;
    simbolo: string;
    especie: string;
    valor: number;
    unidade: string;
    tol?: number;
    opcional?: boolean;
    aoAcertar?: (g: Grandeza) => void;
  }
  interface Props {
    titulo?: string;
    cartoes: Grandeza[];
    quimicas?: FormulaQuimica[];
    formulas: string[]; // ids de FORMULAS, mais 'M' e 'proporcao'
    equacao?: { texto: string; coef: Record<string, number> };
    objetivos?: Objetivo[];
    pesos: Record<string, number>;
    /** botão extra num cartão calculado (ex.: "Preparar este padrão") */
    acao?: (g: Grandeza) => { rotulo: string; fazer: () => void } | null;
  }
  let { titulo = 'Mesa de cálculo', cartoes, quimicas = [], formulas, equacao, objetivos = [], pesos, acao }: Props = $props();

  // ---------- blocos de fórmula na mesa ----------
  interface Bloco {
    uid: number;
    tipo: string;
    incognita: string | null;
    entradas: Record<string, string>; // variável → id do cartão
    especieB?: string; // proporção: o produto escolhido
    quimica?: string; // bloco M: id da fórmula química
  }
  let blocos = $state<Bloco[]>([]);
  let proximoUid = 1;
  const formulaDe = (bl: Bloco): Formula | null =>
    bl.tipo === 'proporcao' ? (equacao && bl.especieB ? proporcao(equacao.coef, bl.especieB) : null) : FORMULAS.find((f) => f.id === bl.tipo) ?? null;
  const NOMES_BLOCO: Record<string, string> = { M: 'Massa molar (pela fórmula)', proporcao: 'Proporção (equação)' };
  const paleta = $derived(formulas.map((id) => ({ id, nome: NOMES_BLOCO[id] ?? FORMULAS.find((f) => f.id === id)?.nome ?? id })));

  function adicionar(tipo: string) {
    blocos.push({ uid: proximoUid++, tipo, incognita: tipo === 'M' ? 'M' : null, entradas: {} });
    msg = '';
  }
  function remover(uid: number) {
    blocos = blocos.filter((b) => b.uid !== uid);
  }

  // ---------- cálculo de cada bloco (com cadeia entre blocos) ----------
  type Calc =
    | { estado: 'escolher' | 'faltam' }
    | { estado: 'erro'; erro: string }
    | { estado: 'ok'; card: Grandeza; res?: Resolucao; tabela?: ReturnType<typeof massaMolarDetalhada> };

  const QUALI: Record<string, string> = { c2: 'diluída', mteo: 'teórica', mobt: 'obtida', V1: 'pipetado', V2: 'final' };
  const simboloBase = (s: string) => s.replace(/[₁₂]/g, '').replace(/\(.*\)$/, ''); // c₂ → c; m(soluto) → m

  const calculos = $derived.by(() => {
    const memo = new Map<number, Calc>();
    const todos = new Map<string, Grandeza>(cartoes.map((c) => [c.id, c]));
    const visitando = new Set<number>();
    const pegar = (id: string): Grandeza | undefined => {
      if (todos.has(id)) return todos.get(id);
      const uid = Number(id.slice(1));
      const bl = blocos.find((b) => b.uid === uid);
      if (!bl) return undefined;
      const c = calc(bl);
      return c.estado === 'ok' ? c.card : undefined;
    };
    function calc(bl: Bloco): Calc {
      if (memo.has(bl.uid)) return memo.get(bl.uid)!;
      if (visitando.has(bl.uid)) return { estado: 'erro', erro: 'Um resultado não pode entrar na própria conta.' };
      visitando.add(bl.uid);
      const r = calcular(bl);
      visitando.delete(bl.uid);
      memo.set(bl.uid, r);
      return r;
    }
    function calcular(bl: Bloco): Calc {
      if (bl.tipo === 'M') {
        const q = quimicas.find((x) => x.id === bl.quimica);
        if (!q) return { estado: 'faltam' };
        try {
          const tabela = massaMolarDetalhada(q.formula, pesos);
          return { estado: 'ok', tabela, card: { id: `r${bl.uid}`, simbolo: 'M', especie: q.especie, valor: tabela.total, unidade: 'g/mol', calculada: true } };
        } catch (e) {
          return { estado: 'erro', erro: (e as Error).message };
        }
      }
      const f = formulaDe(bl);
      if (!f) return { estado: 'faltam' };
      if (!bl.incognita) return { estado: 'escolher' };
      const { num, den } = isolar(f, bl.incognita);
      const entradas: Record<string, Grandeza> = {};
      for (const v of [...num, ...den]) {
        const g = bl.entradas[v] ? pegar(bl.entradas[v]) : undefined;
        if (!g) return { estado: 'faltam' };
        entradas[v] = g;
      }
      const esp = f.especie(bl.incognita, entradas);
      if ('erro' in esp) return { estado: 'erro', erro: esp.erro };
      let coef = 1;
      if (bl.tipo === 'proporcao' && equacao && bl.especieB) coef = equacao.coef[bl.especieB] / equacao.coef[entradas.nA.especie];
      const res = resolver(f, bl.incognita, entradas, coef);
      const v = f.vars[bl.incognita];
      return {
        estado: 'ok',
        res,
        card: { id: `r${bl.uid}`, simbolo: simboloBase(v.simbolo), especie: esp.especie, soluto: esp.soluto, valor: res.valor, unidade: res.unidade, calculada: true, origem: QUALI[bl.incognita] },
      };
    }
    return new Map(blocos.map((b) => [b.uid, calc(b)]));
  });
  const resultados = $derived([...calculos.values()].flatMap((c) => (c.estado === 'ok' ? [c.card] : [])));
  const todos = $derived([...cartoes, ...resultados]);

  // ---------- desafios ----------
  let feitos = $state<Record<string, boolean>>({});
  $effect(() => {
    for (const o of objetivos) {
      if (feitos[o.id]) continue;
      const g = resultados.find((r) => r.simbolo === o.simbolo && r.especie === o.especie && r.unidade && Math.abs(converter(r.valor, r.unidade, o.unidade) - o.valor) <= (o.tol ?? 0.01) * Math.abs(o.valor));
      if (g) {
        feitos[o.id] = true;
        o.aoAcertar?.(g);
      }
    }
  });

  // ---------- tocar e arrastar ----------
  let selecionado = $state<string | null>(null);
  let msg = $state('');
  let arrasto = $state<{ id: string; x: number; y: number; ativo: boolean } | null>(null);

  function colocar(bl: Bloco, variavel: string, id: string) {
    const f = formulaDe(bl);
    const g = todos.find((c) => c.id === id);
    if (!g) return;
    if (bl.tipo === 'M') {
      msg = 'Este bloco pede uma fórmula química (os cartões cinza).';
      return;
    }
    if (!f) return;
    const v = f.vars[variavel];
    if (!cabe(v, g)) {
      msg = `O espaço ${v.simbolo} pede ${NOME_DIM[v.dim]} (${v.unidade}); ${g.simbolo}(${g.especie}) é ${NOME_DIM[dimDe(g)]}.`;
      return;
    }
    if (id === `r${bl.uid}`) {
      msg = 'Um resultado não pode entrar na própria conta.';
      return;
    }
    bl.entradas[variavel] = id;
    msg = '';
    selecionado = null;
  }
  const dimDe = (g: Grandeza) => UNIDADES[g.unidade]?.dim ?? 'massa';

  function tocarEspaco(bl: Bloco, variavel: string) {
    if (selecionado) return colocar(bl, variavel, selecionado);
    if (bl.entradas[variavel]) delete bl.entradas[variavel];
    else msg = 'Escolha um cartão (toque nele) e depois toque neste espaço; ou arraste o cartão até aqui.';
  }
  function tocarQuimica(bl: Bloco) {
    const q = quimicas.find((x) => x.id === selecionado);
    if (q) {
      bl.quimica = q.id;
      selecionado = null;
      msg = '';
    } else if (bl.quimica) bl.quimica = undefined;
    else msg = 'Toque numa fórmula química (cartão cinza) e depois aqui.';
  }

  function iniciarArrasto(e: PointerEvent, id: string) {
    if (e.button !== 0) return;
    arrasto = { id, x: e.clientX, y: e.clientY, ativo: false };
    const inicio = { x: e.clientX, y: e.clientY };
    const mover = (ev: PointerEvent) => {
      if (!arrasto) return;
      if (!arrasto.ativo && Math.hypot(ev.clientX - inicio.x, ev.clientY - inicio.y) > 8) arrasto.ativo = true;
      arrasto.x = ev.clientX;
      arrasto.y = ev.clientY;
    };
    const soltar = (ev: PointerEvent) => {
      window.removeEventListener('pointermove', mover);
      window.removeEventListener('pointerup', soltar);
      const a = arrasto;
      arrasto = null;
      if (!a) return;
      if (!a.ativo) return; // foi um toque: o onclick cuida da seleção
      const alvo = (document.elementFromPoint(ev.clientX, ev.clientY) as HTMLElement | null)?.closest<HTMLElement>('[data-espaco]');
      if (!alvo) return;
      const bl = blocos.find((b) => b.uid === Number(alvo.dataset.bloco));
      if (!bl) return;
      if (alvo.dataset.espaco === '__quimica') {
        const q = quimicas.find((x) => x.id === id);
        if (q) bl.quimica = q.id;
        else msg = 'Este bloco pede uma fórmula química (os cartões cinza).';
      } else colocar(bl, alvo.dataset.espaco!, id);
    };
    window.addEventListener('pointermove', mover);
    window.addEventListener('pointerup', soltar);
  }

  // ---------- exibição ----------
  const ud = (u: string) => (u === '1' ? '' : u); // fração: sem unidade
  // o qualificador ("diluída", "teórica"…) só nos calculados; a fonte dos dados vai na dica (title)
  const rotulo = (g: Grandeza) => `${g.simbolo}(${g.especie})${g.calculada && g.origem ? ' ' + g.origem : ''}`;
  const valorTxt = (g: { valor: number; unidade: string; casas?: number }) =>
    g.unidade === '1' ? `${num(g.valor)} = ${num(g.valor * 100)}%` : `${num(g.valor, g.casas)} ${g.unidade}`;
  const arrastado = $derived(arrasto?.ativo ? todos.find((c) => c.id === arrasto!.id) ?? quimicas.find((q) => q.id === arrasto!.id) : null);
</script>

<div class="mesa">
  <header class="topo">
    <h4>{titulo}</h4>
    {#if objetivos.length}
      <ul class="desafios" aria-label="Desafios">
        {#each objetivos as o}
          <li class:feito={feitos[o.id]}>
            <span aria-hidden="true">{feitos[o.id] ? '✓' : o.opcional ? '○' : '●'}</span>
            {o.texto}{o.opcional ? ' (opcional)' : ''}
            <span class="sr">{feitos[o.id] ? 'feito' : 'a fazer'}</span>
          </li>
        {/each}
      </ul>
    {/if}
  </header>

  <!-- cartões: grandezas do procedimento, fórmulas químicas e resultados -->
  <section aria-label="Cartões" class="bandeja">
    <p class="legenda">Cartões: toque para escolher (ou arraste) e solte num espaço de uma fórmula.</p>
    <div class="cartoes">
      {#each quimicas as q}
        <button type="button" class="cartao-g quimica" aria-pressed={selecionado === q.id} onpointerdown={(e) => iniciarArrasto(e, q.id)} onclick={() => (selecionado = selecionado === q.id ? null : q.id)}>
          <span class="mono">{q.especie}</span>
        </button>
      {/each}
      {#each todos as g (g.id)}
        <button
          type="button"
          class="cartao-g"
          class:calculada={g.calculada}
          aria-pressed={selecionado === g.id}
          title={g.calculada ? 'calculado por você' : `fonte: ${g.origem ?? '—'}`}
          onpointerdown={(e) => iniciarArrasto(e, g.id)}
          onclick={() => (selecionado = selecionado === g.id ? null : g.id)}
        >
          <span class="nome">{rotulo(g)}</span>
          <span class="mono">{valorTxt(g)}</span>
        </button>
      {/each}
    </div>
  </section>

  <!-- paleta de fórmulas -->
  <div class="paleta" role="group" aria-label="Colocar uma fórmula na mesa">
    <span class="legenda">Pôr na mesa:</span>
    {#each paleta as p}
      <button type="button" class="mini" onclick={() => adicionar(p.id)}>+ {p.nome}</button>
    {/each}
  </div>

  {#if msg}<p class="msg" role="status">{msg}</p>{/if}

  <!-- os blocos -->
  <div class="blocos">
    {#each blocos as bl (bl.uid)}
      {@const f = formulaDe(bl)}
      {@const c = calculos.get(bl.uid)}
      <article class="bloco" aria-label={NOMES_BLOCO[bl.tipo] ?? f?.nome}>
        <div class="bloco-topo">
          <strong>{NOMES_BLOCO[bl.tipo] ?? f?.nome}</strong>
          <button type="button" class="fechar" aria-label="Tirar da mesa" onclick={() => remover(bl.uid)}>×</button>
        </div>

        {#if bl.tipo === 'M'}
          <button type="button" class="espaco" class:cheio={!!bl.quimica} data-espaco="__quimica" data-bloco={bl.uid} onclick={() => tocarQuimica(bl)}>
            {quimicas.find((q) => q.id === bl.quimica)?.especie ?? 'fórmula química'}
          </button>
          {#if c?.estado === 'ok' && c.tabela}
            <table class="mm">
              <tbody>
                {#each c.tabela.linhas as l}
                  <tr><td>{l.el}</td><td class="mono">{l.n} × {sig(l.A, 5)}</td><td class="mono">= {sig(l.parcial, 5)}</td></tr>
                {/each}
              </tbody>
            </table>
            <p class="resultado"><span class="mono">M = {sig(c.card.valor, 5)} g/mol</span></p>
            <p class="legenda">Pesos atômicos padrão abreviados (IUPAC/CIAAW).</p>
          {/if}
        {:else}
          {#if bl.tipo === 'proporcao' && equacao}
            <p class="mono equacao">{equacao.texto}</p>
            <div class="linha" role="group" aria-label="Quero a quantidade de">
              <span class="legenda">Quero a quantidade de:</span>
              {#each Object.keys(equacao.coef) as esp}
                <button type="button" class="mini" aria-pressed={bl.especieB === esp} onclick={() => { bl.especieB = esp; bl.incognita = 'nB'; }}>{esp}</button>
              {/each}
            </div>
          {/if}
          {#if f}
            <!-- 1) a fórmula: toque na grandeza que quer descobrir -->
            {#if bl.tipo !== 'proporcao'}
              <div class="formula" role="group" aria-label="Toque na grandeza que você quer descobrir">
                {#each f.ladoA as v, i}{#if i}<span>·</span>{/if}<button type="button" class="var" aria-pressed={bl.incognita === v} onclick={() => { bl.incognita = v; }}>{f.vars[v].simbolo}</button>{/each}
                <span>=</span>
                {#each f.ladoB as v, i}{#if i}<span>·</span>{/if}<button type="button" class="var" aria-pressed={bl.incognita === v} onclick={() => { bl.incognita = v; }}>{f.vars[v].simbolo}</button>{/each}
              </div>
              {#if !bl.incognita}<p class="legenda">Toque na grandeza que você quer descobrir: a fórmula se rearranja.</p>{/if}
            {/if}
            <!-- 2) a forma isolada, com os espaços -->
            {#if bl.incognita}
              {@const iso = isolar(f, bl.incognita)}
              <div class="isolada">
                <span class="var-x">{f.vars[bl.incognita].simbolo}</span>
                <span>=</span>
                {#if bl.tipo === 'proporcao' && bl.especieB && equacao}
                  {@const gA = bl.entradas.nA ? todos.find((x) => x.id === bl.entradas.nA) : undefined}
                  <span class="mono">{equacao.coef[bl.especieB]}/{gA && equacao.coef[gA.especie] ? equacao.coef[gA.especie] : 'ν'} ×</span>
                {/if}
                <span class="frac">
                  <span class="cima">
                    {#each iso.num as v, i}
                      {#if i}<span>·</span>{/if}
                      {@render espaco(bl, f, v)}
                    {/each}
                  </span>
                  {#if iso.den.length}
                    <span class="baixo">
                      {#each iso.den as v, i}
                        {#if i}<span>·</span>{/if}
                        {@render espaco(bl, f, v)}
                      {/each}
                    </span>
                  {/if}
                </span>
              </div>
              {#if bl.tipo === 'proporcao'}<p class="legenda">n(produto) = n(reagente) × ν(produto)/ν(reagente), com os coeficientes da equação acima.</p>{/if}
            {/if}
          {/if}
          <!-- 3) a conta, com unidades -->
          {#if c?.estado === 'ok' && c.res}
            {@const r = c.res}
            <div class="conta" aria-live="polite">
              {#each r.conversoes as cv}
                <p class="legenda mono">{cv.de.simbolo}: {num(cv.de.valor, cv.de.casas)} {ud(cv.de.unidade)} = {num(cv.para.valor)} {ud(cv.para.unidade)}</p>
              {/each}
              <p class="mono">
                {#if r.coeficiente !== 1}{sig(r.coeficiente, 3)} × {/if}
                <span class="frac">
                  <span class="cima">{r.numerador.map((a) => `${num(a.valor, a.casas)} ${ud(a.unidade)}`.trim()).join(' · ') || '1'}</span>
                  {#if r.denominador.length}<span class="baixo">{r.denominador.map((a) => `${num(a.valor, a.casas)} ${ud(a.unidade)}`.trim()).join(' · ')}</span>{/if}
                </span>
              </p>
              <p class="mono unidades" aria-label="Unidades que se cancelam">
                unidades:
                <span class="frac">
                  <span class="cima">{#each r.unidadesCima as t, i}{#if i}·{/if}<span class:cortado={t.cortado}>{t.u}</span>{/each}{#if !r.unidadesCima.length}1{/if}</span>
                  {#if r.unidadesBaixo.length}<span class="baixo">{#each r.unidadesBaixo as t, i}{#if i}·{/if}<span class:cortado={t.cortado}>{t.u}</span>{/each}</span>{/if}
                </span>
                → {c.card.unidade === '1' ? 'adimensional' : c.card.unidade}
              </p>
              <p class="resultado"><span class="mono">{rotulo(c.card)} = {valorTxt(c.card)}</span></p>
              {#if acao?.(c.card)}
                {@const a = acao(c.card)!}
                <button type="button" class="botao botao-principal" onclick={a.fazer}>{a.rotulo}</button>
              {/if}
            </div>
          {:else if c?.estado === 'erro'}
            <p class="msg" role="status">{c.erro}</p>
          {/if}
        {/if}
      </article>
    {/each}
    {#if !blocos.length}
      <p class="vazio legenda">A mesa está vazia: ponha uma fórmula (botões acima) e comece a cadeia de cálculos.</p>
    {/if}
  </div>

  {#if arrastado}
    <div class="fantasma mono" style={`left:${arrasto!.x}px; top:${arrasto!.y}px`} aria-hidden="true">
      {'valor' in arrastado ? `${arrastado.simbolo}(${arrastado.especie})` : arrastado.especie}
    </div>
  {/if}
</div>

{#snippet espaco(bl: Bloco, f: Formula, v: string)}
  {@const g = bl.entradas[v] ? todos.find((x) => x.id === bl.entradas[v]) : undefined}
  <button
    type="button"
    class="espaco"
    class:cheio={!!g}
    data-espaco={v}
    data-bloco={bl.uid}
    aria-label={`${f.vars[v].nome} (${f.vars[v].unidade}): ${g ? valorTxt(g) : 'vazio'}`}
    onclick={() => tocarEspaco(bl, v)}
  >
    {#if g}
      <span class="mono">{valorTxt(g)}</span>
      <span class="nome">{g.simbolo}({g.especie})</span>
    {:else}
      <span>{f.vars[v].simbolo}</span>
      <span class="nome">{f.vars[v].nome}, {f.vars[v].unidade === '1' ? '%' : f.vars[v].unidade}</span>
    {/if}
  </button>
{/snippet}

<style>
  .mesa {
    display: grid;
    gap: var(--espaco-3);
  }
  .topo h4 {
    margin: 0 0 var(--espaco-1);
    font-size: var(--tamanho-h3);
  }
  .desafios {
    list-style: none;
    margin: 0;
    padding: 0;
    display: grid;
    gap: var(--espaco-1);
    font-size: var(--tamanho-rotulo);
  }
  .desafios .feito {
    color: var(--destaque-texto);
  }
  .sr {
    position: absolute;
    width: 1px;
    height: 1px;
    overflow: hidden;
    clip-path: inset(50%);
  }
  .bandeja p {
    margin: 0 0 var(--espaco-1);
  }
  .cartoes,
  .paleta,
  .linha {
    display: flex;
    flex-wrap: wrap;
    gap: var(--espaco-1);
    align-items: center;
  }
  .cartao-g {
    display: grid;
    gap: 2px;
    text-align: left;
    min-height: var(--altura-toque);
    padding: var(--espaco-1) var(--espaco-2);
    border: var(--borda-fina) solid var(--borda);
    border-radius: var(--raio-sm);
    background: var(--superficie);
    color: var(--texto);
    font: inherit;
    font-size: var(--tamanho-rotulo);
    cursor: grab;
    touch-action: none;
    user-select: none;
  }
  .cartao-g .nome {
    color: var(--texto-secundario);
    font-size: var(--tamanho-legenda);
  }
  .cartao-g.quimica {
    background: var(--fundo);
  }
  .cartao-g.calculada {
    border-color: var(--destaque);
    background: var(--destaque-suave);
  }
  .cartao-g[aria-pressed='true'],
  .mini[aria-pressed='true'],
  .var[aria-pressed='true'] {
    outline: var(--contorno-foco) solid var(--destaque);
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
  .blocos {
    display: grid;
    gap: var(--espaco-3);
    grid-template-columns: repeat(auto-fill, minmax(min(100%, 300px), 1fr));
  }
  .bloco {
    display: grid;
    gap: var(--espaco-2);
    align-content: start;
    padding: var(--espaco-3);
    border: var(--borda-fina) solid var(--borda);
    border-radius: var(--raio-md);
    background: var(--superficie);
  }
  .bloco p {
    margin: 0;
  }
  .bloco-topo {
    display: flex;
    justify-content: space-between;
    align-items: center;
  }
  .fechar {
    min-width: var(--altura-toque);
    min-height: var(--altura-toque);
    border: 0;
    background: none;
    color: var(--texto-secundario);
    font-size: var(--tamanho-h3);
    cursor: pointer;
  }
  .formula,
  .isolada {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: var(--espaco-1);
    font-family: var(--fonte-titulo);
    font-size: var(--tamanho-h3);
  }
  .var {
    min-width: var(--altura-toque);
    min-height: var(--altura-toque);
    border: var(--borda-fina) dashed var(--destaque);
    border-radius: var(--raio-sm);
    background: var(--fundo);
    color: var(--texto);
    font: inherit;
    font-style: italic;
    cursor: pointer;
  }
  .var-x {
    font-style: italic;
    color: var(--destaque-texto);
  }
  .frac {
    display: inline-flex;
    flex-direction: column;
    align-items: center;
    vertical-align: middle;
    gap: 2px;
  }
  .frac .cima,
  .frac .baixo {
    display: inline-flex;
    flex-wrap: wrap;
    justify-content: center;
    align-items: center;
    gap: var(--espaco-1);
    padding: 0 var(--espaco-1);
  }
  .frac .baixo {
    border-top: 2px solid var(--texto);
    padding-top: 2px;
  }
  .espaco {
    display: grid;
    min-width: calc(var(--espaco-6) * 1.6);
    min-height: var(--altura-toque);
    padding: 2px var(--espaco-2);
    border: 2px dashed var(--texto-secundario);
    border-radius: var(--raio-sm);
    background: var(--fundo);
    color: var(--texto);
    font-family: var(--fonte-texto);
    font-size: var(--tamanho-rotulo);
    cursor: pointer;
  }
  .espaco .nome {
    font-size: var(--tamanho-legenda);
    color: var(--texto-secundario);
  }
  .espaco.cheio {
    border-style: solid;
    border-color: var(--destaque);
    background: var(--destaque-suave);
  }
  .conta {
    display: grid;
    gap: var(--espaco-1);
    padding-top: var(--espaco-2);
    border-top: var(--borda-fina) solid var(--borda);
  }
  .unidades {
    color: var(--texto-secundario);
    font-size: var(--tamanho-rotulo);
  }
  .cortado {
    text-decoration: line-through;
    text-decoration-color: var(--erro);
    text-decoration-thickness: 2px;
    color: var(--erro);
  }
  .resultado {
    font-weight: 600;
    color: var(--destaque-texto);
  }
  .equacao {
    font-size: var(--tamanho-rotulo);
  }
  .mm {
    border-collapse: collapse;
    font-size: var(--tamanho-rotulo);
  }
  .mm td {
    padding: 2px var(--espaco-2);
  }
  .msg {
    margin: 0;
    padding: var(--espaco-2) var(--espaco-3);
    border-radius: var(--raio-sm);
    background: var(--aviso-suave);
    color: var(--aviso);
  }
  .vazio {
    padding: var(--espaco-4);
    border: 2px dashed var(--borda);
    border-radius: var(--raio-md);
    margin: 0;
  }
  .fantasma {
    position: fixed;
    z-index: 50;
    transform: translate(-50%, -120%);
    pointer-events: none;
    padding: var(--espaco-1) var(--espaco-2);
    border-radius: var(--raio-sm);
    background: var(--destaque);
    color: var(--superficie);
    font-size: var(--tamanho-rotulo);
  }
</style>

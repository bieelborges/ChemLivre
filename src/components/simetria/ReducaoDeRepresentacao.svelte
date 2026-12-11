<script lang="ts">
  // ============================================================
  // ReducaoDeRepresentacao.svelte — cena "Reduza a representação" do módulo 3.
  // O aluno vê uma representação REDUTÍVEL Γ (a última linha, embaixo da tabela de caracteres) e descobre de que
  // linhas da tabela ela é feita:
  //   1. escolhe uma irredutível (toca no nome da linha);
  //   2. PREVÊ quantas vezes ela cabe em Γ (botões 0, 1, 2…; ou "não sei");
  //   3. soma, classe por classe, g × χ_red × χ_irr (um toque por classe; a coluna da vez fica marcada);
  //   4. divide pela ordem h e compara com o palpite. Se o grupo tem classes com mais de uma operação, um botão
  //      mostra o ERRO comum (esquecer o g) e por que ele dá fração.
  // Com todas as linhas reduzidas: separa translação, rotação e vibração (só quando Γ é de TODOS os movimentos)
  // e o aluno marca quais vibrações aparecem no IV e no Raman antes de conferir.
  // A química toda está em src/lib/simetria-reducao.ts (testada contra os exemplos do livro); aqui só se mostra.
  // Teclado: tudo é botão (Tab, Enter/Espaço). Nada se digita.
  // ============================================================
  import { tabelaDe } from '../../lib/simetria';
  import {
    EXEMPLOS_DE_REDUCAO,
    atividade,
    classificarMovimentos,
    contaDaReducao,
    exemploDeReducao,
    somaDasDimensoes,
  } from '../../lib/simetria-reducao';
  import { textoDoSimbolo } from '../../lib/simetria-visual';
  import Simbolo from './Simbolo.svelte';

  interface Props {
    /** exemplo inicial (id em EXEMPLOS_DE_REDUCAO; padrão: a água) */
    exemplo?: string;
    /** descrição em texto da figura (obrigatória, para leitor de tela) */
    descricao: string;
  }
  let { exemplo: inicial = 'agua', descricao }: Props = $props();
  const uid = $props.id();

  // ---------- exemplo e tabela ----------
  // svelte-ignore state_referenced_locally
  let exId = $state(exemploDeReducao(inicial) ? inicial : 'agua');
  const ex = $derived(exemploDeReducao(exId)!);
  const t = $derived(tabelaDe(ex.grupo)!);
  const nClasses = $derived(t.operacoes.length);
  const temPeso = $derived((t.tamanho_das_classes ?? []).some((g) => g > 1));

  // ---------- progresso de cada linha ----------
  /** palpite: null = ainda não previu; -1 = "não sei"; passos: classes já somadas; dividido: já fez ÷ h */
  type Progresso = { palpite: number | null; passos: number; dividido: boolean };
  let progresso = $state<Record<string, Progresso>>({});
  let sel = $state(0);
  let verErro = $state(false);
  // palpites de IV e Raman de cada vibração; "conferido" revela a resposta
  let marcasIV = $state<Record<string, boolean>>({});
  let marcasRaman = $state<Record<string, boolean>>({});
  let conferido = $state(false);

  const nomeSel = $derived(t.irreps[sel].nome);
  const p = $derived(progresso[nomeSel] ?? { palpite: null, passos: 0, dividido: false });
  const conta = $derived(contaDaReducao(t, ex.gama, nomeSel));
  const contaSemPeso = $derived(contaDaReducao(t, ex.gama, nomeSel, false));
  const somaParcial = $derived(conta.parcelas.slice(0, p.passos).reduce((s, x) => s + x.produto, 0));
  /** palpites oferecidos: 0 até o máximo possível (χ(E) / dimensão), no máximo 4 */
  const opcoes = $derived(Array.from({ length: Math.min(4, Math.floor(ex.gama[0] / (t.irreps[sel].caracteres[0] as number))) + 1 }, (_, k) => k));

  function trocarExemplo(id: string) {
    exId = id;
    progresso = {};
    sel = 0;
    verErro = false;
    marcasIV = {};
    marcasRaman = {};
    conferido = false;
  }
  function atualizar(mudanca: Partial<Progresso>) {
    progresso[nomeSel] = { ...p, ...mudanca };
  }
  function escolherLinha(i: number) {
    sel = i;
    verErro = false;
  }
  const proximaClasse = () => atualizar({ passos: Math.min(nClasses, p.passos + 1) });
  const todasAsClasses = () => atualizar({ passos: nClasses });
  const dividir = () => atualizar({ dividido: true });
  /** "Reduzir as que faltam": faz a conta das outras linhas de uma vez (sem palpite) */
  function completar() {
    for (const r of t.irreps) {
      const atual = progresso[r.nome];
      if (!atual?.dividido) progresso[r.nome] = { palpite: atual?.palpite ?? null, passos: nClasses, dividido: true };
    }
  }

  // ---------- resultado ----------
  const partes = $derived(t.irreps.map((r) => ({ irrep: r.nome, n: Math.round(contaDaReducao(t, ex.gama, r.nome).n) })));
  const feitas = $derived(t.irreps.filter((r) => progresso[r.nome]?.dividido).length);
  const tudoFeito = $derived(feitas === t.irreps.length);
  const movimentos = $derived(tudoFeito ? classificarMovimentos(t, partes, ex.base) : null);
  const vibracoes = $derived(movimentos ? movimentos.vibracao.filter((v) => v.n > 0) : []);
  /** bandas esperadas no IV: uma por irredutível ativa (o par E conta uma vez, p. 109), se não se sobrepuserem (p. 108) */
  const bandasIV = $derived(vibracoes.filter((v) => atividade(t, v.irrep).iv).reduce((s, v) => s + v.n, 0));
  const bandasRaman = $derived(vibracoes.filter((v) => atividade(t, v.irrep).raman).reduce((s, v) => s + v.n, 0));

  // ---------- texto ----------
  const fmt = (v: number) => String(v).replace('-', '−').replace('.', ',');
  const fmtDec = (v: number) => (Number.isInteger(v) ? fmt(v) : fmt(Math.round(v * 100) / 100));
  const vezes = (n: number) => (n === 1 ? '1 vez' : `${n} vezes`);
  const paginaDaFonte = $derived(ex.fonte.replace(/^Miessler, Fischer e Tarr, 5ª ed\., /, ''));
</script>

<figure class="reducao cartao" data-area="estrutura" aria-labelledby={`${uid}-titulo`}>
  <p class="so-leitor">{descricao}</p>
  <header class="topo">
    <h3 id={`${uid}-titulo`}>Reduza Γ no <Simbolo texto={ex.grupo} /></h3>
    <div class="linha-botoes" role="group" aria-label="Representação a reduzir">
      {#each EXEMPLOS_DE_REDUCAO as e}
        <button type="button" class="opcao" aria-pressed={e.id === exId} onclick={() => trocarExemplo(e.id)}>{e.rotulo}</button>
      {/each}
    </div>
    <p class="legenda base">Γ: {ex.vetores}; cada caractere soma +1 por vetor que fica e −1 por vetor que se inverte.</p>
  </header>

  <!-- ========== a tabela, com Γ embaixo ========== -->
  <div class="rolagem" role="region" tabindex="0" aria-label={`Tabela de caracteres do ${textoDoSimbolo(ex.grupo)} com a linha Γ (role para o lado)`}>
    <table>
      <thead>
        <tr>
          <th scope="col" class="canto"><Simbolo texto={ex.grupo} /></th>
          {#each t.operacoes as op, c}
            <th scope="col" class="mono" class:atual={!p.dividido && p.palpite !== null && c === p.passos} class:somada={p.palpite !== null && c < p.passos}>
              <Simbolo texto={op} />
            </th>
          {/each}
          <th scope="col" class="cab-n">vezes em Γ</th>
        </tr>
      </thead>
      <tbody>
        {#each t.irreps as ir, i}
          {@const pr = progresso[ir.nome]}
          <tr class:escolhida={i === sel}>
            <th scope="row">
              <button type="button" class="nome-linha mono" aria-pressed={i === sel} onclick={() => escolherLinha(i)}>
                <span aria-hidden="true" class="seta">{i === sel ? '▸' : ''}</span><Simbolo texto={ir.nome} />
              </button>
            </th>
            {#each ir.caracteres as v, c}
              <td class="mono" class:atual={i === sel && !p.dividido && p.palpite !== null && c === p.passos} class:somada={i === sel && p.palpite !== null && c < p.passos} class:neg={typeof v === 'number' && v < 0}>{typeof v === 'number' ? fmt(v) : v}</td>
            {/each}
            <td class="mono n">{pr?.dividido ? partes[i].n : '?'}</td>
          </tr>
        {/each}
        <tr class="gama">
          <th scope="row" class="mono">Γ</th>
          {#each ex.gama as v, c}
            <td class="mono" class:atual={!p.dividido && p.palpite !== null && c === p.passos} class:somada={p.palpite !== null && c < p.passos} class:neg={v < 0}>{fmt(v)}</td>
          {/each}
          <td></td>
        </tr>
      </tbody>
    </table>
  </div>
  <p class="legenda">Ordem h = {t.ordem}; g é o número na frente da classe (2C₃ → g = 2).</p>

  <!-- ========== a conta da linha escolhida ========== -->
  <section class="conta" aria-labelledby={`${uid}-conta`}>
    <h4 id={`${uid}-conta`}>Quantas vezes <span class="mono"><Simbolo texto={nomeSel} /></span> cabe em Γ?</h4>

    {#if p.palpite === null}
      <p class="instrucao">Preveja antes de calcular:</p>
      <div class="linha-botoes" role="group" aria-label="Seu palpite">
        {#each opcoes as k}
          <button type="button" class="opcao palpite mono" onclick={() => atualizar({ palpite: k })}>{k}</button>
        {/each}
        <button type="button" class="opcao" onclick={() => atualizar({ palpite: -1 })}>não sei</button>
      </div>
    {:else}
      <p class="instrucao">
        Palpite: <strong>{p.palpite === -1 ? 'não sei' : p.palpite}</strong>. Some, classe a classe, g × χ<sub>Γ</sub> × χ<sub><Simbolo texto={nomeSel} /></sub>.
      </p>
      <!-- parcelas já somadas: uma linha por classe -->
      <ol class="parcelas" aria-live="polite">
        {#each conta.parcelas.slice(0, p.passos) as x}
          <li class="mono">
            <span class="classe"><Simbolo texto={x.classe} /></span>
            <span>{x.g} × ({fmt(x.chiRed)}) × ({fmt(x.chiIrr)})</span>
            <span class="igual" class:neg={x.produto < 0}>= {fmt(x.produto)}</span>
          </li>
        {/each}
      </ol>
      <div class="controles">
        {#if p.passos < nClasses}
          <button type="button" class="botao botao-principal" onclick={proximaClasse}>
            Somar a classe <Simbolo texto={t.operacoes[p.passos]} />
          </button>
          <button type="button" class="opcao" onclick={todasAsClasses}>Somar todas</button>
        {:else if !p.dividido}
          <button type="button" class="botao botao-principal" onclick={dividir}>Dividir {fmt(conta.soma)} por h = {t.ordem}</button>
        {/if}
        <span class="soma mono" aria-live="polite">soma = {fmt(somaParcial)}</span>
      </div>

      {#if p.dividido}
        <div class="resultado" aria-live="polite">
          <p>
            <span class="mono">{fmt(conta.soma)} ÷ {t.ordem} = <strong>{fmt(Math.round(conta.n))}</strong></span>:
            <Simbolo texto={nomeSel} /> aparece <strong>{vezes(Math.round(conta.n))}</strong> em Γ.
            {#if p.palpite === -1}
              {''}
            {:else if p.palpite === Math.round(conta.n)}
              <span class="certo">✓ Seu palpite estava certo.</span>
            {:else}
              <span class="errado">✗ Você previu {p.palpite}.</span>
              {#if Math.round(conta.n) === 0}A soma deu zero: Γ e esta linha são ortogonais, como duas linhas diferentes da tabela.{/if}
            {/if}
          </p>
          {#if temPeso}
            <button type="button" class="opcao" aria-expanded={verErro} onclick={() => (verErro = !verErro)}>E se eu esquecer o g?</button>
            {#if verErro}
              <p class="erro-ensina">
                Sem o g de cada classe, a soma vira <span class="mono">{fmt(contaSemPeso.soma)}</span> e
                <span class="mono">{fmt(contaSemPeso.soma)} ÷ {t.ordem} = {fmtDec(contaSemPeso.n)}</span>.
                {#if contaSemPeso.inteiro}
                  Aqui deu inteiro por acaso, mas o número está errado.
                {:else}
                  Uma fração: sinal certo de conta errada.
                {/if}
                Cada caractere vale para <em>todas</em> as operações da classe (Miessler, p. 102 e 106).
              </p>
            {/if}
          {/if}
        </div>
      {/if}
    {/if}
  </section>

  <!-- ========== a soma montada ========== -->
  <div class="soma-final" aria-live="polite">
    <p class="mono">
      Γ =
      {#each t.irreps as ir, i}
        {#if i > 0}<span aria-hidden="true"> + </span>{/if}
        <button type="button" class="parte" aria-label={`${textoDoSimbolo(ir.nome)}: ${progresso[ir.nome]?.dividido ? vezes(partes[i].n) : 'ainda não calculada'}`} aria-pressed={i === sel} onclick={() => escolherLinha(i)}>
          {progresso[ir.nome]?.dividido ? partes[i].n : '?'}<Simbolo texto={ir.nome} />
        </button>
      {/each}
    </p>
    {#if !tudoFeito}
      <button type="button" class="opcao" onclick={completar}>Reduzir as que faltam ({t.irreps.length - feitas})</button>
    {:else}
      <p>
        <strong class="mono">Γ = {#each partes.filter((x) => x.n > 0) as x, k}{k > 0 ? ' + ' : ''}{x.n > 1 ? x.n : ''}<Simbolo texto={x.irrep} />{/each}</strong>.
        Conferência: Σ n × dimensão = {somaDasDimensoes(t, partes)} = χ(E) = {ex.gama[0]} vetores. ✓
      </p>
    {/if}
  </div>

  <!-- ========== movimentos e espectros ========== -->
  {#if movimentos}
    <section class="espectros" aria-labelledby={`${uid}-mov`}>
      <h4 id={`${uid}-mov`}>{ex.base === 'todos-os-movimentos' ? 'Translação, rotação e vibração' : 'Todos são estiramentos (vibrações)'}</h4>
      {#if ex.base === 'todos-os-movimentos'}
        <div class="rolagem" role="region" tabindex="0" aria-label="Separação dos movimentos (role para o lado)">
          <table class="movimentos">
            <thead>
              <tr><th scope="col">todos</th><th scope="col">translação (x, y, z)</th><th scope="col">rotação (R<sub>x</sub>, R<sub>y</sub>, R<sub>z</sub>)</th><th scope="col">vibração (o resto)</th></tr>
            </thead>
            <tbody>
              {#each partes.filter((x) => x.n > 0) as x}
                {@const k = partes.indexOf(x)}
                <tr>
                  <td class="mono">{x.n > 1 ? x.n : ''}<Simbolo texto={x.irrep} /></td>
                  <td class="mono">{#if movimentos.translacao[k].n}{movimentos.translacao[k].n > 1 ? movimentos.translacao[k].n : ''}<Simbolo texto={x.irrep} />{:else}–{/if}</td>
                  <td class="mono">{#if movimentos.rotacao[k].n}{movimentos.rotacao[k].n > 1 ? movimentos.rotacao[k].n : ''}<Simbolo texto={x.irrep} />{:else}–{/if}</td>
                  <td class="mono">{#if movimentos.vibracao[k].n}{movimentos.vibracao[k].n > 1 ? movimentos.vibracao[k].n : ''}<Simbolo texto={x.irrep} />{:else}–{/if}</td>
                </tr>
              {/each}
            </tbody>
          </table>
        </div>
      {/if}

      <p class="instrucao">Marque as vibrações que você espera ver no infravermelho (IV) e no Raman; depois confira.</p>
      <ul class="vibracoes">
        {#each vibracoes as v}
          {@const a = atividade(t, v.irrep)}
          <li class="vib">
            <span class="mono nome-vib">{v.n > 1 ? v.n : ''}<Simbolo texto={v.irrep} /></span>
            <button type="button" class="opcao" aria-pressed={!!marcasIV[v.irrep]} disabled={conferido} onclick={() => (marcasIV[v.irrep] = !marcasIV[v.irrep])}>
              IV {marcasIV[v.irrep] ? 'sim' : 'não'}
            </button>
            <button type="button" class="opcao" aria-pressed={!!marcasRaman[v.irrep]} disabled={conferido} onclick={() => (marcasRaman[v.irrep] = !marcasRaman[v.irrep])}>
              Raman {marcasRaman[v.irrep] ? 'sim' : 'não'}
            </button>
            {#if conferido}
              <span class="porque legenda">
                <span class={!!marcasIV[v.irrep] === a.iv ? 'certo' : 'errado'}>{!!marcasIV[v.irrep] === a.iv ? '✓' : '✗'} IV: {a.iv ? `ativa (tem ${a.funcoesIV.join(', ')})` : 'inativa (sem x, y nem z)'}</span>;
                <span class={!!marcasRaman[v.irrep] === a.raman ? 'certo' : 'errado'}>{!!marcasRaman[v.irrep] === a.raman ? '✓' : '✗'} Raman: {a.raman ? `ativa (tem ${a.funcoesRaman.join(', ')})` : 'inativa (sem função de 2º grau)'}</span>
              </span>
            {/if}
          </li>
        {/each}
      </ul>
      {#if !conferido}
        <button type="button" class="opcao" onclick={() => (conferido = true)}>Conferir</button>
      {:else}
        <p aria-live="polite">
          Bandas esperadas: <strong>{bandasIV}</strong> no IV e <strong>{bandasRaman}</strong> no Raman (cada irredutível dá uma banda; um par E, uma só; se não se sobrepuserem).
          <button type="button" class="opcao" onclick={() => { conferido = false; marcasIV = {}; marcasRaman = {}; }}>Tentar de novo</button>
        </p>
      {/if}
    </section>
  {/if}

  <figcaption class="legenda">
    Γ e resposta: Miessler, Fischer e Tarr, Química Inorgânica, 5ª ed., {paginaDaFonte} Fórmula de redução: p. 102–103. Regras de
    atividade: IV, p. 107; Raman, p. 110. Tabela: Apêndice C (src/data/simetria.json).
  </figcaption>
</figure>

<style>
  .reducao {
    display: grid;
    gap: var(--espaco-3);
    margin: 0;
    min-width: 0;
  }
  .topo {
    display: grid;
    gap: var(--espaco-2);
  }
  h3,
  h4 {
    margin: 0;
  }
  h4 {
    font-size: var(--tamanho-corpo);
  }
  .linha-botoes {
    display: flex;
    flex-wrap: wrap;
    gap: var(--espaco-2);
  }
  .base,
  .instrucao {
    margin: 0;
  }
  .opcao {
    min-height: var(--altura-toque);
    min-width: var(--altura-toque);
    padding: var(--espaco-1) var(--espaco-3);
    border: var(--borda-fina) solid var(--borda);
    border-radius: var(--raio-pilula);
    background: var(--superficie);
    color: var(--texto);
    font: inherit;
    font-size: var(--tamanho-rotulo);
    font-weight: 600;
    cursor: pointer;
  }
  .opcao[aria-pressed='true'] {
    background: var(--destaque-suave);
    color: var(--destaque-texto);
    border-color: var(--destaque-texto);
  }
  .opcao:disabled {
    cursor: default;
  }
  .palpite {
    font-size: var(--tamanho-corpo);
  }
  .rolagem {
    max-width: 100%;
    overflow-x: auto;
  }
  table {
    border-collapse: collapse;
  }
  th,
  td {
    min-width: 3rem;
    padding: var(--espaco-1) var(--espaco-2);
    border-bottom: var(--borda-fina) solid var(--borda);
    text-align: center;
    white-space: nowrap;
  }
  thead th {
    font-size: var(--tamanho-rotulo);
  }
  .canto {
    text-align: left;
  }
  .cab-n {
    font-size: var(--tamanho-legenda);
    color: var(--texto-secundario);
    font-weight: 600;
  }
  td.n {
    font-weight: 700;
  }
  td.neg,
  .igual.neg {
    color: var(--elementos);
  }
  tr.escolhida {
    background: var(--destaque-suave);
  }
  tr.gama th,
  tr.gama td {
    border-top: 2px solid var(--texto);
    font-weight: 700;
  }
  /* a coluna da vez: contorno (não só cor) */
  .atual {
    outline: 2px solid var(--destaque-texto);
    outline-offset: -2px;
  }
  td.somada {
    text-decoration: underline;
    text-decoration-color: var(--destaque-texto);
    text-underline-offset: 3px;
  }
  .nome-linha {
    display: inline-flex;
    align-items: center;
    gap: 2px;
    min-height: var(--altura-toque);
    min-width: var(--altura-toque);
    padding: 0 var(--espaco-2);
    border: var(--borda-fina) solid var(--borda);
    border-radius: var(--raio-sm);
    background: var(--superficie);
    color: var(--texto);
    font: inherit;
    font-weight: 700;
    cursor: pointer;
  }
  .nome-linha[aria-pressed='true'] {
    border-color: var(--destaque-texto);
    color: var(--destaque-texto);
  }
  .seta {
    display: inline-block;
    width: 0.8em;
  }
  .conta {
    display: grid;
    gap: var(--espaco-2);
    padding: var(--espaco-3);
    border: var(--borda-fina) solid var(--borda);
    border-radius: var(--raio-md);
  }
  .parcelas {
    display: grid;
    gap: var(--espaco-1);
    margin: 0;
    padding: 0;
    list-style: none;
    min-height: 1rem;
  }
  .parcelas li {
    display: grid;
    grid-template-columns: 4.5rem auto auto;
    justify-content: start;
    gap: var(--espaco-2);
    font-size: var(--tamanho-rotulo);
  }
  .igual {
    font-weight: 700;
  }
  .controles {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: var(--espaco-2);
  }
  .soma {
    font-weight: 700;
  }
  .resultado {
    display: grid;
    gap: var(--espaco-2);
    justify-items: start;
  }
  .resultado p,
  .erro-ensina {
    margin: 0;
  }
  .erro-ensina {
    padding: var(--espaco-2) var(--espaco-3);
    border-left: 3px solid var(--aviso);
    background: var(--aviso-suave);
    border-radius: var(--raio-sm);
  }
  .certo {
    color: var(--destaque-texto);
    font-weight: 600;
  }
  .errado {
    color: var(--erro);
    font-weight: 600;
  }
  .soma-final {
    display: grid;
    gap: var(--espaco-2);
    justify-items: start;
  }
  .soma-final p {
    margin: 0;
  }
  .parte {
    min-height: var(--altura-toque);
    min-width: var(--altura-toque);
    padding: 0 var(--espaco-2);
    border: var(--borda-fina) dashed var(--borda);
    border-radius: var(--raio-sm);
    background: var(--superficie);
    color: var(--texto);
    font: inherit;
    font-weight: 700;
    cursor: pointer;
  }
  .parte[aria-pressed='true'] {
    border-style: solid;
    border-color: var(--destaque-texto);
  }
  .espectros {
    display: grid;
    gap: var(--espaco-2);
    justify-items: start;
  }
  .movimentos th {
    font-size: var(--tamanho-legenda);
    font-weight: 600;
  }
  .vibracoes {
    display: grid;
    gap: var(--espaco-2);
    margin: 0;
    padding: 0;
    list-style: none;
  }
  .vib {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: var(--espaco-2);
  }
  .nome-vib {
    min-width: 3rem;
    font-weight: 700;
  }
  .porque {
    flex-basis: 100%;
  }
  figcaption {
    margin: 0;
  }
  @media (max-width: 600px) {
    th,
    td {
      min-width: 2.5rem;
      padding-inline: var(--espaco-1);
    }
  }
  .opcao:focus-visible,
  .nome-linha:focus-visible,
  .parte:focus-visible,
  .rolagem:focus-visible {
    outline: var(--contorno-foco) solid var(--destaque);
    outline-offset: 2px;
  }
</style>

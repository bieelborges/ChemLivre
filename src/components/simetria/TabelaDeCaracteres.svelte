<script lang="ts">
  // ============================================================
  // TabelaDeCaracteres.svelte — a tabela de caracteres VIVA (cenas 11, 11b e 12 do módulo 3; reaproveitável nos módulos 4, 10, 11).
  // Linhas = representações irredutíveis; colunas = classes de operações. Cada número é um marcador:
  //   - COR divergente: + azul, 0 cinza, − laranja (mais forte quanto maior o módulo);
  //   - TAMANHO ∝ |χ| (grande para 2, 3, 5; pontinho para 0);
  //   - VALOR escrito no marcador. Legenda em espectro com os valores do grupo.
  // Tocar numa célula abre um cartão COLADO a ela com o porquê: a operação REAL da molécula do grupo (achada pelo modelo)
  // aplicada ao vetor x, y ou z da linha (antes tracejado, depois cheio). Tocar numa função (x, Rz, x²−y²) explica a função.
  // Modo "ortogonalidade": escolha duas linhas; os produtos coluna a coluna aparecem como barras e a soma dá 0 (ou h).
  // Teclado: setas entre as células; Enter abre; Esc fecha. Dados: src/data/simetria.json (Miessler, Apêndice C, p. 625–634).
  // ============================================================
  import '../estrutura-atomica/escala.css';
  import { celulasDeEscala, variaveisDaEscala } from '../../lib/estrutura-atomica';
  import { TABELAS, tabelaDe } from '../../lib/simetria';
  import {
    caractereDaFuncao,
    caractereDaQuadratica,
    colunasVivas,
    faixaDosCaracteres,
    funcoesLineares,
    funcoesQuadraticas,
    imagemDoVetor,
    produtoDeLinhas,
    textoDoSimbolo,
    type FuncaoLinear,
  } from '../../lib/simetria-visual';
  import CartaoItem from '../visuais/CartaoItem.svelte';
  import Simbolo from './Simbolo.svelte';
  import VetorTransformado from './VetorTransformado.svelte';

  interface Props {
    /** grupo inicial (ex.: "C2v") */
    grupo?: string;
    /** grupos oferecidos para trocar (padrão: os 19 do JSON; os primeiros aparecem em destaque) */
    grupos?: string[];
    /** "ler" (padrão) ou "ortogonalidade" */
    modo?: 'ler' | 'ortogonalidade';
    /** descrição em texto da figura (obrigatória, para leitor de tela) */
    descricao: string;
    /** contexto curto que distingue esta tabela de outra igual na mesma página (nome acessível único) */
    contexto?: string;
  }
  let { grupo: inicial = 'C2v', grupos, modo: modoInicial = 'ler', descricao, contexto }: Props = $props();
  const uid = $props.id();

  // svelte-ignore state_referenced_locally
  // padrão: os grupos pequenos primeiro (C2v da água, C3v da amônia), depois os demais na ordem do JSON
  const PADRAO = ['C2v', 'C3v', 'Td', 'Oh'];
  // svelte-ignore state_referenced_locally
  const oferecidos = (grupos ?? [...PADRAO, ...TABELAS.map((t) => t.grupo).filter((g) => !PADRAO.includes(g))]).filter((g) => tabelaDe(g));
  // svelte-ignore state_referenced_locally
  let grupo = $state(tabelaDe(inicial) ? inicial : 'C2v');
  // svelte-ignore state_referenced_locally
  let modo = $state(modoInicial);
  let todos = $state(false);
  const PRIMEIROS = 4;

  const t = $derived(tabelaDe(grupo)!);
  // operações REAIS da molécula do grupo em cada coluna (null nos grupos infinitos; se algo não casar, a tabela segue sem o "porquê")
  const colunas = $derived.by(() => {
    try {
      return colunasVivas(grupo);
    } catch {
      return null;
    }
  });
  const finito = $derived(t.ordem !== null);
  const pagina = $derived(t.fonte.match(/p\. \d+/)?.[0] ?? '');

  // ---------- números → cor e tamanho ----------
  const fmt = (v: number | string) =>
    typeof v === 'number' ? (Number.isInteger(v) ? String(v) : v.toFixed(3).replace(/0+$/, '')).replace('.', ',').replace('-', '−') : v;
  const numeros = $derived(t.irreps.flatMap((r) => r.caracteres.map((c) => (typeof c === 'number' ? c : null))));
  const celulas = $derived(celulasDeEscala(numeros, 'divergente', { centro: 0 }));
  const celula = (i: number, c: number) => celulas[i * t.operacoes.length + c];
  /** raio do marcador (px): pontinho para 0; cresce com |χ| (expoente 0,8 para o 5 do Ih não engolir a tabela) */
  const raio = (v: number | string) => (typeof v !== 'number' ? 0 : Math.abs(v) < 1e-9 ? 4 : 6 + 6 * Math.pow(Math.abs(v), 0.8));
  const faixa = $derived(faixaDosCaracteres(t));
  const alcance = $derived(Math.max(Math.abs(faixa.min), Math.abs(faixa.max)) || 1);
  const marcasLegenda = $derived.by(() => {
    const m: number[] = [];
    for (let v = Math.ceil(faixa.min); v <= Math.floor(faixa.max); v++) m.push(v);
    return m;
  });
  const coresLegenda = $derived(celulasDeEscala([-alcance, -alcance * 0.62, -alcance * 0.3, 0, alcance * 0.3, alcance * 0.62, alcance], 'divergente', { centro: 0 }));

  // ---------- teclado: setas entre as células ----------
  let foco = $state<[number, number]>([0, 0]);
  const celulasDom: Record<string, HTMLButtonElement> = $state({});
  function tecla(e: KeyboardEvent, i: number, c: number) {
    const d: Record<string, [number, number]> = { ArrowUp: [-1, 0], ArrowDown: [1, 0], ArrowLeft: [0, -1], ArrowRight: [0, 1] };
    if (!(e.key in d)) return;
    e.preventDefault();
    const ni = Math.min(t.irreps.length - 1, Math.max(0, i + d[e.key][0]));
    const nc = Math.min(t.operacoes.length - 1, Math.max(0, c + d[e.key][1]));
    foco = [ni, nc];
    celulasDom[`${ni}-${nc}`]?.focus();
  }

  // ---------- cartão colado: célula ou função ----------
  let cartao: CartaoItem | undefined = $state();
  let aberto = $state<{ tipo: 'celula'; i: number; c: number } | { tipo: 'funcao'; i: number; f: string } | null>(null);
  function abrirCelula(i: number, c: number, el: HTMLElement) {
    if (modo === 'ortogonalidade') return escolherLinha(i);
    aberto = { tipo: 'celula', i, c };
    cartao?.abrir(el);
  }
  function abrirFuncao(i: number, f: string, el: HTMLElement) {
    aberto = { tipo: 'funcao', i, f };
    cartao?.abrir(el);
  }
  /** A melhor função para explicar a linha: um vetor solto (x, y, z), depois um giro, depois um par. */
  function funcaoDaLinha(i: number): FuncaoLinear | null {
    const fs = funcoesLineares(t.irreps[i].funcoes);
    return fs.find((f) => f.componentes.length === 1 && !f.giro) ?? fs.find((f) => f.componentes.length === 1) ?? fs[0] ?? null;
  }
  const comp = (v: number) => fmt(Math.round(v * 1000) / 1000);
  function frase(f: FuncaoLinear, i: number, c: number): string {
    const o = colunas![c].operacoes[0];
    const partes = f.componentes.map((k) => {
      const d = imagemDoVetor(o.matriz, k, f.giro);
      const nome = f.giro ? `R${k}` : k;
      const termos = (['x', 'y', 'z'] as const)
        .map((e, j) => ({ e, v: d[j] }))
        .filter((x) => Math.abs(x.v) > 1e-3)
        .map((x) => `${Math.abs(Math.abs(x.v) - 1) < 1e-3 ? (x.v < 0 ? '−' : '') : comp(x.v)}${f.giro ? 'R' : ''}${x.e}`);
      return `${nome} → ${termos.join(' + ').replace(/\+ −/g, '− ')}`;
    });
    const chi = caractereDaFuncao(o.matriz, f);
    return `${partes.join('; ')}. Caractere = ${f.componentes.length > 1 ? 'soma do que cada um mantém na própria direção = ' : ''}${fmt(Math.round(chi * 1000) / 1000)}.`;
  }

  // ---------- ortogonalidade ----------
  let linhaA = $state(0);
  let linhaB = $state(1);
  let proxima = $state<'A' | 'B'>('A');
  $effect(() => {
    void grupo;
    linhaA = 0;
    linhaB = Math.min(1, t.irreps.length - 1);
    proxima = 'A';
    aberto = null;
    foco = [0, 0];
  });
  /** O que sobra da coluna de funções depois dos botões (pares de 2º grau, como (x²−y², xy)), para não repetir. */
  function restoDasFuncoes(funcoes: string | undefined, chips: string[]): string {
    if (!funcoes) return '';
    const itens: string[] = [];
    let nivel = 0;
    let atual = '';
    for (const ch of funcoes) {
      if (ch === '(') nivel++;
      if (ch === ')') nivel--;
      if ((ch === ',' || ch === ';') && nivel === 0) {
        itens.push(atual.trim());
        atual = '';
      } else atual += ch;
    }
    itens.push(atual.trim());
    return itens.filter((x) => x && !chips.includes(x)).join(', ');
  }
  // trocar de grupo: fecha o cartão antes (as linhas do grupo novo são outras)
  function trocarGrupo(g: string) {
    cartao?.fechar();
    aberto = null;
    grupo = g;
  }
  function escolherLinha(i: number) {
    if (proxima === 'A') linhaA = i;
    else linhaB = i;
    proxima = proxima === 'A' ? 'B' : 'A';
  }
  const produto = $derived(finito ? produtoDeLinhas(t, linhaA, linhaB) : null);
  const maxParcela = $derived(produto ? Math.max(1, ...produto.parcelas.map(Math.abs)) : 1);
  const somaPos = $derived(produto ? produto.parcelas.filter((p) => p > 0).reduce((s, p) => s + p, 0) : 0);
  const somaNeg = $derived(produto ? -produto.parcelas.filter((p) => p < 0).reduce((s, p) => s + p, 0) : 0);
  const somaMax = $derived(Math.max(somaPos, somaNeg, 1));
</script>

<figure class="tabela-viva escala-viva cartao" data-area="estrutura" style={variaveisDaEscala()} aria-labelledby={`${uid}-titulo`}>
  <p class="so-leitor">{descricao}</p>
  <header class="topo">
    <h3 id={`${uid}-titulo`}>Tabela de caracteres do <Simbolo texto={grupo} /></h3>
    <div class="linha-botoes" role="group" aria-label="Grupo de ponto">
      {#each todos ? oferecidos : oferecidos.slice(0, PRIMEIROS) as g}
        <button type="button" class="opcao mono" aria-pressed={g === grupo} onclick={() => trocarGrupo(g)}><Simbolo texto={g} /></button>
      {/each}
      {#if oferecidos.length > PRIMEIROS}
        <button type="button" class="opcao" aria-expanded={todos} onclick={() => (todos = !todos)}>{todos ? 'menos grupos' : `mais ${oferecidos.length - PRIMEIROS} grupos`}</button>
      {/if}
    </div>
    <div class="linha-botoes" role="group" aria-label="Modo">
      <button type="button" class="opcao" aria-pressed={modo === 'ler'} onclick={() => (modo = 'ler')}>Ler a tabela</button>
      <button type="button" class="opcao" aria-pressed={modo === 'ortogonalidade'} onclick={() => (modo = 'ortogonalidade')} disabled={!finito}>Ortogonalidade</button>
    </div>
  </header>

  <p class="legenda instrucao">
    {#if modo === 'ler'}
      Toque num número para ver <strong>por que</strong> ele vale isso: a operação aplicada ao vetor da linha. Toque numa função (x, R<sub>z</sub>…) para ver o que ela representa.
    {:else}
      Toque em duas linhas (ou nos nomes, à esquerda). Multiplique coluna a coluna, pese pelo número de operações da classe e some.
    {/if}
  </p>

  <div class="rolagem" role="region" tabindex="0" aria-label={`Tabela de caracteres do grupo ${grupo}${contexto ? `, ${contexto}` : ''} (role para o lado)`}>
    <table>
      <thead>
        <tr>
          <th scope="col" class="canto"><Simbolo texto={grupo} /></th>
          {#each t.operacoes as op}<th scope="col" class="mono"><Simbolo texto={op} /></th>{/each}
          <th scope="col" class="funcoes-cab">funções</th>
        </tr>
      </thead>
      <tbody>
        {#each t.irreps as ir, i}
          {@const sel = modo === 'ortogonalidade' && (i === linhaA || i === linhaB)}
          {@const chips = [...funcoesLineares(ir.funcoes).map((f) => f.nome), ...funcoesQuadraticas(ir.funcoes)]}
          {@const resto = restoDasFuncoes(ir.funcoes, chips)}
          <tr class:selecionada={sel} class:linha-a={modo === 'ortogonalidade' && i === linhaA} class:linha-b={modo === 'ortogonalidade' && i === linhaB}>
            <th scope="row" class="mono">
              {#if modo === 'ortogonalidade'}
                <button type="button" class="nome-linha" onclick={() => escolherLinha(i)} aria-pressed={sel}><Simbolo texto={ir.nome} /></button>
              {:else}
                <Simbolo texto={ir.nome} />
              {/if}
            </th>
            {#each ir.caracteres as v, c}
              {@const cel = celula(i, c)}
              {@const r = raio(v)}
              <td>
                <button
                  type="button"
                  class="celula"
                  class:texto={typeof v !== 'number'}
                  tabindex={foco[0] === i && foco[1] === c ? 0 : -1}
                  bind:this={celulasDom[`${i}-${c}`]}
                  onfocus={() => (foco = [i, c])}
                  onkeydown={(e) => tecla(e, i, c)}
                  onclick={(e) => abrirCelula(i, c, e.currentTarget)}
                  aria-haspopup={modo === 'ler' ? 'dialog' : undefined}
                  aria-label={`${textoDoSimbolo(ir.nome)} sob ${textoDoSimbolo(t.operacoes[c])}: ${fmt(v)}`}
                >
                  {#if typeof v === 'number'}
                    <!-- inteiro com marcador grande: o número vai dentro; 0 e decimais (Ih): embaixo do marcador -->
                    {@const dentro = r >= 12 && Number.isInteger(v)}
                    <span class="marcador" style={`--r: ${r}px; background: ${cel.fundo}; color: ${cel.texto};`}>{dentro ? fmt(v) : ''}</span>
                    {#if !dentro}<span class="valor-fora">{fmt(Math.round(v * 100) / 100)}</span>{/if}
                  {:else}
                    <span class="mono">{v}</span>
                  {/if}
                </button>
              </td>
            {/each}
            <td class="funcoes">
              {#each chips as f}
                <button type="button" class="funcao mono" aria-haspopup="dialog" onclick={(e) => abrirFuncao(i, f, e.currentTarget)}>{f}</button>
              {/each}
              {#if resto}<span class="legenda resto">{resto}</span>{/if}
            </td>
          </tr>
        {/each}
      </tbody>
    </table>
  </div>

  <!-- legendas: cor divergente em espectro + tamanho -->
  <div class="legendas">
    <div class="espectro" role="img" aria-label={`Cor: caractere de −${alcance} (laranja) a 0 (cinza) a +${alcance} (azul)`}>
      <div class="barra" aria-hidden="true">{#each coresLegenda as k}<span style={`background: ${k.fundo}`}></span>{/each}</div>
      <div class="marcas" aria-hidden="true">
        {#each marcasLegenda as v}<span style={`left: ${((v / alcance + 1) / 2) * 100}%`}>{fmt(v)}</span>{/each}
      </div>
    </div>
    <div class="tamanhos" role="img" aria-label="Tamanho do marcador proporcional ao módulo do caractere">
      {#each [0, 1, 2, 3] as v}<span class="marcador amostra" style={`--r: ${raio(v)}px`}></span><span class="legenda">|χ| = {v}</span>{/each}
    </div>
  </div>

  {#if modo === 'ortogonalidade' && produto}
    <!-- ORTOGONALIDADE: produtos coluna a coluna e a soma -->
    <div class="orto" aria-live="polite">
      <p class="conta">
        <span class="chip-a"><Simbolo texto={t.irreps[linhaA].nome} /></span> × <span class="chip-b"><Simbolo texto={t.irreps[linhaB].nome} /></span>:
        soma = <strong class="mono">{fmt(Math.round(produto.soma * 1000) / 1000)}</strong>
        {#if linhaA === linhaB}<span class="legenda">(mesma linha: soma = h = {t.ordem})</span>{:else}<span class="legenda">(linhas diferentes: soma 0, são ortogonais)</span>{/if}
      </p>
      <div class="barras" role="img" aria-label={`Produtos por coluna: ${produto.parcelas.map((p, c) => `${textoDoSimbolo(t.operacoes[c])} ${fmt(Math.round(p * 1000) / 1000)}`).join(', ')}`}>
        {#each produto.parcelas as p, c}
          <div class="barra-col">
            <div class="meio">
              <span class="barra-v" class:neg={p < 0} style={`--h: ${(Math.abs(p) / maxParcela) * 100}%`}></span>
            </div>
            <span class="mono val">{fmt(Math.round(p * 1000) / 1000)}</span>
            <span class="legenda op"><Simbolo texto={t.operacoes[c]} /></span>
          </div>
        {/each}
      </div>
      <div class="balanca" aria-hidden="true">
        <div><span class="legenda">positivos</span><span class="trilho"><span class="pos" style={`width: ${(somaPos / somaMax) * 100}%`}></span></span><span class="mono">{fmt(Math.round(somaPos * 1000) / 1000)}</span></div>
        <div><span class="legenda">negativos</span><span class="trilho"><span class="neg" style={`width: ${(somaNeg / somaMax) * 100}%`}></span></span><span class="mono">{fmt(Math.round(somaNeg * 1000) / 1000)}</span></div>
      </div>
    </div>
  {:else if modo === 'ortogonalidade'}
    <p class="legenda">Grupo de ordem infinita: a conta não fecha (o livro lista só algumas linhas).</p>
  {/if}

  <CartaoItem bind:this={cartao} rotulo="Por que este valor">
    {#if aberto && aberto.tipo === 'celula' && t.irreps[aberto.i]}
      {@const ir = t.irreps[aberto.i]}
      {@const v = ir.caracteres[aberto.c]}
      {@const f = funcaoDaLinha(aberto.i)}
      {@const col = colunas?.[aberto.c]}
      <p class="ficha-titulo mono"><Simbolo texto={ir.nome} /> × <Simbolo texto={t.operacoes[aberto.c]} /> → χ = <strong>{fmt(v)}</strong></p>
      {#if col && f}
        {@const o = col.operacoes[0]}
        <VetorTransformado matriz={o.matriz} op={o.op} componentes={f.componentes} giro={f.giro} descricao={frase(f, aberto.i, aberto.c)} />
        <p>{frase(f, aberto.i, aberto.c)}</p>
        {#if f.giro}<p class="legenda">Giro (R): vetor "axial", troca de sinal nas operações impróprias (σ, i, Sₙ).</p>{/if}
        <p class="legenda">Tracejado = antes; cheio = depois. Azul: igual (+1); laranja: invertido (−1); roxo: virou outra direção.</p>
      {:else if col && ir.caracteres[0] === 1 && funcoesQuadraticas(ir.funcoes).length}
        {@const q = funcoesQuadraticas(ir.funcoes)[0]}
        {@const chi = caractereDaQuadratica(col.operacoes[0].matriz, q)}
        {#if Math.abs(chi - (v as number)) < 1e-3}
          <p>A função <span class="mono">{q}</span> desta linha vira {chi > 0 ? 'ela mesma' : `−(${q})`}: χ = {fmt(Math.round(chi))}.</p>
        {:else}
          <p>Linha sem x, y ou z; o valor vem da tabela do livro.</p>
        {/if}
      {:else if !finito}
        <p>Grupo de ordem infinita: o livro lista só as primeiras linhas; φ é o ângulo do giro.</p>
      {:else}
        <p>Linha sem x, y nem z para desenhar; o valor vem da tabela do livro.</p>
      {/if}
      {#if col}<p class="legenda">Classe com {col.tamanho} operaç{col.tamanho > 1 ? 'ões' : 'ão'}; desenhada: uma delas, achada na molécula do grupo.</p>{/if}
      <p class="legenda">Fonte: Miessler, Fischer e Tarr, 5ª ed., Apêndice C, {pagina}.</p>
    {:else if aberto && aberto.tipo === 'funcao' && t.irreps[aberto.i]}
      {@const ir = t.irreps[aberto.i]}
      <p class="ficha-titulo mono">{aberto.f} → <Simbolo texto={ir.nome} /></p>
      {#if /^\(?R/.test(aberto.f)}
        <p>Giro em torno do eixo {aberto.f.replace(/[()R ,]/g, '')}: se a molécula girasse assim, o movimento teria a simetria de <Simbolo texto={ir.nome} />.</p>
      {:else if /²|[xyz]{2}/.test(aberto.f)}
        <p>Função de 2º grau: um orbital d (ou combinação) com esta forma tem a simetria de <Simbolo texto={ir.nome} />.</p>
      {:else}
        <p>O vetor {aberto.f} (e o orbital p na mesma direção) tem a simetria de <Simbolo texto={ir.nome} />: sob cada operação, ele muda como os números desta linha.</p>
      {/if}
      <p class="legenda">Isso prepara os orbitais moleculares (módulo 4) e o desdobramento dos orbitais d (módulo 10). Fonte: Miessler, p. 98.</p>
    {/if}
  </CartaoItem>

  <figcaption class="legenda">
    Caracteres: Miessler, Fischer e Tarr, Química Inorgânica, 5ª ed., Apêndice C, {pagina} (conferidos por ortogonalidade).
    O "porquê" de cada número é calculado com as operações achadas na molécula do grupo (src/data/simetria.json).
    {#if t.nota}{t.nota}{/if}
  </figcaption>
</figure>

<style>
  .tabela-viva {
    display: grid;
    gap: var(--espaco-3);
    margin: 0;
    min-width: 0;
  }
  .topo {
    display: grid;
    gap: var(--espaco-2);
  }
  .topo h3 {
    margin: 0;
  }
  .linha-botoes {
    display: flex;
    flex-wrap: wrap;
    gap: var(--espaco-2);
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
    opacity: 0.5;
    cursor: not-allowed;
  }
  .instrucao {
    margin: 0;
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
    padding: 2px var(--espaco-1);
    border-bottom: var(--borda-fina) solid var(--borda);
    text-align: center;
    white-space: nowrap;
  }
  thead th {
    font-size: var(--tamanho-rotulo);
    color: var(--texto);
    padding-bottom: var(--espaco-1);
  }
  th[scope='row'] {
    text-align: left;
    font-weight: 700;
  }
  .canto {
    text-align: left;
  }
  tr.linha-a {
    background: color-mix(in srgb, var(--destaque-texto) 12%, transparent);
  }
  tr.linha-b {
    background: color-mix(in srgb, var(--elementos) 12%, transparent);
  }
  .celula {
    position: relative;
    display: inline-flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    gap: 2px;
    width: 64px;
    height: 64px;
    padding: 0;
    border: 0;
    border-radius: var(--raio-sm);
    background: none;
    color: var(--texto);
    font: inherit;
    cursor: pointer;
  }
  .celula.texto {
    width: auto;
    min-width: 64px;
    padding-inline: var(--espaco-1);
    font-size: var(--tamanho-legenda);
  }
  .celula:hover {
    background: var(--fundo);
  }
  .celula:focus-visible {
    outline: var(--contorno-foco) solid var(--destaque);
    outline-offset: -2px;
  }
  .marcador {
    --escala-r: 2;
    display: grid;
    place-items: center;
    width: calc(var(--r) * var(--escala-r));
    height: calc(var(--r) * var(--escala-r));
    line-height: 1;
    border: 1.5px solid var(--texto);
    border-radius: 50%;
    font-family: var(--fonte-mono);
    font-weight: 700;
    font-size: var(--tamanho-rotulo);
  }
  .marcador.amostra {
    width: calc(var(--r) * 1.4);
    height: calc(var(--r) * 1.4);
    background: var(--fundo);
  }
  .valor-fora {
    font-family: var(--fonte-mono);
    font-size: var(--tamanho-legenda);
    color: var(--texto-secundario);
  }
  .funcoes {
    text-align: left;
    white-space: normal;
    min-width: 9rem;
  }
  .funcoes-cab {
    text-align: left;
  }
  .funcao {
    min-height: 32px;
    margin: 2px;
    padding: 0 var(--espaco-2);
    border: var(--borda-fina) solid var(--destaque-texto);
    border-radius: var(--raio-pilula);
    background: var(--superficie);
    color: var(--destaque-texto);
    font-size: var(--tamanho-legenda);
    cursor: pointer;
    min-width: 44px;
    min-height: 44px;
  }
  .funcao:hover,
  .funcao:focus-visible {
    background: var(--destaque-suave);
  }
  .resto {
    display: block;
  }
  .nome-linha {
    min-height: var(--altura-toque);
    padding: 0 var(--espaco-2);
    border: var(--borda-fina) solid var(--borda);
    border-radius: var(--raio-sm);
    background: var(--superficie);
    color: var(--texto);
    font: inherit;
    font-weight: 700;
    cursor: pointer;
    min-width: 44px;
  }
  .legendas {
    display: flex;
    flex-wrap: wrap;
    gap: var(--espaco-3) var(--espaco-5);
    align-items: center;
  }
  .espectro {
    display: grid;
    gap: var(--espaco-1);
    width: min(100%, 20rem);
  }
  .barra {
    display: flex;
    height: var(--espaco-3);
    border: var(--borda-fina) solid var(--borda);
    border-radius: var(--raio-pilula);
    overflow: hidden;
  }
  .barra span {
    flex: 1;
  }
  .marcas {
    position: relative;
    height: 1.25rem;
    font-family: var(--fonte-mono);
    font-size: var(--tamanho-legenda);
  }
  .marcas span {
    position: absolute;
    transform: translateX(-50%);
  }
  .tamanhos {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: var(--espaco-1) var(--espaco-2);
  }
  .orto {
    display: grid;
    gap: var(--espaco-2);
  }
  .conta {
    margin: 0;
  }
  .chip-a,
  .chip-b {
    padding: 0 var(--espaco-2);
    border-radius: var(--raio-pilula);
    font-family: var(--fonte-mono);
    font-weight: 700;
  }
  .chip-a {
    background: color-mix(in srgb, var(--destaque-texto) 18%, var(--superficie));
  }
  .chip-b {
    background: color-mix(in srgb, var(--elementos) 18%, var(--superficie));
  }
  .barras {
    display: flex;
    gap: var(--espaco-1);
    overflow-x: auto;
  }
  .barra-col {
    display: grid;
    justify-items: center;
    min-width: 3rem;
  }
  .meio {
    position: relative;
    width: 18px;
    height: 120px;
    border-bottom: 0;
  }
  .meio::after {
    content: '';
    position: absolute;
    left: -6px;
    right: -6px;
    top: 50%;
    border-top: 1.5px solid var(--texto);
  }
  .barra-v {
    position: absolute;
    left: 0;
    right: 0;
    bottom: 50%;
    height: calc(var(--h) / 2);
    background: var(--destaque-texto);
    border-radius: 3px 3px 0 0;
    transition: height 0.4s;
  }
  .barra-v.neg {
    top: 50%;
    bottom: auto;
    background: var(--elementos);
    border-radius: 0 0 3px 3px;
  }
  .val {
    font-size: var(--tamanho-legenda);
  }
  .balanca {
    display: grid;
    gap: var(--espaco-1);
    max-width: 28rem;
  }
  .balanca > div {
    display: grid;
    grid-template-columns: 5.5rem 1fr 3rem;
    align-items: center;
    gap: var(--espaco-2);
  }
  .trilho {
    height: 12px;
    border-radius: var(--raio-pilula);
    background: var(--fundo);
    overflow: hidden;
  }
  .trilho span {
    display: block;
    height: 100%;
    transition: width 0.4s;
  }
  .pos {
    background: var(--destaque-texto);
  }
  .neg {
    background: var(--elementos);
  }
  .ficha-titulo {
    margin: 0;
    font-size: var(--tamanho-corpo);
  }
  figcaption {
    margin: 0;
  }
  @media (max-width: 600px) {
    .celula {
      width: 48px;
      height: 48px;
    }
    .marcador {
      --escala-r: 1.6;
      font-size: var(--tamanho-legenda);
    }
  }
  @media (prefers-reduced-motion: reduce) {
    .barra-v,
    .trilho span {
      transition: none;
    }
  }
</style>

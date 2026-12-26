<script lang="ts">
  // ============================================================
  // MatrizReatividade.svelte — a ÂNCORA do módulo 8a: matriz elemento × reagente dos grupos 1 e 2.
  //
  // Como funciona ("prever antes de ver"):
  //   1. o aluno toca num cruzamento (ex.: Na × O₂);
  //   2. se o livro traz a reação, aparecem botões com produtos possíveis; ele escolhe um;
  //   3. só então aparecem a equação balanceada, o porquê (certo ou errado) e a fonte com página.
  // Célula sem dado nos livros: borda TRACEJADA e o motivo (nunca "não reage").
  // Equação generalizada (o livro escreve para um elemento e afirma para o grupo): selo "generalizada".
  // Equação dos óxidos (o livro dá só o produto, p. 256): selo "balanceada", para não parecer citada do livro.
  // Be + H⁺ fica fora (o livro diz que o Be é diferente, p. 260). Li e Be (2º período): linha com contorno.
  //
  // Toda a química vem do modelo (src/lib/blocos-s-e-p-a.ts); aqui só se desenha.
  // Teclado: Tab entra na matriz (um ponto de parada); setas andam pelas células; Enter/espaço escolhe.
  // Celular (largura < 720 px): vira lista "escolha o elemento → escolha o reagente".
  //
  // Props:
  //   descricao (obrigatório) frase para leitor de tela
  // ============================================================
  import { tick } from 'svelte';
  import CartaoItem from '../visuais/CartaoItem.svelte';
  import dados from '../../data/blocos-s-e-p-a.json';
  import {
    COLUNAS_DA_MATRIZ,
    LINHAS_DA_MATRIZ,
    anomaliaDo2oPeriodo,
    celulaDaMatriz,
    equacaoEmTexto,
    grupoDe,
    nomeDe,
    opcoesDePrevisao,
    produtoEmTexto,
    textoFonte,
    type IdReagente,
  } from '../../lib/blocos-s-e-p-a';

  interface Props {
    descricao: string;
  }
  let { descricao }: Props = $props();

  const ROTULO: Record<string, string> = { O2: 'O₂', H2O: 'H₂O', acidos: 'ácidos (H⁺)', NH3: 'NH₃ líquida', H2: 'H₂', N2: 'N₂', halogenios: 'X₂ (halog.)' };
  const NOME_REAGENTE: Record<string, string> = { O2: 'oxigênio', H2O: 'água', acidos: 'ácidos (H⁺)', NH3: 'amônia líquida', H2: 'hidrogênio', N2: 'nitrogênio', halogenios: 'halogênio (X₂)' };
  const SEGUNDO_PERIODO = ['Li', 'Be'];
  const linhas = [...LINHAS_DA_MATRIZ] as string[];
  const colunas = [...COLUNAS_DA_MATRIZ] as IdReagente[];

  // distância O–O dos íons de oxigênio (Miessler, Tab. 8.12, p. 287): ajuda a ver por que peróxido ≠ superóxido
  const ions = dados.ions_de_oxigenio.itens as { nome: string; formula: string; distancia_OO_pm: number; fonte: string }[];
  const distanciaOO = (nome: string) => ions.find((i) => i.nome === nome)?.distancia_OO_pm;

  // ---------- estado ----------
  let sel = $state<{ el: string; rg: IdReagente } | null>(null);
  /** palpites: "Na|O2" → id da opção escolhida (ou "ver" = só mostrar) */
  let palpites = $state<Record<string, string>>({});
  const chave = (el: string, rg: string) => `${el}|${rg}`;

  const celula = $derived(sel ? celulaDaMatriz(sel.el, sel.rg) : null);
  const opcoes = $derived(sel ? opcoesDePrevisao(sel.el, sel.rg) : []);
  const palpite = $derived(sel ? palpites[chave(sel.el, sel.rg)] : undefined);
  const revelado = $derived(celula !== null && (celula.estado === 'sem_dado_no_livro' || palpite !== undefined));
  const escolhida = $derived(opcoes.find((o) => o.id === palpite));

  function escolher(el: string, rg: IdReagente) {
    sel = { el, rg };
  }
  function prever(id: string) {
    if (!sel) return;
    palpites = { ...palpites, [chave(sel.el, sel.rg)]: id };
  }
  function recomecar() {
    if (!sel) return;
    const { [chave(sel.el, sel.rg)]: _, ...resto } = palpites;
    palpites = resto;
  }

  /** o motivo do JSON é escrito para os autores ("não afirmar..."); na tela vira uma frase para o aluno */
  const motivoNaTela = (m: string) =>
    m.replace(/;?\s*não afirmar ['"]não reage['"]\.?/i, '.').replace(/\.\.$/, '.').replace(/^o livro/, 'O livro');

  /** texto curto da célula depois de revelada: o primeiro produto (ex.: Na₂O₂, NaOH, Mg²⁺) */
  function curto(el: string, rg: IdReagente): string {
    const c = celulaDaMatriz(el, rg);
    return c?.produto ? produtoEmTexto(c.produto.split(' + ')[0]) : '';
  }
  function estadoDaCelula(el: string, rg: IdReagente): 'sem' | 'oculta' | 'vista' {
    const c = celulaDaMatriz(el, rg);
    if (!c || c.estado === 'sem_dado_no_livro') return 'sem';
    return palpites[chave(el, rg)] !== undefined ? 'vista' : 'oculta';
  }
  function rotuloDaCelula(el: string, rg: IdReagente): string {
    const c = celulaDaMatriz(el, rg);
    const base = `${nomeDe(el)} com ${NOME_REAGENTE[rg]}`;
    if (!c || c.estado === 'sem_dado_no_livro') return `${base}: sem dado nos livros`;
    const e = estadoDaCelula(el, rg);
    const selos = `${c.estado === 'generalizado_do_exemplo' ? ', generalizada do exemplo do livro' : ''}${c.balanceadaPorNos ? ', equação balanceada por nós a partir do produto do livro' : ''}`;
    return e === 'vista' ? `${base}: ${curto(el, rg)}${selos}` : `${base}: preveja o produto`;
  }

  // ---------- teclado: setas andam na grade (tabindex móvel) ----------
  let foco = $state({ l: 0, c: 0 }); // c = 0 é o cabeçalho da linha; 1..7 as colunas
  let raiz: HTMLElement | undefined = $state();
  async function mover(ev: KeyboardEvent) {
    let { l, c } = foco;
    if (ev.key === 'ArrowRight') c = Math.min(colunas.length, c + 1);
    else if (ev.key === 'ArrowLeft') c = Math.max(0, c - 1);
    else if (ev.key === 'ArrowDown') l = Math.min(linhas.length - 1, l + 1);
    else if (ev.key === 'ArrowUp') l = Math.max(0, l - 1);
    else if (ev.key === 'Home') c = 0;
    else if (ev.key === 'End') c = colunas.length;
    else return;
    ev.preventDefault();
    foco = { l, c };
    await tick();
    (raiz?.querySelector(`[data-l="${l}"][data-c="${c}"]`) as HTMLElement | null)?.focus();
  }

  // ---------- cartão do elemento (anomalia do 2º período) ----------
  let cartao: CartaoItem | undefined = $state();
  let fichaEl = $state('Li');
  const fichaAnomalias = $derived(anomaliaDo2oPeriodo(fichaEl));
  function abrirFicha(el: string, alvo: HTMLElement) {
    fichaEl = el;
    cartao?.abrir(alvo);
  }

  // ---------- largura ----------
  let largura = $state(0);
  const lista = $derived(largura > 0 && largura < 720);
  const lado = $derived(largura >= 960);
</script>

<section class="matriz cartao" data-area="elementos" aria-label={descricao} bind:clientWidth={largura}>
  <div class="corpo" class:lado>
    {#if lista}
      <!-- ===== celular: escolha o elemento → escolha o reagente ===== -->
      <div class="passos">
        <p class="passo">1. Escolha o elemento</p>
        <div class="botoes elementos" role="group" aria-label="Elemento">
          {#each linhas as el (el)}
            <button
              type="button"
              class="botao-el"
              class:periodo2={SEGUNDO_PERIODO.includes(el)}
              aria-pressed={sel?.el === el}
              aria-label={`${el}, ${nomeDe(el)}, grupo ${grupoDe(el)}${SEGUNDO_PERIODO.includes(el) ? ', 2º período' : ''}`}
              onclick={() => (sel = { el, rg: sel?.rg ?? 'O2' })}>{el}</button
            >
          {/each}
        </div>
        <p class="passo">2. Escolha o reagente</p>
        <div class="botoes reagentes" role="group" aria-label="Reagente">
          {#each colunas as rg (rg)}
            {@const e = sel ? estadoDaCelula(sel.el, rg) : 'oculta'}
            <button
              type="button"
              class="botao-rg"
              class:sem={e === 'sem'}
              aria-pressed={sel?.rg === rg}
              disabled={!sel}
              onclick={() => sel && escolher(sel.el, rg)}
            >
              <span>{ROTULO[rg]}</span>
              <span class="mini">{e === 'sem' ? 'sem dado' : e === 'vista' && sel ? curto(sel.el, rg) : 'prever'}</span>
            </button>
          {/each}
        </div>
      </div>
    {:else}
      <!-- ===== tela larga: a matriz ===== -->
      <div class="rolagem">
        <div class="grade" role="group" aria-label="Matriz: setas andam pelas células, Enter escolhe" bind:this={raiz}>
          <span class="canto" aria-hidden="true"></span>
          {#each colunas as rg (rg)}
            <span class="cab-col" aria-hidden="true">{ROTULO[rg]}</span>
          {/each}
          {#each linhas as el, l (el)}
            {#if el === 'Be'}
              <span class="separador" aria-hidden="true">grupo 2</span>
            {:else if l === 0}
              <span class="separador" aria-hidden="true">grupo 1</span>
            {/if}
            <button
              type="button"
              class="cab-lin"
              class:periodo2={SEGUNDO_PERIODO.includes(el)}
              data-l={l}
              data-c={0}
              tabindex={foco.l === l && foco.c === 0 ? 0 : -1}
              aria-label={`${el}${SEGUNDO_PERIODO.includes(el) ? ' 2º per.' : ''}: ${nomeDe(el)}${SEGUNDO_PERIODO.includes(el) ? ', anomalia do 2º período; abre a ficha' : '; abre a ficha'}`}
              onfocus={() => (foco = { l, c: 0 })}
              onclick={(ev) => {
                foco = { l, c: 0 };
                abrirFicha(el, ev.currentTarget);
              }}
              onkeydown={mover}
            >
              <span class="simbolo">{el}</span>
              {#if SEGUNDO_PERIODO.includes(el)}<span class="mini">2º per.</span>{/if}
            </button>
            {#each colunas as rg, k (rg)}
              {@const e = estadoDaCelula(el, rg)}
              {@const c = celulaDaMatriz(el, rg)}
              <button
                type="button"
                class="celula {e}"
                class:linha2={SEGUNDO_PERIODO.includes(el)}
                class:escolhida={sel?.el === el && sel?.rg === rg}
                data-l={l}
                data-c={k + 1}
                tabindex={foco.l === l && foco.c === k + 1 ? 0 : -1}
                aria-pressed={sel?.el === el && sel?.rg === rg}
                aria-label={rotuloDaCelula(el, rg)}
                onfocus={() => (foco = { l, c: k + 1 })}
                onclick={() => {
                  foco = { l, c: k + 1 };
                  escolher(el, rg);
                }}
                onkeydown={mover}
              >
                {#if e === 'sem'}
                  <span class="mini">sem dado</span>
                {:else if e === 'oculta'}
                  <span class="interrog">?</span>
                {:else}
                  <span class="produto">{curto(el, rg)}</span>
                  {#if c?.estado === 'generalizado_do_exemplo'}<span class="selo">generalizada</span>{/if}
                  {#if c?.balanceadaPorNos}<span class="selo">balanceada</span>{/if}
                {/if}
              </button>
            {/each}
          {/each}
        </div>
      </div>
    {/if}

    <!-- ===== painel: previsão e resposta (altura reservada: nada pula) ===== -->
    <div class="painel" aria-live="polite">
      {#if !sel || !celula}
        <p class="instrucao">Toque num cruzamento com <strong>?</strong> e preveja o produto antes de ver a equação.</p>
      {:else}
        <p class="titulo-painel"><strong>{nomeDe(sel.el)} + {NOME_REAGENTE[sel.rg]}</strong></p>
        {#if celula.estado === 'sem_dado_no_livro'}
          <div class="sem-dado">
            <p><strong>Sem equação nos livros do módulo.</strong> {motivoNaTela(celula.motivo ?? '')}</p>
            <p class="nota">Isso não quer dizer que não reage: o módulo só mostra o que a fonte traz.</p>
          </div>
        {:else if !revelado}
          <p class="instrucao">Preveja: qual é o produto{sel.rg === 'O2' ? ' principal' : ''}?</p>
          <div class="opcoes" role="group" aria-label="Seu palpite">
            {#each opcoes as o (o.id)}
              <button type="button" class="botao botao-area opcao" onclick={() => prever(o.id)}>{o.rotulo}</button>
            {/each}
            <button type="button" class="botao opcao neutra" onclick={() => prever('ver')}>Só mostrar</button>
          </div>
        {:else}
          <div class="resposta" class:errou={escolhida && !escolhida.correta}>
            {#if escolhida}
              <p class="resultado">{escolhida.correta ? 'Acertou.' : 'Não foi desta vez.'}</p>
              {#if !escolhida.correta}<p>{escolhida.porque}</p>{/if}
            {/if}
            {#if celula.especies}
              <p class="equacao">{equacaoEmTexto(celula.especies)}</p>
            {/if}
            {#if celula.estado === 'generalizado_do_exemplo'}
              <p class="selo-texto"><span class="selo">generalizada</span> O livro escreve esta equação para outro elemento do grupo e afirma o mesmo comportamento para os demais.</p>
            {/if}
            {#if celula.balanceadaPorNos}
              <p class="selo-texto"><span class="selo">balanceada</span> Equação balanceada por nós: o livro dá só o produto.</p>
            {/if}
            {#if sel.rg === 'O2' && celula.tipoOxido}
              <p class="nota">
                {celula.tipoOxido === 'óxido' ? 'Óxido: íon O²⁻.' : celula.tipoOxido === 'peróxido' ? `Peróxido: íon O₂²⁻, O–O de ${distanciaOO('peróxido')} pm.` : `Superóxido: íon O₂⁻, O–O de ${distanciaOO('superóxido')} pm.`}
                {celula.produtoMenor ? ` Produto menor: ${produtoEmTexto(celula.produtoMenor)}.` : ''}
                (O₂: {String(distanciaOO('dioxigênio')).replace('.', ',')} pm; Miessler, p. 287.)
              </p>
            {/if}
            {#if sel.rg === 'halogenios'}<p class="nota">X = F, Cl, Br ou I.</p>{/if}
            {#if celula.condicao}<p class="nota">Condição: {celula.condicao}.</p>{/if}
            {#if sel.rg === 'NH3'}<p class="nota">Antes, o metal se dissolve e a solução fica azul (elétrons solvatados); a amida se forma devagar (Miessler, p. 256).</p>{/if}
            <p class="fonte">{textoFonte(celula.fonte)}</p>
            <button type="button" class="botao opcao neutra" onclick={recomecar}>Prever de novo</button>
          </div>
        {/if}
      {/if}
    </div>
  </div>

  <p class="nota legenda-matriz">
    <span class="amostra tracejada" aria-hidden="true"></span> tracejado: sem dado nos livros ·
    <span class="amostra contorno" aria-hidden="true"></span> contorno: 2º período (Li, Be) ·
    <span class="selo">generalizada</span>: estendida do exemplo do livro ·
    <span class="selo">balanceada</span>: equação balanceada por nós a partir do produto do livro. O₂: no grupo 1, combustão no ar (Miessler, p. 256); no grupo 2, metal aquecido em O₂ (Housecroft, p. 279). X = F, Cl, Br ou I.
  </p>

  <CartaoItem bind:this={cartao} rotulo={`Ficha: ${nomeDe(fichaEl)}`} titulo={`${fichaEl}: ${nomeDe(fichaEl)} (grupo ${grupoDe(fichaEl)})`}>
    {#if fichaAnomalias.length}
      {#each fichaAnomalias as a (a.enunciado)}
        <p>{a.enunciado}{a.nota ? ` ${a.nota}` : ''}</p>
        <p class="fonte">{textoFonte(a.fonte)}</p>
      {/each}
    {:else}
      <p>Toque nas células da linha para prever as reações do {nomeDe(fichaEl)}.</p>
    {/if}
  </CartaoItem>
</section>

<style>
  .matriz {
    display: grid;
    gap: var(--espaco-3);
    min-width: 0;
  }
  .corpo {
    display: grid;
    gap: var(--espaco-4);
    grid-template-columns: minmax(0, 1fr);
  }
  .corpo.lado {
    grid-template-columns: minmax(0, auto) minmax(0, 1fr);
    align-items: start;
  }
  /* ---------- matriz ---------- */
  .rolagem {
    min-width: 0;
  }
  .grade {
    display: grid;
    grid-template-columns: 4.5rem repeat(7, minmax(5rem, 1fr));
    gap: var(--espaco-1);
  }
  .cab-col {
    font-size: 12px;
    font-weight: 600;
    color: var(--texto-secundario);
    text-align: center;
    align-self: end;
    padding-bottom: var(--espaco-1);
  }
  .separador {
    grid-column: 1 / -1;
    font-size: 12px;
    color: var(--texto-secundario);
    border-bottom: var(--borda-fina) solid var(--borda);
    margin-top: var(--espaco-1);
  }
  .cab-lin,
  .celula,
  .botao-el,
  .botao-rg {
    display: grid;
    place-items: center;
    align-content: center;
    min-height: 2.75rem;
    padding: 2px var(--espaco-1);
    font: inherit;
    color: var(--texto);
    background: var(--superficie);
    border: var(--borda-fina) solid var(--borda);
    border-radius: var(--raio-sm);
    cursor: pointer;
  }
  .cab-lin {
    background: var(--fundo);
  }
  .simbolo {
    font-weight: 700;
  }
  .periodo2 {
    border: 2px solid var(--area);
  }
  .celula.linha2 {
    border-left: 3px solid var(--area);
  }
  .celula.sem,
  .botao-rg.sem {
    border-style: dashed;
    border-color: var(--texto-secundario);
    background: transparent;
    color: var(--texto-secundario);
  }
  .celula.oculta {
    background: var(--area-suave);
  }
  .interrog {
    font-weight: 700;
    color: var(--area);
  }
  .produto {
    font-weight: 600;
  }
  .celula.escolhida,
  .botao-el[aria-pressed='true'],
  .botao-rg[aria-pressed='true'] {
    box-shadow: inset 0 0 0 2px var(--texto);
  }
  .mini {
    font-size: 12px;
    line-height: 1.1;
    color: var(--texto-secundario);
  }
  .selo {
    display: inline-block;
    font-size: 12px;
    line-height: 1.2;
    padding: 0 4px;
    border: var(--borda-fina) solid var(--area);
    border-radius: var(--raio-pilula);
    color: var(--texto);
  }
  /* ---------- celular ---------- */
  .passos {
    display: grid;
    gap: var(--espaco-2);
  }
  .passo {
    margin: 0;
    font-weight: 600;
  }
  .botoes {
    display: grid;
    gap: var(--espaco-1);
  }
  .elementos {
    grid-template-columns: repeat(5, minmax(0, 1fr));
  }
  .reagentes {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
  .botao-rg:disabled {
    opacity: 0.6;
    cursor: not-allowed;
  }
  /* ---------- painel ---------- */
  .painel {
    display: grid;
    gap: var(--espaco-2);
    align-content: start;
    min-height: 14rem;
    min-width: 0;
  }
  .painel p {
    margin: 0;
  }
  .instrucao {
    color: var(--texto-corpo);
  }
  .opcoes {
    display: grid;
    gap: var(--espaco-2);
  }
  .opcao {
    justify-content: flex-start;
    text-align: left;
  }
  .neutra {
    background: var(--superficie);
    color: var(--texto);
    border: var(--borda-fina) solid var(--borda);
  }
  .sem-dado {
    display: grid;
    gap: var(--espaco-2);
    padding: var(--espaco-3);
    border: var(--borda-fina) dashed var(--texto-secundario);
    border-radius: var(--raio-sm);
  }
  .resposta {
    display: grid;
    gap: var(--espaco-2);
    padding: var(--espaco-3);
    border-left: 4px solid var(--area);
    background: var(--area-suave);
    border-radius: var(--raio-sm);
    color: var(--texto);
  }
  .resposta.errou {
    border-left-style: dashed;
    background: var(--fundo);
  }
  .resultado {
    font-weight: 700;
  }
  .equacao {
    font-size: 1.125rem;
    font-weight: 600;
    overflow-wrap: anywhere;
  }
  .nota,
  .fonte {
    font-size: var(--tamanho-legenda);
    line-height: var(--linha-legenda);
    color: var(--texto-secundario);
  }
  .resposta .nota,
  .resposta .fonte {
    color: var(--texto);
  }
  .legenda-matriz {
    margin: 0;
  }
  .amostra {
    display: inline-block;
    width: 1rem;
    height: 0.75rem;
    vertical-align: middle;
    border-radius: 3px;
  }
  .amostra.tracejada {
    border: var(--borda-fina) dashed var(--texto-secundario);
  }
  .amostra.contorno {
    border: 2px solid var(--area);
  }
  button:focus-visible {
    outline: var(--contorno-foco) solid var(--destaque);
    outline-offset: 2px;
  }
</style>

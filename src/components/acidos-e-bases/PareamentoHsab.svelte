<script lang="ts">
  // ============================================================
  // PareamentoHsab.svelte — a âncora do módulo 5: "duro com duro, mole com mole".
  // O aluno forma um PAR escolhendo um ácido e uma base (toque no ácido e depois na base; ou arrasta um até o outro
  // com o mouse; ou usa as setas e Enter). O cartão que abre COLADO à última escolha mostra o veredito e o porquê.
  // Quem decide é o modelo (src/lib/acidos-e-bases.ts → parHsab); aqui só se desenha e se avisa.
  //
  // Regras do Gabriel que este componente segue:
  //  · nada de formulário: tudo é toque, arraste ou tecla;
  //  · intermediários nunca são "errados": o veredito é "depende";
  //  · cor nunca é a única pista: cada classe tem também uma FORMA (■ duro, ● mole, ◆ meio) e a palavra;
  //  · "prever antes de ver" (modo="prever"): o cartão pergunta antes de revelar;
  //  · o erro também se ensina: o cartão sempre diz o PORQUÊ.
  //
  // Props:
  //   descricao  (obrigatório) frase para leitor de tela
  //   modo       'explorar' (padrão: o cartão mostra o veredito direto)
  //              'prever'   (o cartão primeiro pergunta "combinam?" e só depois mostra; conta acertos)
  //              'excecoes' (só as espécies de fronteira e as ressalvadas pelo livro, mais os casos do livro)
  // Teclado: Tab entra numa coluna; ↑ ↓ trocam de espécie; → vai à coluna das bases e ← volta aos ácidos;
  //          Enter ou Espaço escolhe; Esc fecha o cartão.
  // ============================================================
  import CartaoItem from '../visuais/CartaoItem.svelte';
  import {
    ACIDOS,
    BASES,
    DESCRICAO_DA_CLASSE,
    RESSALVAS,
    cargaDa,
    especie,
    parHsab,
    rotuloDaClasse,
    type ClasseHsab,
    type Especie,
    type Veredito,
  } from '../../lib/acidos-e-bases';
  import dados from '../../data/acidos-e-bases.json';

  interface Props {
    descricao: string;
    modo?: 'explorar' | 'prever' | 'excecoes';
  }
  let { descricao, modo = 'explorar' }: Props = $props();

  // ---------- quais espécies aparecem ----------
  // No modo "excecoes": as de fronteira, as que o livro ressalva e quatro "normais" para comparar.
  const NORMAIS = ['Li+', 'Ag+', 'Hg2+', 'F-', 'I-', 'S2-'];
  const entra = (e: Especie) => modo !== 'excecoes' || e.classe_hsab === 'intermediario' || e.id in RESSALVAS || NORMAIS.includes(e.id);
  const acidos = $derived(ACIDOS.filter(entra));
  const bases = $derived(BASES.filter(entra));

  // ---------- estado ----------
  let selA = $state<string | null>(null);
  let selB = $state<string | null>(null);
  let previsao = $state<Veredito | null>(null);
  let acertos = $state(0);
  let tentativas = $state(0);
  let contados = new Set<string>(); // pares já contados na pontuação (não conta o mesmo par duas vezes)
  let cartao: CartaoItem;
  let caso = $state<string | null>(null); // caso do livro aberto (modo excecoes)

  const resultado = $derived(selA && selB ? parHsab(selA, selB) : null);
  const eA = $derived(selA ? especie(selA)! : null);
  const eB = $derived(selB ? especie(selB)! : null);

  const FORMA: Record<ClasseHsab, string> = { duro: '■', mole: '●', intermediario: '◆' };
  const ROTULO_VEREDITO: Record<Veredito, string> = {
    favoravel: 'Combinam (favorável)',
    desfavoravel: 'Combinam menos (desfavorável)',
    depende: 'Depende',
  };
  const ICONE_VEREDITO: Record<Veredito, string> = { favoravel: '✓', desfavoravel: '✕', depende: '~' };

  function escolher(e: Especie, el: HTMLElement) {
    // se o par já estava completo, recomeça só com a espécie tocada
    if (selA && selB) {
      selA = null;
      selB = null;
    }
    if (e.papel === 'acido') selA = e.id;
    else selB = e.id;
    previsao = null;
    caso = null;
    if (selA && selB) cartao.abrir(el);
    else cartao.fechar();
  }

  /** Forma o par direto (usado pelo arraste). */
  function formarPar(a: string, b: string, el: HTMLElement) {
    selA = a;
    selB = b;
    previsao = null;
    caso = null;
    cartao.abrir(el);
  }

  function prever(v: Veredito) {
    previsao = v;
    if (resultado && selA && selB && !contados.has(`${selA}|${selB}`)) {
      contados.add(`${selA}|${selB}`);
      tentativas += 1;
      if (v === resultado.veredito) acertos += 1;
    }
  }

  const aguardandoPrevisao = $derived(modo === 'prever' && previsao === null);

  // ---------- arraste (só mouse e caneta; no celular o toque em dois passos é o caminho) ----------
  let arrastando = $state<{ id: string; papel: string; x0: number; y0: number } | null>(null);
  let sobre = $state<string | null>(null);

  function aoApertar(ev: PointerEvent, e: Especie) {
    if (ev.pointerType === 'touch' || ev.button !== 0) return;
    arrastando = { id: e.id, papel: e.papel, x0: ev.clientX, y0: ev.clientY };
  }
  function chipSob(x: number, y: number): HTMLElement | null {
    return (document.elementFromPoint(x, y) as HTMLElement | null)?.closest<HTMLElement>('[data-chip]') ?? null;
  }
  function aoMover(ev: PointerEvent) {
    if (!arrastando) return;
    const alvo = chipSob(ev.clientX, ev.clientY);
    sobre = alvo && alvo.dataset.papel !== arrastando.papel ? (alvo.dataset.id ?? null) : null;
  }
  function aoSoltar(ev: PointerEvent) {
    if (!arrastando) return;
    const de = arrastando;
    arrastando = null;
    sobre = null;
    const moveu = Math.hypot(ev.clientX - de.x0, ev.clientY - de.y0) > 8;
    const alvo = chipSob(ev.clientX, ev.clientY);
    if (!moveu || !alvo || alvo.dataset.papel === de.papel) return; // foi um clique comum: o onclick cuida
    suprimirClique = true;
    queueMicrotask(() => (suprimirClique = false));
    setTimeout(() => (suprimirClique = false), 50);
    const a = de.papel === 'acido' ? de.id : alvo.dataset.id!;
    const b = de.papel === 'base' ? de.id : alvo.dataset.id!;
    formarPar(a, b, alvo);
  }
  let suprimirClique = false;

  // ---------- teclado: ↑ ↓ na coluna; ← → entre as colunas ----------
  function aoTeclar(ev: KeyboardEvent, papel: 'acido' | 'base') {
    const teclas = ['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'];
    if (!teclas.includes(ev.key)) return;
    const atual = ev.currentTarget as HTMLElement;
    const coluna = atual.closest('.coluna')!;
    const itens = [...coluna.querySelectorAll<HTMLElement>('[data-chip]')];
    const i = itens.indexOf(atual);
    let alvo: HTMLElement | undefined;
    if (ev.key === 'ArrowDown') alvo = itens[Math.min(itens.length - 1, i + 1)];
    if (ev.key === 'ArrowUp') alvo = itens[Math.max(0, i - 1)];
    if ((ev.key === 'ArrowRight' && papel === 'acido') || (ev.key === 'ArrowLeft' && papel === 'base')) {
      const outra = coluna.parentElement!.querySelectorAll<HTMLElement>(`.coluna[data-papel="${papel === 'acido' ? 'base' : 'acido'}"] [data-chip]`);
      alvo = outra[Math.min(outra.length - 1, i)];
    }
    if (alvo) {
      ev.preventDefault();
      alvo.focus();
    }
  }
  // roving tabindex: só uma espécie por coluna entra na ordem do Tab (as setas cuidam do resto)
  let focoA = $state(0);
  let focoB = $state(0);

  const casos = $derived(
    dados.casos_hsab_livro
      .filter((c) => c.id !== 'troca-metilmercurio') // ordem das constantes ainda a conferir (ver JSON)
      .map((c) => ({ ...c, titulo: c.id === 'haletos-de-prata' ? 'Haletos de prata e de lítio' : 'SCN⁻: liga por S ou por N' })),
  );
  const casoAberto = $derived(casos.find((c) => c.id === caso) ?? null);
  function abrirCaso(id: string, el: HTMLElement) {
    caso = id;
    selA = null;
    selB = null;
    cartao.abrir(el);
  }
</script>

<svelte:window onpointermove={aoMover} onpointerup={aoSoltar} />

<div data-area="acidos" class="raiz">
<section class="pareamento cartao" aria-label={modo === 'explorar' ? 'Pareamento duro e mole: explorar' : `Pareamento duro e mole: ${modo}`}>
  <p class="instrucao">
    {#if modo === 'prever'}
      Escolha um ácido e uma base e <strong>aposte</strong> antes de ver: eles combinam?
    {:else if modo === 'excecoes'}
      Casos que testam a regra: escolha um ácido e uma base e veja por que o livro põe ressalvas.
    {:else}
      Toque num ácido e depois numa base (ou arraste um até o outro). O cartão diz se o par é favorecido.
    {/if}
  </p>

  <ul class="legenda-classes" aria-label="Legenda das classes">
    {#each ['duro', 'intermediario', 'mole'] as c}
      <li title={DESCRICAO_DA_CLASSE[c as ClasseHsab]}><span class={`forma ${c}`} aria-hidden="true">{FORMA[c as ClasseHsab]}</span> {rotuloDaClasse(c as ClasseHsab)}</li>
    {/each}
  </ul>

  <div class="colunas" role="group" aria-label={descricao}>
    <div class="coluna" data-papel="acido" role="group" aria-label="Ácidos">
      <h3>Ácidos</h3>
      {#each acidos as e, i (e.id)}
        <button
          type="button"
          class={`chip ${e.classe_hsab}`}
          title={`${e.nome}: ${rotuloDaClasse(e.classe_hsab)}`}
          class:escolhido={selA === e.id}
          class:alvo={sobre === e.id}
          class:arrastado={arrastando?.id === e.id}
          data-chip
          data-id={e.id}
          data-papel="acido"
          aria-pressed={selA === e.id}
          tabindex={i === focoA ? 0 : -1}
          onfocus={() => (focoA = i)}
          onpointerdown={(ev) => aoApertar(ev, e)}
          onkeydown={(ev) => aoTeclar(ev, 'acido')}
          onclick={(ev) => !suprimirClique && escolher(e, ev.currentTarget)}
        >
          <span class="forma" aria-hidden="true">{FORMA[e.classe_hsab]}</span>
          <span class="formula">{e.formula}</span>
          <span class="classe">{rotuloDaClasse(e.classe_hsab)}</span>
        </button>
      {/each}
    </div>
    <div class="coluna" data-papel="base" role="group" aria-label="Bases">
      <h3>Bases</h3>
      {#each bases as e, i (e.id)}
        <button
          type="button"
          class={`chip ${e.classe_hsab}`}
          title={`${e.nome}: ${rotuloDaClasse(e.classe_hsab)}`}
          class:escolhido={selB === e.id}
          class:alvo={sobre === e.id}
          class:arrastado={arrastando?.id === e.id}
          data-chip
          data-id={e.id}
          data-papel="base"
          aria-pressed={selB === e.id}
          tabindex={i === focoB ? 0 : -1}
          onfocus={() => (focoB = i)}
          onpointerdown={(ev) => aoApertar(ev, e)}
          onkeydown={(ev) => aoTeclar(ev, 'base')}
          onclick={(ev) => !suprimirClique && escolher(e, ev.currentTarget)}
        >
          <span class="forma" aria-hidden="true">{FORMA[e.classe_hsab]}</span>
          <span class="formula">{e.formula}</span>
          <span class="classe">{rotuloDaClasse(e.classe_hsab)}</span>
        </button>
      {/each}
    </div>
  </div>

  {#if modo === 'excecoes'}
    <div class="casos">
      <h3>Casos do livro</h3>
      <div class="casos-botoes">
        {#each casos as c}
          <button type="button" class="botao-caso" aria-pressed={caso === c.id} onclick={(ev) => abrirCaso(c.id, ev.currentTarget)}>{c.titulo}</button>
        {/each}
      </div>
    </div>
  {/if}

  <!-- Resposta em texto, para leitor de tela e para quem fechou o cartão -->
  <p class="estado" aria-live="polite">
    {#if resultado && eA && eB}
      {#if aguardandoPrevisao}
        Par {eA.formula} + {eB.formula}: faça a sua aposta no cartão.
      {:else}
        <strong>{eA.formula} + {eB.formula}</strong>: {ROTULO_VEREDITO[resultado.veredito]}. {resultado.motivo}
      {/if}
    {:else if selA || selB}
      Escolhido: {selA ? especie(selA)?.formula : especie(selB!)?.formula}. Agora escolha {selA ? 'uma base' : 'um ácido'}.
    {:else}
      Nenhum par escolhido.
    {/if}
    {#if modo === 'prever' && tentativas > 0}<span class="placar"> Acertos: {acertos} de {tentativas}.</span>{/if}
  </p>
</section>

<CartaoItem bind:this={cartao} rotulo={casoAberto ? `Caso: ${casoAberto.titulo}` : resultado ? `Par ${eA?.formula} e ${eB?.formula}` : 'Cartão do par'} titulo={casoAberto ? casoAberto.titulo : eA && eB ? `${eA.formula} + ${eB.formula}` : ''}>
  {#if casoAberto}
    <p>{casoAberto.ideia}</p>
    <p class="fonte">Fonte: {casoAberto.fonte}</p>
  {:else if resultado && eA && eB}
    {#if aguardandoPrevisao}
      <p><strong>Eles combinam?</strong> Pense em tamanho, carga e polarizabilidade antes de ver.</p>
      <div class="aposta">
        <button type="button" class="botao-aposta" onclick={() => prever('favoravel')}>Combinam</button>
        <button type="button" class="botao-aposta" onclick={() => prever('desfavoravel')}>Combinam menos</button>
        <button type="button" class="botao-aposta" onclick={() => prever('depende')}>Depende</button>
      </div>
    {:else}
      {#if modo === 'prever' && previsao}
        <p class="acerto">{previsao === resultado.veredito ? 'Acertou.' : `Você apostou "${ROTULO_VEREDITO[previsao]}". Veja por quê:`}</p>
      {/if}
      <p class={`veredito ${resultado.veredito}`}><span aria-hidden="true">{ICONE_VEREDITO[resultado.veredito]}</span> {ROTULO_VEREDITO[resultado.veredito]}</p>
      <p>{resultado.motivo}</p>
      {#each [eA, eB] as e}
        <p class="especie">
          <strong>{e.formula}</strong> ({e.nome}): <span class="forma" aria-hidden="true">{FORMA[e.classe_hsab]}</span> {rotuloDaClasse(e.classe_hsab)}; carga
          {cargaDa(e.formula) === 0 ? 'neutra' : `${cargaDa(e.formula) > 0 ? '+' : '−'}${Math.abs(cargaDa(e.formula))}`}; tendência da classe: {DESCRICAO_DA_CLASSE[e.classe_hsab]}.
        </p>
      {/each}
      {#each resultado.ressalvas as r}<p class="ressalva">Atenção: {r}</p>{/each}
      <p class="fonte">Duro e mole são uma tendência, não uma lei. Classes: Miessler, 5ª ed., Tabelas 6.14 e 6.15, p. 202.</p>
    {/if}
  {/if}
</CartaoItem>
</div>

<style>
  .pareamento {
    display: grid;
    gap: var(--espaco-3);
    padding: var(--espaco-2);
  }
  .instrucao,
  .estado {
    margin: 0;
    max-width: var(--largura-leitura);
  }
  .estado {
    min-height: 3.5rem; /* altura fixa: o texto muda, o layout não */
    padding: var(--espaco-1) var(--espaco-2);
    background: var(--area-suave);
    border-radius: var(--raio-sm);
    color: var(--texto);
  }
  .placar {
    font-family: var(--fonte-mono);
  }
  .legenda-classes {
    display: flex;
    flex-wrap: wrap;
    gap: var(--espaco-1) var(--espaco-3);
    margin: 0;
    padding: 0;
    list-style: none;
    font-size: var(--tamanho-legenda);
    line-height: var(--linha-legenda);
    color: var(--texto-secundario);
  }
  .colunas {
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: var(--espaco-3);
  }
  @media (max-width: 640px) {
    .colunas {
      grid-template-columns: 1fr;
    }
  }
  /* Grade de várias colunas: 37 espécies ocupam pouca altura (regra 6 do UX_VISUAL) */
  .coluna {
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(4.6rem, 1fr));
    align-content: start;
    gap: var(--espaco-1);
  }
  .coluna h3 {
    grid-column: 1 / -1;
  }
  h3 {
    margin: 0;
    font-size: var(--tamanho-rotulo);
    color: var(--texto-secundario);
  }
  .chip {
    display: grid;
    grid-template-columns: auto 1fr;
    grid-template-areas: 'forma formula';
    align-items: center;
    column-gap: var(--espaco-1);
    min-height: var(--altura-toque);
    padding: 0 var(--espaco-1);
    text-align: left;
    font: inherit;
    color: var(--texto);
    background: var(--superficie);
    border: var(--borda-fina) solid var(--borda);
    border-left-width: 6px; /* a cor da classe aparece nesta faixa; a forma e a palavra repetem a informação */
    border-radius: var(--raio-sm);
    cursor: pointer;
    user-select: none;
    position: relative;
  }
  .chip.duro {
    border-left-color: var(--area);
  }
  .chip.mole {
    border-left-color: var(--elementos);
  }
  .chip.intermediario {
    border-left-color: var(--aviso);
    border-left-style: dashed;
  }
  .forma {
    grid-area: forma;
    font-size: var(--tamanho-corpo);
    color: var(--texto);
  }
  .formula {
    grid-area: formula;
    font-family: var(--fonte-mono);
    font-size: var(--tamanho-formula);
  }
  .classe {
    /* só para leitor de tela; a classe aparece ao passar o mouse (title) e na legenda */
    position: absolute;
    width: 1px;
    height: 1px;
    overflow: hidden;
    clip-path: inset(50%);
    white-space: nowrap;
    grid-area: classe;
    font-size: var(--tamanho-legenda);
    line-height: var(--linha-legenda);
    color: var(--texto-secundario);
  }
  .chip:hover {
    background: var(--area-suave);
  }
  .chip.escolhido {
    background: var(--area-suave);
    border-color: var(--area);
    outline: 2px solid var(--area);
  }
  .chip.alvo {
    outline: 3px dashed var(--area);
    outline-offset: 2px;
  }
  .chip.arrastado {
    opacity: 0.6;
  }
  .chip:focus-visible,
  .botao-caso:focus-visible,
  .botao-aposta:focus-visible {
    outline: var(--contorno-foco) solid var(--texto);
    outline-offset: 2px;
  }
  .casos {
    display: grid;
    gap: var(--espaco-1);
  }
  .casos-botoes {
    display: flex;
    flex-wrap: wrap;
    gap: var(--espaco-2);
  }
  .botao-caso,
  .botao-aposta {
    min-height: var(--altura-toque);
    padding: 0 var(--espaco-3);
    font: inherit;
    color: var(--texto);
    background: var(--superficie);
    border: var(--borda-fina) solid var(--borda);
    border-radius: var(--raio-pilula);
    cursor: pointer;
  }
  .botao-caso[aria-pressed='true'],
  .botao-aposta:hover,
  .botao-caso:hover {
    background: var(--area-suave);
    border-color: var(--area);
  }
  .aposta {
    display: flex;
    flex-wrap: wrap;
    gap: var(--espaco-2);
  }
  .veredito {
    font-weight: 600;
    color: var(--texto);
  }
  .veredito.favoravel {
    color: var(--acidos);
  }
  .veredito.desfavoravel {
    color: var(--erro);
  }
  .veredito.depende {
    color: var(--aviso);
  }
  .ressalva {
    padding: var(--espaco-1) var(--espaco-2);
    background: var(--aviso-suave);
    color: var(--texto);
    border-radius: var(--raio-sm);
  }
  .fonte,
  .especie {
    font-size: var(--tamanho-legenda);
    line-height: var(--linha-legenda);
    color: var(--texto-secundario);
  }
  @media (max-width: 420px) {
    .colunas {
      gap: var(--espaco-2);
    }
    .chip {
      padding-inline: var(--espaco-1);
    }
  }
</style>

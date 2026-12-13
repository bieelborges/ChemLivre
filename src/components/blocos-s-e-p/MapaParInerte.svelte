<script lang="ts">
  // ============================================================
  // MapaParInerte.svelte — ÂNCORA do módulo 8b: os estados de oxidação dos grupos 14 a 18, num mapa largo
  // (colunas = grupos 14–18, linhas = períodos 2–6).
  //
  // Cada casa mostra os estados que as fontes CITAM (cada um vem de um composto com página). Contorno grosso e
  // fundo cheio = o estado que o livro AFIRMA ser o mais estável (só Ge, Pb e Bi têm essa afirmação). Casa
  // tracejada = as fontes não citam composto (nunca quer dizer "não existe").
  //
  // "Preveja antes de ver": o aluno escolhe um grupo e responde à pergunta dele (Pb, Bi, o topo do grupo 16,
  // os inter-halogênios, o xenônio); as casas que entregariam a resposta ficam com "?" até ele responder.
  // Tocar numa casa abre o cartão colado a ela (CartaoItem), com 1ª EI, eletronegatividade (Allen) e os exemplos.
  //
  // Teclado: grupos com ← → (radiogroup); casas com setas nas duas direções (um só ponto de Tab), Enter abre.
  // Celular (< 640 px): só a coluna do grupo escolhido aparece, para as casas não ficarem minúsculas.
  // Toda a química vem de src/lib/blocos-s-e-p-b.ts.
  // Props: descricao (obrigatório).
  // ============================================================
  import { onMount } from 'svelte';
  import CartaoItem from '../visuais/CartaoItem.svelte';
  import {
    CONVENCAO_EN,
    GRUPOS_B,
    PERIODOS_B,
    celulaDoMapa,
    conferirPalpite,
    estadosCitados,
    infoDoGrupo,
    previsao,
    textoEstado,
    textoOpcao,
    textoValor,
    valorB,
    type ElementoB,
    type GrupoB,
  } from '../../lib/blocos-s-e-p-b';

  interface Props {
    descricao: string;
  }
  let { descricao }: Props = $props();

  let grupo = $state<GrupoB>(14);
  // palpite de cada grupo (undefined = ainda não respondeu)
  let palpites = $state<Partial<Record<GrupoB, number | string>>>({});
  const p = $derived(previsao(grupo));
  const respondeu = $derived(palpites[grupo] !== undefined);
  const acertou = $derived(respondeu && conferirPalpite(grupo, palpites[grupo]!));
  const info = $derived(infoDoGrupo(grupo));

  /** a casa está escondida? (é alvo da pergunta de um grupo ainda não respondido) */
  const escondida = (el: ElementoB) => previsao(el.grupo).alvos.includes(el.simbolo) && palpites[el.grupo] === undefined;

  function escolherGrupo(g: GrupoB) {
    grupo = g;
    cartao?.fechar();
  }
  function teclaGrupo(ev: KeyboardEvent) {
    const k = GRUPOS_B.indexOf(grupo);
    let n = k;
    if (ev.key === 'ArrowRight' || ev.key === 'ArrowDown') n = Math.min(GRUPOS_B.length - 1, k + 1);
    else if (ev.key === 'ArrowLeft' || ev.key === 'ArrowUp') n = Math.max(0, k - 1);
    else if (ev.key === 'Home') n = 0;
    else if (ev.key === 'End') n = GRUPOS_B.length - 1;
    else return;
    ev.preventDefault();
    escolherGrupo(GRUPOS_B[n]);
    (ev.currentTarget as HTMLElement).parentElement?.querySelectorAll<HTMLElement>('[role="radio"]')[n]?.focus();
  }
  function responder(o: number | string) {
    if (palpites[grupo] !== undefined) return; // já respondeu: o foco fica no botão (sem disabled, que o perderia)
    palpites[grupo] = o;
  }
  function refazer() {
    delete palpites[grupo];
  }

  // ---------- celular: só a coluna escolhida ----------
  let estreito = $state(false);
  onMount(() => {
    const mq = matchMedia('(max-width: 640px)');
    const ver = () => (estreito = mq.matches);
    ver();
    mq.addEventListener('change', ver);
    return () => mq.removeEventListener('change', ver);
  });

  // ---------- casas: tabindex móvel nas duas direções ----------
  let foco = $state({ g: 0, p: 0 }); // índices em GRUPOS_B e PERIODOS_B
  let grade: HTMLElement | undefined = $state();
  function moverFoco(ev: KeyboardEvent) {
    let { g, p: q } = foco;
    if (estreito) g = GRUPOS_B.indexOf(grupo); // no celular só a coluna visível
    if (ev.key === 'ArrowRight' && !estreito) g = Math.min(GRUPOS_B.length - 1, g + 1);
    else if (ev.key === 'ArrowLeft' && !estreito) g = Math.max(0, g - 1);
    else if (ev.key === 'ArrowDown') q = Math.min(PERIODOS_B.length - 1, q + 1);
    else if (ev.key === 'ArrowUp') q = Math.max(0, q - 1);
    else if (ev.key === 'Home') q = 0;
    else if (ev.key === 'End') q = PERIODOS_B.length - 1;
    else return;
    ev.preventDefault();
    foco = { g, p: q };
    grade?.querySelector<HTMLElement>(`[data-g="${g}"][data-p="${q}"]`)?.focus();
  }
  const ehFoco = (gi: number, pi: number) => (estreito ? GRUPOS_B.indexOf(grupo) === gi : foco.g === gi) && foco.p === pi;

  // ---------- cartão ----------
  let cartao: CartaoItem | undefined = $state();
  let ficha = $state<ElementoB | null>(null);
  function abrir(ev: MouseEvent, el: ElementoB, gi: number, pi: number) {
    ficha = el;
    foco = { g: gi, p: pi };
    cartao?.abrir(ev.currentTarget as HTMLElement);
  }

  function rotuloCasa(el: ElementoB): string {
    const nome = `${el.simbolo} (${el.nome})`;
    if (escondida(el)) return `${nome}: escondido até você responder à pergunta do grupo ${el.grupo}`;
    const est = estadosCitados(el.simbolo);
    if (!est.length) return `${nome}: as fontes não citam composto`;
    const me = el.mais_estavel ? `; mais estável segundo o livro: ${textoEstado(el.mais_estavel.estado)}` : '';
    return `${nome}: estados citados ${est.map((e) => textoEstado(e.estado)).join(', ')}${me}`;
  }
</script>

<section class="mapa cartao" data-area="elementos" aria-label={descricao}>
  <div class="topo">
    <span class="rot" id="mpi-rot">Grupo</span>
    <div class="seletor" role="radiogroup" aria-labelledby="mpi-rot">
      {#each GRUPOS_B as g (g)}
        <button type="button" role="radio" aria-checked={grupo === g} tabindex={grupo === g ? 0 : -1} onclick={() => escolherGrupo(g)} onkeydown={teclaGrupo}
          >{g}{#if palpites[g] !== undefined}<span class="feito" aria-hidden="true">✓</span><span class="so-leitor"> (respondido)</span>{/if}</button
        >
      {/each}
    </div>
    <span class="sec carater">{info.nome}: {info.carater}.</span>
  </div>

  <!-- a pergunta do grupo: altura reservada para os controles não pularem (regra 5) -->
  <div class="pergunta">
    <p class="enunciado">{p.pergunta}</p>
    <div class="opcoes" role="group" aria-label="Seu palpite">
      {#each p.opcoes as o (o)}
        <button
          type="button"
          class="opcao"
          aria-pressed={palpites[grupo] === o}
          class:certa={respondeu && o === p.resposta}
          class:errada={respondeu && palpites[grupo] === o && o !== p.resposta}
          aria-disabled={respondeu}
          onclick={() => responder(o)}>{textoOpcao(o)}</button
        >
      {/each}
      {#if respondeu}
        <button type="button" class="refazer" onclick={refazer}>Responder de novo</button>
      {/if}
    </div>
    <p class="retorno" role="status">
      {#if respondeu}
        <strong>{acertou ? 'Isso.' : `O livro diz ${textoOpcao(p.resposta)}.`}</strong>
        {p.explicacao} <span class="sec">({p.fonte})</span>
      {:else}
        <span class="sec">Escolha uma opção: as casas com “?” se abrem quando você responder.</span>
      {/if}
    </p>
  </div>

  <div class="grade" class:estreito bind:this={grade} role="group" aria-label="Mapa dos estados de oxidação: grupos 14 a 18 nas colunas, períodos 2 a 6 nas linhas">
    <span class="canto" aria-hidden="true"></span>
    {#each GRUPOS_B as g, gi (g)}
      <span class="cab" class:sel={g === grupo} class:fora={estreito && g !== grupo} aria-hidden="true">{g}</span>
    {/each}
    {#each PERIODOS_B as per, pi (per)}
      <span class="per" aria-hidden="true">{per}</span>
      {#each GRUPOS_B as g, gi (g)}
        {@const el = celulaDoMapa(g, per)}
        {#if el}
          {@const est = estadosCitados(el.simbolo)}
          {@const oculto = escondida(el)}
          <button
            type="button"
            class="casa"
            class:sel={g === grupo}
            class:vazia={!oculto && !est.length}
            class:fora={estreito && g !== grupo}
            data-g={gi}
            data-p={pi}
            tabindex={ehFoco(gi, pi) ? 0 : -1}
            aria-label={rotuloCasa(el)}
            onclick={(ev) => abrir(ev, el, gi, pi)}
            onkeydown={moverFoco}
          >
            <span class="simb">{el.simbolo}</span>
            <span class="estados" aria-hidden="true">
              {#if oculto}
                <span class="chip oculto">?</span>
              {:else if !est.length}
                <span class="semdado">sem composto citado</span>
              {:else}
                {#each est as e (e.estado)}
                  <span class="chip" class:estavel={el.mais_estavel?.estado === e.estado}>{textoEstado(e.estado)}</span>
                {/each}
              {/if}
            </span>
          </button>
        {/if}
      {/each}
    {/each}
  </div>

  <p class="sec legenda">
    <span class="chip estavel amostra" aria-hidden="true">+2</span> contorno grosso: o livro diz que é o estado mais estável ·
    <span class="amostra-vazia" aria-hidden="true"></span> tracejado: as fontes não citam composto (não quer dizer que não exista) · toque numa casa para ver exemplos e páginas.
  </p>

  <CartaoItem bind:this={cartao} rotulo={ficha ? `Ficha: ${ficha.nome}` : 'Ficha'} titulo={ficha ? `${ficha.nome} (${ficha.simbolo})` : ''}>
    {#if ficha}
      {@const ei = valorB(ficha.simbolo, 'energia_ionizacao')}
      {@const en = valorB(ficha.simbolo, 'eletronegatividade')}
      <p class="mono">
        1ª EI {textoValor(ei, 'energia_ionizacao')} · eletroneg. {textoValor(en, 'eletronegatividade')}
      </p>
      <p class="sec">{ei?.fonte}. {CONVENCAO_EN.split('.')[0]}.</p>
      {#if escondida(ficha)}
        <p>Responda à pergunta do grupo {ficha.grupo} para ver os estados.</p>
      {:else if estadosCitados(ficha.simbolo).length}
        <ul class="lista">
          {#each estadosCitados(ficha.simbolo) as e (e.estado)}
            <li><strong class="mono">{textoEstado(e.estado)}</strong> {e.exemplo} <span class="sec">({e.fonte})</span></li>
          {/each}
        </ul>
        <p>
          {#if ficha.mais_estavel}
            Mais estável: <strong>{textoEstado(ficha.mais_estavel.estado)}</strong>, {ficha.mais_estavel.nota} <span class="sec">({ficha.mais_estavel.fonte})</span>.
          {:else}
            <span class="sec">As fontes consultadas não dizem qual destes estados é o mais estável.</span>
          {/if}
        </p>
      {/if}
      {#if ficha.nota}<p class="sec">{ficha.nota}</p>{/if}
    {/if}
  </CartaoItem>
</section>

<style>
  .mapa {
    display: grid;
    gap: var(--espaco-3);
    min-width: 0;
  }
  .topo {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: var(--espaco-2) var(--espaco-3);
  }
  .rot {
    font-weight: 600;
    font-size: var(--tamanho-rotulo);
  }
  .sec {
    color: var(--texto-secundario);
    font-size: var(--tamanho-rotulo);
  }
  .carater {
    flex: 1 1 16rem;
    min-width: 0;
  }
  .seletor {
    display: inline-flex;
    border: var(--borda-fina) solid var(--borda);
    border-radius: var(--raio-pilula);
    padding: 2px;
  }
  .seletor button {
    min-height: var(--altura-toque);
    min-width: 3.25rem; /* largura fixa: o ✓ não empurra os vizinhos */
    padding: 0 var(--espaco-2);
    font: inherit;
    font-family: var(--fonte-mono);
    color: var(--texto);
    background: none;
    border: 0;
    border-radius: var(--raio-pilula);
    cursor: pointer;
  }
  .seletor button[aria-checked='true'] {
    background: var(--area-suave);
    color: var(--area);
    font-weight: 700;
    box-shadow: inset 0 0 0 2px var(--area);
  }
  .feito {
    margin-left: 2px;
    font-size: var(--tamanho-legenda);
  }
  .pergunta {
    display: grid;
    gap: var(--espaco-2);
    padding: var(--espaco-3);
    background: var(--fundo);
    border-radius: var(--raio-sm);
    min-height: 9.5rem;
    align-content: start;
  }
  .enunciado,
  .retorno {
    margin: 0;
  }
  .opcoes {
    display: flex;
    flex-wrap: wrap;
    gap: var(--espaco-2);
  }
  .opcao,
  .refazer {
    min-height: var(--altura-toque);
    min-width: 4rem;
    padding: 0 var(--espaco-3);
    font: inherit;
    color: var(--texto);
    background: var(--superficie);
    border: var(--borda-fina) solid var(--borda);
    border-radius: var(--raio-pilula);
    cursor: pointer;
  }
  .opcao {
    font-family: var(--fonte-mono);
    font-weight: 600;
  }
  .opcao[aria-disabled='true'] {
    cursor: default;
    opacity: 1;
  }
  .opcao.certa {
    border: 2px solid var(--area);
    background: var(--area-suave);
    color: var(--area);
  }
  .opcao.errada {
    border: 2px dashed var(--texto-secundario);
    text-decoration: line-through;
  }
  .refazer {
    color: var(--texto-secundario);
    font-size: var(--tamanho-rotulo);
  }
  .grade {
    display: grid;
    grid-template-columns: 1.5rem repeat(5, minmax(0, 1fr));
    gap: var(--espaco-1);
    min-width: 0;
  }
  .grade.estreito {
    grid-template-columns: 1.5rem minmax(0, 1fr);
  }
  .fora {
    display: none;
  }
  .cab,
  .per {
    font-family: var(--fonte-mono);
    font-size: var(--tamanho-rotulo);
    color: var(--texto-secundario);
    align-self: end;
    text-align: center;
  }
  .per {
    align-self: center;
  }
  .cab.sel {
    color: var(--area);
    font-weight: 700;
    text-decoration: underline;
    text-underline-offset: 4px;
  }
  .casa {
    display: grid;
    align-content: start;
    gap: 4px;
    min-width: 0;
    min-height: 4.5rem;
    padding: var(--espaco-2);
    font: inherit;
    color: var(--texto);
    text-align: left;
    background: var(--superficie);
    border: var(--borda-fina) solid var(--borda);
    border-radius: var(--raio-sm);
    cursor: pointer;
  }
  .casa.sel {
    background: var(--area-suave);
    border-color: var(--area);
  }
  .casa.vazia {
    border-style: dashed;
  }
  .casa:hover {
    border-color: var(--area);
  }
  .casa:focus-visible,
  .seletor button:focus-visible,
  .opcao:focus-visible,
  .refazer:focus-visible {
    outline: var(--contorno-foco) solid var(--destaque);
    outline-offset: 2px;
  }
  .simb {
    font-family: var(--fonte-titulo);
    font-size: var(--tamanho-h3);
    line-height: 1;
  }
  .estados {
    display: flex;
    flex-wrap: wrap;
    gap: 3px;
    min-width: 0;
  }
  .chip {
    padding: 0 5px;
    font-family: var(--fonte-mono);
    font-size: var(--tamanho-legenda);
    line-height: 1.6;
    border: var(--borda-fina) solid var(--borda);
    border-radius: 4px;
    background: var(--superficie);
    color: var(--texto);
  }
  .chip.estavel {
    border: 2px solid var(--area);
    background: var(--area);
    color: var(--superficie);
    font-weight: 700;
  }
  .chip.oculto {
    border-style: dashed;
    color: var(--texto-secundario);
  }
  .semdado {
    font-size: var(--tamanho-legenda);
    color: var(--texto-secundario);
  }
  .legenda {
    margin: 0;
  }
  .amostra {
    display: inline-block;
  }
  .amostra-vazia {
    display: inline-block;
    width: 1.2em;
    height: 0.9em;
    vertical-align: middle;
    border: var(--borda-fina) dashed var(--texto-secundario);
    border-radius: 3px;
  }
  .mono {
    font-family: var(--fonte-mono);
  }
  .lista {
    margin: 0;
    padding-left: var(--espaco-3);
    display: grid;
    gap: 2px;
  }
  @media (prefers-reduced-motion: no-preference) {
    .casa {
      transition: background-color 0.15s, border-color 0.15s;
    }
  }
</style>

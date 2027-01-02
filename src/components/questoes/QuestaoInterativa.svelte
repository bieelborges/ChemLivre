<script lang="ts">
  // ============================================================
  // QuestaoInterativa.svelte — o motor das questões (4 tipos).
  // Recebe o HTML já pronto (fórmulas desenhadas na construção) e
  // cuida só da interação: responder, verificar, dicas e resolução.
  // As dicas vêm do tutor (src/lib/tutor.ts), uma de cada vez.
  // ============================================================
  import { onMount } from 'svelte';
  import { alternarSalva, estaSalva, registrarResposta } from '../../lib/respostas';
  import { sincronizarLogo } from '../../lib/sincronizacao';
  import { proximaDica } from '../../lib/tutor';

  type Alt = { html: string; correta: boolean; porque: string };
  type Item = { id: string; html: string };
  type Detalhes =
    | { tipo: 'multipla'; alternativas: Alt[] }
    | { tipo: 'arrastar'; itens: Item[]; alvos: Item[]; resposta: Record<string, string>; respostasEquivalentes?: Record<string, string>[] }
    | { tipo: 'slider'; min: number; max: number; passo: number; unidade: string; resposta: number; tolerancia: number }
    | { tipo: 'diagrama'; lacunas: { rotulo: string; opcoes: { valor: string; html: string }[]; correta: string }[] };

  interface Props {
    id: string;
    numero?: number;
    html: { enunciado: string; dicas: string[]; resolucao: string };
    detalhes: Detalhes;
    /** Avisa o resultado da primeira tentativa (página de praticar). */
    aoResponder?: (certa: boolean) => void;
  }
  let { id, numero, html, detalhes, aoResponder }: Props = $props();

  // ---------- estado comum ----------
  let resultado = $state<'certo' | 'errado' | null>(null);
  let gabaritoUsado: Record<string, string> = $state({});
  let explicacao = $state(''); // HTML: por que errou (ou acertou)
  let dicasVistas = $state<string[]>([]);
  let verResolucao = $state(false);
  let salva = $state(false);
  onMount(() => void (salva = estaSalva(id)));
  // Só a primeira tentativa entra no histórico; quem abriu a resolução antes já sabia a resposta.
  let jaContou = false;
  let viuResolucao = false;
  function contar(certa: boolean) {
    if (jaContou || viuResolucao) return;
    jaContou = true;
    registrarResposta(id, certa, dicasVistas.length);
    sincronizarLogo();
    aoResponder?.(certa);
  }
  // svelte-ignore state_referenced_locally
  const tutor = { id, dicas: html.dicas };
  function pedirDica() {
    const d = proximaDica(tutor, dicasVistas.length);
    if (d) dicasVistas = [...dicasVistas, d];
  }
  const acabaramDicas = $derived(dicasVistas.length >= html.dicas.length);

  // ---------- múltipla escolha ----------
  let escolhida = $state<number | null>(null);

  // ---------- arrastar (associar item → alvo) ----------
  let associacao = $state<Record<string, string>>({}); // item -> alvo
  let itemSelecionado = $state<string | null>(null);
  function soltar(item: string, alvo: string) {
    associacao = { ...associacao, [item]: alvo };
    itemSelecionado = null;
    resultado = null;
  }
  function clicarAlvo(alvo: string) {
    if (itemSelecionado) soltar(itemSelecionado, alvo);
  }
  const itensNoAlvo = (alvo: string) => (detalhes.tipo === 'arrastar' ? detalhes.itens.filter((i) => associacao[i.id] === alvo) : []);
  // Nome acessível de um item com fórmula: o KaTeX guarda o TeX original numa <annotation>;
  // tiramos de lá um texto simples (\ce{CH4} -> CH4) para o leitor de tela ler o botão.
  function rotuloPlano(html: string): string {
    const m = html.match(/<annotation[^>]*>([\s\S]*?)<\/annotation>/);
    const tex = m ? m[1] : html.replace(/<[^>]+>/g, ' ');
    return tex.replace(/\\ce\s*\{|\\mathrm\s*\{/g, '').replace(/[{}\\]/g, ' ').replace(/\^/g, ' carga ').replace(/_/g, ' ').replace(/\s+/g, ' ').trim() || 'item';
  }
  const itensSoltos = $derived(detalhes.tipo === 'arrastar' ? detalhes.itens.filter((i) => !associacao[i.id]) : []);

  // ---------- slider ----------
  // svelte-ignore state_referenced_locally
  let valor = $state(detalhes.tipo === 'slider' ? detalhes.min : 0);
  const virgula = (x: number) => String(x).replace('.', ',');

  // ---------- diagrama (lacunas) ----------
  // svelte-ignore state_referenced_locally
  let preenchido = $state<string[]>(detalhes.tipo === 'diagrama' ? detalhes.lacunas.map(() => '') : []);
  let arraste = $state<{ k: number; valor: string; x0: number; y0: number; dx: number; dy: number } | null>(null);
  let vagas = $state<HTMLElement[]>([]);
  let acabouDeArrastar = false; // o navegador dispara um clique depois de soltar: esse não conta
  function preencher(k: number, v: string) {
    preenchido[k] = v;
    resultado = null;
  }
  function pegar(e: PointerEvent, k: number, valor: string) {
    acabouDeArrastar = false;
    if (e.pointerType === 'touch' || e.button !== 0) return; // no celular, tocar basta e a página continua rolando
    (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
    arraste = { k, valor, x0: e.clientX, y0: e.clientY, dx: 0, dy: 0 };
  }
  function mover(e: PointerEvent) {
    if (!arraste) return;
    arraste.dx = e.clientX - arraste.x0;
    arraste.dy = e.clientY - arraste.y0;
    if (Math.hypot(arraste.dx, arraste.dy) > 6) acabouDeArrastar = true;
  }
  function sobreVaga(x: number, y: number, k: number) {
    const c = vagas[k]?.getBoundingClientRect();
    const folga = 16;
    return !!c && x > c.left - folga && x < c.right + folga && y > c.top - folga && y < c.bottom + folga;
  }
  function largar(e: PointerEvent) {
    if (arraste && acabouDeArrastar && sobreVaga(e.clientX, e.clientY, arraste.k)) preencher(arraste.k, arraste.valor);
    arraste = null;
  }
  function tocarFicha(k: number, valor: string) {
    if (acabouDeArrastar) acabouDeArrastar = false;
    else preencher(k, preenchido[k] === valor ? '' : valor);
  }

  // ---------- verificar ----------
  function verificar() {
    if (detalhes.tipo === 'multipla') {
      if (escolhida === null) return;
      const a = detalhes.alternativas[escolhida];
      resultado = a.correta ? 'certo' : 'errado';
      explicacao = a.porque;
    } else if (detalhes.tipo === 'arrastar') {
      const gabaritos = [detalhes.resposta, ...(detalhes.respostasEquivalentes ?? [])];
      const errosDe = (g: Record<string, string>) => detalhes.itens.filter((i) => associacao[i.id] !== g[i.id]);
      // aceita qualquer gabarito válido; para destacar erros usa o mais próximo
      const maisProximo = [...gabaritos].sort((x, y) => errosDe(x).length - errosDe(y).length)[0];
      gabaritoUsado = maisProximo;
      const errados = errosDe(maisProximo);
      resultado = errados.length === 0 ? 'certo' : 'errado';
      explicacao = errados.length === 0 ? '' : `${errados.length} associação(ões) ainda não estão certas. Reveja as destacadas.`;
    } else if (detalhes.tipo === 'slider') {
      const ok = Math.abs(valor - detalhes.resposta) <= detalhes.tolerancia;
      resultado = ok ? 'certo' : 'errado';
      explicacao = ok ? '' : valor > detalhes.resposta ? 'O valor está alto demais.' : 'O valor está baixo demais.';
    } else {
      const errados = detalhes.lacunas.filter((l, k) => preenchido[k] !== l.correta).length;
      resultado = errados === 0 ? 'certo' : 'errado';
      explicacao = errados === 0 ? '' : `${errados} lacuna(s) ainda não estão certas.`;
    }
    contar(resultado === 'certo');
  }
  const podeVerificar = $derived(
    detalhes.tipo === 'multipla'
      ? escolhida !== null
      : detalhes.tipo === 'arrastar'
        ? detalhes.itens.every((i) => associacao[i.id])
        : detalhes.tipo === 'diagrama'
          ? preenchido.every((x) => x)
          : true,
  );
</script>

<div class="q">
  <div class="enunciado">
    {#if numero}<p class="rotulo numero">Questão {numero}</p>{/if}
    <div>{@html html.enunciado}</div>
  </div>

  <!-- MÚLTIPLA ESCOLHA -->
  {#if detalhes.tipo === 'multipla'}
    <fieldset class="alternativas">
      <legend class="so-leitor">Alternativas</legend>
      {#each detalhes.alternativas as a, k}
        <label class:marcada={escolhida === k}>
          <input type="radio" name={`q-${id}`} value={k} onchange={() => ((escolhida = k), (resultado = null))} />
          <span class="letra mono">{String.fromCharCode(97 + k)})</span>
          <span>{@html a.html}</span>
        </label>
      {/each}
    </fieldset>

  <!-- ARRASTAR -->
  {:else if detalhes.tipo === 'arrastar'}
    <p class="legenda">Arraste cada item para o seu lugar, ou clique no item e depois no lugar (também funciona pelo teclado).</p>
    <div class="banco" role="group" aria-label="Itens para associar">
      {#each itensSoltos as i}
        <button
          type="button"
          class="ficha"
          class:selecionada={itemSelecionado === i.id}
          aria-pressed={itemSelecionado === i.id}
          aria-label={rotuloPlano(i.html)}
          draggable="true"
          ondragstart={(e) => e.dataTransfer?.setData('text/plain', i.id)}
          onclick={() => (itemSelecionado = itemSelecionado === i.id ? null : i.id)}
        >{@html i.html}</button>
      {/each}
      {#if itensSoltos.length === 0}<span class="legenda">Todos os itens foram colocados.</span>{/if}
    </div>
    <div class="alvos">
      {#each detalhes.alvos as a}
        <div
          class="alvo"
          role="button"
          tabindex="0"
          aria-label={`Colocar aqui o item selecionado`}
          ondragover={(e) => e.preventDefault()}
          ondrop={(e) => {
            e.preventDefault();
            const item = e.dataTransfer?.getData('text/plain');
            if (item) soltar(item, a.id);
          }}
          onclick={() => clicarAlvo(a.id)}
          onkeydown={(e) => (e.key === 'Enter' || e.key === ' ') && (e.preventDefault(), clicarAlvo(a.id))}
        >
          <span class="nome-alvo">{@html a.html}</span>
          {#each itensNoAlvo(a.id) as i}
            <button
              type="button"
              class="ficha colocada"
              class:errada={resultado === 'errado' && gabaritoUsado[i.id] !== a.id}
              onclick={(e) => {
                e.stopPropagation();
                const { [i.id]: _, ...resto } = associacao;
                associacao = resto;
                resultado = null;
              }}
              aria-label="Tirar este item daqui"
            >{@html i.html} ×</button>
          {/each}
        </div>
      {/each}
    </div>

  <!-- SLIDER -->
  {:else if detalhes.tipo === 'slider'}
    <label class="slider">
      <span class="valor mono" aria-live="polite">{virgula(valor)} {detalhes.unidade}</span>
      <input type="range" min={detalhes.min} max={detalhes.max} step={detalhes.passo} bind:value={valor} oninput={() => (resultado = null)} aria-label="Valor da resposta" />
      <span class="limites legenda"><span>{virgula(detalhes.min)}</span><span>{virgula(detalhes.max)}</span></span>
    </label>

  <!-- PREENCHER DIAGRAMA -->
  {:else}
    <p class="legenda">Toque na ficha que completa cada lacuna, ou arraste-a até lá com o mouse. Tocar de novo tira a ficha.</p>
    <div class="lacunas">
      {#each detalhes.lacunas as l, k}
        {@const posta = l.opcoes.find((o) => o.valor === preenchido[k])}
        <div class="lacuna" class:errada={resultado === 'errado' && preenchido[k] !== l.correta} role="group" aria-labelledby={`lac-${id}-${k}`}>
          <div class="frase">
            <span id={`lac-${id}-${k}`}>{@html l.rotulo}</span>
            <span class="vaga" class:cheia={posta} class:alvo-ativo={arraste?.k === k} bind:this={vagas[k]}>
              {#if posta}{@html posta.html}{:else}<span class="so-leitor">lacuna vazia</span>{/if}
            </span>
          </div>
          <div class="opcoes">
            {#each l.opcoes as o}
              {@const indo = arraste?.k === k && arraste.valor === o.valor}
              <button
                type="button"
                class="ficha opcao"
                class:usada={preenchido[k] === o.valor}
                class:indo
                style:transform={indo && arraste ? `translate(${arraste.dx}px, ${arraste.dy}px)` : undefined}
                aria-pressed={preenchido[k] === o.valor}
                aria-label={o.html.includes('katex') ? rotuloPlano(o.html) : undefined}
                onpointerdown={(e) => pegar(e, k, o.valor)}
                onpointermove={mover}
                onpointerup={largar}
                onpointercancel={() => (arraste = null)}
                onclick={() => tocarFicha(k, o.valor)}
              >{@html o.html}</button>
            {/each}
          </div>
        </div>
      {/each}
    </div>
  {/if}

  <div class="acoes">
    <button type="button" class="botao botao-principal" onclick={verificar} disabled={!podeVerificar}>Verificar</button>
    <button type="button" class="botao botao-secundario" onclick={pedirDica} disabled={acabaramDicas}>
      {dicasVistas.length === 0 ? 'Pedir uma dica' : acabaramDicas ? 'Sem mais dicas' : 'Outra dica'}
    </button>
    <button type="button" class="botao botao-secundario" onclick={() => ((verResolucao = !verResolucao), (viuResolucao = true))}>
      {verResolucao ? 'Esconder resolução' : 'Ver resolução'}
    </button>
    <button type="button" class="botao botao-secundario" aria-pressed={salva} onclick={() => { salva = alternarSalva(id); sincronizarLogo(); }}>{salva ? '✓ Salva' : 'Salvar'}</button>
  </div>

  <div aria-live="polite">
    {#if resultado}
      <div class={`msg ${resultado}`}>
        <strong>{resultado === 'certo' ? 'Certo!' : 'Ainda não.'}</strong>
        {#if explicacao}<span>{@html explicacao}</span>{/if}
      </div>
    {/if}
    {#if dicasVistas.length}
      <ol class="dicas">
        {#each dicasVistas as d, k}<li><strong>Dica {k + 1}:</strong> {@html d}</li>{/each}
      </ol>
    {/if}
    {#if verResolucao}
      <div class="resolucao"><strong>Resolução comentada.</strong> {@html html.resolucao}</div>
    {/if}
  </div>
</div>

<style>
  .q {
    display: grid;
    grid-template-columns: minmax(0, 1fr); /* uma lacuna com texto longo não alarga o cartão no celular */
    gap: var(--espaco-3);
  }
  /* equação de reação longa no enunciado (ex.: \ce{[Cu(H2O)6]^2+ + 4 NH3 <=> ...}): rola dentro do cartão em vez de alargar a página */
  .q :global(.katex-display),
  .enunciado > div {
    overflow-x: auto;
    overflow-y: hidden;
    max-width: 100%;
  }
  .q > :global(*),
  .lacunas > :global(*) {
    min-width: 0; /* filhos da grade podem encolher abaixo do conteúdo (a fórmula rola) */
  }
  .numero {
    margin: 0 0 var(--espaco-1);
    color: var(--destaque-texto);
  }
  .alternativas {
    border: 0;
    margin: 0;
    padding: 0;
    display: grid;
    gap: var(--espaco-2);
  }
  .alternativas label {
    display: flex;
    gap: var(--espaco-2);
    align-items: baseline;
    padding: var(--espaco-2) var(--espaco-3);
    border: var(--borda-fina) solid var(--borda);
    border-radius: var(--raio-sm);
    cursor: pointer;
    min-height: var(--altura-toque);
  }
  .alternativas label.marcada {
    border-color: var(--destaque);
    background: var(--destaque-suave);
  }
  .alternativas input {
    accent-color: var(--destaque);
    flex: none;
    width: 1.25rem; /* botão de opção maior que o padrão de 13 px; o rótulo inteiro também é clicável */
    height: 1.25rem;
  }
  .banco,
  .alvos {
    display: flex;
    flex-wrap: wrap;
    gap: var(--espaco-2);
  }
  .alvos {
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(calc(var(--espaco-6) * 3), 1fr));
  }
  .alvo {
    display: grid;
    gap: var(--espaco-2);
    align-content: start;
    min-height: calc(var(--altura-toque) * 2);
    padding: var(--espaco-3);
    border: var(--borda-fina) dashed var(--texto-secundario);
    border-radius: var(--raio-sm);
    cursor: pointer;
  }
  .nome-alvo {
    font-weight: 600;
    color: var(--texto);
  }
  .ficha {
    min-height: var(--altura-toque);
    padding: var(--espaco-1) var(--espaco-3);
    border: var(--borda-fina) solid var(--borda);
    border-radius: var(--raio-pilula);
    background: var(--superficie);
    color: var(--texto);
    font: inherit;
    cursor: grab;
  }
  .ficha.selecionada {
    outline: var(--contorno-foco) solid var(--destaque);
    background: var(--destaque-suave);
  }
  .ficha.colocada {
    background: var(--destaque-suave);
    color: var(--destaque-texto);
    cursor: pointer;
  }
  .ficha.errada,
  .lacuna.errada .vaga {
    outline: var(--contorno-foco) solid var(--erro);
  }
  .slider {
    display: grid;
    gap: var(--espaco-2);
  }
  .valor {
    font-size: var(--tamanho-h3);
    color: var(--texto);
  }
  .slider input {
    width: 100%;
    min-height: var(--altura-toque);
    accent-color: var(--destaque);
  }
  .limites {
    display: flex;
    justify-content: space-between;
  }
  .lacunas {
    display: grid;
    gap: var(--espaco-3);
  }
  .lacuna {
    display: grid;
    grid-template-columns: minmax(0, 1fr);
    gap: var(--espaco-2);
    padding-bottom: var(--espaco-3);
    border-bottom: var(--borda-fina) solid var(--borda);
  }
  .frase,
  .opcoes {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: var(--espaco-2);
  }
  .frase > span {
    min-width: 0;
    max-width: 100%;
    overflow-x: auto; /* fórmula longa rola dentro da lacuna em vez de alargar a página */
    overflow-y: hidden;
  }
  .frase > .vaga {
    display: inline-flex;
    align-items: center;
    min-width: min(100%, calc(var(--espaco-6) * 2));
    min-height: var(--altura-toque);
    padding: var(--espaco-1) var(--espaco-3);
    border: var(--borda-fina) dashed var(--texto-secundario);
    border-radius: var(--raio-sm);
  }
  .vaga.cheia {
    border-style: solid;
    border-color: var(--destaque);
    background: var(--destaque-suave);
    color: var(--destaque-texto);
  }
  .vaga.alvo-ativo {
    outline: var(--contorno-foco) solid var(--destaque);
  }
  .ficha.opcao {
    max-width: 100%;
    border-radius: var(--raio-sm);
    text-align: left;
    user-select: none;
  }
  .ficha.usada {
    border-style: dashed;
    border-color: var(--destaque);
    color: var(--texto-secundario);
  }
  .ficha.indo {
    position: relative;
    z-index: 2;
    cursor: grabbing;
  }
  .acoes {
    display: flex;
    flex-wrap: wrap;
    gap: var(--espaco-2);
  }
  .msg,
  .resolucao {
    padding: var(--espaco-2) var(--espaco-3);
    border-radius: var(--raio-sm);
    margin-top: var(--espaco-2);
  }
  .msg.certo,
  .resolucao {
    background: var(--destaque-suave);
    color: var(--destaque-texto);
  }
  .resolucao {
    color: var(--texto);
  }
  .msg.errado {
    background: var(--erro-suave);
    color: var(--erro);
  }
  .dicas {
    margin: var(--espaco-2) 0 0;
    padding-left: var(--espaco-4);
    display: grid;
    gap: var(--espaco-1);
  }
</style>

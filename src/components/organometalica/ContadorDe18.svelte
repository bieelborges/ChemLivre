<script lang="ts">
  // ============================================================
  // ContadorDe18.svelte — ÂNCORA do módulo 14a: o aluno monta um complexo e conta os elétrons.
  //
  // Escolhe o metal, a carga, uma ligação M–M (opcional) e toca nos ligantes (Tab. 13.1 do Miessler,
  // p. 473–474). ANTES de ver a conta, prevê: menos de 18, 18 ou mais de 18. Então aparecem os DOIS métodos
  // lado a lado, com o mesmo peso visual (o livro não privilegia nenhum, p. 474): A (par doador, iônico,
  // com o estado de oxidação) e B (ligante neutro). Cada um mostra a conta linha a linha e uma barra até 18.
  // Mudar o complexo esconde a conta de novo: prever vem antes de ver (regra do projeto).
  // Os exemplos do livro carregam um complexo pronto, com a página e a marca "calculado" quando o livro não
  // dá o total.
  //
  // Toda a química vem de src/lib/organometalica.ts (testado). Nada de campo de digitar: só botões.
  // Teclado: todos os controles são botões nativos (Tab, Enter/Espaço); o grupo do metal usa ← →.
  // Props: descricao (obrigatório).
  // ============================================================
  import {
    COMPLEXOS,
    FONTE_CONTAGEM,
    LIGANTES,
    METAIS,
    comparar18,
    complexoDoLivro,
    configuracaoD,
    contarEletrons,
    eletronsDoMetal,
    estadoDeOxidacao,
    formulaDaComposicao,
    formulaLegivel,
    metodoADisponivel,
    nc,
    rotuloLigante,
    sinal,
    sitios,
    type Comparacao18,
    type Composicao,
    type Contagem,
  } from '../../lib/organometalica';

  interface Props {
    descricao: string;
  }
  let { descricao }: Props = $props();

  // ---------- grupos de ligantes na paleta (ordem pela doação no método B, como na Tab. 13.1) ----------
  const GRUPOS: { titulo: string; ids: string[] }[] = [
    { titulo: 'Um elétron (neutro)', ids: ['H', 'Cl', 'F', 'OH', 'CN', 'CH3', 'NO_ang'] },
    { titulo: 'Um par', ids: ['CO', 'PR3', 'NH3', 'CNR', 'C2H4', 'carbeno', 'oxo'] },
    { titulo: 'Três ou mais', ids: ['NO_lin', 'alil3', 'carbino', 'nitreto', 'en', 'bipy', 'butadieno', 'Cp5', 'C6H6', 'C7H7'] },
  ];
  const MAX_SITIOS = 9; // o maior NC dos exemplos (Cp₂TaH₃, p. 546)
  const CARGA_MIN = -3;
  const CARGA_MAX = 3;

  // ---------- estado do complexo montado ----------
  let metal = $state('Cr');
  let carga = $state(0);
  let mm = $state(0);
  let lista = $state<[string, number][]>([['CO', 6]]);
  let previsao = $state<Comparacao18 | null>(null);
  let semPrever = $state(false);

  const comp: Composicao = $derived({ metal, carga, ligantes: lista, ligacoes_MM: mm });
  const vazio = $derived(lista.length === 0);
  const sitiosUsados = $derived(nc(comp));
  const doLivro = $derived(complexoDoLivro(comp));
  const temA = $derived(metodoADisponivel(comp));
  const contA: Contagem | null = $derived(vazio || !temA ? null : contarEletrons(comp, 'A'));
  const contB: Contagem | null = $derived(vazio ? null : contarEletrons(comp, 'B'));
  const total = $derived(contB?.total ?? 0);
  const mostrar = $derived(!vazio && (previsao !== null || semPrever));

  // qualquer mudança no complexo esconde a conta de novo
  function mudou() {
    previsao = null;
    semPrever = false;
  }
  function adicionar(id: string) {
    if (sitiosUsados + sitios(id) > MAX_SITIOS) return;
    const i = lista.findIndex(([x]) => x === id);
    if (i >= 0) lista[i] = [id, lista[i][1] + 1];
    else lista.push([id, 1]);
    mudou();
  }
  function remover(id: string) {
    const i = lista.findIndex(([x]) => x === id);
    if (i < 0) return;
    if (lista[i][1] > 1) lista[i] = [id, lista[i][1] - 1];
    else lista.splice(i, 1);
    mudou();
  }
  function limpar() {
    lista = [];
    mm = 0;
    carga = 0;
    mudou();
  }
  function carregar(id: string) {
    const c = COMPLEXOS.find((x) => x.id === id)!;
    metal = c.metal;
    carga = c.carga;
    mm = c.ligacoes_MM;
    lista = c.ligantes.map(([l, n]) => [l, n] as [string, number]);
    mudou();
  }
  function trocarMetal(m: string) {
    metal = m;
    mudou();
  }
  function teclaMetal(ev: KeyboardEvent, i: number) {
    let n = i;
    if (ev.key === 'ArrowRight' || ev.key === 'ArrowDown') n = (i + 1) % METAIS.length;
    else if (ev.key === 'ArrowLeft' || ev.key === 'ArrowUp') n = (i - 1 + METAIS.length) % METAIS.length;
    else return;
    ev.preventDefault();
    trocarMetal(METAIS[n]);
    (ev.currentTarget as HTMLElement).parentElement?.querySelectorAll<HTMLElement>('button')[n]?.focus();
  }

  const OPCOES: Comparacao18[] = ['menos', 'igual', 'mais'];
  const NOME_COMP: Record<Comparacao18, string> = { menos: 'menos de 18', igual: '18', mais: 'mais de 18' };
  const acertou = $derived(previsao !== null && previsao === comparar18(total));
  const NO_LIVRO: Record<string, string> = {
    ambos: 'o livro conta nos dois métodos',
    total: 'o livro dá só o total',
    calculado: 'calculado aqui (o livro não dá o total)',
  };

  // ---------- barra de cada método (escala 0 a 24 e⁻, marca em 18) ----------
  const ESCALA = 24;
  const pct = (v: number) => `${(Math.max(0, v) / ESCALA) * 100}%`;
  function segmentos(c: Contagem) {
    // parcelas positivas empilhadas; a negativa (carga de cátion no B) aparece como um trecho riscado no fim
    let x = 0;
    const pos = c.parcelas.filter((p) => p.valor > 0).map((p, i) => {
      const s = { ini: x, val: p.valor, i };
      x += p.valor;
      return s;
    });
    const neg = c.parcelas.filter((p) => p.valor < 0).reduce((s, p) => s + p.valor, 0);
    return { pos, neg, soma: x };
  }
</script>

<section class="contador cartao" data-area="elementos" aria-label={descricao}>
  <!-- ======== exemplos do livro ======== -->
  <div class="linha">
    <span class="rot">Exemplos do livro</span>
    <div class="fichas" role="group" aria-label="Carregar um complexo do livro">
      {#each COMPLEXOS as c}
        <button type="button" class="ficha" aria-pressed={doLivro?.id === c.id} onclick={() => carregar(c.id)}>
          {formulaLegivel(c.formula.replace(/ \(.*\)$/, ''))}
        </button>
      {/each}
    </div>
  </div>

  <div class="montagem">
    <!-- ======== metal, carga e M–M ======== -->
    <div class="coluna">
      <span class="rot" id="rot-metal">Metal</span>
      <div class="metais" role="radiogroup" aria-labelledby="rot-metal">
        {#each METAIS as m, i}
          <button
            type="button"
            role="radio"
            class="metal"
            aria-checked={metal === m}
            tabindex={metal === m ? 0 : -1}
            onclick={() => trocarMetal(m)}
            onkeydown={(ev) => teclaMetal(ev, i)}>{m}</button
          >
        {/each}
      </div>
      <p class="sec">m = {eletronsDoMetal(metal)} elétrons de valência (grupo)</p>

      <div class="passo">
        <span class="rot" id="rot-carga">Carga do complexo</span>
        <div class="stepper" role="group" aria-labelledby="rot-carga">
          <button type="button" class="botao-mini" aria-label="Diminuir a carga" disabled={carga <= CARGA_MIN} onclick={() => { carga--; mudou(); }}>−</button>
          <output class="mono valor" aria-live="polite">{sinal(carga)}</output>
          <button type="button" class="botao-mini" aria-label="Aumentar a carga" disabled={carga >= CARGA_MAX} onclick={() => { carga++; mudou(); }}>+</button>
        </div>
      </div>

      <button type="button" class="alterna" aria-pressed={mm === 1} onclick={() => { mm = mm ? 0 : 1; mudou(); }}>
        <span class="caixa" aria-hidden="true">{mm ? '✓' : ''}</span> uma ligação M–M (+1 e⁻ por metal)
      </button>
    </div>

    <!-- ======== paleta de ligantes ======== -->
    <div class="coluna larga">
      <span class="rot">Toque num ligante para pôr no metal <span class="sec">({sitiosUsados} de {MAX_SITIOS} sítios)</span></span>
      {#each GRUPOS as g}
        <div class="grupo" role="group" aria-label={g.titulo}>
          <span class="sec gtit">{g.titulo}</span>
          {#each g.ids as id}
            {@const cheio = sitiosUsados + sitios(id) > MAX_SITIOS}
            <button type="button" class="lig" disabled={cheio} aria-label={`Adicionar ${rotuloLigante(id)}`} onclick={() => adicionar(id)}>
              {rotuloLigante(id)}
            </button>
          {/each}
        </div>
      {/each}
    </div>
  </div>

  <!-- ======== o complexo montado ======== -->
  <div class="montado">
    <div class="formula" aria-live="polite">
      <span class="f">{vazio ? `[${metal}]` : formulaDaComposicao(comp)}</span>
      {#if doLivro}
        <span class="selo">Miessler p. {doLivro.pagina} · {NO_LIVRO[doLivro.no_livro]}</span>
      {/if}
    </div>
    <div class="fichas" role="group" aria-label="Ligantes no metal (toque para tirar um)">
      {#each lista as [id, n]}
        <button type="button" class="ficha tirar" aria-label={`Tirar um ${rotuloLigante(id)} (há ${n})`} onclick={() => remover(id)}>
          {n} × {rotuloLigante(id)} <span aria-hidden="true">−</span>
        </button>
      {/each}
      {#if !vazio}<button type="button" class="ficha" onclick={limpar}>limpar</button>{/if}
    </div>
  </div>

  {#if vazio}
    <p class="sec">Ponha ao menos um ligante para contar.</p>
  {:else}
    <!-- ======== prever antes de ver ======== -->
    <div class="prever" role="group" aria-label="Prever a contagem">
      <span class="rot">Antes de ver: o total é</span>
      {#each OPCOES as op}
        <button type="button" class="botao-mini opcao" aria-pressed={previsao === op} onclick={() => (previsao = op)}>{NOME_COMP[op]}</button>
      {/each}
      {#if previsao === null && !semPrever}
        <button type="button" class="link" onclick={() => (semPrever = true)}>ver sem prever</button>
      {/if}
    </div>

    <div aria-live="polite">
      {#if mostrar && contB}
        {#if previsao !== null}
          <p class="retorno">
            <strong>{acertou ? 'Acertou.' : 'Não foi desta vez.'}</strong>
            Deu {total} elétrons ({NOME_COMP[comparar18(total)]}).
          </p>
        {/if}
        <div class="metodos">
          {#each [{ m: 'A', t: 'Método A: par doador (iônico)', c: contA }, { m: 'B', t: 'Método B: ligante neutro', c: contB }] as col}
            <div class="metodo">
              <h4>{col.t}</h4>
              {#if col.c}
                {@const sg = segmentos(col.c)}
                <ol class="conta">
                  {#each col.c.parcelas as p}
                    <li><span>{p.rotulo}</span><span class="mono">{p.valor < 0 ? '−' + Math.abs(p.valor) : p.valor}</span></li>
                  {/each}
                  <li class="tot"><span>total</span><span class="mono">{col.c.total} e⁻</span></li>
                </ol>
                <div class="barra" aria-hidden="true">
                  {#each sg.pos as s}
                    <span class="seg" class:alt={s.i % 2 === 1} style:left={pct(s.ini)} style:width={pct(s.val)}></span>
                  {/each}
                  {#if sg.neg < 0}
                    <span class="seg menos" style:left={pct(sg.soma + sg.neg)} style:width={pct(-sg.neg)}></span>
                  {/if}
                  <span class="marca18" style:left={pct(18)}><span>18</span></span>
                </div>
              {:else}
                <p class="sec">O livro não dá a carga formal do carbino no método A (Tab. 13.1); conte pelo B.</p>
              {/if}
            </div>
          {/each}
        </div>
        <p class="sec">
          {#if temA}Estado de oxidação {sinal(estadoDeOxidacao(comp))} (só o método A o usa) · d<sup>{configuracaoD(comp)}</sup> ·{/if}
          NC {sitiosUsados} (cada η⁵-C₅H₅ ocupa 3 sítios, p. 512)
        </p>
        {#if doLivro?.nota}<p class="sec">{doLivro.nota}</p>{/if}
      {/if}
    </div>
  {/if}
  <p class="sec fonte">{FONTE_CONTAGEM}. Os {LIGANTES.length} ligantes são os da Tab. 13.1 (o F⁻ entra por analogia com os demais halogenetos).</p>
</section>

<style>
  .contador {
    display: grid;
    gap: var(--espaco-3);
    min-width: 0;
  }
  .linha,
  .coluna {
    display: grid;
    gap: var(--espaco-2);
    min-width: 0;
  }
  .montagem {
    display: grid;
    grid-template-columns: minmax(14rem, 1fr) minmax(0, 2fr);
    gap: var(--espaco-4);
  }
  @media (max-width: 720px) {
    .montagem {
      grid-template-columns: 1fr;
    }
  }
  .rot {
    font-weight: 600;
    font-size: var(--tamanho-rotulo);
    color: var(--texto);
  }
  .sec {
    margin: 0;
    color: var(--texto-secundario);
    font-size: var(--tamanho-rotulo);
    line-height: var(--linha-rotulo);
  }
  .fonte {
    font-size: var(--tamanho-legenda);
  }
  .fichas,
  .metais,
  .grupo {
    display: flex;
    flex-wrap: wrap;
    gap: var(--espaco-1);
    align-items: center;
  }
  .gtit {
    flex-basis: 100%;
  }
  button {
    font: inherit;
    cursor: pointer;
  }
  button:disabled {
    cursor: not-allowed;
    opacity: 0.45;
  }
  button:focus-visible {
    outline: var(--contorno-foco) solid var(--destaque);
    outline-offset: 2px;
  }
  .ficha,
  .lig,
  .metal,
  .botao-mini,
  .alterna {
    min-width: var(--altura-toque);
    min-height: var(--altura-toque);
    padding: 0 var(--espaco-3);
    font-size: var(--tamanho-rotulo);
    color: var(--texto);
    background: var(--superficie);
    border: var(--borda-fina) solid var(--borda);
    border-radius: var(--raio-pilula);
  }
  .metal {
    min-width: var(--altura-toque);
    padding: 0 var(--espaco-2);
    font-family: var(--fonte-mono);
  }
  .lig:hover:not(:disabled),
  .ficha:hover,
  .metal:hover,
  .botao-mini:hover:not(:disabled) {
    background: var(--area-suave);
  }
  /* selecionado: fundo da área E contorno grosso (a cor não é a única pista; aria-checked/pressed também) */
  .metal[aria-checked='true'],
  .ficha[aria-pressed='true'],
  .opcao[aria-pressed='true'] {
    background: var(--area-suave);
    border-color: var(--area);
    border-width: 2px;
    font-weight: 700;
  }
  .tirar {
    border-style: dashed;
  }
  .stepper {
    display: inline-flex;
    align-items: center;
    gap: var(--espaco-2);
  }
  .valor {
    min-width: 3ch;
    text-align: center;
  }
  .alterna {
    display: inline-flex;
    align-items: center;
    gap: var(--espaco-2);
    justify-self: start;
  }
  .caixa {
    display: inline-grid;
    place-items: center;
    width: 1.1rem;
    height: 1.1rem;
    border: 2px solid var(--texto-secundario);
    border-radius: 4px;
    font-size: 0.8rem;
  }
  .alterna[aria-pressed='true'] .caixa {
    border-color: var(--area);
    color: var(--area);
  }
  .passo {
    display: grid;
    gap: var(--espaco-1);
  }
  .montado {
    display: grid;
    gap: var(--espaco-2);
    padding-top: var(--espaco-3);
    border-top: var(--borda-fina) solid var(--borda);
  }
  .formula {
    display: flex;
    flex-wrap: wrap;
    align-items: baseline;
    gap: var(--espaco-2) var(--espaco-3);
  }
  .f {
    font-family: var(--fonte-mono);
    font-size: var(--tamanho-h3);
    color: var(--texto);
  }
  .selo {
    padding: 2px var(--espaco-2);
    border-radius: var(--raio-pilula);
    background: var(--area-suave);
    color: var(--area);
    font-size: var(--tamanho-legenda);
    font-weight: 600;
  }
  .prever {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: var(--espaco-2);
  }
  .opcao {
    min-width: 7.5rem; /* largura fixa: os botões não mudam de lugar */
  }
  .link {
    min-height: var(--altura-toque);
    padding: 0 var(--espaco-2);
    background: none;
    border: 0;
    color: var(--destaque-texto);
    text-decoration: underline;
    font-size: var(--tamanho-rotulo);
  }
  .retorno {
    margin: 0;
  }
  .metodos {
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: var(--espaco-4);
  }
  @media (max-width: 560px) {
    .metodos {
      grid-template-columns: 1fr;
    }
  }
  .metodo {
    display: grid;
    gap: var(--espaco-2);
    align-content: start;
    padding: var(--espaco-3);
    border: var(--borda-fina) solid var(--borda);
    border-radius: var(--raio-sm);
  }
  h4 {
    margin: 0;
    font-size: var(--tamanho-rotulo);
    color: var(--texto);
  }
  .conta {
    list-style: none;
    margin: 0;
    padding: 0;
    display: grid;
    gap: 2px;
    font-size: var(--tamanho-rotulo);
  }
  .conta li {
    display: flex;
    justify-content: space-between;
    gap: var(--espaco-2);
  }
  .conta .tot {
    border-top: var(--borda-fina) solid var(--borda);
    padding-top: 2px;
    font-weight: 700;
    color: var(--texto);
  }
  .mono {
    font-family: var(--fonte-mono);
  }
  .barra {
    position: relative;
    height: 22px;
    margin: var(--espaco-2) 0 var(--espaco-3);
    background: var(--fundo);
    border: var(--borda-fina) solid var(--borda);
    border-radius: 4px;
  }
  .seg {
    position: absolute;
    top: 0;
    bottom: 0;
    background: var(--area);
    border-right: 2px solid var(--superficie);
  }
  .seg.alt {
    background: var(--area-suave);
    box-shadow: inset 0 0 0 2px var(--area);
  }
  .seg.menos {
    background: repeating-linear-gradient(45deg, var(--superficie) 0 3px, var(--texto-secundario) 3px 5px);
  }
  .marca18 {
    position: absolute;
    top: -4px;
    bottom: -4px;
    width: 0;
    border-left: 2px dashed var(--texto);
  }
  .marca18 span {
    position: absolute;
    top: 100%;
    left: -1ch;
    font-family: var(--fonte-mono);
    font-size: var(--tamanho-legenda);
    color: var(--texto);
  }
</style>

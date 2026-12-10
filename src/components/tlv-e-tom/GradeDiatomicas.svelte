<script lang="ts">
  // ============================================================
  // GradeDiatomicas.svelte — a família das diatômicas (H₂, Li₂ … Ne₂, íons do O₂) num só olhar: MAPA DE VALORES.
  //
  // Três modos combináveis (botões, como na Tabela periódica viva do módulo 1, com o mesmo modelo de escala):
  //  - Tamanho = comprimento de ligação (CRC; se o CRC não traz, o do Miessler, e o cartão avisa). Diâmetro de 20% a 100%
  //    da casa (tamanhoDaCasa): a diferença tem de saltar aos olhos (área 25:1);
  //  - Cor = ordem de ligação (escala sequencial com legenda em espectro) OU magnetismo (duas aparências: listrado =
  //    paramagnético, liso = diamagnético; a cor nunca é a única pista);
  //  - Valor = os números escritos na casa.
  // "Sem dado" (nenhuma fonte traz) é tracejado, nunca zero. Valores DERIVADOS (sem fonte de livro) não viram cor nem
  // tamanho: o cartão os mostra à parte, com o rótulo "pelas regras".
  // Tocar numa espécie abre o cartão colado a ela (mini-diagrama, valores e fontes) e o botão "Montar no diagrama"
  // manda a espécie para a âncora (DiagramaOM). Teclado: ← → (Home/End) andam; Enter abre.
  // ============================================================
  import '../estrutura-atomica/escala.css';
  import CartaoItem from '../visuais/CartaoItem.svelte';
  import EspectroLegenda from '../visuais/EspectroLegenda.svelte';
  import MiniDiagramaOM from './MiniDiagramaOM.svelte';
  import { especie as buscarEspecie } from '../../lib/tom';
  import {
    ESPECIES_DA_GRADE,
    valoresDaGrade,
    ordemComFonte,
    magnetismoComFonte,
    comprimentoComFonte,
    estadoFundamental,
    configuracaoOM,
    tamanhosComEscopo,
    ESCOPO_BLOCO_P,
    type EscopoDaEscala,
  } from '../../lib/tom-figuras';
  import { levarAoDiagrama } from '../../lib/tom-selecao.svelte';
  import { celulasDeEscala, legendaDaEscala, variaveisDaEscala, formatar, TAMANHO_MINIMO_DA_CASA } from '../../lib/estrutura-atomica';

  type Modo = 'tamanho' | 'cor' | 'valor';
  const MODOS: Modo[] = ['tamanho', 'cor', 'valor'];
  interface Props {
    descricao: string;
    /** espécies, na ordem (ids do JSON); padrão: H₂, Li₂ … Ne₂ com os íons do O₂ */
    especies?: string[];
    modo?: Modo[];
    /** o que a cor mostra ao abrir */
    cor?: 'ordem' | 'magnetismo';
    area?: string;
  }
  let { descricao, especies = ESPECIES_DA_GRADE, modo = ['tamanho', 'cor'], cor = 'ordem', area = 'estrutura' }: Props = $props();
  const uid = $props.id();

  // svelte-ignore state_referenced_locally
  let ligados = $state<Modo[]>([...modo]);
  const ligado = (m: Modo) => ligados.includes(m);
  const alternar = (m: Modo) => (ligados = ligado(m) ? ligados.filter((x) => x !== m) : MODOS.filter((x) => x === m || ligados.includes(x)));
  // svelte-ignore state_referenced_locally
  let corDe = $state<'ordem' | 'magnetismo'>(cor);

  // ---------- valores (todos do modelo; null = sem dado) ----------
  // svelte-ignore state_referenced_locally
  const ids = especies;
  const comprimentos = valoresDaGrade(ids, 'comprimento');
  const ordens = valoresDaGrade(ids, 'ordem');
  const mags = ids.map((id) => magnetismoComFonte(id).valor);
  // Escala do tamanho (revisão de 09/12/2026, achado 11): por padrão só o bloco p (B₂–F₂ e íons do O₂), para as diferenças
  // de 110 a 160 pm saltarem aos olhos; "todas" põe H₂ e Li₂ na mesma régua (e o bloco p fica espremido).
  let escopo = $state<EscopoDaEscala>('bloco-p');
  const escala = $derived(tamanhosComEscopo(ids, comprimentos, escopo));
  const tamanhos = $derived(escala.tamanhos);
  const fora = $derived(escala.fora);
  const temEscopo = ids.some((id) => !ESCOPO_BLOCO_P.includes(id) && comprimentos[ids.indexOf(id)] !== null);
  const celulasOL = celulasDeEscala(ordens, 'sequencial');
  const faixasOL = legendaDaEscala(ordens);
  const formula = (id: string) => buscarEspecie(id).formula;
  const indiceExtremo = (lista: (number | null)[], qual: 'min' | 'max') => {
    let k = -1;
    lista.forEach((v, i) => {
      if (v !== null && (k < 0 || (qual === 'min' ? v < lista[k]! : v > lista[k]!))) k = i;
    });
    return k;
  };
  // menor e maior DENTRO da escala escolhida (os de fora não contam)
  const naEscala = $derived(comprimentos.map((c, i) => (tamanhos[i] === null ? null : c)));
  const iMenor = $derived(indiceExtremo(naEscala, 'min'));
  const iMaior = $derived(indiceExtremo(naEscala, 'max'));
  const virgula = (v: number) => formatar(v, Number.isInteger(v) ? 0 : v * 10 === Math.round(v * 10) ? 1 : 2);

  // ---------- cartão e teclado ----------
  let foco = $state(0);
  let aberta = $state<number | null>(null);
  let cartao: CartaoItem | undefined = $state();
  let fila: HTMLDivElement | undefined = $state();
  function abrir(i: number, el: HTMLElement) {
    aberta = i;
    foco = i;
    cartao?.abrir(el);
  }
  function tecla(e: KeyboardEvent, i: number) {
    let j: number | null = null;
    if (e.key === 'ArrowRight' || e.key === 'ArrowDown') j = Math.min(ids.length - 1, i + 1);
    else if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') j = Math.max(0, i - 1);
    else if (e.key === 'Home') j = 0;
    else if (e.key === 'End') j = ids.length - 1;
    if (j === null) return;
    e.preventDefault();
    foco = j;
    fila?.querySelector<HTMLButtonElement>(`[data-k="${j}"]`)?.focus();
  }
  function montar(id: string) {
    levarAoDiagrama(id);
    cartao?.fechar();
    const alvo = document.querySelector<HTMLElement>('[data-diagrama-om="recebe"]');
    const calmo = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    alvo?.scrollIntoView({ behavior: calmo ? 'auto' : 'smooth', block: 'start' });
    alvo?.focus({ preventScroll: true });
  }

  const sel = $derived(aberta !== null ? ids[aberta] : null);
  const selOL = $derived(sel ? ordemComFonte(sel) : null);
  const selMag = $derived(sel ? magnetismoComFonte(sel) : null);
  const selComp = $derived(sel ? comprimentoComFonte(sel) : null);
  const selEst = $derived(sel ? estadoFundamental(sel) : null);
  const temAlvo = $derived(typeof document !== 'undefined' && aberta !== null && !!document.querySelector('[data-diagrama-om="recebe"]'));
  const nomeMag = (t: 'para' | 'dia' | null) => (t === 'para' ? 'paramagnético' : t === 'dia' ? 'diamagnético' : 'sem dado');
  function rotuloAcessivel(i: number) {
    const c = comprimentos[i];
    const o = ordens[i];
    const foraTxt = ligado('tamanho') && fora[i] ? ' (fora da escala de tamanho)' : '';
    return `${formula(ids[i])}: comprimento ${c === null ? 'sem dado' : `${virgula(c)} pm`}${foraTxt}, ordem de ligação ${o === null ? 'sem dado' : virgula(o)}, ${nomeMag(mags[i])}`;
  }
</script>

<section class="grade-diatomicas escala-viva cartao" data-area={area} style={variaveisDaEscala()} aria-labelledby={`${uid}-t`} aria-describedby={`${uid}-d`}>
  <header class="topo">
    <h3 id={`${uid}-t`}>A família das diatômicas</h3>
    <p id={`${uid}-d`} class="so-leitor">{descricao}</p>
  </header>

  <div class="controles">
    <div class="linha" role="group" aria-label="Mostrar como (pode ligar vários juntos)">
      <span class="rotulo">Mostrar</span>
      <button type="button" class="pilula" aria-pressed={ligado('tamanho')} onclick={() => alternar('tamanho')}>Tamanho = comprimento</button>
      <button type="button" class="pilula" aria-pressed={ligado('cor')} onclick={() => alternar('cor')}>Cor</button>
      <button type="button" class="pilula" aria-pressed={ligado('valor')} onclick={() => alternar('valor')}>Valor</button>
    </div>
    {#if ligado('tamanho') && temEscopo}
      <div class="linha" role="group" aria-label="Escala do tamanho">
        <span class="rotulo">Escala do tamanho</span>
        <button type="button" class="pilula" aria-pressed={escopo === 'bloco-p'} onclick={() => (escopo = 'bloco-p')}>Só B₂–F₂ e íons do O₂</button>
        <button type="button" class="pilula" aria-pressed={escopo === 'todas'} onclick={() => (escopo = 'todas')}>Todas</button>
      </div>
    {/if}
    {#if ligado('cor')}
      <div class="linha" role="group" aria-label="O que a cor mostra">
        <span class="rotulo">Cor =</span>
        <button type="button" class="pilula" aria-pressed={corDe === 'ordem'} onclick={() => (corDe = 'ordem')}>Ordem de ligação</button>
        <button type="button" class="pilula" aria-pressed={corDe === 'magnetismo'} onclick={() => (corDe = 'magnetismo')}>Magnetismo</button>
      </div>
    {/if}
  </div>

  <div class="fila" bind:this={fila} role="group" aria-label="Espécies: setas para andar, Enter para abrir o cartão">
    {#each ids as id, i}
      {@const t = tamanhos[i]}
      {@const foraDaEscala = ligado('tamanho') && fora[i]}
      {@const semTam = ligado('tamanho') && t === null && !foraDaEscala}
      {@const olZero = ligado('cor') && corDe === 'ordem' && ordens[i] === 0}
      {@const c = celulasOL[i]}
      {@const semCor = ligado('cor') && (corDe === 'ordem' ? ordens[i] === null : mags[i] === null)}
      <button
        type="button"
        class="casa"
        data-k={i}
        tabindex={foco === i ? 0 : -1}
        aria-haspopup="dialog"
        aria-pressed={aberta === i}
        aria-label={rotuloAcessivel(i)}
        onclick={(e) => abrir(i, e.currentTarget)}
        onkeydown={(e) => tecla(e, i)}
        onfocus={() => (foco = i)}
      >
        <span class="lugar" aria-hidden="true">
        <span
          class="bola"
          class:sem-tamanho={semTam}
          class:fora={foraDaEscala}
          class:zero={olZero}
          class:sem-cor={semCor}
          class:para={ligado('cor') && corDe === 'magnetismo' && mags[i] === 'para'}
          class:dia={ligado('cor') && corDe === 'magnetismo' && mags[i] === 'dia'}
          style={`--d: ${ligado('tamanho') ? (t ?? 0.6) : 0.62};${ligado('cor') && corDe === 'ordem' && ordens[i] !== null ? ` background: ${c.fundo}; color: ${(t ?? 1) < 0.5 && ligado('tamanho') ? 'var(--texto)' : c.texto};` : ''}`}
          aria-hidden="true"
        >
          {#if (ligado('tamanho') ? (t ?? 0.6) : 0.62) >= 0.5}<span class="formula-dentro">{formula(id)}</span>{/if}
        </span>
        </span>
        <span class="nome" aria-hidden="true">{formula(id)}</span>
        <!-- marcas que não dependem do modo Valor: "OL 0" (é dado do livro, não falta de dado) e "fora da escala" -->
        {#if olZero && !ligado('valor')}<span class="marca mono" aria-hidden="true">OL 0</span>{/if}
        {#if foraDaEscala}<span class="marca" aria-hidden="true">fora da escala</span>{/if}
        {#if ligado('valor')}
          <span class="valores mono" aria-hidden="true">
            {#if ligado('tamanho') || !ligado('cor')}<span>{comprimentos[i] === null ? 's/d' : `${virgula(comprimentos[i]!)} pm`}</span>{/if}
            {#if !ligado('cor') || corDe === 'ordem'}<span>OL {ordens[i] === null ? 's/d' : virgula(ordens[i]!)}</span>{/if}
            {#if ligado('cor') && corDe === 'magnetismo'}<span>{mags[i] === null ? 's/d' : nomeMag(mags[i])}</span>{/if}
          </span>
        {/if}
      </button>
    {/each}
  </div>

  <div class="legenda bloco-legenda">
    {#if ligado('cor') && corDe === 'ordem'}
      <p>Cor = ordem de ligação (só a que o livro afirma):</p>
      <EspectroLegenda faixas={faixasOL} casas={1} comSemDado={false} />
      <p class="amostras">
        <span class="item"><span class="amostra zero"></span> contorno grosso e "OL 0" = ordem zero (o livro afirma: sem ligação líquida)</span>
        <span class="item"><span class="amostra vazia-cor"></span> hachura = sem ordem de ligação com fonte</span>
      </p>
    {:else if ligado('cor')}
      <p class="amostras">
        <span class="item"><span class="amostra para"></span> listrado = paramagnético</span>
        <span class="item"><span class="amostra dia"></span> liso = diamagnético</span>
        <span class="item"><span class="amostra vazia-cor"></span> hachura = sem dado</span>
      </p>
      <p>Magnetismo do livro (Miessler, Fig. 5.7, p. 126–128) ou, quando o livro não diz, do estado fundamental medido (CRC Handbook, 84ª ed., p. 9-81 a 9-83).</p>
    {/if}
    {#if ligado('tamanho') && iMenor >= 0}
      <p>
        Tamanho: o menor diâmetro ({Math.round(TAMANHO_MINIMO_DA_CASA * 100)}% da casa) é o {formula(ids[iMenor])}, {virgula(comprimentos[iMenor]!)} pm;
        o maior é o {formula(ids[iMaior])}, {virgula(comprimentos[iMaior]!)} pm. Escala de comparação, linear entre os dois.
        {#if escopo === 'bloco-p' && temEscopo}Contorno duplo = "fora da escala": tem comprimento (no cartão), mas não entra nesta régua.{/if}
      </p>
    {/if}
    <p>
      {#if ligado('tamanho')}Contorno tracejado = nenhuma fonte traz o comprimento (o círculo fica médio só para caber); Be₂ e Ne₂ não têm ligação para medir.{/if}
      {#if ligado('cor') && corDe === 'magnetismo'}Hachura cinza = sem magnetismo com fonte.{/if}
      Toque numa espécie para abrir o cartão.
    </p>
  </div>

  <CartaoItem bind:this={cartao} rotulo={sel ? `Ficha: ${formula(sel)}` : 'Ficha'} titulo={sel ? formula(sel) : ''}>
    {#if sel && selOL && selMag && selComp && selEst}
      <div class="ficha">
        <MiniDiagramaOM especie={sel} />
        <dl>
          <dt>Ordem de ligação</dt>
          <dd>
            {#if selOL.valor !== null}<span class="mono">{virgula(selOL.valor)}</span>
            {:else}sem dado do livro <span class="legenda">(pelas regras: {virgula(selEst.contagem.ordem)}, valor derivado)</span>{/if}
          </dd>
          <dt>Desemparelhados</dt>
          <dd><span class="mono">{selEst.magnetismo.desemparelhados}</span> <span class="legenda">(pelas regras)</span></dd>
          <dt>Magnetismo</dt>
          <dd>
            {#if selMag.valor}{nomeMag(selMag.valor)} <span class="legenda">({selMag.origem === 'CRC' ? selMag.fonte : 'o livro afirma'})</span>
            {:else}sem dado com fonte <span class="legenda">(pelas regras: {nomeMag(selEst.magnetismo.tipo)}, valor derivado)</span>{/if}
          </dd>
          <dt>Comprimento</dt>
          <dd>
            {#if selComp.valor !== null}<span class="mono">{virgula(selComp.valor)} pm</span> <span class="legenda">({selComp.origem})</span>
            {:else}sem dado: nenhuma das fontes consultadas traz{/if}
          </dd>
        </dl>
      </div>
      <p class="legenda mono">{configuracaoOM(sel)}</p>
      <p class="legenda">Fonte: {buscarEspecie(sel).fonte}{selComp.valor !== null ? `; comprimento: ${selComp.fonte}` : ''}.</p>
      {#if temAlvo}
        <button type="button" class="botao botao-secundario" onclick={() => montar(sel)}>Montar o {formula(sel)} no diagrama</button>
      {/if}
    {/if}
  </CartaoItem>
</section>

<style>
  .grade-diatomicas {
    display: grid;
    gap: var(--espaco-3);
    grid-template-columns: minmax(0, 1fr);
  }
  .topo h3 {
    margin: 0;
  }
  .controles {
    display: grid;
    gap: var(--espaco-2);
  }
  .linha {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: var(--espaco-1);
  }
  .pilula {
    min-height: var(--altura-toque);
    min-width: var(--altura-toque);
    padding: 0 var(--espaco-3);
    border: var(--borda-fina) solid var(--borda);
    border-radius: var(--raio-pilula);
    background: var(--superficie);
    color: var(--texto);
    font: inherit;
    font-size: var(--tamanho-rotulo);
    cursor: pointer;
  }
  .pilula[aria-pressed='true'] {
    background: var(--area-suave);
    border-color: var(--area);
    color: var(--area);
    font-weight: 600;
  }
  .fila {
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(84px, 1fr));
    gap: var(--espaco-2);
  }
  .casa {
    --casa: 76px;
    display: grid;
    justify-items: center;
    align-content: start;
    gap: 2px;
    padding: var(--espaco-1);
    border: var(--borda-fina) solid transparent;
    border-radius: var(--raio-sm);
    background: none;
    color: var(--texto);
    font: inherit;
    cursor: pointer;
  }
  .casa:hover,
  .casa[aria-pressed='true'] {
    border-color: var(--area);
  }
  .casa:focus-visible {
    outline: var(--contorno-foco) solid var(--destaque);
  }
  /* a casa (área de toque) é fixa; o círculo cresce ou encolhe dentro dela */
  .lugar {
    width: var(--casa);
    height: var(--casa);
    display: grid;
    place-items: center;
  }
  .bola {
    width: calc(var(--d) * var(--casa));
    height: calc(var(--d) * var(--casa));
    display: grid;
    place-items: center;
    border: 2px solid var(--texto);
    border-radius: 50%;
    background: var(--superficie);
  }
  /* sem comprimento: contorno tracejado (o tamanho fica médio, só para caber); sem cor: hachura cinza */
  .bola.sem-tamanho {
    border: 2px dashed var(--texto-secundario);
  }
  /* fora da escala escolhida: contorno duplo (tem dado, só não entra na régua) */
  .bola.fora {
    border: 4px double var(--texto-secundario);
  }
  /* ordem de ligação zero: contorno cheio e grosso, para não parecer "sem dado" */
  .bola.zero {
    border: 3px solid var(--texto);
  }
  .marca {
    font-size: var(--tamanho-legenda);
    color: var(--texto-secundario);
    line-height: 1.1;
  }
  .bola.sem-cor {
    background: repeating-linear-gradient(135deg, var(--fundo) 0 4px, var(--superficie) 4px 8px);
  }
  /* magnetismo: listrado forte = paramagnético; liso claro = diamagnético */
  .bola.para {
    background: repeating-linear-gradient(45deg, var(--area) 0 5px, var(--area-suave) 5px 10px);
  }
  .bola.dia {
    background: var(--area-suave);
  }
  .formula-dentro {
    font-family: var(--fonte-mono);
    font-size: var(--tamanho-rotulo);
    font-weight: 700;
  }
  .bola.para .formula-dentro {
    padding: 0 3px;
    border-radius: 4px;
    background: var(--superficie);
    color: var(--texto);
  }
  .nome {
    font-family: var(--fonte-mono);
    font-weight: 700;
  }
  .valores {
    display: grid;
    justify-items: center;
    font-size: var(--tamanho-legenda);
    line-height: 1.2;
  }
  .bloco-legenda {
    display: grid;
    gap: var(--espaco-1);
  }
  .bloco-legenda p {
    margin: 0;
  }
  .amostras {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: var(--espaco-1) var(--espaco-2);
  }
  .amostra {
    width: 18px;
    height: 18px;
    border-radius: 50%;
    border: 2px solid var(--texto);
  }
  .amostra.para {
    background: repeating-linear-gradient(45deg, var(--area) 0 3px, var(--area-suave) 3px 6px);
  }
  .amostra.dia {
    background: var(--area-suave);
  }
  .amostras .item {
    display: inline-flex;
    align-items: center;
    gap: var(--espaco-1);
  }
  .amostra {
    flex: none;
  }
  .amostra.zero {
    border-width: 3px;
    background: var(--superficie);
  }
  .amostra.vazia-cor {
    background: repeating-linear-gradient(135deg, var(--fundo) 0 3px, var(--superficie) 3px 6px);
  }
  .amostra.vazia {
    border-style: dashed;
    border-color: var(--texto-secundario);
    background: var(--fundo);
  }
  .ficha {
    display: flex;
    flex-wrap: wrap;
    gap: var(--espaco-3);
    align-items: start;
  }
  dl {
    display: grid;
    gap: 2px var(--espaco-2);
    margin: 0;
    min-width: 0;
    flex: 1 1 10rem;
  }
  dt {
    font-weight: 600;
    color: var(--texto);
  }
  dd {
    margin: 0 0 var(--espaco-1);
  }
</style>

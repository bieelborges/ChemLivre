<script module lang="ts">
  /** O que o DiagramaOM avisa pela prop aoAtualizar (contagem do que está montado agora). */
  export interface EstadoDoDiagrama {
    especie: string;
    ligantes: number;
    antiligantes: number;
    naoLigantes: number;
    ordem: number;
    desemparelhados: number;
    completo: boolean;
    /** ids dos níveis de cada tipo (para realçar) */
    idsLigantes: string[];
    idsAntiligantes: string[];
  }
</script>

<script lang="ts">
  // ============================================================
  // DiagramaOM.svelte — recurso ÂNCORA do módulo 4 (TLV e TOM).
  // O aluno DISTRIBUI os elétrons nos orbitais moleculares; a cada toque
  // o modelo (src/lib/tom.ts) confere Aufbau, Pauli e Hund e explica o
  // porquê do erro. Com o diagrama completo, aparecem a ordem de ligação,
  // o magnetismo e a comparação com o livro.
  //
  // Dois modos (decisão do Gabriel, 28/11/2026: "faça os dois e compare"):
  //  - livre: o aluno põe os elétrons e leva o erro;
  //  - guiado: o recurso destaca a próxima vaga e diz a regra.
  // Alternador da mistura s–p: troca π2p e σ2p (Miessler, Fig. 5.7, p. 126).
  // Nenhuma regra química é escrita aqui: a tela só lê o modelo.
  //
  // Ajustes "visual primeiro" (09/12/2026):
  //  - o RÓTULO de cada nível abre um cartão colado ao nível (CartaoItem): tipo, forma em corte, fonte;
  //  - contadores de ordem de ligação e de desemparelhados sempre à vista (contam o que o aluno montou);
  //  - HOMO e LUMO marcados quando o diagrama fica completo;
  //  - a tecla M troca a mistura s–p (quando a espécie tem o alternador) e os níveis deslizam;
  //  - outras figuras da página podem pedir uma espécie (src/lib/tom-selecao.svelte.ts).
  // ============================================================
  import DiagramaEnergia from '../DiagramaEnergia.svelte';
  import CartaoItem from '../visuais/CartaoItem.svelte';
  import CorteOrbital from './CorteOrbital.svelte';
  import ReguaContribuicao from './ReguaContribuicao.svelte';
  import { infoDoNivel, homoLumo, contribuicao } from '../../lib/tom-figuras';
  import { selecaoTOM } from '../../lib/tom-selecao.svelte';
  import {
    ESPECIES,
    especie as buscarEspecie,
    niveis,
    orbitaisAtomicos,
    ocupacaoAtomica,
    preencher,
    contagemDeLigacao,
    magnetismo,
    proximoPasso,
    valoresDeReferencia,
    temAlternadorDeMistura,
    misturaDoLivro,
    carga,
    ocupacaoVazia,
    type Ocupacao,
    paraOAluno,
  } from '../../lib/tom';

  interface Props {
    especie?: string;
    modo?: 'livre' | 'guiado';
    /** mistura s–p inicial (padrão: a do livro para a espécie) */
    mistura?: boolean;
    descricao: string;
    /** só estas espécies nos botões (ids do JSON); sem a prop, todas */
    especies?: string[];
    /** ids de níveis em realce (ex.: a fórmula da ordem de ligação apontando os ligantes) */
    realce?: string[] | null;
    /** título visível do cartão */
    titulo?: string;
    /** atende aos pedidos "levar ao diagrama" de outras figuras (padrão: sim; ponha false nas cópias da página) */
    recebePedidos?: boolean;
    /** avisa, a cada mudança, a contagem do que está montado (para uma fórmula viva ou um selo ao lado) */
    aoAtualizar?: (estado: EstadoDoDiagrama) => void;
  }
  let {
    especie = 'O2',
    modo: modoInicial = 'livre',
    mistura: misturaInicial,
    descricao,
    especies,
    realce = null,
    titulo = 'Diagrama de orbitais moleculares',
    recebePedidos = true,
    aoAtualizar,
  }: Props = $props();

  const uid = $props.id(); // ids únicos, se a página tiver mais de um diagrama
  // ---------- estado ----------
  // svelte-ignore state_referenced_locally
  let id = $state(especie);
  // svelte-ignore state_referenced_locally
  let modo = $state<'livre' | 'guiado'>(modoInicial);
  // svelte-ignore state_referenced_locally
  let mistura = $state<boolean | null>(misturaInicial ?? misturaDoLivro(especie));
  // svelte-ignore state_referenced_locally
  let ocupacao = $state<Ocupacao>(ocupacaoVazia(niveis(especie, misturaInicial ?? undefined)));
  let previsao = $state<'para' | 'dia' | null>(null);

  const esp = $derived(buscarEspecie(id));
  const alternavel = $derived(temAlternadorDeMistura(esp));
  const m = $derived(alternavel && mistura !== null ? mistura : undefined);
  const doLivro = $derived(!alternavel || mistura === esp.mistura_sp);
  const oms = $derived(niveis(esp, m));
  const aos = $derived(orbitaisAtomicos(esp, m));
  const conf = $derived(preencher(esp, ocupacao, m));
  const contagem = $derived(contagemDeLigacao(ocupacao, oms));
  const mag = $derived(magnetismo(ocupacao));
  const ref = $derived(valoresDeReferencia(esp));
  const passo = $derived(modo === 'guiado' ? proximoPasso(esp, ocupacao, m) : null);
  const q = $derived(carga(esp));

  // o diagrama genérico recebe os orbitais atômicos (só leitura) + os OM (editáveis)
  const todosNiveis = $derived([...aos, ...oms]);
  const todaOcupacao = $derived({ ...ocupacaoAtomica(esp), ...ocupacao });
  function aoMudar(nova: Ocupacao) {
    const so: Ocupacao = {};
    for (const n of oms) so[n.id] = nova[n.id];
    ocupacao = so;
  }

  function trocarEspecie(novo: string) {
    id = novo;
    mistura = misturaDoLivro(novo);
    ocupacao = ocupacaoVazia(niveis(novo));
    previsao = null;
  }
  const recomecar = () => {
    ocupacao = ocupacaoVazia(oms);
    previsao = null;
  };

  // ---------- textos ----------
  const virgula = (x: number) => String(x).replace('.', ',');
  const nomeMag = (t: 'para' | 'dia') => (t === 'para' ? 'paramagnético' : 'diamagnético');
  const nomeCarga = $derived(q === 0 ? '' : q > 0 ? `cátion: ${q} elétron a menos que os átomos neutros` : `ânion: ${-q} elétron a mais que os átomos neutros`);
  const alertas = $derived([...conf.erros, ...conf.avisos].map((x) => x.nivel).filter((x): x is string => !!x));
  const grupos = [
    { nome: 'H e He', ids: ['H2', 'H2+', 'He2', 'He2+'] },
    { nome: '2º período', ids: ['Li2', 'Be2', 'B2', 'C2', 'N2', 'O2', 'F2', 'Ne2'] },
    { nome: 'Íons do O₂', ids: ['O2+', 'O2-'] },
    { nome: 'Heteronucleares', ids: ['CO', 'NO', 'HF'] },
  ];
  const formula = (x: string) => ESPECIES.find((e) => e.id === x)?.formula ?? x;
  const gruposVisiveis = $derived(
    especies ? grupos.map((g) => ({ ...g, ids: g.ids.filter((x) => especies.includes(x)) })).filter((g) => g.ids.length) : grupos,
  );

  // ---------- pedidos de outras figuras (ex.: "levar ao diagrama" da grade de diatômicas) ----------
  let ultimoPedido = 0;
  $effect(() => {
    const p = selecaoTOM.pedido;
    const pedida = selecaoTOM.especie;
    if (recebePedidos && p !== ultimoPedido && pedida && ESPECIES.some((e) => e.id === pedida)) {
      ultimoPedido = p;
      trocarEspecie(pedida);
    }
  });

  // avisa quem está ao lado (ex.: a cena da ordem de ligação) a cada mudança
  $effect(() => {
    aoAtualizar?.({
      especie: id,
      ligantes: contagem.ligantes,
      antiligantes: contagem.antiligantes,
      naoLigantes: contagem.naoLigantes,
      ordem: contagem.ordem,
      desemparelhados: mag.desemparelhados,
      completo: conf.completo,
      idsLigantes: oms.filter((n) => n.tipo === 'ligante').map((n) => n.id),
      idsAntiligantes: oms.filter((n) => n.tipo === 'antiligante').map((n) => n.id),
    });
  });

  // ---------- contadores ao vivo (do que o aluno montou) e HOMO/LUMO (só com o diagrama completo) ----------
  const hl = $derived(conf.completo ? homoLumo(oms, ocupacao) : { homo: null, lumo: null });
  const marcas = $derived({
    ...(hl.homo ? { [hl.homo]: 'HOMO' } : {}),
    ...(hl.lumo ? { [hl.lumo]: 'LUMO' } : {}),
  } as Record<string, string>);

  // ---------- cartão colado ao nível ----------
  let cartao: CartaoItem | undefined = $state();
  let nivelAberto = $state<string | null>(null);
  const nivelDoCartao = $derived(oms.find((n) => n.id === nivelAberto) ?? null);
  const infoCartao = $derived(nivelDoCartao ? infoDoNivel(nivelDoCartao) : null);
  const contribCartao = $derived(nivelDoCartao && esp.heteronuclear ? contribuicao(esp.id, nivelDoCartao.id) : null);
  const eletronsNoCartao = $derived(nivelDoCartao ? (ocupacao[nivelDoCartao.id] ?? []).flat().filter((v) => v !== 0).length : 0);
  function abrirNivel(nivel: string, el: HTMLElement) {
    nivelAberto = nivel;
    cartao?.abrir(el);
  }

  // tecla M: troca a mistura s–p (só quando o foco está dentro do diagrama e a espécie tem o alternador)
  function teclaGeral(e: KeyboardEvent) {
    if ((e.key === 'm' || e.key === 'M') && alternavel && !e.ctrlKey && !e.metaKey && !e.altKey) {
      mistura = !(mistura ?? esp.mistura_sp);
      e.preventDefault();
    }
  }
</script>

<!-- a descricao (vinda do MDX) vai para o leitor de tela; não fica visível porque o aluno troca de espécie -->
<!-- svelte-ignore a11y_no_noninteractive_element_interactions -->
<section
  class="diagrama-om cartao"
  data-diagrama-om={recebePedidos ? 'recebe' : 'copia'}
  tabindex="-1"
  aria-labelledby={`${uid}-titulo`}
  aria-describedby={`${uid}-descricao`}
  onkeydown={teclaGeral}
>
  <header class="topo">
    <h3 id={`${uid}-titulo`}>{titulo}</h3>
    <p id={`${uid}-descricao`} class="so-leitor">{descricao}</p>
    <p class="legenda">Toque nas vagas (vazia, ↑, ↓) ou use setas e Espaço{alternavel ? '; M troca a mistura s–p' : ''}. Toque num nível para ver o que ele é.</p>
  </header>

  <!-- escolha da espécie -->
  <div class="escolhas" role="group" aria-label="Escolha a espécie">
    {#each gruposVisiveis as g}
      <div class="grupo">
        <span class="rotulo">{g.nome}</span>
        <div class="pilulas">
          {#each g.ids as x}
            <button type="button" class="pilula" aria-pressed={id === x} onclick={() => trocarEspecie(x)}>{formula(x)}</button>
          {/each}
        </div>
      </div>
    {/each}
  </div>

  <!-- controles: modo e mistura s–p -->
  <div class="controles">
    <div class="grupo" role="group" aria-label="Modo de preenchimento (teste: livre × guiado)">
      <span class="rotulo">Modo</span>
      <div class="pilulas">
        <button type="button" class="pilula" aria-pressed={modo === 'livre'} onclick={() => (modo = 'livre')}>Livre</button>
        <button type="button" class="pilula" aria-pressed={modo === 'guiado'} onclick={() => (modo = 'guiado')}>Guiado</button>
      </div>
    </div>
    {#if alternavel}
      <div class="grupo">
        <span class="rotulo">Mistura s–p</span>
        <div class="pilulas">
          <button type="button" class="pilula" aria-pressed={mistura === true} onclick={() => (mistura = true)}>π2p abaixo</button>
          <button type="button" class="pilula" aria-pressed={mistura === false} onclick={() => (mistura = false)}>σ2p abaixo</button>
        </div>
      </div>
    {/if}
  </div>
  {#if alternavel && !doLivro}
    <p class="legenda"><strong>Ordem trocada:</strong> monte de novo e veja o que muda.{#if id === 'B2'} Sem a mistura, o B₂ seria diamagnético (p. 127).{/if}</p>
  {/if}

  <!-- prever antes de ver -->
  {#if conf.total === 0 && !previsao}
    <div class="previsao" role="group" aria-label="Previsão antes de montar">
      <span>Antes de montar: o {esp.formula} é atraído por um ímã?</span>
      <div class="pilulas">
        <button type="button" class="pilula" onclick={() => (previsao = 'para')}>Sim (paramagnético)</button>
        <button type="button" class="pilula" onclick={() => (previsao = 'dia')}>Não (diamagnético)</button>
      </div>
    </div>
  {:else if previsao && !conf.completo}
    <p class="legenda">Sua previsão: {nomeMag(previsao)}. Monte o diagrama para conferir.</p>
  {/if}

  <!-- contadores sempre à vista: contam o que está no diagrama agora (alimentam a cena da ordem de ligação) -->
  <dl class="contadores" aria-live="polite">
    <div>
      <dt>Elétrons de valência</dt>
      <dd><strong>{conf.total}</strong> de {conf.esperado}{nomeCarga ? ` (${nomeCarga})` : ''}</dd>
    </div>
    <div>
      <dt>Ordem de ligação</dt>
      <dd class="mono">½ ({contagem.ligantes} − {contagem.antiligantes}) = <strong>{virgula(contagem.ordem)}</strong></dd>
    </div>
    <div>
      <dt>Desemparelhados</dt>
      <dd><strong>{mag.desemparelhados}</strong>{conf.completo ? ` → ${nomeMag(mag.tipo)}` : ''}</dd>
    </div>
  </dl>

  <DiagramaEnergia
    niveis={todosNiveis}
    ocupacao={todaOcupacao}
    {aoMudar}
    {alertas}
    {marcas}
    {realce}
    aoTocarRotulo={abrirNivel}
    destaque={passo}
    descricao={`Diagrama de energia do ${esp.formula}: orbitais atômicos nas laterais e orbitais moleculares no centro, do mais baixo ao mais alto. Use as setas para andar entre as vagas e Espaço para colocar, trocar ou tirar um elétron.`}
  />
  <p class="legenda">Esquema qualitativo, fora de escala. Traço cheio: ligante; tracejado: antiligante (*); pontilhado: não ligante.</p>

  <!-- mensagens: o erro explica o porquê -->
  <ul class="mensagens" aria-live="polite">
    {#if passo}
      <li class="msg guia"><strong>Próximo passo:</strong> {passo.texto}</li>
    {/if}
    {#each conf.erros as e}<li class="msg erro"><strong>Erro:</strong> {e.texto}</li>{/each}
    {#each conf.avisos as a}<li class="msg aviso"><strong>Atenção:</strong> {a.texto}</li>{/each}
  </ul>

  <!-- resultado -->
  {#if conf.completo}
    <div class="resultado" aria-live="polite">
      <p class="msg certo"><strong>Completo:</strong> {conf.esperado} elétrons, regras respeitadas.</p>
      <dl>
        <dt>Ordem de ligação</dt>
        <dd>
          ½ (ligantes − antiligantes) = ½ ({contagem.ligantes} − {contagem.antiligantes}) = <strong>{virgula(contagem.ordem)}</strong>
          {#if contagem.naoLigantes}<span class="legenda">({contagem.naoLigantes} elétrons em orbitais não ligantes não contam)</span>{/if}
        </dd>
        <dt>Magnetismo</dt>
        <dd>
          {mag.desemparelhados} elétron(s) desemparelhado(s) → <strong>{nomeMag(mag.tipo)}</strong>
          {#if previsao}<span class="legenda">· sua previsão: {nomeMag(previsao)} ({previsao === mag.tipo ? 'acertou' : 'não bateu: veja onde estão os elétrons sozinhos'})</span>{/if}
        </dd>
      </dl>
      <details class="fonte">
        <summary>Comparar com o livro</summary>
        <dl>
        <dt>Referência</dt>
        <dd>
          {#if !doLivro}
            Com a ordem trocada, a comparação com o livro não vale: volte à ordem do livro para comparar.
          {:else}
            {#if ref.ordem.valor !== null}OL {virgula(ref.ordem.valor)}{/if}{#if ref.magnetismo.valor}, {nomeMag(ref.magnetismo.valor)}{/if}
            {#if ref.ordem.origem === 'livro' && ref.magnetismo.origem === 'livro'}
              — o que o livro afirma.
            {:else}
              — {ref.ordem.origem === 'livro' ? 'ordem de ligação do livro; ' : ''}{ref.magnetismo.origem === 'livro' ? 'magnetismo do livro; ' : ''}o resto o livro não traz:
              sai das mesmas regras (valor derivado, ainda sem fonte que o afirme).
            {/if}
            <span class="legenda">{paraOAluno(esp.fonte)}</span>
          {/if}
        </dd>
        <dt>Comprimento de ligação</dt>
        <dd>
          {#if ref.comprimento.pm !== null}
            {virgula(ref.comprimento.pm)} pm <span class="legenda">({paraOAluno(esp.fonte_comprimento)})</span>
          {:else}
            Sem valor: {esp.fonte_comprimento ? paraOAluno(esp.fonte_comprimento) : 'nenhuma das fontes consultadas traz este comprimento.'}
          {/if}
        </dd>
        </dl>
      </details>
    </div>
  {/if}

  <div class="acoes">
    <button type="button" class="botao botao-secundario" onclick={recomecar}>Recomeçar</button>
  </div>

  <!-- cartão colado ao nível (abre pelo rótulo do nível; Esc ou clique fora fecha) -->
  <CartaoItem bind:this={cartao} rotulo={`Orbital ${nivelDoCartao?.rotulo ?? ''} do ${esp.formula}`} titulo={nivelDoCartao ? `${nivelDoCartao.rotulo} · ${nivelDoCartao.nota}` : ''}>
    {#if nivelDoCartao && infoCartao}
      <div class="cartao-nivel">
        {#if infoCartao.corte}
          <CorteOrbital tipo={infoCartao.corte} tamanho={112} descricao={`Corte do orbital ${nivelDoCartao.rotulo}.`} />
        {/if}
        <p>{infoCartao.tipo}</p>
      </div>
      {#if infoCartao.detalhe}<p class="legenda">No livro: {infoCartao.detalhe}.</p>{/if}
      {#if contribCartao}
        <p class="legenda"><strong>De qual átomo vem mais?</strong> {contribCartao.porque}</p>
        <ReguaContribuicao peso={contribCartao.peso} a={contribCartao.a} b={contribCartao.b} />
      {/if}
      {#if esp.id === 'CO' && nivelDoCartao.simbolo.includes('σ')}
        <p class="legenda">No CO, separar os σ em "ligante" e "antiligante" é uma simplificação: o livro avisa que aqui não é tão simples quanto no H₂ (nota XI, p. 135).</p>
      {/if}
      {#if marcas[nivelDoCartao.id] === 'HOMO'}
        <p class="legenda"><strong>HOMO</strong>: o orbital ocupado de maior energia. Com o LUMO, forma a "fronteira" entre ocupados e vazios, a região de maior interesse nas reações (Miessler, p. 136).</p>
      {:else if marcas[nivelDoCartao.id] === 'LUMO'}
        <p class="legenda"><strong>LUMO</strong>: o orbital vazio de menor energia, na fronteira com os ocupados (Miessler, p. 136).</p>
      {/if}
      <p class="legenda">Agora: {eletronsNoCartao} de {nivelDoCartao.degenerescencia * 2} vagas ocupadas{nivelDoCartao.degenerescencia > 1 ? ` (${nivelDoCartao.degenerescencia} orbitais de mesma energia)` : ''}.</p>
      <p class="legenda">
        {infoCartao.corte ? 'Forma qualitativa: funções hidrogenoides (Z = 1), cor e sinal = fase de ψ, não carga. ' : ''}Ordem dos níveis: Miessler, Fig. 5.7, p. 126 (p. 134–136 nas heteronucleares).
      </p>
    {/if}
  </CartaoItem>
</section>

<style>
  .diagrama-om {
    max-width: 36rem;
    display: grid;
    gap: var(--espaco-3);
    min-width: 0;
  }
  .topo {
    display: grid;
    gap: var(--espaco-1);
  }
  .escolhas,
  .controles {
    display: flex;
    flex-wrap: wrap;
    gap: var(--espaco-3);
  }
  .grupo {
    display: grid;
    gap: var(--espaco-1);
  }
  .pilulas {
    display: flex;
    flex-wrap: wrap;
    gap: var(--espaco-1);
  }
  .pilula {
    min-width: 4.5rem;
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
  .pilula[aria-pressed='true'] {
    background: var(--destaque-suave);
    border-color: var(--destaque-texto);
    color: var(--destaque-texto);
    font-weight: 600;
  }
  .previsao {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: var(--espaco-2);
    padding: var(--espaco-3);
    border-radius: var(--raio-sm);
    background: var(--fundo);
  }
  .contadores {
    display: flex;
    flex-wrap: wrap;
    gap: var(--espaco-2) var(--espaco-4);
    margin: 0;
    padding: var(--espaco-2) var(--espaco-3);
    border-radius: var(--raio-sm);
    background: var(--fundo);
  }
  .contadores div {
    display: grid;
  }
  .contadores dt {
    font-weight: 400;
    font-size: var(--tamanho-legenda);
    color: var(--texto-secundario);
  }
  .cartao-nivel {
    display: flex;
    gap: var(--espaco-3);
    align-items: center;
  }
  .cartao-nivel p {
    margin: 0;
  }
  .diagrama-om:focus-visible {
    outline: var(--contorno-foco) solid var(--destaque);
  }
  .mensagens {
    list-style: none;
    margin: 0;
    padding: 0;
    display: grid;
    gap: var(--espaco-2);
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
  .msg.certo,
  .msg.guia {
    background: var(--destaque-suave);
    color: var(--destaque-texto);
  }
  .resultado {
    display: grid;
    gap: var(--espaco-2);
  }
  dl {
    display: grid;
    grid-template-columns: max-content 1fr;
    gap: var(--espaco-1) var(--espaco-3);
    margin: 0;
  }
  dt {
    font-weight: 600;
    color: var(--texto);
  }
  dd {
    margin: 0;
  }
  dd .legenda {
    display: block;
  }
  @media (max-width: 560px) {
    dl {
      grid-template-columns: 1fr;
    }
    dd {
      margin-bottom: var(--espaco-2);
    }
  }
  .fonte summary {
    cursor: pointer;
    color: var(--texto-secundario);
    font-size: var(--tamanho-legenda);
  }
  .acoes {
    display: flex;
    gap: var(--espaco-2);
  }
</style>

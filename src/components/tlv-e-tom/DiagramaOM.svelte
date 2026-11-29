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
  // ============================================================
  import DiagramaEnergia from '../DiagramaEnergia.svelte';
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
  }
  let { especie = 'O2', modo: modoInicial = 'livre', mistura: misturaInicial, descricao }: Props = $props();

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
</script>

<!-- a descricao (vinda do MDX) vai para o leitor de tela; não fica visível porque o aluno troca de espécie -->
<section class="diagrama-om cartao" aria-labelledby={`${uid}-titulo`} aria-describedby={`${uid}-descricao`}>
  <header class="topo">
    <h3 id={`${uid}-titulo`}>Diagrama de orbitais moleculares</h3>
    <p id={`${uid}-descricao`} class="so-leitor">{descricao}</p>
    <p class="legenda">Toque nas vagas para pôr os elétrons (vazia → ↑ → ↓ → vazia). Pelo teclado: setas e Espaço.</p>
  </header>

  <!-- escolha da espécie -->
  <div class="escolhas" role="group" aria-label="Escolha a espécie">
    {#each grupos as g}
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
      <span class="rotulo">Modo (teste)</span>
      <div class="pilulas">
        <button type="button" class="pilula" aria-pressed={modo === 'livre'} onclick={() => (modo = 'livre')}>Livre</button>
        <button type="button" class="pilula" aria-pressed={modo === 'guiado'} onclick={() => (modo = 'guiado')}>Guiado</button>
      </div>
    </div>
    {#if alternavel}
      <div class="grupo">
        <span class="rotulo">Mistura s–p</span>
        <div class="pilulas">
          <button type="button" class="pilula" aria-pressed={mistura === true} onclick={() => (mistura = true)}>Com mistura (π2p abaixo)</button>
          <button type="button" class="pilula" aria-pressed={mistura === false} onclick={() => (mistura = false)}>Sem mistura (σ2p abaixo)</button>
        </div>
      </div>
    {/if}
  </div>
  {#if alternavel}
    <p class="legenda">
      Ordem do livro para o {esp.formula}: <strong>{esp.mistura_sp ? 'com mistura s–p (π2p abaixo de σ2p)' : 'sem a inversão (σ2p abaixo de π2p)'}</strong>
      (Miessler, Fig. 5.7, p. 126).
      {#if id === 'N2'}No N₂ a ordem é considerada controversa (p. 128); o espectro fotoelétrico mostra π2p abaixo de σ2p (p. 132).{/if}
      {#if !doLivro}<strong>Você trocou a ordem do livro:</strong> monte de novo e veja o que muda.{#if id === 'B2'}{' '}O livro faz exatamente esta pergunta: sem a mistura, o B₂ seria diamagnético (p. 127).{/if}{/if}
    </p>
  {:else if esp.heteronuclear}
    <p class="legenda">
      Heteronuclear: os orbitais do átomo mais eletronegativo ficam mais baixos, e os OM são numerados por simetria
      (2σ, 1π, 3σ…; Miessler, p. 134–136).{#if esp.ordem_dos_om_nota}{' '}{paraOAluno(esp.ordem_dos_om_nota)}{/if}
    </p>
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

  <p class="contador" aria-live="polite">
    Elétrons de valência: <strong>{conf.total}</strong> de {conf.esperado}{nomeCarga ? ` (${nomeCarga})` : ''}
  </p>

  <DiagramaEnergia
    niveis={todosNiveis}
    ocupacao={todaOcupacao}
    {aoMudar}
    {alertas}
    destaque={passo}
    descricao={`Diagrama de energia do ${esp.formula}: orbitais atômicos nas laterais e orbitais moleculares no centro, do mais baixo ao mais alto. Use as setas para andar entre as vagas e Espaço para colocar, trocar ou tirar um elétron.`}
  />
  <p class="legenda">
    Diagrama qualitativo: a ORDEM dos níveis vem do Miessler (Fig. 5.7, p. 126; p. 134–136); as distâncias verticais não estão em escala.
    Energias dos orbitais atômicos: Tabela 5.2, p. 133. Traço cheio e fundo azul = ligante; tracejado = antiligante (*); pontilhado = não ligante.
  </p>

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
      <p class="msg certo"><strong>Diagrama completo.</strong> Todos os {conf.esperado} elétrons respeitam Aufbau, Pauli e Hund.</p>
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
      {#if id === 'O2' && doLivro}
        <p class="contraste">
          <strong>TLV × TOM:</strong> a estrutura de Lewis O=O deixa todos os elétrons emparelhados e prevê uma molécula diamagnética,
          mas o O₂ líquido fica preso entre os polos de um ímã. A TOM explica: os dois últimos elétrons ficam sozinhos nos dois
          π*2p de mesma energia (Miessler, p. 122 e 128).
        </p>
      {/if}
    </div>
  {/if}

  <div class="acoes">
    <button type="button" class="botao botao-secundario" onclick={recomecar}>Recomeçar</button>
  </div>
</section>

<style>
  .diagrama-om {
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
  .contador {
    margin: 0;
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
  .contraste {
    margin: 0;
    padding: var(--espaco-3);
    border-left: var(--contorno-foco) solid var(--destaque);
    background: var(--fundo);
  }
  .acoes {
    display: flex;
    gap: var(--espaco-2);
  }
</style>

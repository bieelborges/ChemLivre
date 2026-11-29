<script lang="ts">
  import { formulaUnicode } from '../../lib/formula-unicode';
  // ============================================================
  // FluxogramaGrupoPontual.svelte — o aluno classifica a molécula
  // respondendo às perguntas do fluxograma do livro (Miessler, Fischer
  // e Tarr, 5ª ed., Fig. 4.7, p. 81), que está em src/data/simetria.json.
  // Cada resposta é conferida com o MODELO (src/lib/simetria.ts), que
  // achou os elementos por busca numérica. Errou? A figura mostra o
  // elemento que a pergunta procura e o motivo; o aluno tenta de novo.
  // Dois modos para comparar: "painel" (o fluxograma inteiro à vista)
  // e "passo a passo" (uma pergunta por vez, bom no celular).
  // ============================================================
  import desenho from '../../data/elementos-desenho.json';
  import {
    FLUXOGRAMA,
    MOLECULAS,
    centro as centroDe,
    classificar,
    elementosDeSimetria,
    grupoDaFolha,
    ligacoesPorDistancia,
    molecula as buscar,
    noDoFluxograma,
    nomeDoElemento,
    tabelaDe,
    type Vec,
  } from '../../lib/simetria';
  import Vista2D from './Vista2D.svelte';
  import { melhorVista } from './vista';
  import type { ElementoDesenho } from './tipos';

  interface Props {
    /** id da molécula em src/data/simetria.json (ex.: "NH3") */
    molecula: string;
    modo?: 'painel' | 'passo-a-passo';
    /** descrição em texto do recurso (obrigatória, para leitor de tela) */
    descricao: string;
  }
  let { molecula: inicial, modo: modoInicial = 'painel', descricao }: Props = $props();

  const subscrito = (f: string) => f.replace(/\d/g, (d) => '₀₁₂₃₄₅₆₇₈₉'[Number(d)]);
  // svelte-ignore state_referenced_locally
  let molId = $state(buscar(inicial) ? inicial : 'NH3');
  // svelte-ignore state_referenced_locally
  let modo = $state(modoInicial);
  const mol = $derived(buscar(molId)!);
  const c0 = $derived(centroDe(mol));
  const raioCena = $derived(Math.max(...mol.atomos.map((a) => Math.hypot(a.x - c0[0], a.y - c0[1], a.z - c0[2]))));
  const raioEl = (el: string) => (desenho.elementos[el as keyof typeof desenho.elementos] ?? desenho.elementos.Cl).raio_pm / 100;
  const ligacoes = $derived(ligacoesPorDistancia(mol, raioEl));

  // A resposta certa de cada pergunta, calculada pelo modelo.
  const certo = $derived(classificar(mol));
  const elementos = $derived(elementosDeSimetria(mol).map((op) => ({ op, nome: nomeDoElemento(mol, op) })));

  // ---------- estado do aluno ----------
  let passos = $state<{ no: string; resposta: boolean | number; errosAntes: number }[]>([]);
  let atual = $state<string>(FLUXOGRAMA.inicio);
  let erros = $state(0); // erros na pergunta atual
  let errosTotal = $state(0);
  let aviso = $state<string | null>(null);
  let dica = $state(false);
  let az = $state(25);
  let inc = $state(20);

  function recomecar() {
    passos = [];
    atual = FLUXOGRAMA.inicio;
    erros = 0;
    errosTotal = 0;
    aviso = null;
    dica = false;
  }
  $effect(() => {
    void molId;
    recomecar();
    ({ az, inc } = melhorVista(buscar(molId)!.atomos.map((a) => [a.x, a.y, a.z] as Vec)));
  });

  const respostaCerta = (no: string) => certo.respostas.find((r) => r.no === no);
  const fim = $derived(!noDoFluxograma(atual));
  const nPrincipal = $derived(certo.eixoPrincipal?.cn ?? 1);

  function responder(r: boolean | number) {
    const c = respostaCerta(atual);
    if (!c) return;
    if (c.resposta === r) {
      passos = [...passos, { no: atual, resposta: r, errosAntes: erros }];
      const no = noDoFluxograma(atual)!;
      atual = (r === false ? no.nao : no.sim) ?? '';
      erros = 0;
      aviso = null;
      dica = false;
    } else {
      erros++;
      errosTotal++;
      dica = true; // a figura passa a mostrar o que a pergunta procura
      const certa = typeof c.resposta === 'number' ? `C${c.resposta}` : c.resposta ? 'sim' : 'não';
      aviso = `Ainda não: a resposta é ${certa}. ${c.motivo.replace(/^(Sim|Não): /, '').replace(/^./, (x) => x.toUpperCase())} Veja na figura o que a pergunta procura.`;
    }
  }

  // ---------- o grupo no fim ----------
  const folha = $derived(fim ? atual : null);
  const grupo = $derived(folha ? grupoDaFolha(folha, nPrincipal) : null);
  const tabela = $derived(grupo ? tabelaDe(grupo) : undefined);

  // ---------- o que a figura realça em cada pergunta ----------
  const paralelo = (a: Vec, b: Vec) => Math.abs(a[0] * b[0] + a[1] * b[1] + a[2] * b[2]) / (Math.hypot(...a) * Math.hypot(...b)) > 0.999;
  function procurados(no: string): ElementoDesenho[] {
    const p = certo.eixoPrincipal?.eixo;
    const ehPrincipal = (e: { op: { tipo: string; eixo?: Vec } }) => !!p && e.op.tipo === 'Cn' && !!e.op.eixo && paralelo(e.op.eixo, p);
    const sel = (f: (e: (typeof elementos)[number]) => boolean) => elementos.filter(f);
    let lista: typeof elementos;
    switch (no) {
      case 'baixa':
      case 'baixa_E':
      case 'baixa_plano':
        lista = sel((e) => e.op.tipo !== 'E');
        break;
      case 'alta':
      case 'alta_linear':
      case 'alta_c5':
      case 'alta_c4':
        lista = sel((e) => e.op.tipo === 'Cn' && (e.op.n ?? 0) >= 3);
        break;
      case 'alta_linear_i':
        lista = sel((e) => e.op.tipo === 'i');
        break;
      case 'principal':
        lista = sel(ehPrincipal);
        break;
      case 'c2perp':
        lista = sel((e) => ehPrincipal(e) || e.nome === 'C2′' || e.nome === 'C2″');
        break;
      case 'sh_D':
      case 'sh_C':
        lista = sel((e) => ehPrincipal(e) || e.nome === 'σh');
        break;
      case 'sd_D':
      case 'sv_C':
        lista = sel((e) => ehPrincipal(e) || e.nome === 'σv' || e.nome === 'σd');
        break;
      case 's2n':
        lista = sel((e) => ehPrincipal(e) || (e.op.tipo === 'Sn' && !!p && paralelo(e.op.eixo!, p)));
        break;
      default:
        lista = [];
    }
    return lista.map((e) => ({ ...e, destaque: true }));
  }
  const realcados = $derived(dica && !fim ? procurados(atual) : []);

  // ---------- textos ----------
  const ehIdentificar = (id: string) => noDoFluxograma(id)?.tipo === 'identificar';
  const textoResposta = (r: boolean | number) => (typeof r === 'number' ? `C${r}` : r ? 'Sim' : 'Não');
  // Para onde leva o "sim" ou o "não" de uma pergunta. Se a próxima pergunta é do MESMO passo, diz "próxima pergunta"
  // (e não "passo 1" de novo, que parecia um laço de volta ao início).
  const destino = (v: string | null, de?: { passo: number }) => {
    if (!v) return '—';
    const no = noDoFluxograma(v);
    if (!no) return v;
    return de && no.passo === de.passo ? 'próxima pergunta' : `passo ${no.passo}`;
  };
  const estadoNo = (id: string) => {
    if (id === atual && !fim) return 'atual';
    if (passos.some((p) => p.no === id)) return 'feito';
    return 'outro';
  };
  const respostaDada = (id: string) => passos.find((p) => p.no === id);
  // grupos de nós por passo do livro (para o painel)
  const porPasso = [1, 2, 3, 4, 5, 6].map((k) => ({ passo: k, nos: FLUXOGRAMA.nos.filter((n) => n.passo === k) }));
  const TITULO_PASSO: Record<number, string> = {
    1: 'Passo 1 · grupos de simetria muito baixa ou muito alta',
    2: 'Passo 2 · eixo principal',
    3: 'Passo 3 · eixos C₂ perpendiculares',
    4: 'Passo 4 · plano horizontal',
    5: 'Passo 5 · planos verticais',
    6: 'Passo 6 · eixo S₂ₙ',
  };
  const fmt = (v: number | string) => (typeof v === 'number' ? String(v).replace('.', ',').replace('-', '−') : v);
  const paginaTabela = (t: { fonte: string }) => t.fonte.match(/p\. \d+/)?.[0] ?? '';
  const paginaMol = $derived(mol.grupo_no_livro.replace(/^.*\(Pearson, 2014\), /, '').replace(/ \(.*\)$/, ''));
</script>

{#snippet pergunta(id: string)}
  {@const no = noDoFluxograma(id)!}
  <p class="pergunta">{no.pergunta.replace(/\(Cn, o eixo principal\)/, '(o eixo principal)')}</p>
  {#if ehIdentificar(id)}
    <div class="respostas" role="group" aria-label="Escolha a ordem do eixo principal">
      {#each [2, 3, 4, 5, 6] as n}
        <button type="button" class="botao botao-secundario" onclick={() => responder(n)}>C{subscrito(String(n))}</button>
      {/each}
    </div>
  {:else}
    <div class="respostas" role="group" aria-label="Responda sim ou não">
      <button type="button" class="botao botao-secundario" onclick={() => responder(true)}>Sim</button>
      <button type="button" class="botao botao-secundario" onclick={() => responder(false)}>Não</button>
    </div>
  {/if}
  {#if no.complemento}<p class="legenda">Detalhe que não está na figura do livro (Miessler, Tab. 4.2–4.3, p. 82–83).</p>{/if}
{/snippet}

<section class="fluxograma cartao" aria-labelledby="titulo-fluxo">
  <header class="topo">
    <h3 id="titulo-fluxo">Fluxograma: qual é o grupo de ponto?</h3>
    <label class="rotulo escolha">
      Molécula
      <select bind:value={molId}>
        {#each MOLECULAS as m}<option value={m.id}>{formulaUnicode(m.formula ?? m.id)} · {m.nome.replace(/ \(.*\)$/, '')}</option>{/each}
      </select>
    </label>
  </header>
  <p class="so-leitor">{descricao}</p>

  <div class="alternador" role="group" aria-label="Teste: painel inteiro ou uma pergunta por vez">
    <span class="legenda">Teste:</span>
    <button type="button" class="opcao" aria-pressed={modo === 'painel'} onclick={() => (modo = 'painel')}>Painel</button>
    <button type="button" class="opcao" aria-pressed={modo === 'passo-a-passo'} onclick={() => (modo = 'passo-a-passo')}>Uma pergunta por vez</button>
  </div>

  <div class="corpo" class:painel-largo={modo === 'painel'}>
    <div class="figura">
      <!-- svelte-ignore a11y_no_noninteractive_tabindex, a11y_no_noninteractive_element_interactions -->
      <div
        class="quadro"
        tabindex="0"
        role="group"
        aria-label="Figura da molécula. Use as setas para girar."
        onkeydown={(e) => {
          const k: Record<string, () => void> = { ArrowLeft: () => (az -= 15), ArrowRight: () => (az += 15), ArrowUp: () => (inc = Math.min(85, inc + 15)), ArrowDown: () => (inc = Math.max(-85, inc - 15)) };
          if (k[e.key]) {
            e.preventDefault();
            k[e.key]();
          }
        }}
      >
        <Vista2D
          atomos={mol.atomos.map((a) => ({ el: a.el, pos: [a.x, a.y, a.z] as Vec }))}
          {ligacoes}
          centro={c0}
          raio={raioCena}
          {az}
          {inc}
          elementos={realcados}
          pequeno
          descricao={`${formulaUnicode(mol.formula ?? mol.id)}, ${mol.nome}${realcados.length ? `; realçados: ${realcados.map((e) => e.nome).join(', ')}` : ''}`}
        />
      </div>
      <div class="controles" role="group" aria-label="Girar a figura">
        <button type="button" class="botao botao-secundario" onclick={() => (az -= 15)} aria-label="Girar para a esquerda">←</button>
        <button type="button" class="botao botao-secundario" onclick={() => (az += 15)} aria-label="Girar para a direita">→</button>
        <button type="button" class="botao botao-secundario" onclick={() => (inc = Math.min(85, inc + 15))} aria-label="Olhar mais de cima">↑</button>
        <button type="button" class="botao botao-secundario" onclick={() => (inc = Math.max(-85, inc - 15))} aria-label="Olhar mais de baixo">↓</button>
        {#if !fim}
          <button type="button" class="opcao" aria-pressed={dica} onclick={() => (dica = !dica)}>Mostrar o que a pergunta procura</button>
        {/if}
      </div>
    </div>

    <div class="perguntas">
      <div aria-live="polite">
        {#if aviso}<p class="msg erro">{aviso}</p>{/if}
      </div>

      {#if modo === 'passo-a-passo'}
        <!-- UMA PERGUNTA POR VEZ -->
        {#if passos.length}
          <ol class="trilha" aria-label="Respostas dadas">
            {#each passos as p}
              <li><span class="legenda">passo {noDoFluxograma(p.no)?.passo}</span> {textoResposta(p.resposta)}</li>
            {/each}
          </ol>
        {/if}
        {#if !fim}
          <div class="cartao-pergunta atual">
            <p class="rotulo">Pergunta {passos.length + 1} · passo {noDoFluxograma(atual)?.passo} do livro</p>
            {@render pergunta(atual)}
          </div>
        {/if}
      {:else}
        <!-- PAINEL INTEIRO -->
        {#each porPasso as grupoPasso}
          <div class="passo">
            <p class="rotulo">{TITULO_PASSO[grupoPasso.passo]}</p>
            <div class="nos" class:dois={grupoPasso.nos.length > 1}>
              {#each grupoPasso.nos as no}
                {@const est = estadoNo(no.id)}
                {@const dada = respostaDada(no.id)}
                <div class={`cartao-pergunta ${est}`} aria-current={est === 'atual' ? 'step' : undefined}>
                  {#if est === 'atual'}
                    {@render pergunta(no.id)}
                  {:else}
                    <p class="pergunta">{no.pergunta}</p>
                    {#if dada}
                      <p class="legenda resposta">Resposta: <strong>{textoResposta(dada.resposta)}</strong>{dada.errosAntes ? ` (depois de ${dada.errosAntes} tentativa${dada.errosAntes > 1 ? 's' : ''})` : ''}</p>
                    {:else if !ehIdentificar(no.id)}
                      <p class="legenda">Sim → {destino(no.sim, no)} · Não → {destino(no.nao, no)}</p>
                    {/if}
                  {/if}
                </div>
              {/each}
            </div>
          </div>
        {/each}
      {/if}

      {#if fim && grupo}
        <div class="resultado" role="status">
          <p class="rotulo">Grupo de ponto</p>
          <p class="grupo mono">{grupo}</p>
          <p>
            {grupo === certo.grupo ? 'Confere com o modelo (busca numérica dos elementos)' : 'Diferente do modelo: avise-nos'}
            {grupo === mol.grupo ? ` e com o livro (${paginaMol}).` : '.'}
            {errosTotal === 0 ? ' Tudo certo de primeira.' : ` Tentativas erradas no caminho: ${errosTotal}.`}
          </p>
          {#if tabela}
            <div class="rolagem">
              <table class="caracteres">
                <caption class="legenda">Tabela de caracteres do {grupo} (Miessler, Apêndice C, {paginaTabela(tabela)}){tabela.ordem === null ? '; ordem infinita, lista parcial' : `; ordem ${tabela.ordem}`}</caption>
                <thead>
                  <tr>
                    <th scope="col">{grupo}</th>
                    {#each tabela.operacoes as o}<th scope="col" class="mono">{o}</th>{/each}
                    <th scope="col">funções</th>
                  </tr>
                </thead>
                <tbody>
                  {#each tabela.irreps as ir}
                    <tr>
                      <th scope="row" class="mono">{ir.nome}</th>
                      {#each ir.caracteres as c}<td class="mono">{fmt(c)}</td>{/each}
                      <td class="legenda">{ir.funcoes ?? ''}</td>
                    </tr>
                  {/each}
                </tbody>
              </table>
            </div>
            {#if tabela.nota}<p class="legenda">{tabela.nota}</p>{/if}
          {/if}
          <button type="button" class="botao botao-principal" onclick={recomecar}>Classificar de novo</button>
        </div>
      {/if}
    </div>
  </div>
  <p class="legenda fonte">Perguntas: Miessler, Fischer e Tarr, Química Inorgânica, 5ª ed., Fig. 4.7, p. 81 (os detalhes dos grupos de simetria baixa e alta vêm das Tab. 4.2–4.3, p. 82–83).</p>
</section>

<style>
  .fluxograma {
    display: grid;
    gap: var(--espaco-4);
    min-width: 0; /* não deixa o nome comprido da molécula alargar o cartão no celular */
  }
  .topo {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    justify-content: space-between;
    gap: var(--espaco-3);
  }
  .escolha {
    display: inline-flex;
    flex-wrap: wrap;
    align-items: center;
    gap: var(--espaco-2);
    max-width: 100%;
    min-width: 0;
  }
  select {
    min-height: var(--altura-toque);
    width: 100%;
    min-width: 0;
    max-width: 100%;
    padding: 0 var(--espaco-3);
    border: var(--borda-fina) solid var(--borda);
    border-radius: var(--raio-sm);
    background: var(--superficie);
    color: var(--texto);
    font: inherit;
  }
  .alternador,
  .controles,
  .respostas {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: var(--espaco-2);
  }
  .controles .botao {
    min-width: var(--altura-toque);
    padding-inline: var(--espaco-3);
  }
  .opcao {
    min-height: var(--altura-toque);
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
  .corpo {
    display: grid;
    gap: var(--espaco-4);
  }
  @media (min-width: 900px) {
    .corpo {
      grid-template-columns: minmax(0, 2fr) minmax(0, 3fr);
      align-items: start;
    }
    .figura {
      position: sticky;
      top: var(--espaco-4);
    }
  }
  .figura,
  .perguntas,
  .passo {
    display: grid;
    gap: var(--espaco-3);
    min-width: 0;
  }
  .quadro {
    border-radius: var(--raio-sm);
    background: var(--fundo);
  }
  .nos {
    display: grid;
    gap: var(--espaco-2);
  }
  @media (min-width: 600px) {
    .nos.dois {
      grid-template-columns: 1fr 1fr;
    }
  }
  .cartao-pergunta {
    display: grid;
    gap: var(--espaco-2);
    padding: var(--espaco-3);
    border: var(--borda-fina) solid var(--borda);
    border-radius: var(--raio-sm);
    background: var(--superficie);
  }
  .cartao-pergunta.atual {
    border: var(--contorno-foco) solid var(--destaque-texto);
    background: var(--destaque-suave);
  }
  .cartao-pergunta.outro {
    opacity: 0.6;
  }
  .cartao-pergunta.feito {
    border-left: 4px solid var(--destaque-texto);
  }
  .pergunta {
    margin: 0;
    color: var(--texto);
  }
  .resposta {
    margin: 0;
  }
  .trilha {
    display: flex;
    flex-wrap: wrap;
    gap: var(--espaco-2);
    margin: 0;
    padding: 0;
    list-style: none;
  }
  .trilha li {
    padding: var(--espaco-1) var(--espaco-3);
    border-radius: var(--raio-pilula);
    background: var(--fundo);
    font-size: var(--tamanho-rotulo);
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
  .resultado {
    display: grid;
    gap: var(--espaco-3);
    justify-items: start;
    padding: var(--espaco-4);
    border-radius: var(--raio-sm);
    background: var(--destaque-suave);
  }
  .grupo {
    margin: 0;
    font-size: var(--tamanho-h2);
    line-height: var(--linha-h2);
    color: var(--destaque-texto);
  }
  .rolagem {
    max-width: 100%;
    overflow-x: auto;
  }
  .caracteres {
    border-collapse: collapse;
    background: var(--superficie);
  }
  .caracteres caption {
    text-align: left;
    padding-bottom: var(--espaco-1);
  }
  .caracteres th,
  .caracteres td {
    padding: var(--espaco-1) var(--espaco-2);
    border-bottom: var(--borda-fina) solid var(--borda);
    text-align: center;
    white-space: nowrap;
  }
  .caracteres td.legenda {
    text-align: left;
  }
  .fonte {
    margin: 0;
  }
</style>

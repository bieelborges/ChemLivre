<script lang="ts">
  import { formulaUnicode } from '../../lib/formula-unicode';
  // ============================================================
  // OperacoesSimetria.svelte — recurso âncora do módulo 3.
  // O aluno escolhe um elemento (E, Cn, σ, i, Sn), PREVÊ para onde vai
  // um átomo tocando no lugar, e vê a operação animada. Os átomos têm
  // números que viajam com eles; a tabela "átomo → átomo" mostra quem
  // foi para o lugar de quem. Operações seguidas se acumulam: três C3
  // voltam ao início (o produto de operações é outra operação do grupo).
  // Se o aluno tenta um elemento que a molécula NÃO tem, a operação
  // roda mesmo assim e os átomos caem em lugares vazios: o erro ensina.
  //
  // Modo leve 2D (SVG) e modo 3D (3Dmol, baixado só ao escolher "3D").
  // Toda a matemática vem de src/lib/simetria.ts; aqui só se desenha.
  // ============================================================
  import { onDestroy, untrack } from 'svelte';
  import desenho from '../../data/elementos-desenho.json';
  import {
    MOLECULAS,
    aplicarOperacao,
    centro as centroDe,
    elementosDeSimetria,
    matrizDaOperacao,
    molecula as buscar,
    nomeDoElemento,
    operacaoDaMatriz,
    posicoesIntermediarias,
    ligacoesPorDistancia,
    rotulosDosAtomos,
    type Matriz,
    type Molecula,
    type Operacao,
    type TipoOperacao,
    type Vec,
  } from '../../lib/simetria';
  import Vista2D from './Vista2D.svelte';
  import Simbolo from './Simbolo.svelte';
  import EscolhaMolecula from './EscolhaMolecula.svelte';
  import { ESCOLHER_MOLECULA, pedidoEhParaMim, type PedidoDeMolecula } from './eventos';
  import CartaoItem from '../visuais/CartaoItem.svelte';
  import { operacoesGeradas } from '../../lib/simetria-visual';
  import { melhorVista } from './vista';
  import type { AtomoDesenho, ElementoDesenho } from './tipos';

  interface Props {
    /** id da molécula em src/data/simetria.json (ex.: "H2O") */
    molecula: string;
    /** descrição em texto do recurso (obrigatória, para leitor de tela) */
    descricao: string;
  }
  let { molecula: inicial, descricao }: Props = $props();

  // ---------- utilidades de texto ----------
  const subscrito = (f: string) => f.replace(/\d/g, (d) => '₀₁₂₃₄₅₆₇₈₉'[Number(d)]);
  const nomeN = (n: number) => (n === Infinity ? '∞' : String(n));
  const grau = (x: number) => `${Number(x.toFixed(1)).toString().replace('.', ',')}°`;

  // ---------- molécula escolhida ----------
  // svelte-ignore state_referenced_locally
  let molId = $state(buscar(inicial) ? inicial : 'H2O');
  const mol = $derived(buscar(molId)!);
  const c0 = $derived(centroDe(mol));
  const raioCena = $derived(Math.max(...mol.atomos.map((a) => Math.hypot(a.x - c0[0], a.y - c0[1], a.z - c0[2]))));
  const raioEl = (el: string) => ((desenho.elementos[el as keyof typeof desenho.elementos] ?? desenho.elementos.Cl).raio_pm / 100);
  const ligacoes = $derived(ligacoesPorDistancia(mol, raioEl));
  // nomes dos átomos (O, H1, H2…): viajam com eles nas operações
  const nomes = $derived(rotulosDosAtomos(mol));

  // Elementos de simetria achados pelo modelo, com o nome do livro (σv, σd, C2′…).
  // Plano que coincide com um plano de coordenadas ganha o nome dele: σv(xz), σv(yz), como na tabela C2v (p. 626).
  const planoCoord = (n?: Vec) => {
    if (!n) return '';
    const k = n.findIndex((c) => Math.abs(Math.abs(c) - 1) < 1e-6);
    return k < 0 ? '' : `(${['yz', 'xz', 'xy'][k]})`;
  };
  const elementos = $derived(
    elementosDeSimetria(mol).map((op) => ({ op, nome: nomeDoElemento(mol, op) + (op.tipo === 'sigma' && !op.infinito ? planoCoord(op.normal) : '') })),
  );
  const TIPOS: { tipo: TipoOperacao; rotulo: string; nome: string }[] = [
    { tipo: 'E', rotulo: 'E', nome: 'identidade' },
    { tipo: 'Cn', rotulo: 'Cₙ', nome: 'rotação' },
    { tipo: 'sigma', rotulo: 'σ', nome: 'reflexão' },
    { tipo: 'i', rotulo: 'i', nome: 'inversão' },
    { tipo: 'Sn', rotulo: 'Sₙ', nome: 'rotação-reflexão' },
  ];
  const doTipo = (t: TipoOperacao) => elementos.filter((e) => e.op.tipo === t);

  // ---------- estado da cena ----------
  // pos[k] = onde está agora o átomo de número k+1 (começa no lugar k do JSON)
  let pos = $state<Vec[]>([]);
  let antes = $state<Vec[] | null>(null); // posições antes da última operação (para o "antes e depois")
  let total = $state<Matriz | null>(null); // produto das operações aplicadas até aqui
  let sequencia = $state<string[]>([]);
  let tipoSel = $state<TipoOperacao>('Cn');
  let idxSel = $state(0);
  let ausente = $state<Operacao | null>(null); // elemento que a molécula NÃO tem (teste do erro)
  let ultima = $state<{ permutacao: number[]; nome: string; simetria: boolean } | null>(null);
  let fase = $state<'escolher' | 'prevendo' | 'animando' | 'resultado'>('escolher');
  let alvoPrevisao = $state<number | null>(null);
  let previsto = $state<number | null>(null);
  let mensagem = $state<{ tipo: 'certo' | 'erro' | 'aviso'; texto: string } | null>(null);
  let prever = $state(true);
  let todos = $state(false);
  let modo = $state<'2d' | '3d'>('2d');
  let az = $state(25);
  let inc = $state(20);
  let quadro = 0;

  function reiniciar() {
    cancelAnimationFrame(quadro);
    pos = mol.atomos.map((a) => [a.x, a.y, a.z] as Vec);
    antes = null;
    total = null;
    sequencia = [];
    ultima = null;
    ausente = null;
    fase = 'escolher';
    mensagem = null;
    previsto = null;
    alvoPrevisao = null;
  }
  // ao trocar de molécula, tudo volta ao início e o primeiro eixo é escolhido
  // (untrack: só a troca de molécula dispara; o que o efeito lê dentro não pode reativá-lo, senão vira laço)
  $effect(() => {
    void molId;
    untrack(() => {
      reiniciar();
      const temCn = elementosDeSimetria(buscar(molId)!).some((o) => o.tipo === 'Cn');
      tipoSel = temCn ? 'Cn' : 'E';
      idxSel = 0;
      ({ az, inc } = melhorVista(buscar(molId)!.atomos.map((a) => [a.x, a.y, a.z] as Vec)));
      vistaPadrao = { az, inc };
    });
  });
  let vistaPadrao = { az: 25, inc: 20 };
  // (onDestroy também roda no servidor, onde não existe cancelAnimationFrame)
  onDestroy(() => {
    if (typeof window !== 'undefined') cancelAnimationFrame(quadro);
  });

  // A molécula "como está agora" (com os números nos lugares atuais).
  const atual = $derived<Molecula>({ id: mol.id, atomos: mol.atomos.map((a, k) => ({ el: a.el, x: pos[k]?.[0] ?? a.x, y: pos[k]?.[1] ?? a.y, z: pos[k]?.[2] ?? a.z })) });

  // ---------- elemento selecionado ----------
  const lista = $derived(doTipo(tipoSel));
  const selecionado = $derived<ElementoDesenho | null>(
    ausente ? { op: ausente, nome: nomeAusente(ausente), destaque: true } : lista[idxSel] ? { ...lista[idxSel], destaque: true } : null,
  );
  /** Operação que de fato se aplica: C∞ e S∞ giram 45° (um ângulo entre infinitos). */
  const operacaoAplicada = (op: Operacao): Operacao => (op.n === Infinity ? { ...op, n: 8 } : op);

  function nomeAusente(op: Operacao) {
    if (op.tipo === 'sigma') return 'σ (teste)';
    if (op.tipo === 'Cn') return `C${op.n} (teste)`;
    if (op.tipo === 'Sn') return `S${op.n} (teste)`;
    return 'i (teste)';
  }
  // Elemento de teste para um tipo que a molécula não tem: no eixo z (o principal, nos dados).
  const testeDoTipo = (t: TipoOperacao): Operacao =>
    t === 'sigma' ? { tipo: 'sigma', normal: [0, 0, 1] } : t === 'Cn' ? { tipo: 'Cn', n: 2, eixo: [0, 0, 1] } : t === 'Sn' ? { tipo: 'Sn', n: 4, eixo: [0, 0, 1] } : { tipo: 'i' };

  function escolherTipo(t: TipoOperacao) {
    if (fase === 'animando') return;
    voltarSeEstragado();
    tipoSel = t;
    idxSel = 0;
    ausente = null;
    fase = 'escolher';
    mensagem = null;
    if (doTipo(t).length === 0) {
      mensagem = {
        tipo: 'aviso',
        texto: `${nomeMol()} não tem ${t === 'Cn' ? 'eixo de rotação' : t === 'sigma' ? 'plano de simetria' : t === 'i' ? 'centro de inversão' : 'eixo Sₙ'}. Quer ver o que aconteceria? Aplique o elemento de teste e observe onde os átomos caem.`,
      };
      ausente = testeDoTipo(t);
    }
  }
  function mudarElemento(passo: number) {
    if (fase === 'animando' || lista.length < 2) return;
    voltarSeEstragado();
    idxSel = (idxSel + passo + lista.length) % lista.length;
    fase = 'escolher';
    mensagem = null;
  }
  const nomeMol = () => `${mol.nome.charAt(0).toUpperCase()}${mol.nome.slice(1).replace(/ \(.*\)$/, '')}`;

  function explicar(e: ElementoDesenho): string {
    const op = e.op;
    if (op.tipo === 'E') return 'Identidade: não muda nada. Toda molécula tem E.';
    if (op.tipo === 'i') return 'Inversão: cada átomo atravessa o centro e para à mesma distância, do lado oposto.';
    if (op.tipo === 'sigma') return `Reflexão no plano ${e.nome}: cada átomo vai ao ponto espelhado, do outro lado do plano.`;
    if (op.tipo === 'Cn') return op.n === Infinity ? 'Eixo C∞: qualquer giro em torno do eixo da molécula a deixa igual. Aqui, um giro de 45°.' : `Giro de ${grau(360 / op.n!)} em torno do eixo ${e.nome}.`;
    return op.n === Infinity
      ? 'S∞: um giro qualquer em torno do eixo, seguido de reflexão no plano perpendicular. Aqui, 45°.'
      : `Giro de ${grau(360 / op.n!)} em torno do eixo ${e.nome}, seguido de reflexão no plano perpendicular a ele (o plano tracejado).`;
  }

  // ---------- aplicar (com previsão antes) ----------
  const resultadoPrevisto = $derived(selecionado ? aplicarOperacao(atual, operacaoAplicada(selecionado.op)) : null);

  function comecar() {
    if (!selecionado || fase === 'animando') return;
    voltarSeEstragado();
    mensagem = null;
    previsto = null;
    const perm = resultadoPrevisto!.permutacao;
    if (prever && !ausente) {
      // pergunta sobre o primeiro átomo que muda de lugar (se nenhum muda, sobre o átomo 1)
      const k = perm.findIndex((j, i) => j !== i);
      // se ninguém se move (ex.: o plano da própria molécula), pergunta sobre um átomo repetido (H1), que poderia trocar
      const repetido = mol.atomos.findIndex((a, i) => mol.atomos.some((b, j) => j !== i && b.el === a.el));
      alvoPrevisao = k >= 0 ? k : Math.max(repetido, 0);
      fase = 'prevendo';
    } else {
      animar();
    }
  }
  function tocarAtomo(j: number) {
    if (fase !== 'prevendo') return;
    previsto = j;
    animar();
  }

  function animar() {
    const op = operacaoAplicada(selecionado!.op);
    const nome = selecionado!.nome;
    const base = atual;
    const { permutacao, coordenadas } = aplicarOperacao(base, op);
    const simetria = !permutacao.includes(-1);
    antes = pos.map((p) => [...p] as Vec);
    fase = 'animando';
    const fim = () => {
      // operação de simetria: cada átomo pousa EXATAMENTE num lugar de partida (sem acumular arredondamento)
      pos = simetria ? permutacao.map((j) => [...antes![j]] as Vec) : coordenadas;
      ultima = { permutacao, nome, simetria };
      if (simetria) {
        total = total ? multiplicar3(matrizDaOperacao(op), total) : matrizDaOperacao(op);
        sequencia = [...sequencia, nome];
      }
      fase = 'resultado';
      mensagem = avaliar(permutacao, simetria, nome);
    };
    const parado = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (parado) return fim();
    const duracao = op.tipo === 'Sn' ? 1800 : 1200;
    const t0 = performance.now();
    const passo = (agora: number) => {
      const x = Math.min((agora - t0) / duracao, 1);
      const t = x < 0.5 ? 2 * x * x : 1 - Math.pow(-2 * x + 2, 2) / 2; // acelera e desacelera
      pos = posicoesIntermediarias(base, op, t);
      if (x < 1) quadro = requestAnimationFrame(passo);
      else fim();
    };
    quadro = requestAnimationFrame(passo);
  }
  const multiplicar3 = (A: Matriz, B: Matriz): Matriz =>
    A.map((l) => [0, 1, 2].map((j) => l[0] * B[0][j] + l[1] * B[1][j] + l[2] * B[2][j])) as Matriz;

  function avaliar(perm: number[], simetria: boolean, nome: string): { tipo: 'certo' | 'erro' | 'aviso'; texto: string } {
    if (!simetria) {
      const vazios = perm.map((j, i) => (j < 0 ? nomes[i] : '')).filter(Boolean);
      return {
        tipo: 'erro',
        texto: `Não é operação de simetria: ${vazios.length === 1 ? 'o átomo' : 'os átomos'} ${vazios.join(', ')} ${vazios.length === 1 ? 'caiu' : 'caíram'} fora dos lugares ocupados (círculos tracejados). Por isso, esta molécula não tem esse elemento.`,
      };
    }
    if (previsto === null || alvoPrevisao === null) return { tipo: 'aviso', texto: `${nome} aplicada: cada átomo caiu sobre um átomo igual. A molécula ficou indistinguível do início.` };
    const k = alvoPrevisao;
    const certo = perm[k] === previsto;
    const destino = perm[k] === k ? 'ficou no mesmo lugar' : `foi para o lugar do ${nomes[perm[k]]}`;
    if (certo) return { tipo: 'certo', texto: `Isso: o ${nomes[k]} ${destino}.` };
    return {
      tipo: 'erro',
      texto: `Quase: você apostou no lugar do ${nomes[previsto!]}, mas o ${nomes[k]} ${destino}. ${dicaErro(selecionado!.op)}`,
    };
  }
  function dicaErro(op: Operacao) {
    if (op.tipo === 'sigma') return 'Na reflexão, o átomo vai para o ponto do outro lado do plano, na mesma reta perpendicular a ele; quem está NO plano não sai do lugar.';
    if (op.tipo === 'Cn') return 'Na rotação, quem está sobre o eixo não se move; os outros andam um "passo" de 360°/n em volta dele.';
    if (op.tipo === 'i') return 'Na inversão, o átomo atravessa o centro: vai para o ponto diametralmente oposto.';
    if (op.tipo === 'Sn') return 'No Sₙ são dois movimentos: primeiro o giro, depois a reflexão no plano perpendicular ao eixo.';
    return 'A identidade não move ninguém.';
  }
  // depois de um teste que não é de simetria, a molécula volta ao que era antes da próxima ação
  function voltarSeEstragado() {
    if (ultima && !ultima.simetria && antes) {
      pos = antes;
      ultima = null;
      antes = null;
    }
  }

  // ---------- o que as vistas desenham ----------
  const atomosDesenho = $derived<AtomoDesenho[]>(mol.atomos.map((a, k) => ({ el: a.el, pos: pos[k] ?? [a.x, a.y, a.z], rotulo: nomes[k] })));
  const fantasmas = $derived<Vec[]>(fase === 'animando' || ultima ? mol.atomos.map((a) => [a.x, a.y, a.z]) : []);
  const desenhoElementos = $derived<ElementoDesenho[]>([
    ...(todos ? elementos.filter((e) => e.op.tipo !== 'E' && !(selecionado && !ausente && e.op === selecionado.op)).map((e) => ({ ...e, destaque: false })) : []),
    ...(selecionado && selecionado.op.tipo !== 'E' ? [selecionado] : []),
  ]);
  const produto = $derived(total ? operacaoDaMatriz(total) : null);

  // Descrição viva da figura (para leitor de tela).
  const resumoFigura = $derived(
    `${formulaUnicode(mol.formula ?? mol.id)}, átomos ${nomes.join(', ')}. ${selecionado ? `Elemento selecionado: ${selecionado.nome}.` : ''}`,
  );

  // ---------- 3D sob demanda ----------
  let carregar3D = $state<Promise<typeof import('./Vista3D.svelte')> | null>(null);
  function escolherModo(m: '2d' | '3d') {
    modo = m;
    if (m === '3d' && !carregar3D) carregar3D = import('./Vista3D.svelte');
  }

  // Teclado na vista 2D: setas giram a vista (o arraste não é necessário).
  function teclaVista(e: KeyboardEvent) {
    const passos: Record<string, () => void> = {
      ArrowLeft: () => (az -= 15),
      ArrowRight: () => (az += 15),
      ArrowUp: () => (inc = Math.min(85, inc + 15)),
      ArrowDown: () => (inc = Math.max(-85, inc - 15)),
    };
    if (passos[e.key]) {
      e.preventDefault();
      passos[e.key]();
    }
  }
  // Arrastar com o dedo ou o mouse também gira a vista 2D.
  let arraste: { x: number; y: number; az: number; inc: number } | null = null;
  const inicioArraste = (e: PointerEvent) => {
    if (fase === 'prevendo') return; // na previsão, o toque escolhe o átomo
    arraste = { x: e.clientX, y: e.clientY, az, inc };
  };
  const moverArraste = (e: PointerEvent) => {
    if (!arraste) return;
    az = arraste.az + (e.clientX - arraste.x) * 0.5;
    inc = Math.max(-85, Math.min(85, arraste.inc + (e.clientY - arraste.y) * 0.5));
  };
  const fimArraste = () => (arraste = null);

  // ---------- cartão colado ao nome do elemento (regra do Gabriel, 09/12/2026: detalhe junto do item) ----------
  let cartao: CartaoItem | undefined = $state();
  const geradas = $derived(selecionado && !ausente ? operacoesGeradas(selecionado.op.tipo, selecionado.op.n) : []);
  const ONDE: Record<TipoOperacao, string> = {
    E: 'Não tem desenho: é "não fazer nada". Existe em toda molécula (p. 75).',
    Cn: 'Elemento: uma reta (eixo) que passa pelo centro da molécula. O de maior n é o eixo principal (p. 76–77).',
    sigma: 'Elemento: um plano que passa pelo centro. σh é perpendicular ao eixo principal; σv e σd o contêm: σv passa pelos átomos (ou eixos C2′) e σd fica entre eles (p. 77 e 89; no C4v do BrF5, p. 627).',
    i: 'Elemento: um ponto, o centro da molécula (p. 77–78).',
    Sn: 'Elemento: um eixo com o plano perpendicular a ele; a operação é giro seguido de reflexão (p. 78).',
  };

  let raiz: HTMLElement | undefined = $state();
  // A ficha da galeria pode pedir uma molécula ("ver as operações do XeF₄"): ouvimos o recado na janela.
  $effect(() => {
    const ouvir = (e: Event) => {
      const pedido = (e as CustomEvent<PedidoDeMolecula>).detail;
      if (pedido.alvo === 'operacoes' && pedidoEhParaMim(pedido, raiz) && buscar(pedido.molecula) && fase !== 'animando') molId = pedido.molecula;
    };
    window.addEventListener(ESCOLHER_MOLECULA, ouvir);
    return () => window.removeEventListener(ESCOLHER_MOLECULA, ouvir);
  });
</script>

<section bind:this={raiz} class="operacoes cartao" aria-labelledby="titulo-operacoes">
  <header class="topo">
    <h3 id="titulo-operacoes">Operações de simetria</h3>
    <!-- molécula: botões ‹ nome › e lista em cartão colado (nada de <select>, regra do Gabriel) -->
    <EscolhaMolecula bind:valor={molId} desativado={fase === 'animando'} rotulo="Molécula das operações" />
  </header>
  <p class="so-leitor">{descricao}</p>

  <div class="alternador" role="group" aria-label="Teste: versão 3D ou versão leve 2D">
    <span class="legenda">Teste:</span>
    <button type="button" class="opcao" aria-pressed={modo === '2d'} onclick={() => escolherModo('2d')}>2D (leve)</button>
    <button type="button" class="opcao" aria-pressed={modo === '3d'} onclick={() => escolherModo('3d')}>3D</button>
  </div>

  <div class="corpo">
    <!-- FIGURA -->
    <div class="figura">
      {#if modo === '2d'}
        {@const reduzido = typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches}
        {#if reduzido && antes && ultima}
          <!-- sem animação: o antes e o depois lado a lado -->
          <div class="antes-depois">
            <figure>
              <Vista2D atomos={mol.atomos.map((a, k) => ({ el: a.el, pos: antes![k], rotulo: nomes[k] }))} {ligacoes} centro={c0} raio={raioCena} {az} {inc} elementos={desenhoElementos} pequeno descricao={`Antes da operação ${ultima.nome}`} />
              <figcaption class="legenda">Antes</figcaption>
            </figure>
            <figure>
              <Vista2D atomos={atomosDesenho} {ligacoes} centro={c0} raio={raioCena} {az} {inc} elementos={desenhoElementos} {fantasmas} pequeno descricao={`Depois da operação ${ultima.nome}`} />
              <figcaption class="legenda">Depois</figcaption>
            </figure>
          </div>
        {:else}
          <!-- svelte-ignore a11y_no_noninteractive_tabindex, a11y_no_noninteractive_element_interactions -->
          <div
            class="quadro"
            tabindex="0"
            role="group"
            aria-label="Vista 2D da molécula. Use as setas para girar a vista."
            onkeydown={teclaVista}
            onpointerdown={inicioArraste}
            onpointermove={moverArraste}
            onpointerup={fimArraste}
            onpointerleave={fimArraste}
          >
            <Vista2D
              atomos={atomosDesenho}
              {ligacoes}
              centro={c0}
              raio={raioCena}
              {az}
              {inc}
              elementos={desenhoElementos}
              {fantasmas}
              aoTocar={fase === 'prevendo' ? tocarAtomo : undefined}
              realce={fase === 'prevendo' ? alvoPrevisao : null}
              descricao={resumoFigura}
            />
          </div>
          <div class="controles" role="group" aria-label="Girar a vista 2D">
            <button type="button" class="botao botao-secundario" onclick={() => (az -= 15)} aria-label="Girar para a esquerda">←</button>
            <button type="button" class="botao botao-secundario" onclick={() => (az += 15)} aria-label="Girar para a direita">→</button>
            <button type="button" class="botao botao-secundario" onclick={() => (inc = Math.min(85, inc + 15))} aria-label="Olhar mais de cima">↑</button>
            <button type="button" class="botao botao-secundario" onclick={() => (inc = Math.max(-85, inc - 15))} aria-label="Olhar mais de baixo">↓</button>
            <button type="button" class="botao botao-secundario" onclick={() => ({ az, inc } = vistaPadrao)}>Vista inicial</button>
          </div>
        {/if}
      {:else if carregar3D}
        {#await carregar3D}
          <p class="legenda" role="status">Carregando o 3D…</p>
        {:then mod}
          <mod.default
            atomos={atomosDesenho}
            {ligacoes}
            centro={c0}
            raio={raioCena}
            elementos={desenhoElementos}
            {fantasmas}
            aoTocar={fase === 'prevendo' ? tocarAtomo : undefined}
            realce={fase === 'prevendo' ? alvoPrevisao : null}
            chave={mol.id}
            descricao={resumoFigura}
          />
        {:catch}
          <p class="legenda" role="status">O 3D não carregou neste aparelho. Use a versão leve (2D).</p>
        {/await}
      {/if}
      <button type="button" class="opcao alternar" aria-pressed={todos} onclick={() => (todos = !todos)}>
        Mostrar todos os elementos da molécula
      </button>
    </div>

    <!-- CONTROLES DAS OPERAÇÕES -->
    <div class="painel">
      <div class="tipos" role="group" aria-label="Tipo de operação">
        {#each TIPOS as t}
          {@const k = doTipo(t.tipo).length}
          <button
            type="button"
            class="tipo"
            aria-pressed={tipoSel === t.tipo}
            onclick={() => escolherTipo(t.tipo)}
            disabled={fase === 'animando'}
            aria-label={`${t.nome}: ${k === 0 ? 'nenhum nesta molécula' : `${k} elemento(s)`}`}
          >
            <span class="mono">{t.rotulo}</span>
            <span class="conta">{k === 0 ? '—' : doTipo(t.tipo).some((e) => e.op.infinito) ? '∞' : `×${k}`}</span>
          </button>
        {/each}
      </div>

      {#if selecionado}
        <div class="selecionado">
          {#if lista.length > 1 && !ausente}
            <div class="navegar">
              <button type="button" class="botao botao-secundario" onclick={() => mudarElemento(-1)} aria-label="Elemento anterior">‹</button>
              <button type="button" class="nome-elemento mono" aria-haspopup="dialog" onclick={(e) => cartao?.abrir(e.currentTarget)}>
                <Simbolo texto={selecionado.nome} /> <span class="legenda">· {idxSel + 1} de {lista.length} · ⓘ</span>
              </button>
              <button type="button" class="botao botao-secundario" onclick={() => mudarElemento(1)} aria-label="Próximo elemento">›</button>
            </div>
          {:else}
            <button type="button" class="nome-elemento mono" aria-haspopup="dialog" onclick={(e) => cartao?.abrir(e.currentTarget)}>
              <Simbolo texto={selecionado.nome} /> <span class="legenda">ⓘ</span>
            </button>
          {/if}
          <p>{ausente ? (ausente.tipo === 'i' ? 'Centro de inversão de teste, no centro da molécula: ela não o tem.' : 'Elemento de teste, no eixo z (o vertical da figura): a molécula não o tem.') : explicar(selecionado)}</p>
        </div>
      {/if}

      {#if fase === 'prevendo'}
        <div class="previsao" role="status">
          <p><strong>Antes de ver:</strong> para onde vai o <strong>{nomes[alvoPrevisao!]}</strong>? Toque no lugar, na figura ou aqui:</p>
          <div class="chips">
            {#each mol.atomos as a, j}
              {#if a.el === mol.atomos[alvoPrevisao!].el}
                <button type="button" class="botao botao-secundario chip" onclick={() => tocarAtomo(j)}>lugar do {nomes[j]}</button>
              {/if}
            {/each}
          </div>
          <button type="button" class="botao botao-secundario" onclick={() => ((previsto = null), (alvoPrevisao = null), animar())}>Ver sem prever</button>
        </div>
      {:else}
        <div class="acoes">
          <button type="button" class="botao botao-principal" onclick={comecar} disabled={!selecionado || fase === 'animando'}>
            {fase === 'animando' ? 'Aplicando…' : `Aplicar ${selecionado?.nome ?? ''}`}
          </button>
          <button type="button" class="botao botao-secundario" onclick={reiniciar} disabled={fase === 'animando'}>Voltar ao início</button>
        </div>
        <button type="button" class="opcao alternar" aria-pressed={prever} onclick={() => (prever = !prever)}>
          Prever antes de ver: {prever ? 'ligado' : 'desligado'}
        </button>
      {/if}

      <div aria-live="polite">
        {#if mensagem}<p class={`msg ${mensagem.tipo}`}>{mensagem.texto}</p>{/if}
      </div>

      {#if ultima}
        <table class="tabela">
          <caption class="legenda">Última operação: {ultima.nome}. Quem foi para o lugar de quem</caption>
          <thead><tr><th scope="col">átomo</th><th scope="col">foi para o lugar do</th></tr></thead>
          <tbody>
            {#each ultima.permutacao as j, i}
              <tr class:fica={j === i}>
                <td class="mono">{nomes[i]}</td>
                <td class="mono">{j < 0 ? 'lugar vazio ✗' : j === i ? `${nomes[j]} (ficou)` : nomes[j]}</td>
              </tr>
            {/each}
          </tbody>
        </table>
      {/if}

      {#if sequencia.length > 1 && produto}
        <p class="legenda produto">
          Sequência: <span class="mono">{[...sequencia].reverse().join(' · ')}</span>
          (da direita para a esquerda). Juntas, equivalem a uma só operação do grupo:
          <strong class="mono">{produto.rotulo}</strong>{produto.rotulo === 'E' ? ' (tudo voltou ao lugar)' : ''}.
        </p>
      {/if}
    </div>
  </div>
  {#if mol.id === 'H2O'}
    <p class="legenda fonte">
      Convenção do livro: C<sub>2</sub> no eixo z e a molécula no plano <strong>xz</strong> (Miessler, p. 92). Quem põe a água no plano yz
      troca os rótulos B<sub>1</sub> e B<sub>2</sub> da tabela de caracteres.
    </p>
  {/if}
  {#if selecionado}
    <CartaoItem bind:this={cartao} rotulo={`Elemento ${selecionado.nome}`}>
      <p class="mono cartao-nome"><Simbolo texto={selecionado.nome} /></p>
      <p>{ausente ? 'Elemento de teste: a molécula NÃO o tem. Aplicá-lo mostra os átomos caindo em lugares vazios.' : ONDE[selecionado.op.tipo]}</p>
      {#if geradas.length > 1}
        <p class="legenda">Operações que este elemento gera (aplicado 1, 2, 3… vezes):</p>
        <p class="mono geradas">
          {#each geradas as g, j}{#if j > 0}{', '}{/if}<Simbolo texto={g.k === 1 ? selecionado.nome : g.rotulo} />{#if g.igual && g.k > 1}&nbsp;= <Simbolo texto={g.igual} />{/if}{/each}
        </p>
      {:else if selecionado.op.n === Infinity}
        <p class="legenda">Infinitas operações: qualquer ângulo de giro serve (p. 77 e 83).</p>
      {/if}
      <p class="legenda">Fonte: Miessler, Fischer e Tarr, Química Inorgânica, 5ª ed., p. 75–78.</p>
    </CartaoItem>
  {/if}
  <p class="legenda fonte">
    Elementos achados por busca numérica nas coordenadas ({mol.geometria === 'idealizada' ? 'geometria idealizada' : 'geometria do CRC Handbook'}); nomes σv, σd, C2′ como em Miessler, Fischer e Tarr, 5ª ed., p. 77–89.
  </p>
</section>

<style>
  .operacoes {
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
  .alternador {
    display: flex;
    align-items: center;
    gap: var(--espaco-2);
  }
  .opcao,
  .tipo {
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
  .opcao[aria-pressed='true'],
  .tipo[aria-pressed='true'] {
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
      grid-template-columns: minmax(0, 3fr) minmax(0, 2fr);
      align-items: start;
    }
  }
  .figura,
  .painel {
    display: grid;
    gap: var(--espaco-3);
    min-width: 0;
  }
  .quadro {
    border-radius: var(--raio-sm);
    background: var(--fundo);
    touch-action: none;
    cursor: grab;
  }
  .antes-depois {
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: var(--espaco-2);
  }
  .antes-depois figure {
    margin: 0;
    background: var(--fundo);
    border-radius: var(--raio-sm);
    text-align: center;
  }
  .controles,
  .acoes,
  .chips,
  .tipos {
    display: flex;
    flex-wrap: wrap;
    gap: var(--espaco-2);
  }
  .controles .botao {
    min-width: var(--altura-toque);
    padding-inline: var(--espaco-3);
  }
  .tipo {
    display: inline-flex;
    flex-direction: column;
    align-items: center;
    min-width: calc(var(--altura-toque) + var(--espaco-3));
    line-height: 1.1;
  }
  .conta {
    font-size: var(--tamanho-legenda);
    color: var(--texto-secundario);
  }
  .selecionado {
    display: grid;
    gap: var(--espaco-2);
  }
  .navegar {
    display: flex;
    align-items: center;
    gap: var(--espaco-2);
  }
  .nome-elemento {
    min-height: var(--altura-toque);
    padding: var(--espaco-1) var(--espaco-3);
    border: var(--borda-fina) dashed var(--destaque-texto);
    border-radius: var(--raio-pilula);
    background: var(--superficie);
    color: var(--texto);
    font-family: var(--fonte-mono);
    font-size: var(--tamanho-corpo);
    font-weight: 600;
    cursor: pointer;
    justify-self: start;
  }
  .nome-elemento:hover,
  .nome-elemento:focus-visible {
    background: var(--destaque-suave);
  }
  .cartao-nome,
  .geradas {
    margin: 0;
  }
  .cartao-nome {
    font-size: var(--tamanho-h3);
  }
  .previsao {
    display: grid;
    gap: var(--espaco-2);
    padding: var(--espaco-3);
    border-radius: var(--raio-sm);
    background: var(--destaque-suave);
    color: var(--texto);
  }
  .chip {
    padding-inline: var(--espaco-3);
  }
  .alternar {
    justify-self: start;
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
  .msg.certo {
    background: var(--destaque-suave);
    color: var(--destaque-texto);
  }
  .tabela {
    width: 100%;
    border-collapse: collapse;
  }
  .tabela caption {
    text-align: left;
    padding-bottom: var(--espaco-1);
  }
  .tabela th,
  .tabela td {
    padding: var(--espaco-1) var(--espaco-2);
    border-bottom: var(--borda-fina) solid var(--borda);
    text-align: left;
  }
  .tabela th {
    font-size: var(--tamanho-rotulo);
    color: var(--texto-secundario);
  }
  .tabela tr.fica td {
    color: var(--texto-secundario);
  }
  .produto,
  .fonte {
    margin: 0;
  }
</style>

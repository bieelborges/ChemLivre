<script lang="ts">
  // ============================================================
  // Bancada3D.svelte — a bancada em 3D, o recurso principal da página.
  // Liga o MOTOR (estado e regras, src/lab/motor/bancada.svelte.ts) à
  // CENA (desenho, src/lab/cena/cena.ts). O aluno toca num objeto da
  // bancada: a câmera enquadra esse objeto e a janela de ações aparece
  // ao lado dele. Os 4 quadros da parede abrem o texto na tela-mãe.
  // Tudo também funciona pela lista de objetos (teclado e leitor de tela).
  // Este arquivo só é baixado quando o aluno entra na bancada 3D.
  // ============================================================
  import { mount, onMount, tick, unmount, untrack } from 'svelte';
  import dados from '../../../data/lab/co-acac3-bancada.json';
  import co from '../../../data/co-acac3.json';
  import { criarCena, type Cena } from '../../../lab/cena/cena';
  import { corDaSolucao, corDoComprimentoDeOnda, hex } from '../../../lab/modelos/cor';
  import { AMOSTRA, type Bancada, type Cubeta } from '../../../lab/motor/bancada.svelte';
  import Lupa from './Lupa.svelte';
  import ReprodutorDemonstracao from './ReprodutorDemonstracao.svelte';

  // aoQuadro: a tela-mãe abre o quadro ampliado (alvo 'quadro-1'…'quadro-4')
  let { b, aoQuadro }: { b: Bancada; aoQuadro: (alvo: string) => void } = $props();

  type Conteudo = Exclude<Cubeta, { tipo: 'vazia' }>;
  const curva = co.curva_visivel_etanol.pontos;
  const fmt = (x: number, c: number) => x.toFixed(c).replace('.', ',');
  const corDe = (cMmol: number) => hex(corDaSolucao(curva, cMmol / 1000, 1));
  const faixa = dados.espectrofotometro.faixa_nm as [number, number];

  let palco: HTMLDivElement;
  let raiz: HTMLDivElement;
  let cena = $state<Cena | null>(null);
  let erro = $state('');
  let sel = $state<string | null>(null);
  let raioX = $state(false);
  let lupa = $state(false);
  let fora = $state<Conteudo | null>(null); // o que há na cubeta quando ela está FORA do aparelho
  let novoPadrao = $state(2);
  let janelaEl = $state<HTMLDivElement | null>(null);
  let janela = $state<{ left: number; top: number; maxH: number; maxW: number } | null>(null);
  let rep: { parar: (reiniciar?: boolean) => void } | undefined = $state();

  // ---------- o que está na cubeta agora ----------
  const noAparelho = $derived(b.cubeta.tipo !== 'vazia');
  const conteudo = $derived<Conteudo | null>(b.cubeta.tipo !== 'vazia' ? (b.cubeta as Conteudo) : fora);
  const cConteudo = (c: Conteudo | null) => (!c ? 0 : c.tipo === 'padrao' ? b.padroes[c.k] ?? 0 : c.tipo === 'amostra' ? b.cAmostraVerdadeira : 0);
  const nomeConteudo = (c: Conteudo | null) =>
    !c ? 'vazia' : c.tipo === 'branco' ? 'etanol (branco)' : c.tipo === 'amostra' ? 'produto' : `padrão ${fmt(b.padroes[c.k] ?? 0, 1)} mmol/L`;

  onMount(() => {
    try {
      cena = criarCena(palco, {
        carcaca: dados.espectrofotometro.carcaca,
        bequer: dados.bequer_50mL,
        balao: dados.balao_volumetrico_25mL,
        cubeta: dados.cubeta,
        quadros: dados.quadros.itens,
      });
    } catch (e) {
      erro = 'Este aparelho não conseguiu abrir o 3D (WebGL). Use a versão leve abaixo.';
      return;
    }
    const c = cena;
    c.aparelho.usarEspectro((l) => hex(corDoComprimentoDeOnda(l)));
    c.anticolisaoRotulos([]);
    c.aoTocar((a) => escolher(a));
    c.aoArrastarLambda((p) => mudarLambda(b.lambdaNm + 5 * p));
    c.setAmostra(`produto: <b>${fmt(AMOSTRA.massa_mg, 1)} mg em ${fmt(AMOSTRA.volume_mL, 1)} mL</b>`, corDe(b.cAmostraVerdadeira));
    const lupaInst = mount(Lupa, { target: c.ancoraLupa, props: propsLupa });
    return () => {
      unmount(lupaInst);
      c.destruir();
    };
  });

  // ---------- lupa presa à cubeta (dentro da cena) ----------
  const propsLupa = $state({ cMmol: 0, a: 0, cor: 'transparent' });
  $effect(() => {
    const cm = cConteudo(conteudo);
    propsLupa.cMmol = cm;
    propsLupa.a = b.aVerdadeira(cm);
    propsLupa.cor = conteudo && conteudo.tipo !== 'branco' ? corDe(cm) : 'transparent';
  });
  $effect(() => cena?.mostrarLupa(lupa));

  // ---------- motor → cena ----------
  $effect(() => cena?.setPadroes(b.padroes.map((c) => ({ texto: fmt(c, 1), cor: corDe(c) }))));
  $effect(() => {
    if (!cena) return;
    cena.aparelho.setLambda(b.lambdaNm, corDoComprimentoDeOnda(b.lambdaNm));
  });
  $effect(() => {
    if (!cena) return;
    const c = conteudo;
    const cm = cConteudo(c);
    cena.setCubeta({
      texto: nomeConteudo(c),
      cor: !c ? null : c.tipo === 'branco' ? '#eef4ff' : corDe(cm),
      noAparelho,
      T: 10 ** -b.aVerdadeira(cm),
    });
  });
  // o aparelho real lê o tempo todo: qualquer mudança atualiza o mostrador
  $effect(() => {
    void [b.lambdaNm, b.zeroFeito, b.brancoFeito, b.cubeta, b.padroes];
    untrack(() => b.espiar());
  });
  $effect(() => {
    if (!cena) return;
    const l = b.ultimaLeitura;
    if (!l || !l.ok) cena.aparelho.setLeitura(null, l && !l.ok ? 'ajuste 0% T' : 'pronto');
    else if (!Number.isFinite(l.A)) cena.aparelho.setLeitura({ T: 0, A: 9.999 });
    else cena.aparelho.setLeitura(l);
  });
  $effect(() => cena?.setRaioX(raioX));

  // ---------- tutorial: o objeto da vez ganha a seta ----------
  const proximo = $derived.by((): string | null => {
    if (b.concluido) return null;
    const id = b.atual.id;
    if (id === 'padroes') return 'estante';
    if (id === 'lambda') return 'lambda';
    if (id === 'zero') return noAparelho ? 'cubeta' : 'zero';
    if (id === 'branco') return conteudo?.tipo === 'branco' ? (noAparelho ? 'cem' : 'cubeta') : noAparelho ? 'cubeta' : fora ? 'descarte' : 'etanol';
    if (id === 'medir') {
      const k = b.padroes.findIndex((c) => !b.medicoes.some((m) => m.c_mmol === c));
      if (conteudo?.tipo === 'padrao' && conteudo.k === k) return noAparelho ? 'mostrador' : 'cubeta';
      return noAparelho ? 'cubeta' : fora ? 'descarte' : `padrao-${k}`;
    }
    if (id === 'amostra') return conteudo?.tipo === 'amostra' ? (noAparelho ? 'mostrador' : 'cubeta') : noAparelho ? 'cubeta' : fora ? 'descarte' : 'amostra';
    return null;
  });
  const guiado = $derived(b.modo === 'tutorial' || b.modo === 'demonstracao' || b.ajudaVisivel);
  $effect(() => cena?.destacar(guiado ? proximo : null));

  // ---------- seleção: a câmera enquadra ESSE objeto; a janela de ações fica ao lado dele ----------
  const VISOES = ['geral', 'aparelho', 'dentro', 'painel', 'compartimento', 'lambda', 'estante', 'quadros', 'bancadaDireita', 'cubeta'];
  // o que a cena chama cada item da lista (padrões: o balão tocado; senão o próprio nome)
  const cenaNome = (a: string) => (a === 'compartimento' ? 'compartimento' : a);
  // quanto "respiro" em volta (maior = câmera mais longe); botões pequenos pedem bem mais
  const MARGEM: Record<string, number> = { aparelho: 1.5, lambda: 7, zero: 6, cem: 6, 'quadro-1': 1.5, mostrador: 2.6, compartimento: 3.4, estante: 1.3, etanol: 3.5, amostra: 3, cubeta: 5, descarte: 3.5 };
  const margemDe = (nome: string) => (nome.startsWith('padrao-') ? 4 : nome.startsWith('quadro-') ? 1.5 : (MARGEM[nome] ?? 2.5)) * (palco.clientWidth < 700 ? 1.3 : 1);
  let ficha = 0; // descarta respostas de foco antigas se o aluno tocar em outro objeto no meio do giro
  /** acha o lugar da janela ao lado do objeto; `minimo` = menor fração da altura natural aceita (senão devolve false) */
  async function posicionarJanela(nome: string, minimo: number): Promise<boolean> {
    await tick();
    if (!cena || !janelaEl) return true;
    const nat = { w: Math.min(Math.ceil(janelaEl.getBoundingClientRect().width) + 2, palco.clientWidth - 16, 460), h: janelaEl.scrollHeight };
    for (const f of [1, 0.7, 0.55, 0.4]) {
      if (f < minimo) break;
      const alt = Math.max(120, Math.round(nat.h * f) + 6);
      const p = cena.posicaoJanelaAcoes(nome, { w: nat.w, h: alt });
      if (p && !p.cobre) {
        janela = { left: p.left, top: p.top, maxH: alt, maxW: nat.w };
        return true;
      }
    }
    return false;
  }
  async function escolher(a: string | null) {
    if (a?.startsWith('quadro-')) {
      aoQuadro(a);
      return;
    }
    const minha = ++ficha;
    sel = a;
    janela = null;
    if (!cena || !a) {
      cena?.liberarTransparencias();
      cena?.anticolisaoRotulos([]);
      return;
    }
    const nome = cenaNome(a);
    cena.anticolisaoRotulos([nome]);
    // se a janela não cabe sem cobrir o objeto, a câmera recua um pouco e tenta de novo (até 3 vezes)
    let m = margemDe(nome);
    for (let t = 0; t < 4; t++) {
      await cena.focarObjeto(nome, m);
      if (minha !== ficha || b.modo === 'demonstracao') return;
      if (await posicionarJanela(nome, t < 3 ? 1 : 0.4)) return;
      if (minha !== ficha) return;
      m *= 1.35;
    }
    // último recurso: janela encolhida no canto (rola por dentro)
    if (janelaEl) janela = { left: 8, top: 8, maxH: Math.round(palco.clientHeight * 0.5), maxW: Math.min(460, palco.clientWidth - 16) };
  }
  function fecharJanela() {
    ficha++;
    sel = null;
    janela = null;
    cena?.liberarTransparencias();
    cena?.anticolisaoRotulos([]);
  }
  function visaoGeral() {
    fecharJanela();
    cena?.focar('geral');
  }
  // com a bancada recomeçada, a cubeta volta a estar vazia também aqui
  $effect(() => {
    if (b.etapa === 0 && b.padroes.length === 0 && b.cubeta.tipo === 'vazia' && !b.zeroFeito) untrack(() => (fora = null));
  });

  // rótulos vivos só dos objetos da etapa (e do que está selecionado)
  const ROT_ETAPA: Record<string, string[]> = {
    seguranca: [], mols: [], teorico: [], padroes: ['estante', 'padroes'], lambda: [], zero: [],
    branco: ['etanol', 'cubeta'], medir: ['estante', 'padroes', 'cubeta'], amostra: ['amostra', 'cubeta', 'descarte'],
  };
  const ROT_OBJ = (a: string) => (a.startsWith('padrao') || a === 'estante' ? ['estante', 'padroes'] : ['etanol', 'amostra', 'descarte', 'cubeta'].includes(a) ? [a] : a === 'compartimento' ? ['cubeta'] : []);
  $effect(() => {
    if (!cena) return;
    if (b.modo === 'livre') return cena.mostrarRotulos(null);
    const ids = new Set(b.concluido ? ['cubeta'] : (ROT_ETAPA[b.atual.id] ?? []));
    if (sel) ROT_OBJ(sel).forEach((i) => ids.add(i));
    cena.mostrarRotulos([...ids]);
  });

  // ---------- demonstração narrada (ReprodutorDemonstracao) ----------
  const roteiro = b.roteiroDemonstracao();
  let maxFeito = -1;
  const passosDemo = roteiro.map((acao, k) => ({
    legenda: dados.demonstracao.passos[k]?.legenda ?? '',
    camera: dados.demonstracao.passos[k]?.camera,
    executar() {
      // voltar ao passo 1 recomeça o experimento; nos demais, o que já foi feito não se desfaz
      if (k === 0 && maxFeito > 0) {
        b.recomecar();
        b.trocarModo('demonstracao');
        fora = null;
        maxFeito = -1;
      }
      if (k > maxFeito) {
        maxFeito = k;
        acao();
      }
    },
  }));
  function cameraDemo(nome: string) {
    if (!cena) return;
    sel = null;
    janela = null;
    cena.liberarTransparencias();
    if (VISOES.includes(nome)) {
      cena.anticolisaoRotulos([]);
      cena.focar(nome);
    } else {
      cena.anticolisaoRotulos([nome]);
      void cena.focarObjeto(nome, margemDe(nome));
    }
  }
  $effect(() => {
    if (b.modo !== 'demonstracao') {
      maxFeito = -1;
      rep?.parar();
    }
  });

  // ao entrar na demonstração, rola a página para ver o palco e a legenda juntos
  const reduz = typeof matchMedia !== 'undefined' && matchMedia('(prefers-reduced-motion: reduce)').matches;
  $effect(() => {
    if (b.modo === 'demonstracao' && cena) untrack(() => raiz?.scrollIntoView({ block: 'start', behavior: reduz ? 'auto' : 'smooth' }));
  });

  // ---------- ações ----------
  function mudarLambda(nm: number) {
    b.ajustarLambda(Math.min(faixa[1], Math.max(faixa[0], Math.round(nm / 5) * 5)));
  }
  function encher(c: Conteudo) {
    if (noAparelho) {
      b.mensagem = { tipo: 'erro', texto: 'Retire a cubeta do aparelho antes de trocar a solução.' };
      return;
    }
    if (fora && !(fora.tipo === c.tipo && (c.tipo !== 'padrao' || (fora as { k: number }).k === c.k))) {
      b.mensagem = { tipo: 'aviso', texto: 'A cubeta ainda tem outra solução: esvazie no descarte e enxágue com a nova antes de encher (senão contamina).' };
      return;
    }
    fora = c;
    b.mensagem = null;
  }
  function colocarNoAparelho() {
    if (!fora) {
      b.mensagem = { tipo: 'erro', texto: 'A cubeta está vazia: encha com o branco, um padrão ou o produto.' };
      return;
    }
    b.colocar(fora);
    lupa = false;
  }
  function retirar() {
    if (b.cubeta.tipo !== 'vazia') fora = b.cubeta as Conteudo;
    b.colocar({ tipo: 'vazia' });
  }
  function esvaziar() {
    if (noAparelho) return retirar();
    fora = null;
  }
  function zero() {
    cena?.aparelho.girarZero();
    b.fazerZero();
  }
  function cem() {
    cena?.aparelho.girarCem();
    b.fazerBranco();
  }
  function verLupa() {
    lupa = !lupa;
    if (lupa && noAparelho) raioX = true; // dentro do aparelho: abre para ver a cubeta no feixe
    if (lupa) cena?.focar('cubeta');
  }

  // ---------- o que cada objeto é (aparece na barra de ações) ----------
  const OBJETOS: { id: string; nome: string; sobre: string }[] = [
    { id: 'estante', nome: 'Balões dos padrões', sobre: 'Balões volumétricos de 25 mL classe A (Ø 40 × 110 mm, DWK; ISO 1042). Cor calculada pelo espectro.' },
    { id: 'etanol', nome: 'Etanol (branco)', sobre: 'Béquer de 50 mL (Ø 42 × 62 mm, ISO 3819) com o solvente puro: é o branco do 100% T.' },
    { id: 'amostra', nome: 'Produto', sobre: `Balão de 25 mL com ${fmt(AMOSTRA.massa_mg, 1)} mg do [Co(acac)₃] sintetizado, dissolvidos em etanol.` },
    { id: 'cubeta', nome: 'Cubeta', sobre: 'Cubeta de vidro óptico 12,5 × 12,5 × 45 mm, caminho de 10 mm (Mettler-Toledo).' },
    { id: 'descarte', nome: 'Descarte', sobre: 'Béquer de 50 mL para esvaziar a cubeta antes de trocar de solução.' },
    { id: 'lambda', nome: 'Seletor de λ', sobre: 'Botão do comprimento de onda, com escala na janela ao lado (graduação de 5 nm). Gira o came que gira a rede.' },
    { id: 'zero', nome: 'Botão 0% T', sobre: 'Liga o aparelho e ajusta 0% T com o compartimento vazio (o bloqueador fica no feixe).' },
    { id: 'cem', nome: 'Botão 100% T', sobre: 'Ajusta 100% T com o branco na cubeta, movendo o controle de luz em V.' },
    { id: 'mostrador', nome: 'Mostrador', sobre: 'Leitura ao vivo de A e %T. Anote no caderno quando estabilizar.' },
    { id: 'aparelho', nome: 'Espectrofotômetro', sobre: 'Feixe único, 41,3 × 21,6 × 34,3 cm (proporções do manual da linha Spectronic 20). Peças internas na ordem do Skoog, Fig. 13-17b.' },
  ];
  // os 4 quadros da parede também estão na lista (teclado e leitor de tela); tocar abre o texto inteiro
  const QUADROS = dados.quadros.itens.map((q) => ({ id: q.alvo, nome: `Quadro: ${q.titulo}` }));
  const objetoSel = $derived(sel ? OBJETOS.find((o) => o.id === (sel!.startsWith('padrao') ? 'estante' : sel === 'compartimento' ? 'cubeta' : sel)) : null);
  const kSel = $derived(sel?.startsWith('padrao-') ? Number(sel.split('-')[1]) : null);

  const DICA_3D: Record<string, string> = {
    seguranca: 'Leia a lista de segurança logo abaixo da bancada (uma linha por reagente) e confirme.',
    mols: 'As contas da síntese estão no fluxograma abaixo da bancada (toque nas caixas).',
    teorico: 'As contas da síntese estão no fluxograma abaixo da bancada (toque nas caixas).',
    padroes: 'Toque na estante de balões.',
    lambda: 'Arraste o botão de λ no tampo do aparelho (ou toque nele e use a barra).',
    zero: 'Com o compartimento vazio, toque no botão da esquerda (0% T).',
    branco: 'Encha a cubeta com etanol, coloque no aparelho e toque no botão da direita (100% T).',
    medir: 'Para cada padrão: encha a cubeta, coloque no aparelho e anote a leitura tocando no mostrador.',
    amostra: 'Encha a cubeta com o produto, coloque no aparelho e anote a leitura.',
  };
</script>

<div class="bancada3d" bind:this={raiz}>
  <div class="palco" class:demo={b.modo === 'demonstracao'} bind:this={palco}>
    {#if erro}<p class="erro-3d" role="alert">{erro}</p>{/if}

    <!-- dica curta do tutorial: faixa no alto (a instrução completa e o botão de segurança ficam acima da bancada) -->
    {#if !b.concluido && guiado && b.modo !== 'demonstracao' && !objetoSel}
      <div class="balao" aria-live="polite">
        <p><strong>{b.atual.titulo}.</strong> {DICA_3D[b.atual.id]}</p>
      </div>
    {/if}

    <!-- câmera -->
    <div class="topo-palco">
      <span></span>
      <div class="cantos" role="group" aria-label="Câmera e aparelho">
        <button type="button" class="mini" onclick={visaoGeral}>Visão geral</button>
        <button type="button" class="mini" onclick={() => { fecharJanela(); cena?.focar('quadros'); }}>Quadros</button>
        <button type="button" class="mini" aria-pressed={raioX} onclick={() => { raioX = !raioX; if (raioX) cena?.focar('dentro'); }}>
          {raioX ? 'Fechar' : 'Por dentro'}
        </button>
      </div>
    </div>

    {#if b.mensagem && b.modo !== 'demonstracao'}
      <p class={`msg ${b.mensagem.tipo}`} role="status">{b.mensagem.texto}</p>
    {/if}

    <!-- legenda do caminho da luz (aparelho aberto) -->
    {#if raioX && !objetoSel && !lupa && cena}
      <div class="caminho" role="region" aria-label="Caminho da luz">
        <div class="acoes-topo">
          <strong>Caminho da luz</strong>
          <button type="button" class="fechar" aria-label="Fechar o aparelho" onclick={() => (raioX = false)}>×</button>
        </div>
        <ol>
          {#each cena.pecas as p}<li value={p.n}>{p.texto}</li>{/each}
        </ol>
        <p class="legenda">Ordem do diagrama óptico (Skoog, Fig. 13-17b). A rede abre a luz branca num leque de cores; a
          fenda de saída deixa passar só a faixa de {b.lambdaNm - 10}–{b.lambdaNm + 10} nm (largura de banda de 20 nm).</p>
      </div>
    {/if}

    <!-- barra de ações do objeto tocado -->
    {#if objetoSel && b.modo !== 'demonstracao'}
      <div
        class="acoes"
        class:medindo={!janela}
        bind:this={janelaEl}
        style={janela ? `left:${janela.left}px; top:${janela.top}px; max-height:${janela.maxH}px; max-width:${janela.maxW}px` : ''}
        role="region"
        aria-label={`Ações: ${objetoSel.nome}`}
      >
        <div class="acoes-topo">
          <strong>{kSel !== null ? `Padrão ${fmt(b.padroes[kSel] ?? 0, 1)} mmol/L` : objetoSel.nome}</strong>
          <button type="button" class="fechar" aria-label="Fechar ações" onclick={fecharJanela}>×</button>
        </div>
        <p class="legenda">{objetoSel.sobre}</p>
        <div class="botoes">
          {#if objetoSel.id === 'estante'}
            {#if b.padroes.length}
              <div class="botoes" role="group" aria-label="Encher a cubeta com um padrão">
                <span class="legenda">Encher a cubeta com:</span>
                {#each b.padroes as c, k}
                  <button type="button" class="mini" aria-pressed={kSel === k} onclick={() => encher({ tipo: 'padrao', k })}>{fmt(c, 1)}</button>
                {/each}
              </div>
            {/if}
            <label class="faixa">
              <span>Novo padrão: <span class="mono">{fmt(novoPadrao, 1)} mmol/L</span> (A ≈ {fmt((co.escolha_bancada.epsilon_L_mol_cm * co.escolha_bancada.caminho_cm * novoPadrao) / 1000, 2)})</span>
              <input type="range" min="0.5" max="12" step="0.5" bind:value={novoPadrao} aria-label="Concentração do novo padrão" />
            </label>
            <button type="button" class="botao botao-secundario" onclick={() => b.prepararPadrao(novoPadrao)}>Preparar balão</button>
          {:else if objetoSel.id === 'etanol'}
            <button type="button" class="botao botao-principal" onclick={() => encher({ tipo: 'branco' })}>Encher a cubeta com etanol</button>
          {:else if objetoSel.id === 'amostra'}
            <button type="button" class="botao botao-principal" onclick={() => encher({ tipo: 'amostra' })}>Encher a cubeta com o produto</button>
          {:else if objetoSel.id === 'cubeta'}
            {#if noAparelho}
              <button type="button" class="botao botao-principal" onclick={retirar}>Retirar do aparelho</button>
            {:else}
              <button type="button" class="botao botao-principal" onclick={colocarNoAparelho}>Colocar no aparelho</button>
              {#if fora}<button type="button" class="botao botao-secundario" onclick={esvaziar}>Esvaziar no descarte</button>{/if}
            {/if}
            <button type="button" class="botao botao-secundario" aria-pressed={lupa} onclick={verLupa}>{lupa ? 'Fechar a lupa' : 'Lupa molecular'}</button>
          {:else if objetoSel.id === 'descarte'}
            <button type="button" class="botao botao-principal" onclick={esvaziar} disabled={!fora && !noAparelho}>Esvaziar a cubeta aqui</button>
          {:else if objetoSel.id === 'lambda'}
            <label class="faixa">
              <span>λ = <span class="mono">{b.lambdaNm} nm</span></span>
              <input type="range" min={faixa[0]} max={faixa[1]} step="5" value={b.lambdaNm} oninput={(e) => mudarLambda(Number((e.currentTarget as HTMLInputElement).value))} aria-label="Comprimento de onda" />
            </label>
            <p class="legenda">Trocar o λ desfaz os ajustes de 0% T e 100% T (valem para um λ).</p>
          {:else if objetoSel.id === 'zero'}
            <button type="button" class="botao botao-principal" onclick={zero}>Girar até 0% T</button>
          {:else if objetoSel.id === 'cem'}
            <button type="button" class="botao botao-principal" onclick={cem}>Girar até 100% T</button>
          {:else if objetoSel.id === 'mostrador'}
            <button type="button" class="botao botao-principal" onclick={() => b.medir()}>Anotar a leitura no caderno</button>
          {:else if objetoSel.id === 'aparelho'}
            <button type="button" class="botao botao-principal" aria-pressed={raioX} onclick={() => { raioX = !raioX; if (raioX) cena?.focar('dentro'); }}>{raioX ? 'Fechar o aparelho' : 'Ver por dentro'}</button>
          {/if}
        </div>
      </div>
    {/if}
  </div>

  <!-- lista de objetos: o mesmo que tocar na cena (teclado e leitor de tela) -->
  <div class="lista" role="toolbar" aria-label="Objetos da bancada" hidden={b.modo === 'demonstracao'}>
    {#each QUADROS as q}
      <button type="button" class="mini" onclick={() => escolher(q.id)}>{q.nome}</button>
    {/each}
    {#each OBJETOS as o}
      <button type="button" class="mini" class:proximo={guiado && (proximo === o.id || (o.id === 'estante' && proximo?.startsWith('padrao')))} aria-pressed={objetoSel?.id === o.id} onclick={() => escolher(o.id === 'estante' && proximo?.startsWith('padrao') ? proximo : o.id)}>{o.nome}</button>
    {/each}
  </div>
  {#if b.modo === 'demonstracao'}
    <ReprodutorDemonstracao bind:this={rep} passos={passosDemo} aoCamera={cameraDemo} />
  {/if}
  <p class="legenda">
    Em escala: cubeta, balões e béqueres (normas e catálogos). Espectrofotômetro: medidas externas do manual; as peças
    internas seguem a ordem do diagrama óptico do Skoog, com posições aproximadas. Arraste para girar a câmera; o botão de
    λ também gira arrastando.
  </p>
</div>

<style>
  .bancada3d {
    display: grid;
    gap: var(--espaco-2);
  }
  .palco {
    position: relative;
    width: 100%;
    height: min(62vh, 580px);
    min-height: calc(var(--espaco-6) * 7);
    border-radius: var(--raio-md);
    overflow: hidden;
    background: var(--fundo);
    touch-action: none;
  }
  .bancada3d {
    scroll-margin-top: 64px;
  }
  .palco.demo {
    height: min(50vh, 460px);
  }
  .palco :global(canvas) {
    display: block;
  }
  .palco :global(.camada-rotulos) {
    position: absolute;
    inset: 0;
    z-index: 1;
    pointer-events: none;
  }
  .palco :global(.rotulo-vivo) {
    background: var(--superficie);
    color: var(--texto);
    border: var(--borda-fina) solid var(--borda);
    border-radius: var(--raio-pilula);
    padding: 2px var(--espaco-2);
    font-family: var(--fonte-texto);
    font-size: var(--tamanho-legenda);
    white-space: nowrap;
    opacity: 0.92;
  }
  .palco :global(.rotulo-vivo.rot-off) {
    display: none !important;
  }
  .palco :global(.rotulo-vivo.balao) {
    padding: 0 var(--espaco-1);
  }
  .palco :global(.rotulo-vivo b) {
    font-family: var(--fonte-mono);
    font-weight: 500;
  }
  .palco :global(.rotulo-vivo.peca) {
    min-width: 1.6em;
    padding: 0 var(--espaco-1);
    text-align: center;
    font-family: var(--fonte-mono);
    background: var(--destaque);
    color: var(--superficie);
    border-color: var(--destaque);
    opacity: 1;
  }
  .caminho ol {
    margin: 0;
    padding-left: var(--espaco-4);
    columns: 2;
    column-gap: var(--espaco-4);
    font-size: var(--tamanho-rotulo);
  }
  @media (max-width: 700px) {
    .caminho {
      max-height: 45%;
      overflow: auto;
    }
    .caminho ol {
      columns: 1;
    }
  }
  .palco :global(.ancora-lupa) {
    pointer-events: auto;
    width: min(260px, 44vw);
    padding: var(--espaco-2);
    border-radius: var(--raio-sm);
    background: var(--superficie);
    border: var(--borda-fina) solid var(--destaque);
  }
  .topo-palco {
    position: absolute;
    z-index: 3;
    top: var(--espaco-2);
    left: var(--espaco-2);
    right: var(--espaco-2);
    display: flex;
    gap: var(--espaco-2);
    align-items: start;
    justify-content: space-between;
    pointer-events: none;
  }
  .topo-palco > * {
    pointer-events: auto;
  }
  .balao {
    position: absolute;
    z-index: 2;
    left: var(--espaco-2);
    top: var(--espaco-2);
    max-width: min(480px, calc(100% - 150px));
    padding: var(--espaco-1) var(--espaco-3);
    border-radius: var(--raio-sm);
    background: var(--superficie);
    border: var(--borda-fina) solid var(--borda);
    font-size: var(--tamanho-rotulo);
    line-height: 1.3;
  }
  .balao p {
    margin: 0;
  }
  .cantos {
    flex: none;
    display: flex;
    flex-direction: column;
    gap: var(--espaco-1);
    align-items: end;
  }
  .msg {
    position: absolute;
    z-index: 3;
    left: 50%;
    transform: translateX(-50%);
    top: calc(var(--espaco-6) * 1.9);
    margin: 0;
    max-width: calc(100% - var(--espaco-4));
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
  .acoes {
    position: absolute;
    z-index: 3;
    left: var(--espaco-2);
    top: var(--espaco-2);
    width: max-content;
    max-width: min(460px, calc(100% - 16px));
    max-height: 62%;
    overflow: auto;
    padding: var(--espaco-2) var(--espaco-3);
    border-radius: var(--raio-md);
    background: var(--superficie);
    border: var(--borda-fina) solid var(--borda);
    display: grid;
    gap: var(--espaco-1);
  }
  .acoes.medindo {
    visibility: hidden; /* mede o tamanho natural antes de achar o lugar ao lado do objeto */
  }
  .caminho {
    position: absolute;
    z-index: 3;
    left: var(--espaco-2);
    right: var(--espaco-2);
    bottom: var(--espaco-2);
    max-width: 560px;
    padding: var(--espaco-2) var(--espaco-3);
    border-radius: var(--raio-md);
    background: var(--superficie);
    border: var(--borda-fina) solid var(--borda);
    display: grid;
    gap: var(--espaco-1);
  }
  .acoes p,
  .caminho p {
    margin: 0;
  }
  .acoes-topo {
    display: flex;
    justify-content: space-between;
    align-items: center;
  }
  .fechar {
    min-width: var(--altura-toque);
    min-height: var(--altura-toque);
    border: 0;
    background: none;
    color: var(--texto-secundario);
    font-size: var(--tamanho-h3);
    cursor: pointer;
  }
  .botoes {
    display: flex;
    flex-wrap: wrap;
    gap: var(--espaco-2);
    align-items: center;
  }
  .faixa {
    display: grid;
    gap: var(--espaco-1);
    flex: 1 1 220px;
  }
  .faixa input {
    accent-color: var(--destaque);
  }
  .lista[hidden] {
    display: none;
  }
  .lista {
    display: flex;
    gap: var(--espaco-1);
    overflow-x: auto;
    padding-bottom: var(--espaco-1);
  }
  .mini {
    flex: none;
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
  .bancada3d :global(.repro) { display: grid; gap: var(--espaco-2); padding: var(--espaco-3); background: var(--superficie); border: var(--borda-fina) solid var(--borda); border-radius: var(--raio-md); }
  .bancada3d :global(.repro .legenda-passo) { min-height: 4.5rem; display: grid; align-content: center; gap: var(--espaco-1); }
  .bancada3d :global(.repro .n) { font-family: var(--fonte-mono); font-size: var(--tamanho-legenda); color: var(--destaque-texto); font-weight: 600; }
  .bancada3d :global(.repro .fala) { margin: 0; font-family: var(--fonte-titulo); font-size: var(--tamanho-h3); line-height: var(--linha-h3); color: var(--texto); }
  .bancada3d :global(.repro .fala.vazio) { font-family: var(--fonte-texto); font-size: var(--tamanho-corpo); color: var(--texto-secundario); }
  .bancada3d :global(.repro .barra) { height: 4px; background: var(--borda); border-radius: var(--raio-pilula); overflow: hidden; }
  .bancada3d :global(.repro .barra span) { display: block; height: 100%; background: var(--destaque); transform-origin: left; }
  .bancada3d :global(.repro .controles) { display: flex; gap: var(--espaco-2); flex-wrap: wrap; align-items: center; }
  .bancada3d :global(.repro .play) { min-width: 8.5rem; }
  .bancada3d :global(.repro .vel) { margin-left: auto; display: inline-flex; border: var(--borda-fina) solid var(--borda); border-radius: var(--raio-pilula); overflow: hidden; }
  .bancada3d :global(.repro .v) { min-height: var(--altura-toque); min-width: 3.2rem; padding: 0 var(--espaco-2); font: inherit; font-family: var(--fonte-mono); font-size: var(--tamanho-rotulo); color: var(--texto); background: var(--superficie); border: 0; cursor: pointer; }
  .bancada3d :global(.repro .v.on) { background: var(--destaque); color: var(--destaque-contraste); }
  @media (max-width: 640px) { .bancada3d :global(.repro .vel) { margin-left: 0; width: 100%; } .bancada3d :global(.repro .v) { flex: 1; } .bancada3d :global(.repro .controles .botao) { flex: 1; } }
  .mini[aria-pressed='true'] {
    outline: var(--contorno-foco) solid var(--destaque);
  }
  .mini.proximo {
    border-color: var(--destaque);
    color: var(--destaque-texto);
    background: var(--destaque-suave);
  }
  .erro-3d {
    padding: var(--espaco-4);
  }
  @media (max-width: 700px) {
    .palco {
      height: 68vh;
    }
  }
</style>

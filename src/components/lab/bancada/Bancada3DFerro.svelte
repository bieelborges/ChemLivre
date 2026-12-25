<script lang="ts">
  // ============================================================
  // Bancada3DFerro.svelte — a bancada 3D do ferro(II) com 1,10-fenantrolina (A-4).
  // Liga o MOTOR (src/lab/motor/ferro-fenantrolina.svelte.ts) à CENA (src/lab/cena/cenaFerro.ts).
  // O aluno toca num objeto e a barra de ações mostra o que dá para fazer com ele; tudo também
  // funciona pela lista de objetos (teclado e leitor de tela). Só é baixado no clique.
  // ============================================================
  import { mount, onMount, unmount, untrack } from 'svelte';
  import dados from '../../../data/lab/ferro-fenantrolina.json';
  import { criarCenaFerro, type BalaoVis, type CenaFerro, type EstadoCena } from '../../../lab/cena/cenaFerro';
  import { corDaSolucao, corDoComprimentoDeOnda, hex } from '../../../lab/modelos/cor';
  import { curvaDeCor, feComplexado, mgLParaMolL } from '../../../lab/modelos/ferro-fenantrolina';
  import { FAIXA_NM, SIM, TRATAMENTOS, type BancadaFerro, type Cubeta, type Previsao } from '../../../lab/motor/ferro-fenantrolina.svelte';
  import LupaFerro from './LupaFerro.svelte';
  import './bancada3d.css';
  import { fmt } from '../../../lab/formato';
  import { JanelaAcoes } from '../../../lab/tela/janelaAcoes.svelte';
  import { Demonstracao } from '../../../lab/tela/demonstracao';
  import JanelaDoObjeto from './JanelaDoObjeto.svelte';
  import ReprodutorDemonstracao from './ReprodutorDemonstracao.svelte';

  // aoQuadro: a tela-mãe abre o quadro ampliado (alvo 'quadro-1'…'quadro-4')
  let { b, aoQuadro }: { b: BancadaFerro; aoQuadro: (alvo: string) => void } = $props();

  const reduz = typeof matchMedia !== 'undefined' && matchMedia('(prefers-reduced-motion: reduce)').matches;
  const esperar = (ms: number) => new Promise<void>((r) => setTimeout(r, reduz ? 40 : ms));
  const links = dados.reagentes_seguranca.lista;
  const ficha: Record<string, number> = { 'frasco-padrao': 0, 'frasco-redutor': 1, 'frasco-fen': 2, 'frasco-tampao': 3, 'frasco-amostra': 4, 'frasco-acido': 5 };
  const curva = curvaDeCor();
  const corDe = (mgL: number) => hex(corDaSolucao(curva, mgLParaMolL(mgL), SIM.caminho_visual_cm));
  const AGUA = '#eef4ff';

  let palco: HTMLDivElement;
  let raiz: HTMLDivElement;
  let cena = $state<CenaFerro | null>(null);
  const jan = new JanelaAcoes({
    cena: () => cena,
    palco: () => palco,
    nomeNaCena: (a) => cenaNome(a),
    margem: (nome) => margemDe(nome),
    aoQuadro: (a) => aoQuadro(a),
    semJanela: () => b.modo === 'demonstracao',
    ajuste: 'recuar',
  });
  const sel = $derived(jan.sel);
  let erro = $state('');
  let raioX = $state(false);
  let lupa = $state(false);
  let emLote = $state(false);
  let rep: { parar: (reiniciar?: boolean) => void } | undefined = $state();

  const noAparelho = $derived(b.cubeta.tipo !== 'vazia');

  // ---------- montagem da cena ----------
  onMount(() => {
    try {
      cena = criarCenaFerro(palco);
    } catch (e) {
      erro = 'Este aparelho não conseguiu abrir o 3D (WebGL). Os cálculos e o roteiro escrito continuam acima e abaixo da bancada.';
      return;
    }
    const c = cena;
    c.aparelho.usarEspectro((l) => hex(corDoComprimentoDeOnda(l)));
    c.anticolisaoRotulos([]);
    c.aoTocar((a) => escolher(a));
    c.aoArrastarLambda((p) => mudarLambda(b.lambdaNm + 5 * p));
    c.aoSoltarResiduo((item, destino) => b.destinar(item === 'res-medidas' ? 'medidas' : 'acido', destino));
    const lupaInst = mount(LupaFerro, { target: c.ancoraLupa, props: { b } });
    return () => {
      unmount(lupaInst);
      c.destruir();
    };
  });
  $effect(() => cena?.mostrarLupa(lupa));

  // ---------- motor → cena ----------
  const corBalao = (serie: 'ext' | 'adi', k: number) => {
    if (!b.complexa) return serie === 'adi' ? '#efe6c8' : AGUA;
    const vs = (serie === 'ext' ? b.volExt : b.volAdi)[k];
    return corDe(feComplexado(serie, vs, b.redutor));
  };
  const balaoVis = (serie: 'ext' | 'adi'): BalaoVis[] =>
    (serie === 'ext' ? b.volExt : b.volAdi).map((vs, k) => ({
      visivel: b.montado,
      nivel: b.avolumado ? 1 : 0.5,
      hex: corBalao(serie, k),
      texto: serie === 'ext' && k === 0 ? 'branco' : `${fmt(vs, 0)} mL`,
    }));
  const resMedidas = $derived(b.cadernoCompleto && b.residuos.medidas !== 'metais');
  const acidoSobra = $derived(b.cadernoCompleto && b.residuos.acido !== 'acidos');
  const estado = $derived<EstadoCena>({
    frascos: { padrao: 0.85 - (b.montado ? 0.1 : 0), redutor: 0.8 - (b.redutor ? 0.05 : 0), fen: 0.8 - (b.fen ? 0.05 : 0), tampao: 0.8 - (b.tampao ? 0.05 : 0), amostra: 0.85 - (b.montado ? 0.1 : 0), acido: 0.8 },
    ext: balaoVis('ext'),
    adi: balaoVis('adi'),
    residuos: { medidas: resMedidas, acidoDescartado: b.residuos.acido === 'acidos' },
    niveisBombonas: { metais: 0.1 + (b.residuos.medidas === 'metais' ? 0.25 : 0), acidos: 0.1 + (b.residuos.acido === 'acidos' ? 0.25 : 0) },
  });
  $effect(() => cena?.aplicar(estado));
  const arrastaveis = $derived([resMedidas ? 'res-medidas' : '', acidoSobra ? 'frasco-acido' : ''].filter(Boolean));
  $effect(() => cena?.definirArrastaveis(arrastaveis));
  $effect(() => {
    if (!cena) return;
    cena.aparelho.setLambda(b.lambdaNm, corDoComprimentoDeOnda(b.lambdaNm));
  });
  $effect(() => {
    if (!cena) return;
    const c = b.cubeta;
    cena.setCubeta({
      texto: b.nomeCubeta,
      cor: c.tipo === 'vazia' ? null : c.tipo === 'agua' ? AGUA : corBalao(c.serie, c.k),
      noAparelho,
      T: 10 ** -b.aObservada(c),
    });
  });
  // o aparelho real lê o tempo todo: qualquer mudança atualiza o mostrador
  $effect(() => {
    void [b.lambdaNm, b.zeroFeito, b.brancoFeito, b.brancoTipo, b.cubeta, b.faces, b.avolumado, b.redutor];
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

  // recomeço: devolve tudo ao lugar
  let geracaoVista = 0;
  $effect(() => {
    const g = b.geracao;
    if (g === geracaoVista) return;
    geracaoVista = g;
    lupa = false; jan.limpar(); raioX = false;
  });

  // ---------- tutorial: o objeto da vez ganha a seta ----------
  const proximoBalao = $derived.by((): string | null => {
    const k = b.ext.findIndex((x) => x === null);
    if (k >= 0) return `ext-${k}`;
    const j = b.adi.findIndex((x) => x === null);
    return j >= 0 ? `adi-${j}` : null;
  });
  const proximo = $derived.by((): string | null => {
    if (b.concluido) return null;
    switch (b.atual.id) {
      case 'fichas': return 'frasco-fen';
      case 'previsao': return 'estante-ext';
      case 'preparar': return !b.montado ? 'frasco-padrao' : !b.redutor ? 'frasco-redutor' : !b.fen ? 'frasco-fen' : !b.tampao ? 'frasco-tampao' : 'estante-ext';
      case 'lambda': return 'lambda';
      case 'zero': return noAparelho ? 'cubeta' : 'zero';
      case 'branco': return b.cubeta.tipo === 'balao' && b.cubeta.serie === 'ext' && b.cubeta.k === 0 ? 'cem' : noAparelho ? 'cubeta' : 'ext-0';
      case 'medir': {
        const alvo = proximoBalao;
        if (!alvo) return 'mostrador';
        const c = b.cubeta;
        if (c.tipo === 'balao' && `${c.serie}-${c.k}` === alvo) return 'mostrador';
        return noAparelho ? 'cubeta' : alvo;
      }
      case 'resultado': return 'mostrador';
      case 'residuos': return resMedidas ? 'res-medidas' : 'frasco-acido';
      default: return null;
    }
  });
  const guiado = $derived(b.modo === 'tutorial' || b.modo === 'demonstracao' || b.ajudaVisivel);
  $effect(() => cena?.destacar(guiado ? proximo : null));

  const DICA_3D: Record<string, string> = {
    fichas: 'Toque no frasco de fenantrolina: abra a ficha e confirme a leitura.',
    previsao: 'Toque nas estantes e aposte: a curva externa vai dar mais, menos ou o mesmo teor?',
    preparar: 'Escolha o passo e monte as séries nas estantes; depois hidroxilamina, fenantrolina e tampão (nos frascos) e, por fim, avolume.',
    lambda: 'Arraste o botão de λ no tampo do aparelho (ou toque nele e use a barra): 510 nm.',
    zero: 'Com o compartimento vazio, toque no botão da esquerda (0% T).',
    branco: 'Ponha o balão sem padrão (branco de reagentes) no aparelho e toque no botão da direita (100% T).',
    medir: 'Para cada balão: toque nele, ponha no aparelho e anote a leitura no mostrador (ou meça a série inteira de uma vez).',
    resultado: 'Toque no mostrador: calcule as duas retas e escolha o resultado que adotaria.',
    residuos: 'Arraste as soluções medidas à bombona A e a sobra de ácido à B.',
  };

  // ---------- o que cada objeto é ----------
  const OBJETOS: { id: string; nome: string; sobre: string }[] = [
    { id: 'frasco-padrao', nome: 'Padrão de Fe²⁺', sobre: `Solução de sal de Mohr, ${fmt(SIM.estoque_padrao_mg_L, 0)} mg/L de Fe²⁺ em meio ácido (o ácido evita a hidrólise). Dele saem os volumes das duas séries.` },
    { id: 'frasco-redutor', nome: 'Hidroxilamina', sobre: 'Cloridrato de hidroxilamina: reduz o Fe³⁺ da amostra a Fe²⁺, a única forma que a fenantrolina colore. Concentração [PENDENTE_FONTE].' },
    { id: 'frasco-fen', nome: 'Fenantrolina', sobre: '1,10-fenantrolina: ligante bidentado; três por Fe²⁺ formam o complexo vermelho-alaranjado. Muito tóxica para a vida aquática.' },
    { id: 'frasco-tampao', nome: 'Tampão acetato', sobre: 'Acetato/ácido acético: segura o pH para o complexo se formar por inteiro. pH exato [PENDENTE_FONTE].' },
    { id: 'frasco-amostra', nome: 'Amostra (efluente)', sobre: `${fmt(SIM.volume_amostra_mL, 2)} mL entram em cada balão da adição. A matriz apaga parte da resposta; 60% do ferro está como Fe³⁺.` },
    { id: 'frasco-acido', nome: 'Ácido diluído', sobre: 'Sobra do ácido do estoque de ferro: vai à bombona B no fim.' },
    { id: 'estante', nome: 'Estantes de balões', sobre: 'Duas séries de balões de 50 mL (ISO 1042): curva externa, com padrões em água, e adição de padrão, com amostra + padrão. Cor calculada pelo espectro.' },
    { id: 'agua', nome: 'Água pura', sobre: 'Béquer de 50 mL com água: é o branco ERRADO deste método (deixa o traço de ferro dos reagentes na leitura).' },
    { id: 'cubeta', nome: 'Cubeta', sobre: 'Cubeta de vidro óptico 12,5 × 12,5 × 45 mm, caminho de 10 mm. Segure pelas faces foscas.' },
    { id: 'lambda', nome: 'Seletor de λ', sobre: 'Botão do comprimento de onda, com escala na janela ao lado (graduação de 5 nm).' },
    { id: 'zero', nome: 'Botão 0% T', sobre: 'Liga o aparelho e ajusta 0% T com o compartimento vazio (o bloqueador fica no feixe).' },
    { id: 'cem', nome: 'Botão 100% T', sobre: 'Ajusta 100% T com o branco na cubeta, movendo o controle de luz em V.' },
    { id: 'mostrador', nome: 'Mostrador', sobre: 'Leitura ao vivo de A e %T. Anote quando estabilizar.' },
    { id: 'aparelho', nome: 'Espectrofotômetro', sobre: 'O mesmo de feixe único da Bancada 1 (41,3 × 21,6 × 34,3 cm). Peças internas na ordem do Skoog, Fig. 13-17b.' },
    { id: 'bombonas', nome: 'Bombonas', sobre: 'A: soluções aquosas de metais e complexos. B: ácidos aquosos. Arraste o resíduo até a certa.' },
    { id: 'pia', nome: 'Pia', sobre: 'Destino ERRADO: a fenantrolina é muito tóxica para organismos aquáticos.' },
  ];
  const QUADROS = dados.quadros.itens.map((q) => ({ id: q.alvo, nome: `Quadro: ${q.titulo}` }));
  const paraObjeto = (a: string): string => {
    if (a.startsWith('estante') || /^(ext|adi)-\d+$/.test(a)) return 'estante';
    if (a === 'compartimento') return 'cubeta';
    if (a.startsWith('residuo-')) return 'bombonas';
    return a;
  };
  const OBJETO_RES = { id: 'res-medidas', nome: 'Soluções medidas', sobre: 'Soluções dos balões e da cubeta, com Fe-fenantrolina, hidroxilamina e acetato. Arraste à bombona A.' };
  const objetoSel = $derived(sel ? (sel === 'res-medidas' ? OBJETO_RES : (OBJETOS.find((o) => o.id === paraObjeto(sel!)) ?? null)) : null);
  const balaoSel = $derived.by(() => {
    const m = sel ? /^(ext|adi)-(\d+)$/.exec(sel) : null;
    return m ? { serie: m[1] as 'ext' | 'adi', k: Number(m[2]) } : null;
  });

  // ---------- seleção: a câmera enquadra ESSE objeto; a janela de ações fica ao lado dele ----------
  const VISOES = ['geral', 'aparelho', 'dentro', 'painel', 'compartimento', 'lambda', 'estantes', 'quadros', 'cubeta'];
  const MARGEM: Record<string, number> = { aparelho: 1.5, lambda: 7, zero: 6, cem: 6, mostrador: 2.6, compartimento: 3.4, cubeta: 5, agua: 3.5, 'estante-ext': 1.4, 'estante-adi': 1.4, pia: 2.2, 'res-medidas': 3, 'residuo-metais pesados': 2.4 };
  const margemDe = (nome: string) => /^(ext|adi)-\d+$/.test(nome) ? 4 : nome.startsWith('frasco-') ? 3 : (MARGEM[nome] ?? 2.5);
  const cenaNome = (a: string) => (a === 'bombonas' ? 'residuo-metais pesados' : a);
  const escolher = jan.escolher;
  const fecharJanela = jan.fechar;
  const visaoGeral = () => jan.verVisao('geral');

  // rótulos vivos só dos objetos da etapa (e do que está selecionado)
  const ROT_ETAPA: Record<string, string[]> = {
    previsao: ['estante-ext', 'estante-adi'], preparar: ['estante-ext', 'estante-adi', 'baloes'], branco: ['baloes', 'cubeta'], medir: ['baloes', 'cubeta'], residuos: ['res'],
  };
  const ROT_OBJ = (a: string): string[] => (paraObjeto(a) === 'estante' ? ['estante-ext', 'estante-adi', 'baloes'] : a === 'cubeta' || a === 'compartimento' ? ['cubeta'] : a === 'agua' ? ['agua'] : a === 'res-medidas' ? ['res'] : []);
  $effect(() => {
    if (!cena) return;
    if (b.modo === 'livre') return cena.mostrarRotulos(null);
    const ids = new Set(b.concluido ? [] : (ROT_ETAPA[b.atual.id] ?? []));
    if (sel) ROT_OBJ(sel).forEach((i) => ids.add(i));
    cena.mostrarRotulos([...ids]);
  });

  // ---------- demonstração narrada (ReprodutorDemonstracao) ----------
  const DEMO = dados.demonstracao.passos as Record<string, { camera: string; legenda: string }>;
  const demo = new Demonstracao(b, DEMO);
  const passosDemo = $derived(demo.passos());
  function cameraDemo(nome: string) {
    if (!cena) return;
    jan.limpar();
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
      demo.zerar();
      rep?.parar();
    }
  });
  // ao entrar na demonstração, rola a página para ver o palco e a legenda juntos
  $effect(() => {
    if (b.modo === 'demonstracao' && cena) untrack(() => raiz?.scrollIntoView({ block: 'start', behavior: reduz ? 'auto' : 'smooth' }));
  });

  // ---------- ações ----------
  function mudarLambda(nm: number) {
    b.ajustarLambda(Math.min(FAIXA_NM[1], Math.max(FAIXA_NM[0], Math.round(nm / 5) * 5)));
  }
  function pôr(c: Cubeta) {
    b.colocar(c);
    lupa = false;
  }
  const retirar = () => b.colocar({ tipo: 'vazia' });
  function zero() {
    cena?.aparelho.girarZero();
    b.fazerZero();
  }
  function cem() {
    cena?.aparelho.girarCem();
    b.fazerBranco();
  }
  /** mede os 11 balões, um a um, com a cubeta indo e vindo do aparelho */
  async function medirLote() {
    if (emLote) return;
    if (!b.avolumado) { b.mensagem = { tipo: 'erro', texto: 'Prepare e avolume os balões antes de medir.' }; return; }
    if (!b.zeroFeito || !b.brancoFeito) { b.mensagem = { tipo: 'erro', texto: 'Faça antes o 0% T e o 100% T (branco de reagentes).' }; return; }
    emLote = true;
    try {
      for (const serie of ['ext', 'adi'] as const) {
        const n = serie === 'ext' ? b.volExt.length : b.volAdi.length;
        for (let k = 0; k < n; k++) {
          if (b.modo === 'demonstracao') return;
          pôr({ tipo: 'balao', serie, k });
          await esperar(1300);
          b.medir();
          await esperar(500);
        }
      }
      retirar();
    } finally {
      emLote = false;
    }
  }
  function verLupa() {
    lupa = !lupa;
    if (lupa && noAparelho) raioX = true;
    if (lupa) cena?.focar('cubeta');
  }
  const ehResiduo = $derived(sel === 'res-medidas' || (sel === 'frasco-acido' && b.cadernoCompleto));
  const idResiduo = $derived(sel === 'res-medidas' ? 'medidas' : 'acido');
  const lido = (c: Cubeta) => (c.tipo === 'balao' ? (c.serie === 'ext' ? b.ext : b.adi)[c.k] : null);
</script>

<div class="bancada3d" bind:this={raiz}>
  <div class="palco" class:demo={b.modo === 'demonstracao'} bind:this={palco}>
    {#if erro}<p class="erro-3d" role="alert">{erro}</p>{/if}

    <!-- faixa de cima: balão do tutorial + câmera -->
    <div class="topo-palco">
      {#if !b.concluido && guiado && b.modo !== 'demonstracao' && !objetoSel}
        <div class="balao" aria-live="polite">
          <p><strong>{b.atual.titulo}.</strong> {DICA_3D[b.atual.id]}</p>
          <details>
            <summary class="legenda">Por quê?</summary>
            <p class="legenda">{b.atual.instrucao}</p>
          </details>
        </div>
      {:else}
        <span></span>
      {/if}
      <div class="cantos" role="group" aria-label="Câmera e aparelho">
        <button type="button" class="mini" onclick={visaoGeral}>Visão geral</button>
        <button type="button" class="mini" onclick={() => jan.verVisao('quadros')}>Quadros</button>
        <button type="button" class="mini" onclick={() => jan.verVisao('estantes')}>Estantes</button>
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
        <p class="legenda">Ordem do diagrama óptico (Skoog, Fig. 13-17b). A fenda de saída deixa passar só a faixa de {b.lambdaNm - 10}–{b.lambdaNm + 10} nm (largura de banda de 20 nm).</p>
      </div>
    {/if}

    <!-- barra de ações do objeto tocado -->
    {#if objetoSel && b.modo !== 'demonstracao'}
      {@const id = objetoSel.id}
      <JanelaDoObjeto {jan} objeto={objetoSel}>
        {#if ficha[id] !== undefined}
          <p class="legenda"><a href={links[ficha[id]].url} target="_blank" rel="noopener">Ficha GHS no PubChem</a> (busca oficial; CID [PENDENTE_FONTE]); a FISPQ do fornecedor é o documento que vale.</p>
        {/if}
        <div class="botoes">
          {#if id === 'frasco-fen'}
            <button type="button" class="botao botao-principal" disabled={b.fichasLidas && b.fen} onclick={() => { if (!b.fichasLidas) b.lerFichas(); else b.juntarFen(); }}>{!b.fichasLidas ? 'Li as fichas e vou usar EPI' : b.fen ? 'Fenantrolina junta ✓' : 'Juntar a todos os balões'}</button>
          {:else if id === 'frasco-padrao' || id === 'frasco-amostra'}
            <div class="botoes" role="group" aria-label="Passo do padrão">
              <span class="legenda">Passo do padrão:</span>
              {#each SIM.passos_mL as p}
                <button type="button" class="mini" aria-pressed={b.passo === p} disabled={b.montado} onclick={() => b.trocarPasso(p)}>{fmt(p, 0)} mL</button>
              {/each}
            </div>
            <button type="button" class="botao botao-principal" disabled={b.montado} onclick={() => b.montarSeries()}>{b.montado ? 'Séries montadas ✓' : 'Montar as duas séries (11 balões)'}</button>
          {:else if id === 'frasco-redutor'}
            <button type="button" class="botao botao-principal" disabled={b.redutor} onclick={() => b.juntarRedutor()}>{b.redutor ? 'Hidroxilamina junta ✓' : 'Juntar a todos os balões'}</button>
          {:else if id === 'frasco-tampao'}
            <button type="button" class="botao botao-principal" disabled={b.tampao} onclick={() => b.juntarTampao()}>{b.tampao ? 'Tampão junto ✓' : 'Juntar a todos os balões'}</button>
          {:else if id === 'frasco-acido'}
            <p class="legenda">{b.cadernoCompleto ? 'Arraste à bombona B, ou escolha o destino abaixo.' : 'Fica aqui até o fim do experimento.'}</p>
          {:else if id === 'estante'}
            {#if b.previsao === null}
              <div class="botoes" role="group" aria-label="Previsão: a curva externa vai dar…">
                <span class="legenda">A curva externa vai dar um teor…</span>
                {#each [['mais', 'maior'], ['menos', 'menor'], ['igual', 'igual']] as [v, nome]}
                  <button type="button" class="mini" onclick={() => b.prever(v as Previsao)}>{nome}</button>
                {/each}
              </div>
            {:else}
              <p class="legenda">Sua aposta: <strong>{b.previsao === 'mais' ? 'maior' : b.previsao === 'menos' ? 'menor' : 'igual'}</strong>.</p>
            {/if}
            <div class="botoes" role="group" aria-label="Passo do padrão">
              <span class="legenda">Passo do padrão:</span>
              {#each SIM.passos_mL as p}
                <button type="button" class="mini" aria-pressed={b.passo === p} disabled={b.montado} onclick={() => b.trocarPasso(p)}>{fmt(p, 0)} mL</button>
              {/each}
            </div>
            <button type="button" class="botao botao-secundario" disabled={b.montado} onclick={() => b.montarSeries()}>{b.montado ? 'Séries montadas ✓' : 'Montar as duas séries'}</button>
            <button type="button" class="botao botao-principal" disabled={b.avolumado} onclick={() => b.avolumar()}>{b.avolumado ? 'Avolumado a 50 mL ✓' : 'Avolumar e esperar a cor'}</button>
            {#if balaoSel}
              <button type="button" class="botao botao-secundario" disabled={!b.avolumado} onclick={() => pôr({ tipo: 'balao', serie: balaoSel.serie, k: balaoSel.k })}>Encher a cubeta e pôr no aparelho</button>
              {#if lido({ tipo: 'balao', serie: balaoSel.serie, k: balaoSel.k }) !== null}
                <p class="mono">A anotada: {fmt(lido({ tipo: 'balao', serie: balaoSel.serie, k: balaoSel.k }) as number, 3)}</p>
              {/if}
            {/if}
            <button type="button" class="botao botao-secundario" disabled={emLote || !b.avolumado} onclick={medirLote}>{emLote ? 'Medindo…' : 'Medir os 11 balões (um a um)'}</button>
          {:else if id === 'agua'}
            <button type="button" class="botao botao-secundario" onclick={() => pôr({ tipo: 'agua' })}>Encher a cubeta com água e pôr no aparelho</button>
          {:else if id === 'cubeta'}
            <p class="mono">na cubeta: {b.nomeCubeta}</p>
            {#if noAparelho}
              <button type="button" class="botao botao-principal" onclick={retirar}>Retirar do aparelho</button>
            {:else}
              <p class="legenda">Toque num balão (ou na água) e escolha "Encher a cubeta e pôr no aparelho".</p>
            {/if}
            <div class="botoes" role="group" aria-label="Como segurar a cubeta">
              <span class="legenda">Segurar pelas faces:</span>
              <button type="button" class="mini" aria-pressed={b.faces === 'foscas'} onclick={() => b.trocarFaces('foscas')}>foscas</button>
              <button type="button" class="mini" aria-pressed={b.faces === 'opticas'} onclick={() => b.trocarFaces('opticas')}>transparentes</button>
            </div>
            <button type="button" class="botao botao-secundario" aria-pressed={lupa} onclick={verLupa}>{lupa ? 'Fechar a lupa' : 'Lupa molecular'}</button>
          {:else if id === 'lambda'}
            <label class="faixa">
              <span>λ = <span class="mono">{b.lambdaNm} nm</span></span>
              <input type="range" min={FAIXA_NM[0]} max={FAIXA_NM[1]} step="5" value={b.lambdaNm} oninput={(e) => mudarLambda(Number((e.currentTarget as HTMLInputElement).value))} aria-label="Comprimento de onda" />
            </label>
            <p class="legenda">Trocar o λ desfaz o 0% T, o 100% T e as leituras anotadas.</p>
          {:else if id === 'zero'}
            <button type="button" class="botao botao-principal" onclick={zero}>Girar até 0% T</button>
          {:else if id === 'cem'}
            <button type="button" class="botao botao-principal" onclick={cem}>Girar até 100% T</button>
            <p class="legenda">Branco usado: {b.brancoTipo === 'reagentes' ? 'balão de reagentes ✓' : b.brancoTipo === 'agua' ? 'água (errado)' : 'nenhum ainda'}.</p>
          {:else if id === 'mostrador'}
            {#if b.sigmaRelAtual !== null && b.cubeta.tipo !== 'vazia'}<p class="legenda mono">σc/c desta leitura ≈ {fmt(b.sigmaRelAtual, 1)}%</p>{/if}
            <button type="button" class="botao botao-principal" onclick={() => b.medir()}>Anotar a leitura no caderno</button>
            <button type="button" class="botao botao-secundario" disabled={!b.cadernoCompleto} onclick={() => b.calcular()}>{b.resultado ? 'Retas calculadas ✓' : 'Calcular as duas retas'}</button>
            {#if b.resultado}
              <div class="botoes" role="group" aria-label="Qual resultado adotar">
                <span class="legenda">Adotar:</span>
                <button type="button" class="mini" aria-pressed={b.adocao === 'externa'} onclick={() => b.adotar('externa')}>curva externa ({fmt(b.resultado.ext.cx, 2)} mg/L)</button>
                <button type="button" class="mini" aria-pressed={b.adocao === 'adicao'} onclick={() => b.adotar('adicao')}>adição de padrão ({fmt(b.resultado.adi.cx, 2)} mg/L)</button>
              </div>
            {/if}
          {:else if id === 'aparelho'}
            <button type="button" class="botao botao-principal" aria-pressed={raioX} onclick={() => { raioX = !raioX; if (raioX) cena?.focar('dentro'); }}>{raioX ? 'Fechar o aparelho' : 'Ver por dentro'}</button>
          {:else if id === 'bombonas'}
            <p class="legenda">Arraste o resíduo até a bombona certa, ou toque no resíduo e escolha o destino.</p>
          {:else if id === 'pia'}
            <p class="legenda">Fenantrolina e hidroxilamina não vão para a pia.</p>
          {/if}
        </div>
        {#if ehResiduo}
          <div class="botoes" role="group" aria-label="Destino do resíduo">
            <span class="legenda">Destino:</span>
            {#each TRATAMENTOS as t}
              <button type="button" class="mini" aria-pressed={b.residuos[idResiduo] === t.id} onclick={() => b.destinar(idResiduo, t.id)}>{t.nome}</button>
            {/each}
          </div>
        {/if}
      </JanelaDoObjeto>
    {/if}
  </div>

  <!-- lista de objetos: o mesmo que tocar na cena (teclado e leitor de tela) -->
  <div class="lista" role="toolbar" aria-label="Objetos da bancada" hidden={b.modo === 'demonstracao'}>
    {#each QUADROS as q}
      <button type="button" class="mini" onclick={() => escolher(q.id)}>{q.nome}</button>
    {/each}
    {#each OBJETOS as o}
      <button type="button" class="mini" class:proximo={guiado && proximo !== null && paraObjeto(proximo) === o.id} aria-pressed={objetoSel?.id === o.id} onclick={() => escolher(guiado && proximo !== null && paraObjeto(proximo) === o.id ? proximo : o.id === 'estante' ? 'estante-ext' : o.id)}>{o.nome}</button>
    {/each}
    {#if resMedidas}<button type="button" class="mini" aria-pressed={sel === 'res-medidas'} onclick={() => escolher('res-medidas')}>Soluções medidas</button>{/if}
  </div>
  {#if b.modo === 'demonstracao'}
    <ReprodutorDemonstracao bind:this={rep} passos={passosDemo} aoCamera={cameraDemo} />
  {/if}
  <p class="legenda">
    Em escala aproximada (medidas em <code>src/data/lab/</code>, várias ainda <code>[PENDENTE_FONTE]</code>); a pipeta não é desenhada: pipetar é uma ação nos frascos e nas estantes. O espectrofotômetro e a cubeta são os da Bancada 1.
    Arraste para girar a câmera; o botão de λ também gira arrastando; arraste os resíduos até as bombonas.
  </p>
</div>

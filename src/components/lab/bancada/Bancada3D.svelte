<script lang="ts">
  // ============================================================
  // Bancada3D.svelte — a bancada em 3D, o recurso principal da página.
  // Liga o MOTOR (estado e regras, src/lab/motor/bancada.svelte.ts) à
  // CENA (desenho, src/lab/cena/cena.ts). O aluno toca num objeto da
  // bancada e a barra de ações mostra o que dá para fazer com ele.
  // Tudo também funciona pela lista de objetos (teclado e leitor de tela).
  // Este arquivo só é baixado quando o aluno entra na bancada 3D.
  // ============================================================
  import { mount, onMount, unmount, untrack } from 'svelte';
  import dados from '../../../data/lab/co-acac3-bancada.json';
  import co from '../../../data/co-acac3.json';
  import { criarCena, type Cena } from '../../../lab/cena/cena';
  import { corDaSolucao, corDoComprimentoDeOnda, hex } from '../../../lab/modelos/cor';
  import { AMOSTRA, type Bancada, type Cubeta } from '../../../lab/motor/bancada.svelte';
  import Lupa from './Lupa.svelte';
  import MesaCalculo from '../MesaCalculo.svelte';
  import { cartoesPadroes, E, objetivosPadroes, pesos, quimicasPadroes } from '../../../lab/motor/mesas-co-acac3';
  import { converter, sig, type Grandeza } from '../../../lab/modelos/grandezas';

  let { b }: { b: Bancada } = $props();

  type Conteudo = Exclude<Cubeta, { tipo: 'vazia' }>;
  const curva = co.curva_visivel_etanol.pontos;
  const fmt = (x: number, c: number) => x.toFixed(c).replace('.', ',');
  const corDe = (cMmol: number) => hex(corDaSolucao(curva, cMmol / 1000, 1));
  const faixa = dados.espectrofotometro.faixa_nm as [number, number];

  let palco: HTMLDivElement;
  let cena = $state<Cena | null>(null);
  let erro = $state('');
  let sel = $state<string | null>(null);
  let raioX = $state(false);
  let lupa = $state(false);
  let fora = $state<Conteudo | null>(null); // o que há na cubeta quando ela está FORA do aparelho
  let mesa = $state(false); // folha da mesa de cálculo dos padrões, por cima da cena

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
      });
    } catch (e) {
      erro = 'Este aparelho não conseguiu abrir o 3D (WebGL). Use a versão leve abaixo.';
      return;
    }
    const c = cena;
    c.aparelho.usarEspectro((l) => hex(corDoComprimentoDeOnda(l)));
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

  // ---------- ações ----------
  function escolher(a: string | null) {
    sel = a;
    if (!cena || !a) return;
    if (a === 'lambda') cena.focar('lambda');
    else if (a === 'zero' || a === 'cem' || a === 'mostrador') cena.focar('painel');
    else if (a === 'estante' || a.startsWith('padrao')) cena.focar('estante');
    else if (a === 'compartimento') cena.focar('compartimento');
  }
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

  // resultado da diluição → botão "Preparar o padrão" (o balão aparece na estante)
  function acaoPadrao(g: Grandeza) {
    if (g.origem !== 'diluída' || g.especie !== E.produto) return null;
    const cm = Number(converter(g.valor, g.unidade, 'mmol/L').toFixed(2));
    if (b.padroes.includes(cm)) return { rotulo: `Padrão de ${sig(cm, 3)} mmol/L já preparado`, fazer: () => {} };
    return { rotulo: `Preparar o padrão de ${sig(cm, 3)} mmol/L (A ≈ ${sig(co.escolha_bancada.epsilon_L_mol_cm * co.escolha_bancada.caminho_cm * cm / 1000, 2)})`, fazer: () => b.prepararPadrao(cm) };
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
  const objetoSel = $derived(sel ? OBJETOS.find((o) => o.id === (sel!.startsWith('padrao') ? 'estante' : sel === 'compartimento' ? 'cubeta' : sel)) : null);
  const kSel = $derived(sel?.startsWith('padrao-') ? Number(sel.split('-')[1]) : null);

  const DICA_3D: Record<string, string> = {
    seguranca: 'Use os links de segurança acima da bancada.',
    mols: 'Faça os cálculos da síntese acima da bancada.',
    teorico: 'Faça os cálculos da síntese acima da bancada.',
    padroes: 'Toque na estante e abra a mesa de cálculo: calcule o estoque e dilua com as pipetas.',
    lambda: 'Arraste o botão de λ no tampo do aparelho (ou toque nele e use a barra).',
    zero: 'Com o compartimento vazio, toque no botão da esquerda (0% T).',
    branco: 'Encha a cubeta com etanol, coloque no aparelho e toque no botão da direita (100% T).',
    medir: 'Para cada padrão: encha a cubeta, coloque no aparelho e anote a leitura tocando no mostrador.',
    amostra: 'Encha a cubeta com o produto, coloque no aparelho e anote a leitura.',
  };
</script>

<div class="bancada3d">
  <div class="palco" bind:this={palco}>
    {#if erro}<p class="erro-3d" role="alert">{erro}</p>{/if}

    <!-- faixa de cima: balão do tutorial + câmera -->
    <div class="topo-palco">
      {#if !b.concluido && guiado}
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
        <button type="button" class="mini" onclick={() => cena?.focar('geral')}>Visão geral</button>
        <button type="button" class="mini" aria-pressed={raioX} onclick={() => { raioX = !raioX; if (raioX) cena?.focar('dentro'); }}>
          {raioX ? 'Fechar' : 'Por dentro'}
        </button>
      </div>
    </div>

    {#if b.mensagem}
      <p class={`msg ${b.mensagem.tipo}`} role="status">{b.mensagem.texto}</p>
    {/if}

    <!-- legenda do caminho da luz (aparelho aberto) -->
    {#if raioX && !objetoSel && !lupa && cena}
      <div class="acoes caminho" role="region" aria-label="Caminho da luz">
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
    {#if objetoSel}
      <div class="acoes" role="region" aria-label={`Ações: ${objetoSel.nome}`}>
        <div class="acoes-topo">
          <strong>{kSel !== null ? `Padrão ${fmt(b.padroes[kSel] ?? 0, 1)} mmol/L` : objetoSel.nome}</strong>
          <button type="button" class="fechar" aria-label="Fechar ações" onclick={() => (sel = null)}>×</button>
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
            <button type="button" class="botao botao-secundario" onclick={() => { mesa = true; sel = null; }}>Preparar padrões na mesa de cálculo</button>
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
    <!-- folha da mesa de cálculo (fica montada para não perder as contas) -->
    <div class="folha" hidden={!mesa} role="dialog" aria-label="Mesa de cálculo dos padrões">
      <div class="acoes-topo">
        <strong>Preparar os padrões</strong>
        <button type="button" class="fechar" aria-label="Voltar para a bancada" onclick={() => (mesa = false)}>×</button>
      </div>
      <p class="legenda">
        1) Ache a concentração do estoque (M → n → c). 2) Ponha a fórmula da diluição, toque em c₂ e use o estoque, uma
        pipeta e o balão de 25 mL. 3) Troque a pipeta para fazer outro padrão. Cada resultado tem o botão para preparar o
        balão. Mire em A entre 0,1 e 1 (ε ≈ 126 L mol⁻¹ cm⁻¹ em 595 nm).
      </p>
      <p class="legenda">Preparados: {b.padroes.length ? b.padroes.map((c) => fmt(c, 2)).join(' · ') + ' mmol/L' : 'nenhum'}</p>
      <MesaCalculo
        titulo="Mesa de cálculo dos padrões"
        cartoes={cartoesPadroes}
        quimicas={quimicasPadroes}
        formulas={['M', 'nmM', 'cnV', 'diluicao']}
        objetivos={objetivosPadroes()}
        {pesos}
        acao={acaoPadrao}
      />
      <p class="legenda">A conferir: a solubilidade do [Co(acac)₃] em etanol nessa concentração (≈ 10 mmol/L) não foi encontrada nas fontes consultadas.</p>
    </div>
  </div>

  <!-- lista de objetos: o mesmo que tocar na cena (teclado e leitor de tela) -->
  <div class="lista" role="toolbar" aria-label="Objetos da bancada">
    {#each OBJETOS as o}
      <button type="button" class="mini" class:proximo={guiado && (proximo === o.id || (o.id === 'estante' && proximo?.startsWith('padrao')))} aria-pressed={objetoSel?.id === o.id} onclick={() => escolher(o.id === 'estante' && proximo?.startsWith('padrao') ? proximo : o.id)}>{o.nome}</button>
    {/each}
  </div>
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
    height: min(78vh, 720px);
    min-height: calc(var(--espaco-6) * 7);
    border-radius: var(--raio-md);
    overflow: hidden;
    background: var(--fundo);
    touch-action: none;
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
    flex: 1 1 auto;
    min-width: 0;
    max-width: 440px;
    max-height: 40%;
    overflow: auto;
    padding: var(--espaco-2) var(--espaco-3);
    border-radius: var(--raio-sm);
    background: var(--superficie);
    border: var(--borda-fina) solid var(--borda);
    display: grid;
    gap: var(--espaco-1);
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
    bottom: calc(var(--espaco-6) * 2.6);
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
  .acoes p {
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
  .folha {
    position: absolute;
    inset: var(--espaco-2);
    overflow: auto;
    padding: var(--espaco-3);
    border-radius: var(--raio-md);
    background: var(--superficie);
    border: var(--borda-fina) solid var(--borda);
    display: grid;
    gap: var(--espaco-2);
    align-content: start;
    z-index: 5; /* por cima das etiquetas 3D */
  }
  .folha[hidden] {
    display: none;
  }
  .folha p {
    margin: 0;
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
      height: 72vh;
    }
    .balao summary {
      min-height: var(--altura-toque);
    }
  }
</style>

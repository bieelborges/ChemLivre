<script lang="ts">
  // ============================================================
  // IsomerosLadoALado.svelte — ÂNCORA do módulo 9: "são sobreponíveis?".
  //
  // O aluno escolhe a fórmula (MA₄B₂, MA₃B₃, M(AA)₃, MA₂B₂C₂). À esquerda fica um isômero escolhido por ele;
  // à direita, um "desafio": o mesmo isômero girado, OU outro isômero (às vezes o enantiômero). Ele gira os
  // painéis (botões ‹ › ˄ ˅ ou setas do teclado, degraus de 30°, z na vertical) para tentar fazê-los coincidir
  // e RESPONDE: sim, é o mesmo / não, é outro. Só depois o recurso confere com o modelo e mostra o porquê:
  //   · mesmo isômero → "Mostrar o giro" anima a rotação que os sobrepõe;
  //   · enantiômero   → "Mostrar o espelho" põe o da direita como imagem no espelho do da esquerda;
  //   · diastereoisômero → o ângulo entre ligantes iguais (90° × 180°) não muda com giro nenhum.
  // A química (contagem, quiralidade, Δ/Λ, qual operação leva um no outro) vem de src/lib/isomeria.ts.
  // Celular: um painel por vez, com o botão "Trocar painel".
  //
  // Props:
  //   descricao (obrigatório) frase para leitor de tela
  //   formula   (opcional)    "MA4B2" | "MA3B3" | "M(AA)3" | "MA2B2C2" (padrão "MA4B2")
  //   compacto  (opcional)    true = um painel só, sem os botões de fórmula e sem o teste "são sobreponíveis?":
  //                           o aluno escolhe o isômero (ex.: fac/mer, Δ/Λ) e gira. Para as cenas que não repetem a âncora.
  // ============================================================
  import { untrack } from 'svelte';
  import dados from '../../data/coordenacao.json';
  import CartaoItem from '../visuais/CartaoItem.svelte';
  import PainelIsomero from './PainelIsomero.svelte';
  import { NOME_DO_SITIO, OPOSTO, ROTACOES, SITIOS, aplicar, contagemDoLivro, isomeros, operacaoQueLeva, type Arranjo, type Matriz } from '../../lib/isomeria';
  import { CAMERA, ESPELHO_DA_TELA, IDENTIDADE, interpolar, mul, permutacaoEntre, rotX, rotZ, transposta } from './vista3d';

  type Formula = 'MA4B2' | 'MA3B3' | 'M(AA)3' | 'MA2B2C2';
  interface Props {
    descricao: string;
    formula?: Formula;
    compacto?: boolean;
  }
  let { descricao, formula: formulaInicial = 'MA4B2', compacto = false }: Props = $props();

  const FORMULAS: { id: Formula; tela: string }[] = [
    { id: 'MA4B2', tela: 'MA₄B₂' },
    { id: 'MA3B3', tela: 'MA₃B₃' },
    { id: 'M(AA)3', tela: 'M(AA)₃' },
    { id: 'MA2B2C2', tela: 'MA₂B₂C₂' },
  ];

  // Exemplo real de cada fórmula (do livro) para as fichas dos ligantes. MA₂B₂C₂ fica genérico: o livro não dá exemplo.
  interface LigJson {
    id: string;
    nome: string;
    formula: string;
    carga: number;
    dentição: number;
    atomo_doador: string;
    fonte: string;
  }
  const LIGS = dados.ligantes as unknown as LigJson[];
  const EXEMPLOS: Record<Formula, { complexo: string; pagina: string; ligantes: Record<string, string> } | null> = {
    MA4B2: { complexo: '[Co(NH₃)₄Cl₂]⁺', pagina: 'Miessler, p. 314–316', ligantes: { A: 'NH3', B: 'Cl' } },
    MA3B3: { complexo: '[Co(NH₃)₃Cl₃]', pagina: 'Miessler, p. 317 (Fig. 9.9)', ligantes: { A: 'NH3', B: 'Cl' } },
    'M(AA)3': { complexo: '[Co(en)₃]³⁺', pagina: 'Miessler, p. 317 e 320–322', ligantes: { A: 'en' } },
    MA2B2C2: null,
  };

  let formula = $state<Formula>(untrack(() => formulaInicial));
  const contagem = $derived(isomeros(formula));
  const livro = $derived(contagemDoLivro(formula));
  const telaDe = (f: Formula) => FORMULAS.find((x) => x.id === f)!.tela;

  // ---------- estado dos painéis ----------
  let indiceEsq = $state(0);
  let giroEsq = $state<Matriz>(IDENTIDADE);
  let giroDir = $state<Matriz>(IDENTIDADE);
  /** o desafio da direita: qual isômero (índice na lista) e o arranjo já girado pelos dados */
  let desafio = $state<{ indice: number; arranjo: Arranjo } | null>(null);
  let resposta = $state<boolean | null>(null);
  let mensagem = $state('');
  let painelCelular = $state<'esq' | 'dir'>('esq');
  let animando = $state(false);
  let espelhoVisivel = $state(false);

  const esq = $derived(contagem.isomeros[Math.min(indiceEsq, contagem.isomeros.length - 1)]);
  const dirIsomero = $derived(desafio ? contagem.isomeros[desafio.indice] : null);
  const mesmo = $derived(!!desafio && desafio.indice === Math.min(indiceEsq, contagem.isomeros.length - 1));
  const enantiomero = $derived(!!desafio && !mesmo && esq.quiral && dirIsomero?.chave === esq.chaveEspelho);

  /** Sorteia o desafio: metade das vezes o mesmo isômero; senão outro (de preferência o enantiômero, se houver). */
  function novoDesafio(sorteio: () => number = Math.random) {
    const lista = contagem.isomeros;
    const atual = Math.min(indiceEsq, lista.length - 1);
    let indice = atual;
    if (sorteio() >= 0.5 && lista.length > 1) {
      const par = lista.findIndex((i) => i.chave === lista[atual].chaveEspelho && i.chave !== lista[atual].chave);
      const outros = lista.map((_, k) => k).filter((k) => k !== atual);
      indice = par >= 0 && sorteio() < 0.6 ? par : outros[Math.floor(sorteio() * outros.length)];
    }
    // gira os DADOS por uma rotação do octaedro que mude o desenho (senão o "mesmo" ficaria óbvio demais)
    const base = lista[indice].arranjo;
    const chaveEsq = JSON.stringify(lista[atual].arranjo);
    const candidatas = ROTACOES.filter((g) => JSON.stringify(aplicar(g, base)) !== chaveEsq && JSON.stringify(aplicar(g, base)) !== JSON.stringify(base));
    const g = candidatas.length ? candidatas[Math.floor(sorteio() * candidatas.length)] : ROTACOES[0];
    desafio = { indice, arranjo: aplicar(g, base) };
    giroDir = IDENTIDADE;
    resposta = null;
    mensagem = '';
    espelhoVisivel = false;
  }

  function escolherFormula(f: Formula) {
    if (f === formula) return;
    formula = f;
    indiceEsq = 0;
    giroEsq = IDENTIDADE;
    cartao?.fechar();
    novoDesafio(); // o $derived da contagem já se atualiza ao ser lido
  }
  function escolherEsquerda(k: number) {
    indiceEsq = k;
    giroEsq = IDENTIDADE;
    novoDesafio();
  }
  // primeiro desafio: sorteio FIXO (a página vem pronta do servidor e o navegador precisa desenhar igual;
  // com Math.random os dois desenhos sairiam diferentes). Os próximos desafios são sorteados de verdade.
  const sorteioFixo = (() => {
    const seq = [0.7, 0.2, 0.35, 0.8];
    let k = 0;
    return () => seq[k++ % seq.length];
  })();
  untrack(() => novoDesafio(sorteioFixo));

  const LADOS: ('esq' | 'dir')[] = untrack(() => (compacto ? ['esq'] : ['esq', 'dir']));

  // ---------- giro ----------
  const PASSO = 30;
  function girar(lado: 'esq' | 'dir', eixo: 'z' | 'x', sentido: 1 | -1) {
    if (animando) return;
    const r = eixo === 'z' ? rotZ(sentido * PASSO) : rotX(sentido * PASSO);
    if (lado === 'esq') giroEsq = mul(r, giroEsq);
    else giroDir = mul(r, giroDir);
    espelhoVisivel = false;
  }
  function endireitar(lado: 'esq' | 'dir') {
    if (lado === 'esq') giroEsq = IDENTIDADE;
    else giroDir = IDENTIDADE;
    espelhoVisivel = false;
  }
  function teclaPainel(e: KeyboardEvent, lado: 'esq' | 'dir') {
    const mapa: Record<string, ['z' | 'x', 1 | -1]> = { ArrowRight: ['z', 1], ArrowLeft: ['z', -1], ArrowUp: ['x', -1], ArrowDown: ['x', 1] };
    const m = mapa[e.key];
    if (!m) return;
    e.preventDefault();
    girar(lado, m[0], m[1]);
  }

  /** Os dois painéis coincidem ponto a ponto agora? (mesma vista e mesmos ligantes em cada vértice) */
  const coincidem = $derived.by(() => {
    if (!desafio) return false;
    const perm = permutacaoEntre(giroEsq, giroDir, SITIOS);
    if (!perm) return false;
    const levado = aplicar({ perm }, desafio.arranjo);
    return JSON.stringify(levado) === JSON.stringify(esq.arranjo);
  });

  // ---------- resposta ----------
  const descricaoCurta = (d: string) => (d === 'único' ? 'sem variação' : d);
  function responder(sim: boolean) {
    if (!desafio || !dirIsomero) return;
    resposta = sim;
    const certo = sim === mesmo;
    const inicio = certo ? 'Isso. ' : 'Não. ';
    if (mesmo) {
      mensagem = `${inicio}É o mesmo isômero (${descricaoCurta(esq.descricao)}), só girado: existe uma rotação que leva cada ligante sobre um ligante igual. Toque em "Mostrar o giro".`;
    } else if (enantiomero) {
      mensagem = `${inicio}São enantiômeros (${esq.descricao} × ${dirIsomero.descricao}): os mesmos ângulos entre ligantes, mas um é a imagem no espelho do outro e nenhum giro os sobrepõe. Toque em "Mostrar o espelho".`;
    } else {
      mensagem = `${inicio}São diastereoisômeros: à esquerda, ${descricaoCurta(esq.descricao)}; à direita, ${descricaoCurta(dirIsomero.descricao)}. Girar não muda o ângulo entre dois ligantes (90° continua 90°, 180° continua 180°), então nenhum giro os sobrepõe.`;
    }
  }

  // ---------- animação "mostrar o giro / o espelho" ----------
  const reduzido = typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
  function animarAte(alvo: Matriz, depois?: () => void) {
    const inicio = giroDir;
    if (reduzido) {
      giroDir = alvo;
      depois?.();
      return;
    }
    animando = true;
    const t0 = performance.now();
    const DUR = 900;
    const passo = (t: number) => {
      const k = Math.min(1, (t - t0) / DUR);
      const suave = k < 0.5 ? 2 * k * k : 1 - (-2 * k + 2) ** 2 / 2;
      giroDir = interpolar(inicio, alvo, suave);
      if (k < 1) requestAnimationFrame(passo);
      else {
        giroDir = alvo;
        animando = false;
        depois?.();
      }
    };
    requestAnimationFrame(passo);
  }
  /**
   * Alvo do painel da direita: C·giroDir·v(t) deve cair sobre (Ms)·C·giroEsq·v(X t), com X a operação dos dados
   * que leva o desafio no isômero da esquerda (rotação, se é o mesmo; imprópria, se é o enantiômero) e
   * Ms o espelho da tela (só no caso do enantiômero). Daí giroDir = Cᵀ·Ms·C·giroEsq·X.
   */
  function mostrar() {
    if (!desafio) return;
    const op = operacaoQueLeva(desafio.arranjo, esq.arranjo, mesmo);
    if (!op) return;
    const M = mesmo ? IDENTIDADE : ESPELHO_DA_TELA;
    const alvo = mul(transposta(CAMERA), mul(M, mul(CAMERA, mul(giroEsq, op.matriz))));
    painelCelular = 'dir';
    animarAte(alvo, () => (espelhoVisivel = !mesmo));
  }

  // ---------- cartão do ligante ----------
  let cartao: CartaoItem | undefined = $state();
  let ficha = $state<{ lado: 'esq' | 'dir'; sitio: number } | null>(null);
  const arranjoDe = (lado: 'esq' | 'dir') => (lado === 'esq' ? esq.arranjo : desafio!.arranjo);
  function abrirFicha(lado: 'esq' | 'dir', sitio: number, alvo: HTMLElement) {
    ficha = { lado, sitio };
    cartao?.abrir(alvo);
  }
  const fichaInfo = $derived.by(() => {
    if (!ficha || !desafio) return null;
    const a = arranjoDe(ficha.lado);
    const r = a.rotulos[ficha.sitio];
    const ex = EXEMPLOS[formula];
    const lig = ex ? LIGS.find((l) => l.id === ex.ligantes[r]) : undefined;
    const oposto = OPOSTO[ficha.sitio];
    const ponte = a.pontes.find((p) => p.includes(ficha!.sitio));
    const vizinhoQuelato = ponte ? (ponte[0] === ficha.sitio ? ponte[1] : ponte[0]) : null;
    return { r, lig, ex, sitio: NOME_DO_SITIO[ficha.sitio], trans: a.rotulos[oposto], sitioTrans: NOME_DO_SITIO[oposto], vizinhoQuelato: vizinhoQuelato === null ? null : NOME_DO_SITIO[vizinhoQuelato] };
  });

  const descreverPainel = (a: Arranjo) =>
    SITIOS.map((_, i) => `${a.rotulos[i]} em ${NOME_DO_SITIO[i]}`).join(', ') + (a.pontes.length ? `; quelatos ligam ${a.pontes.map(([i, j]) => `${NOME_DO_SITIO[i]} a ${NOME_DO_SITIO[j]}`).join(', ')}` : '');
  const fmtCarga = (q: number) => (q === 0 ? '0' : q > 0 ? `+${q}` : `−${-q}`);
</script>

<section class="ancora cartao" data-area="coordenacao" aria-label={descricao}>
  <div class="topo">
    {#if !compacto}
      <div class="grupo" role="group" aria-label="Fórmula do complexo">
        {#each FORMULAS as f (f.id)}
          <button type="button" class="botao opcao" aria-pressed={formula === f.id} onclick={() => escolherFormula(f.id)}>{f.tela}</button>
        {/each}
      </div>
    {/if}
    <p class="resumo">
      <strong>{telaDe(formula)}</strong>: {contagem.estereoisomeros} estereoisômeros{contagem.paresEnantiomeros > 0
        ? `, dos quais ${contagem.paresEnantiomeros} ${contagem.paresEnantiomeros === 1 ? 'par' : 'pares'} de enantiômeros`
        : ', nenhum quiral'}.
      {#if livro}<span class="fonte">Livro: {livro.tipo === 'derivada' ? 'derivado do texto do Miessler, p. 320–321' : 'Miessler, Tab. 9.6, p. 319'}; aqui, contados por força bruta (24 rotações).</span>{/if}
    </p>
  </div>

  <div class="paineis" class:um={compacto}>
    {#each LADOS as lado (lado)}
      {@const a = lado === 'esq' ? esq.arranjo : desafio?.arranjo}
      <div class="painel" class:oculto-celular={!compacto && painelCelular !== lado}>
        <p class="titulo-painel">{compacto ? `Isômero: ${descricaoCurta(esq.descricao)}` : lado === 'esq' ? `Esquerda: ${descricaoCurta(esq.descricao)}` : resposta === null ? 'Direita: qual será?' : `Direita: ${descricaoCurta(dirIsomero?.descricao ?? '')}`}</p>
        <!-- o painel é focável: as setas giram o desenho; os ligantes lá dentro abrem a ficha -->
        <!-- svelte-ignore a11y_no_noninteractive_tabindex, a11y_no_noninteractive_element_interactions (o grupo focável recebe as setas; alternativa: os botões ‹ › ˄ ˅ logo abaixo) -->
        <div class="quadro" role="group" tabindex="0" aria-label={compacto ? 'Painel do isômero: setas giram 30°' : `Painel da ${lado === 'esq' ? 'esquerda' : 'direita'}: setas giram 30°`} onkeydown={(e) => teclaPainel(e, lado)}>
          {#if a}
            <PainelIsomero
              arranjo={a}
              giro={lado === 'esq' ? giroEsq : giroDir}
              rotulo={lado === 'esq' ? 'Isômero da esquerda' : 'Isômero da direita'}
              descricao={descreverPainel(a)}
              realce={ficha?.lado === lado ? ficha.sitio : null}
              aoTocar={(s, el) => abrirFicha(lado, s, el)}
            />
          {/if}
        </div>
        <div class="giro" role="group" aria-label={compacto ? 'Girar o isômero' : `Girar o painel da ${lado === 'esq' ? 'esquerda' : 'direita'}`}>
          <button type="button" class="botao opcao seta" aria-label="Girar 30° para a esquerda" onclick={() => girar(lado, 'z', -1)} disabled={animando}>←</button>
          <button type="button" class="botao opcao seta" aria-label="Girar 30° para cima" onclick={() => girar(lado, 'x', -1)} disabled={animando}>↑</button>
          <button type="button" class="botao opcao seta" aria-label="Girar 30° para baixo" onclick={() => girar(lado, 'x', 1)} disabled={animando}>↓</button>
          <button type="button" class="botao opcao seta" aria-label="Girar 30° para a direita" onclick={() => girar(lado, 'z', 1)} disabled={animando}>→</button>
          <button type="button" class="botao opcao" onclick={() => endireitar(lado)} disabled={animando}>Endireitar</button>
        </div>
      </div>
      {#if lado === 'esq' && !compacto}
        <div class="espelho" class:visivel={espelhoVisivel} aria-hidden="true"><span>espelho</span></div>
      {/if}
    {/each}
  </div>

  {#if !compacto}
  <button type="button" class="botao opcao trocar" onclick={() => (painelCelular = painelCelular === 'esq' ? 'dir' : 'esq')}>
    Trocar painel (ver o da {painelCelular === 'esq' ? 'direita' : 'esquerda'})
  </button>
  {/if}

  <div class="escolha">
    <p class="rotulo-escolha">{compacto ? 'Isômero:' : 'Isômero da esquerda:'}</p>
    <div class="grupo" role="group" aria-label={compacto ? 'Escolher o isômero' : 'Escolher o isômero da esquerda'}>
      {#each contagem.isomeros as iso, k (iso.chave)}
        <button type="button" class="botao opcao chip" aria-pressed={Math.min(indiceEsq, contagem.isomeros.length - 1) === k} onclick={() => escolherEsquerda(k)}>{k + 1} · {descricaoCurta(iso.descricao)}</button>
      {/each}
    </div>
  </div>

  {#if !compacto}
  <div class="pergunta-bloco">
    <p class="pergunta">Gire os painéis. O isômero da direita é <strong>sobreponível</strong> ao da esquerda (o mesmo isômero)?</p>
    <div class="grupo" role="group" aria-label="Sua resposta">
      <button type="button" class="botao botao-area" onclick={() => responder(true)} disabled={resposta !== null}>Sim, é o mesmo</button>
      <button type="button" class="botao botao-area" onclick={() => responder(false)} disabled={resposta !== null}>Não, é outro</button>
    </div>
    <p class="mensagem" aria-live="polite">{mensagem}</p>
    {#if resposta !== null && coincidem}<p class="coincide">Os dois painéis agora coincidem ponto a ponto.</p>{/if}
    <div class="grupo">
      {#if resposta !== null && (mesmo || enantiomero)}
        <button type="button" class="botao opcao" onclick={mostrar} disabled={animando}>{mesmo ? 'Mostrar o giro' : 'Mostrar o espelho'}</button>
      {/if}
      <button type="button" class="botao botao-principal" onclick={() => novoDesafio()} disabled={animando}>Novo desafio</button>
    </div>
  </div>
  {/if}

  <p class="nota">
    Geometria idealizada: octaedro regular, ligantes nos eixos ±x, ±y, ±z (z na vertical, x na horizontal). Complexos reais se distorcem
    (Miessler, p. 330 e 335). As letras A, B e C dizem qual ligante é qual; a cor só reforça.
  </p>

  <CartaoItem bind:this={cartao} rotulo="Ficha do ligante" titulo={fichaInfo ? `Ligante ${fichaInfo.r}` : 'Ligante'} aoMudar={(ab) => { if (!ab) ficha = null; }}>
    {#if fichaInfo}
      {#if fichaInfo.lig && fichaInfo.ex}
        <p>No exemplo {fichaInfo.ex.complexo}: <strong>{fichaInfo.lig.formula}</strong> ({fichaInfo.lig.nome}).</p>
        <p>Carga {fmtCarga(fichaInfo.lig.carga)} · {fichaInfo.lig['dentição'] === 1 ? 'monodentado' : `${fichaInfo.lig['dentição'] === 2 ? 'bidentado' : `dentição ${fichaInfo.lig['dentição']}`} (quelato)`} · doador {fichaInfo.lig.atomo_doador}.</p>
      {:else}
        <p>Ligante monodentado genérico (A, B e C são três ligantes diferentes; o livro não traz um exemplo real de MA₂B₂C₂).</p>
      {/if}
      <p>Está no sítio {fichaInfo.sitio}; em trans (180°), no sítio {fichaInfo.sitioTrans}, há um <strong>{fichaInfo.trans}</strong>.</p>
      {#if fichaInfo.vizinhoQuelato}<p>A cadeia do quelato o liga ao sítio {fichaInfo.vizinhoQuelato}, sempre em cis (90°).</p>{/if}
      <p class="fonte">{fichaInfo.lig ? `${fichaInfo.ex?.pagina}; ligante: ${fichaInfo.lig.fonte}` : 'Notação da Tabela 9.6 (Miessler, p. 319)'}</p>
    {/if}
  </CartaoItem>
</section>

<style>
  .ancora {
    display: grid;
    gap: var(--espaco-3);
    min-width: 0;
  }
  .topo {
    display: grid;
    gap: var(--espaco-2);
  }
  .grupo {
    display: flex;
    flex-wrap: wrap;
    gap: var(--espaco-2);
  }
  .resumo,
  .pergunta,
  .mensagem,
  .coincide,
  .rotulo-escolha,
  .titulo-painel {
    margin: 0;
  }
  .fonte {
    display: block;
    font-size: var(--tamanho-legenda);
    line-height: var(--linha-legenda);
    color: var(--texto-secundario);
  }
  .paineis {
    display: grid;
    grid-template-columns: minmax(0, 1fr) auto minmax(0, 1fr);
    gap: var(--espaco-2);
    align-items: start;
  }
  .paineis.um {
    grid-template-columns: minmax(0, 1fr);
    max-width: 380px;
    justify-self: center;
    width: 100%;
  }
  .painel {
    display: grid;
    gap: var(--espaco-2);
    justify-items: center;
    min-width: 0;
  }
  .titulo-painel {
    font-weight: 600;
    color: var(--texto);
    text-align: center;
    min-height: 2.6em;
  }
  .quadro {
    width: 100%;
    border-radius: var(--raio-sm);
    border: var(--borda-fina) solid var(--borda);
    background: var(--fundo);
  }
  .quadro:focus-visible {
    outline: var(--contorno-foco) solid var(--destaque);
    outline-offset: 2px;
  }
  .giro {
    display: flex;
    flex-wrap: wrap;
    justify-content: center;
    gap: var(--espaco-1);
  }
  .seta {
    min-width: var(--altura-toque);
    font-size: 1.15rem;
    padding-inline: 0;
  }
  .espelho {
    align-self: stretch;
    width: 2px;
    margin-top: 2.6em;
    background: repeating-linear-gradient(to bottom, var(--borda) 0 6px, transparent 6px 10px);
    position: relative;
  }
  .espelho.visivel {
    background: repeating-linear-gradient(to bottom, var(--coordenacao) 0 6px, transparent 6px 10px);
  }
  .espelho span {
    position: absolute;
    top: 0;
    left: 50%;
    transform: translate(-50%, -100%);
    font-size: 12px;
    color: var(--coordenacao);
    background: var(--superficie);
    padding-inline: 2px;
    visibility: hidden;
  }
  .espelho.visivel span {
    visibility: visible;
  }
  .trocar {
    display: none;
    justify-self: center;
  }
  .opcao {
    background: var(--superficie);
    color: var(--texto);
    border: var(--borda-fina) solid var(--borda);
  }
  .opcao[aria-pressed='true'] {
    background: var(--area-suave);
    color: var(--area);
    border-color: var(--area);
    font-weight: 600;
  }
  .chip {
    font-size: var(--tamanho-rotulo);
  }
  .pergunta-bloco {
    display: grid;
    gap: var(--espaco-2);
  }
  .pergunta {
    color: var(--texto);
  }
  .mensagem {
    min-height: 3em;
    color: var(--texto-corpo);
  }
  .coincide {
    color: var(--area);
    font-weight: 600;
  }
  .botao:disabled {
    opacity: 0.55;
    cursor: not-allowed;
  }
  .botao:focus-visible {
    outline: var(--contorno-foco) solid var(--destaque);
    outline-offset: 2px;
  }
  .nota {
    margin: 0;
    font-size: var(--tamanho-legenda);
    line-height: var(--linha-legenda);
    color: var(--texto-secundario);
  }
  /* celular: um painel por vez, com o botão "Trocar painel" */
  @media (max-width: 639px) {
    .paineis {
      grid-template-columns: minmax(0, 1fr);
    }
    .espelho {
      display: none;
    }
    .oculto-celular {
      display: none;
    }
    .trocar {
      display: inline-flex;
    }
  }
</style>

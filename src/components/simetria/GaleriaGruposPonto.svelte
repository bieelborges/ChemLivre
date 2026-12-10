<script lang="ts">
  // ============================================================
  // GaleriaGruposPonto.svelte — o "mapa" dos grupos de ponto (cena 10 do módulo 3).
  // Um cartão por molécula do JSON, agrupado por família (baixa simetria, C, D, poliedros, lineares).
  // Três camadas que se combinam (pedido do Gabriel, 09/12/2026: tamanho, cor e valor):
  //   - TAMANHO = ordem do grupo h, em escala LOGARÍTMICA, com variação grande (64 px em h = 1 até 220 px em h = 120);
  //   - COR = família OU nº de operações (escala sequencial com legenda em espectro e os grupos marcados);
  //   - VALOR = h escrito no cartão.
  // Camada opcional "quiral?" (Miessler, p. 100–101). A camada "polar?" NÃO existe: sem fonte com página ainda.
  // Tocar num cartão abre um cartão colado a ele (CartaoItem) com a molécula, as operações e a fonte.
  // Teclado: setas andam entre os cartões; Enter abre; Esc fecha. Tudo calculado pelo modelo (simetria-visual.ts).
  // ============================================================
  import '../estrutura-atomica/escala.css';
  import { celulasDeEscala, legendaDaEscala, variaveisDaEscala } from '../../lib/estrutura-atomica';
  import { formulaUnicode } from '../../lib/formula-unicode';
  import { rotulosDosAtomos, tabelaDe } from '../../lib/simetria';
  import { FAMILIAS, LADO_MAXIMO, LADO_MINIMO, cartoesDaGaleria, ladoDoCartao, type CartaoDaGaleria, type Familia } from '../../lib/simetria-visual';
  import CartaoItem from '../visuais/CartaoItem.svelte';
  import Simbolo from './Simbolo.svelte';
  import Vista2D from './Vista2D.svelte';
  import { melhorVista } from './vista';
  import { cenaDe, posicoesDe } from './rotulos';
  import { pedirMolecula } from './eventos';

  interface Props {
    /** descrição em texto da figura (obrigatória, para leitor de tela) */
    descricao: string;
    /** id da cena da âncora e do fluxograma na página (para os links do cartão) */
    cenaOperacoes?: string;
    cenaFluxograma?: string;
  }
  let { descricao, cenaOperacoes = 'ancora', cenaFluxograma = 'fluxograma-do-grupo' }: Props = $props();
  const uid = $props.id();

  const cartoes = cartoesDaGaleria();
  const porFamilia = FAMILIAS.map((f) => ({ ...f, cartoes: cartoes.filter((c) => c.familia === f.id) })).filter((f) => f.cartoes.length);
  const ordemTela = porFamilia.flatMap((f) => f.cartoes); // ordem em que as setas andam

  // ---------- camadas ----------
  let tamanho = $state(true);
  let valor = $state(true);
  let cor = $state<'familia' | 'ordem' | 'nenhuma'>('familia');
  let quiral = $state(false);

  // cor por nº de operações: escala sequencial sobre log(h) (as mesmas faixas e contrastes da tabela periódica)
  const finitos = cartoes.filter((c) => Number.isFinite(c.ordem));
  const logs = cartoes.map((c) => (Number.isFinite(c.ordem) ? Math.log(c.ordem) : null));
  const celulas = celulasDeEscala(logs, 'sequencial');
  const celulaDe = (c: CartaoDaGaleria) => celulas[cartoes.indexOf(c)];
  const hMax = Math.max(...finitos.map((c) => c.ordem));
  const faixas = legendaDaEscala(logs);
  // posição (0 a 1) de cada h na barra da legenda, em escala log
  const posLog = (h: number) => Math.log(h) / Math.log(hMax);
  const hsNaLegenda = [...new Set(finitos.map((c) => c.ordem))].sort((a, b) => a - b);

  const COR_FAMILIA: Record<Familia, string> = {
    baixa: '--solidos',
    cn: '--destaque-texto',
    dn: '--acidos',
    poliedros: '--elementos',
    lineares: '--redox',
  };

  function estilo(c: CartaoDaGaleria): string {
    const lado = tamanho ? c.lado : 100;
    let s = `--lado: ${lado}px; --fam: var(${COR_FAMILIA[c.familia]});`;
    if (cor === 'ordem') {
      const cel = celulaDe(c);
      s += Number.isFinite(c.ordem) ? ` background: ${cel.fundo}; color: ${cel.texto};` : ' background: var(--fundo);';
    } else if (cor === 'familia') {
      s += ' background: color-mix(in srgb, var(--fam) 16%, var(--superficie));';
    }
    return s;
  }
  const textoH = (h: number) => (Number.isFinite(h) ? String(h) : '∞');

  // ---------- teclado: setas entre os cartões (um só na ordem do Tab) ----------
  let focado = $state(0);
  const botoes: HTMLButtonElement[] = $state([]);
  function tecla(e: KeyboardEvent, i: number) {
    const passo: Record<string, number> = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 };
    if (e.key === 'Home' || e.key === 'End') {
      e.preventDefault();
      focado = e.key === 'Home' ? 0 : ordemTela.length - 1;
      botoes[focado]?.focus();
      return;
    }
    if (!(e.key in passo)) return;
    e.preventDefault();
    focado = (i + passo[e.key] + ordemTela.length) % ordemTela.length;
    botoes[focado]?.focus();
  }

  // ---------- cartão colado ----------
  let cartaoItem: CartaoItem | undefined = $state();
  let aberto = $state<CartaoDaGaleria | null>(null);
  function abrir(c: CartaoDaGaleria, el: HTMLElement) {
    aberto = c;
    cartaoItem?.abrir(el);
  }
  const familiaDe = (f: Familia) => FAMILIAS.find((x) => x.id === f)!;
  const vistaDe = (c: CartaoDaGaleria) => melhorVista(posicoesDe(c.molecula));
  /** Fonte do grupo como está no dado: "Miessler, Tab. 4.4, p. 88" ou "CRC Handbook, p. 9-32…" (nem sempre é o livro-texto). */
  // Ferroceno: o grupo D5h vem do CRC (gás, eclipsado); o livro usa OUTRA conformação. Frase montada a partir do
  // campo grupo_no_livro do JSON (Miessler, Tab. 4.4, p. 87–88; CRC p. 9-32), conferido pelo bibliógrafo em 09/12/2026.
  const FONTE_ESPECIAL: Record<string, string> = {
    ferroceno: 'CRC p. 9-32 (o Miessler usa o ferroceno alternado, D₅d, p. 88; o osmoceno eclipsado é D₅h, p. 87)',
  };
  const fonteDoGrupo = (c: CartaoDaGaleria) => {
    const g = c.molecula.grupo_no_livro;
    if (FONTE_ESPECIAL[c.molecula.id]) return FONTE_ESPECIAL[c.molecula.id];
    return g.startsWith('Miessler') ? `Miessler, ${g.replace(/^.*\(Pearson, 2014\), /, '').replace(/ \(.*\)$/, '')}` : g;
  };
  /** Ressalva de idealização das geometrias "experimentais" com partes idealizadas (campo do JSON, quando existe). */
  const ressalva = (c: CartaoDaGaleria) => (c.molecula as { ressalva_de_idealizacao?: string }).ressalva_de_idealizacao;
</script>

<figure class="galeria cartao escala-viva" data-area="estrutura" style={variaveisDaEscala()} aria-labelledby={`${uid}-titulo`}>
  <p class="so-leitor">{descricao}</p>
  <header class="topo">
    <h3 id={`${uid}-titulo`}>Galeria dos grupos de ponto</h3>
    <div class="camadas" role="group" aria-label="Camadas da galeria">
      <button type="button" class="opcao" aria-pressed={tamanho} onclick={() => (tamanho = !tamanho)}>Tamanho = ordem</button>
      <button type="button" class="opcao" aria-pressed={valor} onclick={() => (valor = !valor)}>Valor h</button>
      <span class="grupo-cor" role="group" aria-label="Cor dos cartões">
        <span class="legenda">Cor:</span>
        <button type="button" class="opcao" aria-pressed={cor === 'familia'} onclick={() => (cor = 'familia')}>família</button>
        <button type="button" class="opcao" aria-pressed={cor === 'ordem'} onclick={() => (cor = 'ordem')}>nº de operações</button>
        <button type="button" class="opcao" aria-pressed={cor === 'nenhuma'} onclick={() => (cor = 'nenhuma')}>sem cor</button>
      </span>
      <button type="button" class="opcao" aria-pressed={quiral} onclick={() => (quiral = !quiral)}>Quiral?</button>
    </div>
  </header>

  <!-- LEGENDAS -->
  <div class="legendas">
    {#if cor === 'ordem'}
      <div class="espectro" role="img" aria-label={`Cor: número de operações h, em escala logarítmica, de 1 a ${hMax}. Grupos marcados nas suas posições.`}>
        <div class="barra" aria-hidden="true">
          {#each faixas as f}<span style={`background: ${f.fundo}`}></span>{/each}
        </div>
        <div class="marcas" aria-hidden="true">
          {#each hsNaLegenda as h}<span style={`left: ${posLog(h) * 100}%`}>{h}</span>{/each}
        </div>
        <span class="legenda unidade">h (operações), escala log · <span class="tracejado">∞</span> lineares, fora da escala</span>
      </div>
    {:else if cor === 'familia'}
      <ul class="familias" aria-label="Cor: família do grupo">
        {#each porFamilia as f}<li><span class="amostra" style={`--fam: var(${COR_FAMILIA[f.id]})`}></span>{f.rotulo}</li>{/each}
      </ul>
    {/if}
    {#if tamanho}
      <div class="escala-tamanho" aria-label={`Tamanho: lado do cartão em escala logarítmica da ordem, de ${LADO_MINIMO} px em h = 1 a ${LADO_MAXIMO} px em h = ${hMax}`} role="img">
        {#each [1, 8, hMax] as h}
          <span class="quadradinho" style={`--l: ${ladoDoCartao(h, hMax) / 5}px`}></span><span class="legenda">h = {h}</span>
        {/each}
        <span class="legenda">· lado em escala log</span>
      </div>
    {/if}
  </div>

  <!-- A GRADE -->
  <div class="familias-grade">
    {#each porFamilia as f}
      <section class="familia" aria-label={`${f.rotulo}: ${f.explicacao}`}>
        <p class="rotulo">{f.rotulo} <span class="legenda">· {f.explicacao}</span></p>
        <div class="linha">
          {#each f.cartoes as c (c.molecula.id)}
            {@const i = ordemTela.indexOf(c)}
            <button
              type="button"
              class="item"
              class:infinito={!Number.isFinite(c.ordem)}
              class:apagado={quiral && !c.quiral}
              class:quiral-sim={quiral && c.quiral}
              class:sem-cor={cor === 'nenhuma'}
              class:familia-cor={cor === 'familia'}
              style={estilo(c)}
              tabindex={i === focado ? 0 : -1}
              bind:this={botoes[i]}
              onfocus={() => (focado = i)}
              onkeydown={(e) => tecla(e, i)}
              onclick={(e) => abrir(c, e.currentTarget)}
              aria-haspopup="dialog"
              aria-label={`${c.grupo}: ${formulaUnicode(c.molecula.formula)}, ${c.molecula.nome}; ordem ${textoH(c.ordem)}${quiral ? (c.quiral ? '; quiral' : '; não quiral') : ''}`}
            >
              <span class="grupo"><Simbolo texto={c.grupo} /></span>
              {#if valor}<span class="h">h = {textoH(c.ordem)}</span>{/if}
              {#if c.lado >= 150 || !tamanho}<span class="formula">{formulaUnicode(c.molecula.formula)}</span>{/if}
              {#if quiral && c.quiral}<span class="selo">quiral</span>{/if}
            </button>
          {/each}
        </div>
      </section>
    {/each}
  </div>


  <CartaoItem bind:this={cartaoItem} rotulo={aberto ? `Grupo ${aberto.grupo}` : 'Grupo'}>
    {#if aberto}
      {@const c = aberto}
      {@const cena = cenaDe(c.molecula)}
      {@const v = vistaDe(c)}
      {@const t = tabelaDe(c.grupo)}
      <p class="ficha-titulo"><strong class="mono"><Simbolo texto={c.grupo} /></strong> · {formulaUnicode(c.molecula.formula)}, {c.molecula.nome}</p>
      <div class="mini">
        <Vista2D
          atomos={c.molecula.atomos.map((a, k) => ({ el: a.el, pos: [a.x, a.y, a.z], rotulo: rotulosDosAtomos(c.molecula)[k] }))}
          ligacoes={cena.ligacoes}
          centro={cena.c0}
          raio={cena.raio}
          az={v.az}
          inc={v.inc}
          pequeno
          descricao={`${formulaUnicode(c.molecula.formula)}, átomos numerados`}
        />
      </div>
      <p><span class="legenda">Ordem:</span> <strong>{textoH(c.ordem)}</strong> operações · <span class="legenda">família:</span> {familiaDe(c.familia).rotulo}</p>
      {#if t}
        <p><span class="legenda">Classes de operações:</span> {#each t.operacoes as o, j}{#if j > 0}{', '}{/if}<Simbolo texto={o} />{/each}</p>
      {/if}
      {#if quiral}<p>{c.quiral ? 'Quiral: só tem rotações próprias (nenhum σ, i ou Sₙ).' : 'Não quiral: tem σ, i ou Sₙ.'}</p>{/if}
      {#if c.molecula.geometria === 'idealizada'}<p class="aviso">Estrutura idealizada, só para mostrar a simetria (não é a geometria medida).</p>{/if}
      {#if ressalva(c)}<p class="ressalva">{ressalva(c)}</p>{/if}
      <p class="legenda">Grupo: {fonteDoGrupo(c)}.</p>
      <p class="links">
        <a href={`#${cenaOperacoes}`} onclick={() => pedirMolecula({ molecula: c.molecula.id, alvo: 'operacoes', cena: cenaOperacoes })}>Ver as operações do {formulaUnicode(c.molecula.formula)}</a> ·
        <a href={`#${cenaFluxograma}`} onclick={() => pedirMolecula({ molecula: c.molecula.id, alvo: 'fluxograma', cena: cenaFluxograma })}>Classificar o {formulaUnicode(c.molecula.formula)} pelo fluxograma</a>
      </p>
    {/if}
  </CartaoItem>

  <figcaption class="legenda">Ordem h contada pelo modelo (Td 24, Oh 48, Ih 120; Miessler, p. 83). Setas andam entre os cartões; Enter abre a ficha.</figcaption>
</figure>

<style>
  .galeria {
    display: grid;
    gap: var(--espaco-3);
    margin: 0;
    min-width: 0;
  }
  .topo {
    display: grid;
    gap: var(--espaco-2);
  }
  .topo h3 {
    margin: 0;
  }
  .camadas,
  .grupo-cor {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: var(--espaco-2);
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
  .legendas {
    display: grid;
    gap: var(--espaco-2);
  }
  /* legenda em espectro: barra das classes + os h de cada grupo nas suas posições (log) */
  .espectro {
    display: grid;
    gap: var(--espaco-1);
    max-width: 30rem;
  }
  .barra {
    display: flex;
    height: var(--espaco-3);
    border: var(--borda-fina) solid var(--borda);
    border-radius: var(--raio-pilula);
    overflow: hidden;
  }
  .barra span {
    flex: 1;
  }
  .marcas {
    position: relative;
    height: 1.25rem;
    margin-inline: 0.5rem;
    font-family: var(--fonte-mono);
    font-size: var(--tamanho-legenda);
  }
  .marcas span {
    position: absolute;
    transform: translateX(-50%);
  }
  .marcas span::before {
    content: '';
    position: absolute;
    left: 50%;
    top: -0.45rem;
    height: 0.35rem;
    border-left: 1.5px solid var(--texto);
  }
  .tracejado {
    padding: 0 var(--espaco-1);
    border: 1.5px dashed var(--texto-secundario);
    border-radius: 4px;
  }
  .familias {
    display: flex;
    flex-wrap: wrap;
    gap: var(--espaco-2) var(--espaco-3);
    margin: 0;
    padding: 0;
    list-style: none;
    font-size: var(--tamanho-rotulo);
  }
  .familias li {
    display: inline-flex;
    align-items: center;
    gap: var(--espaco-1);
  }
  .amostra {
    width: 14px;
    height: 14px;
    border-radius: 3px;
    border-top: 4px solid var(--fam);
    background: color-mix(in srgb, var(--fam) 16%, var(--superficie));
    outline: 1px solid var(--borda);
  }
  .escala-tamanho {
    display: flex;
    flex-wrap: wrap;
    align-items: flex-end;
    gap: var(--espaco-1) var(--espaco-2);
  }
  .quadradinho {
    width: var(--l);
    height: var(--l);
    border: 1.5px solid var(--texto);
    border-radius: 3px;
  }
  .familias-grade {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(min(100%, 17rem), 1fr));
    gap: var(--espaco-3);
    align-items: start;
  }
  .familia .rotulo {
    margin: 0 0 var(--espaco-1);
  }
  .linha {
    padding-top: var(--espaco-2); /* espaço para o selo "quiral", que fica sobre a borda */
    display: flex;
    flex-wrap: wrap;
    align-items: flex-end;
    gap: var(--espaco-2);
  }
  /* o cartão: o LADO carrega a ordem do grupo (escala log); no celular tudo encolhe na mesma proporção */
  .item {
    --fator: 0.6; /* grade enxuta: o tamanho ainda varia muito (h = 1 a 120), só numa escala menor */
    position: relative;
    display: grid;
    align-content: center;
    justify-items: center;
    gap: 2px;
    width: calc(var(--lado) * var(--fator));
    height: calc(var(--lado) * var(--fator));
    min-width: var(--altura-toque);
    min-height: var(--altura-toque);
    padding: var(--espaco-1);
    border: 2px solid var(--borda);
    border-radius: var(--raio-sm);
    background: var(--superficie);
    color: var(--texto);
    font: inherit;
    cursor: pointer;
    overflow: visible;
    transition: width 0.25s, height 0.25s, opacity 0.2s;
  }
  .item.familia-cor {
    border-color: var(--fam);
    border-top-width: 6px;
  }
  .item.infinito {
    border-style: dashed;
    border-color: var(--texto-secundario);
  }
  .item.familia-cor.infinito {
    border-color: var(--fam);
  }
  .item:hover {
    outline: 2px solid var(--destaque-texto);
  }
  .item:focus-visible {
    outline: var(--contorno-foco) solid var(--destaque);
    outline-offset: 2px;
  }
  .item.apagado {
    opacity: 0.35;
  }
  .grupo {
    font-family: var(--fonte-mono);
    font-weight: 700;
    font-size: clamp(0.85rem, calc(var(--lado) * var(--fator) * 0.16), 2.4rem);
    line-height: 1.1;
  }
  .h,
  .formula {
    font-family: var(--fonte-mono);
    font-size: clamp(0.62rem, calc(var(--lado) * var(--fator) * 0.075), 1rem);
    line-height: 1.1;
  }
  .item.quiral-sim {
    outline: 3px solid var(--texto);
    outline-offset: 2px;
  }
  .selo {
    position: absolute;
    top: -0.7rem;
    left: 50%;
    transform: translateX(-50%);
    z-index: 1;
    padding: 0 4px;
    border-radius: var(--raio-pilula);
    background: var(--texto);
    color: var(--superficie);
    font-size: var(--tamanho-legenda);
    font-weight: 700;
  }
  @media (max-width: 600px) {
    .item {
      --fator: 0.5;
    }
  }
  @media (prefers-reduced-motion: reduce) {
    .item {
      transition: none;
    }
  }
  figcaption {
    margin: 0;
  }
  .ficha-titulo,
  .links,
  .aviso {
    margin: 0;
  }
  .aviso {
    padding: var(--espaco-1) var(--espaco-2);
    border-radius: var(--raio-sm);
    background: var(--aviso-suave);
    color: var(--aviso);
  }
  .ressalva {
    margin: 0;
    padding: var(--espaco-1) var(--espaco-2);
    border-left: 3px solid var(--aviso);
    font-size: var(--tamanho-legenda);
    line-height: var(--linha-legenda);
  }
  .mini {
    border-radius: var(--raio-sm);
    background: var(--fundo);
  }
</style>

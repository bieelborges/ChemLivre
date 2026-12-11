<script lang="ts">
  // ============================================================
  // EmpacotamentoCompacto.svelte — camadas de esferas A, B e C (módulo 6).
  //
  // O aluno monta a pilha: 1 camada (A), 2 camadas (A + B) e, antes de ver a 3ª, PREVÊ onde ela vai para dar o
  // empacotamento cúbico (ABC…). Depois alterna livremente ech (ABA…) × ecc (ABC…) e liga as cavidades
  // tetraédricas (pontos) e octaédricas (anéis), desenhadas com o raio VERDADEIRO da maior esfera que cabe nelas.
  //
  // Duas vistas da mesma pilha:
  //   · de cima (as esferas de baixo aparecem pelas frestas);
  //   · de lado (corte), com a altura vertical: é nela que se vê a 3ª camada repetir a 1ª (ech) ou não (ecc).
  // Toda a geometria vem do modelo puro src/lib/solidos-ionicos-empacotamento.ts (testado contra o Miessler,
  // 5ª ed., p. 216–218). Esquema geométrico em escala (raio das esferas = 1); só a cor é convenção.
  // O SVG não tem texto miúdo: os rótulos ficam em HTML (as letras da vista de lado são grandes).
  //
  // Props: descricao (obrigatório) — frase para leitor de tela.
  // ============================================================
  import {
    ALTURA_CAMADA,
    DESLOCAMENTO,
    LIVRO,
    cavidadesEntre,
    cavidadesPorAtomo,
    empilhamentoPelaTerceira,
    fracaoOcupada,
    octaedricasAlinhadas,
    pontosDaCamada,
    raioDaCavidade,
    sequencia,
    virgula,
    vizinhos,
    type Empilhamento,
    type Letra,
  } from '../../lib/solidos-ionicos-empacotamento';

  interface Props {
    descricao: string;
  }
  let { descricao }: Props = $props();

  // ---------- estado ----------
  let camadas = $state<1 | 2 | 3>(2);
  let terceira = $state<'A' | 'C' | null>(null); // null = ainda não previu
  let primeiraEscolha = $state<'A' | 'C' | null>(null); // guarda a previsão para o retorno
  let verTetra = $state(false);
  let verOcta = $state(false);

  const tipo = $derived<Empilhamento | null>(terceira ? empilhamentoPelaTerceira(terceira) : null);
  // letras das camadas visíveis (com 3 camadas e sem previsão, só desenhamos A e B)
  const letras = $derived<Letra[]>(
    camadas === 1 ? ['A'] : camadas === 2 || !tipo ? ['A', 'B'] : sequencia(tipo, 3),
  );
  // lacunas entre camadas desenhadas (0–1 e, se houver, 1–2)
  const lacunas = $derived(letras.slice(1).map((l, k) => ({ k, ...cavidadesEntre(letras[k], l) })));

  // ---------- números (calculados pelo modelo, iguais aos do livro nos testes) ----------
  const nc = vizinhos('ecc');
  const porAtomo = cavidadesPorAtomo('ecc');
  const ocupada = Math.round(fracaoOcupada() * 100);
  const rT = raioDaCavidade('tetraedrica');
  const rO = raioDaCavidade('octaedrica');

  // ---------- vista de cima ----------
  const W = 10;
  const H = 8;
  const cima = $derived(letras.map((l, k) => ({ l, k, pts: pontosDaCamada(l, W, H, 1.2) })));
  const marcas = (l: Letra) => pontosDaCamada(l, W, H, 0);

  // ---------- vista de lado (projeção ao longo de x: horizontal = y, vertical = altura) ----------
  const R3 = Math.sqrt(3);
  const LARG_LADO = 8;
  function linhasDaCamada(l: Letra): number[] {
    const ys: number[] = [];
    const dy = DESLOCAMENTO[l][1];
    for (let m = -2; m <= 6; m++) {
      const y = dy + m * R3;
      if (y >= -0.6 && y <= LARG_LADO + 0.6) ys.push(y);
    }
    return ys;
  }
  const alturaLado = $derived((letras.length - 1) * ALTURA_CAMADA + 2.4);
  // y da tela (para cima = altura maior)
  const zTela = (z: number) => alturaLado - 1.2 - z;

  // ---------- ações ----------
  function escolherTerceira(x: 'A' | 'C') {
    if (primeiraEscolha === null) primeiraEscolha = x;
    terceira = x;
    camadas = 3;
  }

  const ROTULO_TIPO: Record<Empilhamento, string> = {
    ech: 'ABA…: empacotamento compacto hexagonal (ech, hcp)',
    ecc: 'ABC…: empacotamento compacto cúbico (ecc ou cfc, ccp)',
  };

  const situacao = $derived.by(() => {
    if (camadas === 1) return 'Camada A: cada esfera encosta em 6 outras no plano.';
    if (camadas === 2) return 'Camada B nas covas de A. Os furos que atravessam as duas camadas são as posições C.';
    if (!tipo) return 'Preveja: para o empacotamento cúbico (ABC…), onde vai a 3ª camada?';
    const base = ROTULO_TIPO[tipo] + '.';
    if (primeiraEscolha === terceira && primeiraEscolha !== null) {
      return primeiraEscolha === 'C'
        ? `Previsão certa: sobre os buracos C a 3ª camada é diferente das duas primeiras. ${base}`
        : `Sobre os átomos de A, a 3ª camada repete a 1ª: isto é o ech. Para o ABC, ela vai sobre os buracos C. ${base}`;
    }
    return base;
  });

  const alinhadas = $derived(tipo ? octaedricasAlinhadas(tipo) : false);

  const descricaoViva = $derived(
    `${descricao} Agora: ${letras.length} camada(s), ${letras.join('')}.` +
      (verTetra && letras.length > 1 ? ' Cavidades tetraédricas marcadas com pontos.' : '') +
      (verOcta && letras.length > 1
        ? ` Cavidades octaédricas marcadas com anéis${letras.length === 3 ? (alinhadas ? ', alinhadas de uma lacuna para a outra' : ', deslocadas de uma lacuna para a outra') : ''}.`
        : ''),
  );
</script>

<section class="empacotamento cartao" aria-labelledby="titulo-empac">
  <header class="topo">
    <h3 id="titulo-empac">Empacotamento compacto</h3>
  </header>

  <div class="controles">
    <div class="grupo" role="group" aria-label="Quantas camadas">
      <button type="button" class="pilula" aria-pressed={camadas === 1} onclick={() => (camadas = 1)}>1 camada</button>
      <button type="button" class="pilula" aria-pressed={camadas === 2} onclick={() => (camadas = 2)}>2 camadas</button>
      <button type="button" class="pilula" aria-pressed={camadas === 3} onclick={() => (camadas = 3)}>3 camadas</button>
    </div>
    <div class="grupo" role="group" aria-label="Onde vai a terceira camada">
      <button type="button" class="pilula" aria-pressed={camadas === 3 && terceira === 'A'} onclick={() => escolherTerceira('A')}>
        3ª sobre os átomos de A
      </button>
      <button type="button" class="pilula" aria-pressed={camadas === 3 && terceira === 'C'} onclick={() => escolherTerceira('C')}>
        3ª sobre os buracos C
      </button>
    </div>
    <div class="grupo" role="group" aria-label="Mostrar cavidades">
      <button type="button" class="pilula" aria-pressed={verTetra} disabled={camadas === 1} onclick={() => (verTetra = !verTetra)}>
        <span class="icone-t" aria-hidden="true"></span> Tetraédricas
      </button>
      <button type="button" class="pilula" aria-pressed={verOcta} disabled={camadas === 1} onclick={() => (verOcta = !verOcta)}>
        <span class="icone-o" aria-hidden="true"></span> Octaédricas
      </button>
    </div>
  </div>

  <p class="situacao" aria-live="polite">{situacao}</p>

  <div class="figuras">
    <figure>
      <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label={descricaoViva}>
        <defs>
          <clipPath id="empac-janela"><rect x="0" y="0" width={W} height={H} /></clipPath>
        </defs>
        <rect x="0" y="0" width={W} height={H} class="fundo-fig" />
        <g clip-path="url(#empac-janela)">
          {#each cima as c (c.k + c.l)}
            {#each c.pts as [x, y]}
              <circle cx={x} cy={H - y} r="1" class={`esfera camada-${c.l}`} class:topo3={c.k === 2} />
            {/each}
          {/each}
          {#each lacunas as lac (lac.k)}
            {#if verTetra && lac.k === 0}
              {#each lac.tetraedricas as t}
                {#each marcas(t.letra) as [x, y]}
                  <circle cx={x} cy={H - y} r={rT} class="marca-t" />
                {/each}
              {/each}
            {/if}
            {#if verOcta}
              {#each marcas(lac.octaedrica.letra) as [x, y]}
                <circle cx={x} cy={H - y} r={rO} class="marca-o" class:segunda={lac.k === 1} />
              {/each}
            {/if}
          {/each}
        </g>
      </svg>
      <figcaption class="legenda">Vista de cima{verTetra && letras.length === 3 ? ' (tetraédricas só da 1ª lacuna)' : ''}.</figcaption>
    </figure>

    <figure>
      <svg viewBox={`-1.6 0 ${LARG_LADO + 2.2} ${alturaLado}`} role="img" aria-label={`Vista de lado da pilha ${letras.join('')}: cada camada fica numa altura; a letra diz a posição.`}>
        <rect x="-1.6" y="0" width={LARG_LADO + 2.2} height={alturaLado} class="fundo-fig" />
        {#each letras as l, k (k)}
          {#each linhasDaCamada(l) as y}
            <circle cx={y} cy={zTela(k * ALTURA_CAMADA)} r="1" class={`esfera camada-${l}`} />
          {/each}
          <text x="-1.05" y={zTela(k * ALTURA_CAMADA)} class="letra" text-anchor="middle" dominant-baseline="central">{l}</text>
        {/each}
        {#each lacunas as lac (lac.k)}
          {#if verTetra}
            {#each lac.tetraedricas as t}
              {#each linhasDaCamada(t.letra) as y}
                <circle cx={y} cy={zTela((lac.k + t.z) * ALTURA_CAMADA)} r={rT} class="marca-t" />
              {/each}
            {/each}
          {/if}
          {#if verOcta}
            {#each linhasDaCamada(lac.octaedrica.letra) as y}
              <circle cx={y} cy={zTela((lac.k + lac.octaedrica.z) * ALTURA_CAMADA)} r={rO} class="marca-o" />
            {/each}
          {/if}
        {/each}
      </svg>
      <figcaption class="legenda">Vista de lado: a altura sobe para cima.</figcaption>
    </figure>
  </div>

  <ul class="chaves" aria-label="Legenda das cores">
    <li><span class="bola camada-A"></span>A</li>
    <li><span class="bola camada-B"></span>B</li>
    <li><span class="bola camada-C"></span>C</li>
    <li><span class="icone-t"></span>tetraédrica</li>
    <li><span class="icone-o"></span>octaédrica</li>
  </ul>

  <dl>
    <dt>Vizinhos de cada esfera</dt>
    <dd>{nc.total} = {nc.mesmaCamada} na camada + {nc.acima} acima + {nc.abaixo} abaixo (nos dois empilhamentos)</dd>
    <dt>Cavidades por esfera</dt>
    <dd>{porAtomo.tetraedricas} tetraédricas (4 vizinhos) e {porAtomo.octaedricas} octaédrica (6 vizinhos)</dd>
    <dt>Maior esfera que cabe</dt>
    <dd>{virgula(rT, 3)} r na tetraédrica; {virgula(rO, 3)} r na octaédrica</dd>
    <dt>Espaço ocupado</dt>
    <dd>{ocupada}% nos dois</dd>
  </dl>
  {#if camadas === 3 && tipo && verOcta}
    <p class="legenda">
      {alinhadas
        ? 'No ech as octaédricas das duas lacunas ficam uma sobre a outra: de cima, os furos C atravessam a pilha.'
        : 'No ecc as octaédricas mudam de lugar a cada lacuna: nenhum furo atravessa as três camadas.'}
    </p>
  {/if}
  <p class="legenda fonte">Esquema em escala (raio das esferas = r). Fonte: {LIVRO.fonte}.</p>
</section>

<style>
  .empacotamento {
    display: grid;
    gap: var(--espaco-3);
    min-width: 0;
  }
  .topo h3 {
    margin: 0;
  }
  .controles {
    display: grid;
    gap: var(--espaco-2);
  }
  .grupo {
    display: flex;
    flex-wrap: wrap;
    gap: var(--espaco-1);
  }
  .pilula {
    min-height: var(--altura-toque);
    padding: 0 var(--espaco-3);
    border: var(--borda-fina) solid var(--borda);
    border-radius: var(--raio-pilula);
    background: var(--superficie);
    color: var(--texto);
    font: inherit;
    font-size: var(--tamanho-rotulo);
    cursor: pointer;
    display: inline-flex;
    align-items: center;
    gap: var(--espaco-1);
  }
  .pilula[aria-pressed='true'] {
    background: var(--destaque-suave);
    border-color: var(--destaque-texto);
    color: var(--destaque-texto);
    font-weight: 600;
  }
  .pilula:disabled {
    cursor: not-allowed;
    color: var(--texto-secundario);
  }
  .pilula:focus-visible {
    outline: 2px solid var(--destaque-texto);
    outline-offset: 2px;
  }
  .situacao {
    margin: 0;
    min-height: calc(2 * var(--linha-corpo)); /* reserva 2 linhas: os controles não pulam quando o texto muda */
    color: var(--texto);
  }
  .figuras {
    display: grid;
    gap: var(--espaco-3);
  }
  @media (min-width: 640px) {
    .figuras {
      grid-template-columns: minmax(0, 5fr) minmax(0, 4fr);
      align-items: start;
    }
  }
  figure {
    margin: 0;
    display: grid;
    gap: var(--espaco-1);
    min-width: 0;
  }
  svg {
    width: 100%;
    height: auto;
    display: block;
  }
  .fundo-fig {
    fill: var(--fundo);
  }
  .esfera {
    stroke-width: 1.2;
    vector-effect: non-scaling-stroke;
    fill-opacity: 0.88;
  }
  .camada-A {
    fill: var(--superficie);
    stroke: var(--texto-secundario);
  }
  .camada-B {
    fill: var(--solidos-suave);
    stroke: var(--solidos);
  }
  .camada-C {
    fill: var(--destaque-suave);
    stroke: var(--destaque-texto);
  }
  .esfera.topo3 {
    stroke-width: 2;
  }
  .marca-t {
    fill: var(--texto);
  }
  .marca-o {
    fill: none;
    stroke: var(--texto);
    stroke-width: 2.5;
    vector-effect: non-scaling-stroke;
  }
  .marca-o.segunda {
    stroke-dasharray: 3 2;
  }
  .letra {
    fill: var(--texto);
    font-family: var(--fonte-mono);
    font-size: 0.8px;
    font-weight: 700;
  }
  .chaves {
    list-style: none;
    margin: 0;
    padding: 0;
    display: flex;
    flex-wrap: wrap;
    gap: var(--espaco-1) var(--espaco-3);
    font-size: var(--tamanho-rotulo);
    color: var(--texto-secundario);
  }
  .chaves li {
    display: inline-flex;
    align-items: center;
    gap: var(--espaco-1);
  }
  .bola {
    display: inline-block;
    width: 14px;
    height: 14px;
    border-radius: 50%;
    border: 1.5px solid;
  }
  .bola.camada-A {
    background: var(--superficie);
    border-color: var(--texto-secundario);
  }
  .bola.camada-B {
    background: var(--solidos-suave);
    border-color: var(--solidos);
  }
  .bola.camada-C {
    background: var(--destaque-suave);
    border-color: var(--destaque-texto);
  }
  .icone-t {
    display: inline-block;
    width: 7px;
    height: 7px;
    border-radius: 50%;
    background: var(--texto);
  }
  .icone-o {
    display: inline-block;
    width: 12px;
    height: 12px;
    border-radius: 50%;
    border: 2px solid var(--texto);
  }
  dl {
    display: grid;
    grid-template-columns: max-content 1fr;
    gap: var(--espaco-1) var(--espaco-3);
    margin: 0;
  }
  @media (max-width: 560px) {
    dl {
      grid-template-columns: 1fr;
    }
  }
  dt {
    font-weight: 600;
    color: var(--texto);
  }
  dd {
    margin: 0;
  }
  p {
    margin: 0;
  }
</style>

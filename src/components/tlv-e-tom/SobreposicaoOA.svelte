<script lang="ts">
  // ============================================================
  // SobreposicaoOA.svelte — cena "formação de OM": dois orbitais atômicos se aproximam e se combinam.
  //
  // O aluno CONTROLA a distância entre os núcleos (arrastando no quadro "antes", ou pelo teclado: setas, [ e ]).
  // Três quadros calculados a cada distância (src/lib/tom-figuras.ts + tom-orbitais.ts, nada desenhado à mão):
  //  - antes: os dois orbitais atômicos, cada um no seu núcleo;
  //  - soma ψA + ψB: onde os sinais concordam, as funções se reforçam entre os núcleos → ligante;
  //  - diferença ψA − ψB: entre os núcleos se cancelam (plano nodal) → antiligante.
  // A barra mostra a integral de sobreposição S (calculada; S = 0 quer dizer "não combinam": aba pz + px).
  // Embaixo, a curva de energia × distância é um ESQUEMA (forma de Morse, sem unidade), decisão padrão do plano.
  // "Aproximar" anima a distância; com "reduzir movimento" a figura vai direto ao ponto de ligação.
  // 3D só sob demanda (Orbital3DVisor, Threlte), com a forma do catálogo (distância fixa).
  // Fonte dos conceitos: Miessler, 5ª ed., p. 118–121 (Fig. 5.1 e 5.2 só orientaram o enquadramento; nada copiado).
  // ============================================================
  import { onDestroy } from 'svelte';
  import CartaoItem from '../visuais/CartaoItem.svelte';
  import { contornoDeFuncao, caminhoSVG } from '../../lib/tom-orbitais';
  import {
    PARES,
    type Par,
    funcoesDoPar,
    combinacaoNormalizada,
    integralDeSobreposicao,
    distanciaDoDesenho,
    faixaDeDistancia,
    limiteDoContorno,
    marcasDeFase,
    noPlanoDaFigura,
    energiaEsquematica,
    RAIO_DE_BOHR_PM,
  } from '../../lib/tom-figuras';
  import { formatar } from '../../lib/estrutura-atomica';

  interface Props {
    descricao: string;
    /** par inicial */
    par?: Par;
    /** mostra a curva esquemática de energia × distância (padrão: sim) */
    curva?: boolean;
  }
  let { descricao, par: parInicial = 'ss', curva = true }: Props = $props();
  const uid = $props.id();

  const ABAS: { id: Par; rotulo: string }[] = [
    { id: 'ss', rotulo: 's + s (σ)' },
    { id: 'pzpz', rotulo: 'pz + pz (σ)' },
    { id: 'pxpx', rotulo: 'px + px (π)' },
    { id: 'pzpx', rotulo: 'pz + px (não combinam)' },
  ];

  // ---------- estado ----------
  // svelte-ignore state_referenced_locally
  let par = $state<Par>(parInicial);
  // svelte-ignore state_referenced_locally
  let R = $state(distanciaDoDesenho(parInicial));
  const info = $derived(PARES[par]);
  const faixa = $derived(faixaDeDistancia(par));
  const Re = $derived(distanciaDoDesenho(par));
  const iso = $derived(limiteDoContorno(par));
  const escala = $derived(100 / info.L);
  const N = 90; // pontos da grade do contorno (leve o bastante para arrastar)

  // ---------- contornos (recalculados quando R ou o par mudam) ----------
  const fAB = $derived(funcoesDoPar(par, R));
  const S = $derived(integralDeSobreposicao(par, R, 100));
  const desenho = $derived.by(() => {
    const L = info.L;
    const A = noPlanoDaFigura(fAB.A);
    const B = noPlanoDaFigura(fAB.B);
    // soma e diferença NORMALIZADAS por 1/√(2 ± 2S): comparam-se formas, não "quantidade" (achado 3 da revisão)
    const soma = noPlanoDaFigura(combinacaoNormalizada(par, R, 1, S));
    const dif = noPlanoDaFigura(combinacaoNormalizada(par, R, -1, S));
    return {
      A: contornoDeFuncao(A, 'xz', L, iso, N),
      B: contornoDeFuncao(B, 'xz', L, iso, N),
      marcasAB: [...marcasDeFase(A, L, iso, 50), ...marcasDeFase(B, L, iso, 50)],
      soma: contornoDeFuncao(soma, 'xz', L, iso, N),
      marcasSoma: marcasDeFase(soma, L, iso, 50),
      dif: contornoDeFuncao(dif, 'xz', L, iso, N),
      marcasDif: marcasDeFase(dif, L, iso, 50),
    };
  });
  const xNucleo = $derived((R / 2) * escala);

  // ---------- controle da distância: arrastar ou teclado ----------
  let antes: SVGSVGElement | undefined = $state();
  let arrastando = false;
  const limitar = (r: number) => Math.min(faixa.max, Math.max(faixa.min, r));
  function distanciaDoPonteiro(e: PointerEvent) {
    if (!antes) return;
    const m = antes.getScreenCTM();
    if (!m) return;
    const p = new DOMPoint(e.clientX, e.clientY).matrixTransform(m.inverse());
    R = limitar((2 * Math.abs(p.x)) / escala);
  }
  function apertar(e: PointerEvent) {
    parar();
    arrastando = true;
    (e.currentTarget as Element).setPointerCapture(e.pointerId);
    distanciaDoPonteiro(e);
  }
  function mover(e: PointerEvent) {
    if (arrastando) distanciaDoPonteiro(e);
  }
  function soltar() {
    arrastando = false;
  }
  function tecla(e: KeyboardEvent) {
    const passo = (faixa.max - faixa.min) / 40;
    const mapa: Record<string, number> = { ArrowRight: passo, ArrowUp: passo, ']': passo, ArrowLeft: -passo, ArrowDown: -passo, '[': -passo, PageUp: 5 * passo, PageDown: -5 * passo };
    if (e.key in mapa) R = limitar(R + mapa[e.key]);
    else if (e.key === 'Home') R = faixa.min;
    else if (e.key === 'End') R = faixa.max;
    else return;
    parar();
    e.preventDefault();
  }

  // ---------- animação "aproximar" (respeita reduzir movimento) ----------
  let quadroAnim = 0;
  function parar() {
    if (quadroAnim) cancelAnimationFrame(quadroAnim);
    quadroAnim = 0;
  }
  function aproximar() {
    parar();
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      R = Re;
      return;
    }
    const inicio = performance.now();
    const de = faixa.max;
    const ate = Re;
    const DURACAO = 2400;
    const passo = (t: number) => {
      const k = Math.min(1, (t - inicio) / DURACAO);
      const suave = 1 - (1 - k) ** 3; // desacelera no fim
      R = de + (ate - de) * suave;
      quadroAnim = k < 1 ? requestAnimationFrame(passo) : 0;
    };
    quadroAnim = requestAnimationFrame(passo);
  }
  onDestroy(parar);
  function trocarPar(p: Par) {
    parar();
    cartao?.fechar();
    par = p;
    R = distanciaDoDesenho(p);
    ver3D = null;
  }

  // ---------- cartões colados aos quadros ----------
  let cartao: CartaoItem | undefined = $state();
  let quadroAberto = $state<'antes' | 'soma' | 'dif' | null>(null);
  function abrirQuadro(q: 'antes' | 'soma' | 'dif', el: HTMLElement) {
    quadroAberto = q;
    cartao?.abrir(el);
  }
  const textoDoQuadro = $derived.by(() => {
    if (quadroAberto === 'antes') return 'Os dois orbitais atômicos, cada um no seu núcleo, ainda sem combinar. Arraste no quadro (ou use as setas, [ e ]) para mudar a distância.';
    if (par === 'pzpx')
      return 'Soma e diferença têm a mesma cara: a região em que + encontra + é cancelada pela região em que + encontra −. A sobreposição total é zero: não se forma OM e os dois orbitais ficam não ligantes (Miessler, p. 119–121).';
    // convenção de sinal do pz + pz (achado 2): declarada no cartão, sem mudar o cálculo
    const convencao =
      par === 'pzpz'
        ? ' Convenção deste site: o pz de B aponta para A (eixos opostos), e por isso a SOMA dá o σ. Com os dois eixos z no mesmo sentido, como no Miessler (p. 120, nota III), é a diferença que forma o σ; o sinal global de cada orbital é arbitrário.'
        : '';
    if (quadroAberto === 'soma')
      return (info.simetria === 'π'
        ? 'Soma ψA + ψB: os lóbulos de mesmo sinal se reforçam acima e abaixo do eixo. É o OM ligante π: o plano nodal CONTÉM o eixo da ligação (Miessler, p. 121).'
        : 'Soma ψA + ψB: onde as duas funções têm o mesmo sinal, elas se reforçam entre os núcleos; a densidade (ψ²) cresce ali e a energia desce. É o OM ligante σ (Miessler, p. 118–120).') + convencao;
    return (info.simetria === 'π'
      ? 'Diferença ψA − ψB: além do plano que contém o eixo, surge um plano nodal entre os núcleos. É o OM antiligante π*, de energia mais alta (Miessler, p. 121).'
      : 'Diferença ψA − ψB: entre os núcleos as funções se cancelam (plano nodal perpendicular ao eixo); a densidade ali é baixa e a energia sobe. É o OM antiligante σ* (Miessler, p. 118–120).') +
      ' O antiligante sobe MAIS do que o ligante desce (Miessler, p. 118, nota I). Os contornos estão normalizados: o tamanho deles não mede "força" do orbital.' + convencao;
  });

  // ---------- curva esquemática ----------
  const CW = 320;
  const CH = 150;
  const cx = (r: number) => 30 + ((r - faixa.min) / (faixa.max - faixa.min)) * (CW - 40);
  const Y_MIN = -1.15;
  const Y_MAX = 1.4;
  const cy = (v: number) => 10 + ((Y_MAX - Math.max(Y_MIN, Math.min(Y_MAX, v))) / (Y_MAX - Y_MIN)) * (CH - 30);
  // o trecho que sai por cima do quadro não é desenhado (nada de "platô" falso no topo)
  const curvaDe = (tipo: 'ligante' | 'antiligante') => {
    const pts: string[] = [];
    let fora = true;
    for (let k = 0; k <= 120; k++) {
      const r = faixa.min + ((faixa.max - faixa.min) * k) / 120;
      const v = par === 'pzpx' ? 0 : energiaEsquematica(r, Re, tipo, (faixa.max - faixa.min) / 8);
      if (v > Y_MAX) {
        fora = true;
        continue;
      }
      pts.push(`${fora ? 'M' : 'L'}${cx(r).toFixed(1)} ${cy(v).toFixed(1)}`);
      fora = false;
    }
    return pts.join('');
  };
  const vLig = $derived(par === 'pzpx' ? 0 : energiaEsquematica(R, Re, 'ligante', (faixa.max - faixa.min) / 8));
  const vAnti = $derived(par === 'pzpx' ? 0 : energiaEsquematica(R, Re, 'antiligante', (faixa.max - faixa.min) / 8));

  // ---------- 3D sob demanda ----------
  const TIPO_3D: Record<Par, [string, string] | null> = { ss: ['σ1s', 'σ*1s'], pzpz: ['σ2p', 'σ*2p'], pxpx: ['π2p', 'π*2p'], pzpx: null };
  let ver3D = $state<string | null>(null);
  let carregar3D = $state<Promise<typeof import('./Orbital3DVisor.svelte')> | null>(null);
  function abrir3D(tipo: string) {
    ver3D = tipo;
    if (!carregar3D) carregar3D = import('./Orbital3DVisor.svelte');
  }

  const fmt = (v: number, c = 2) => formatar(v, c);
  // o "+" de um máximo SOBRE o eixo (ex.: o 1s, máximo no núcleo) sobe um pouco para não cobrir o ponto do núcleo
  const yDaMarca = (v: number) => (Math.abs(v * escala) < 8 ? -16 : -v * escala);
  const ehLigacao = $derived(Math.abs(R - Re) < (faixa.max - faixa.min) / 60);
</script>

{#snippet quadroSVG(titulo: string, fases: ReturnType<typeof contornoDeFuncao>, marcas: { u: number; v: number; sinal: 1 | -1 }[])}
  <svg viewBox="-104 -104 208 208" class="figura" aria-hidden="true">
    <line x1="-100" y1="0" x2="100" y2="0" class="eixo" />
    {#each fases as f}
      <path d={caminhoSVG(f, escala)} class={f.sinal > 0 ? 'mais' : 'menos'} fill-rule="evenodd" />
    {/each}
    <circle cx={-xNucleo} cy="0" r="3.2" class="nucleo" />
    <circle cx={xNucleo} cy="0" r="3.2" class="nucleo" />
    {#each marcas as m}
      <text x={m.u * escala} y={yDaMarca(m.v)} class="sinal" text-anchor="middle" dominant-baseline="central">{m.sinal > 0 ? '+' : '−'}</text>
    {/each}
    <text x="-100" y="-92" class="titulo-quadro">{titulo}</text>
  </svg>
{/snippet}

<section class="sobreposicao cartao" aria-labelledby={`${uid}-t`} aria-describedby={`${uid}-d`}>
  <header class="topo">
    <h3 id={`${uid}-t`}>Dois orbitais se aproximam</h3>
    <p id={`${uid}-d`} class="so-leitor">{descricao}</p>
    <div class="pilulas" role="group" aria-label="Par de orbitais">
      {#each ABAS as a}
        <button type="button" class="pilula mono" aria-pressed={par === a.id} onclick={() => trocarPar(a.id)}>{a.rotulo}</button>
      {/each}
    </div>
  </header>

  <div class="quadros">
    <!-- ANTES: é também o controle da distância (arrastar ou teclado) -->
    <figure class="quadro">
      <svg
        bind:this={antes}
        viewBox="-104 -104 208 208"
        class="figura controle"
        role="slider"
        tabindex="0"
        aria-label="Distância entre os núcleos (arraste ou use as setas, [ e ])"
        aria-valuemin={Number(faixa.min.toFixed(2))}
        aria-valuemax={Number(faixa.max.toFixed(2))}
        aria-valuenow={Number(R.toFixed(2))}
        aria-valuetext={`${fmt(R)} raios de Bohr${ehLigacao ? ', na distância de ligação do desenho' : ''}; sobreposição S = ${fmt(S)}`}
        onpointerdown={apertar}
        onpointermove={mover}
        onpointerup={soltar}
        onpointercancel={soltar}
        onkeydown={tecla}
      >
        <line x1="-100" y1="0" x2="100" y2="0" class="eixo" />
        {#each [...desenho.A, ...desenho.B] as f}
          <path d={caminhoSVG(f, escala)} class={f.sinal > 0 ? 'mais leve' : 'menos leve'} fill-rule="evenodd" />
        {/each}
        {#each desenho.marcasAB as m}
          <text x={m.u * escala} y={yDaMarca(m.v)} class="sinal" text-anchor="middle" dominant-baseline="central">{m.sinal > 0 ? '+' : '−'}</text>
        {/each}
        <circle cx={-xNucleo} cy="0" r="3.2" class="nucleo" />
        <!-- o núcleo B tem uma alça: é o que se arrasta -->
        <circle cx={xNucleo} cy="0" r="9" class="alca" />
        <circle cx={xNucleo} cy="0" r="3.2" class="nucleo" />
        <text x="-100" y="-92" class="titulo-quadro">antes: ψA e ψB</text>
        <text x="100" y="96" class="titulo-quadro" text-anchor="end">⟷ arraste</text>
      </svg>
      <button type="button" class="legenda botao-quadro" aria-haspopup="dialog" onclick={(e) => abrirQuadro('antes', e.currentTarget)}>O que é este quadro?</button>
    </figure>

    <figure class="quadro">
      <button type="button" class="painel" aria-haspopup="dialog" aria-label={`Soma ψA + ψB: ${par === 'pzpx' ? 'não forma orbital molecular' : info.simetria === 'π' ? 'orbital ligante π' : 'orbital ligante σ'}. Abrir explicação.`} onclick={(e) => abrirQuadro('soma', e.currentTarget)}>
        {@render quadroSVG(par === 'pzpx' ? 'soma' : `soma → ${info.simetria} (ligante)`, desenho.soma, desenho.marcasSoma)}
      </button>
    </figure>

    <figure class="quadro">
      <button type="button" class="painel" aria-haspopup="dialog" aria-label={`Diferença ψA − ψB: ${par === 'pzpx' ? 'não forma orbital molecular' : info.simetria === 'π' ? 'orbital antiligante π*' : 'orbital antiligante σ*'}. Abrir explicação.`} onclick={(e) => abrirQuadro('dif', e.currentTarget)}>
        {@render quadroSVG(par === 'pzpx' ? 'diferença' : `diferença → ${info.simetria}* (antiligante)`, desenho.dif, desenho.marcasDif)}
      </button>
    </figure>
  </div>

  <!-- distância e sobreposição -->
  <div class="leituras" aria-live="polite">
    <p>
      Distância: <span class="mono">{fmt(R)} a₀</span>
      {#if ehLigacao}<strong>· distância de ligação do desenho</strong>{/if}
    </p>
    <div class="barra-s" role="img" aria-label={`Integral de sobreposição S = ${fmt(S)}, numa escala de −1 a 1`}>
      <span class="trilho"><span class="zero"></span><span class="valor-s" style={`left: ${(50 + Math.max(-1, Math.min(1, S)) * 50).toFixed(1)}%`}></span></span>
      <span class="mono">S = {fmt(S)}</span>
    </div>
    <p class="legenda">
      S mede quanto os dois orbitais ocupam o mesmo espaço, com sinal: S &gt; 0, a soma é ligante; S = 0, não
      combinam{par === 'pzpx' ? ' (é o caso aqui: simetria incompatível)' : ''}. Calculada numericamente.
    </p>
    <div class="acoes">
      <button type="button" class="botao botao-secundario" onclick={aproximar}>Aproximar os átomos</button>
      <button type="button" class="pilula" onclick={() => { parar(); R = Re; }}>Ir à distância de ligação</button>
    </div>
  </div>

  {#if curva}
    <figure class="curva">
      <svg viewBox={`0 0 ${CW} ${CH}`} role="img" aria-label={`Esquema de energia contra distância. ${par === 'pzpx' ? 'Sem interação: a energia não muda.' : `Ligante: poço com mínimo na distância de ligação; antiligante: só sobe ao aproximar. Agora: ligante ${vLig < 0 ? 'abaixo' : 'acima'} do zero.`}`}>
        <line x1="30" x2={CW - 10} y1={cy(0)} y2={cy(0)} class="eixo" />
        <line x1="30" x2="30" y1="8" y2={CH - 20} class="eixo" />
        <text x="26" y="14" class="rot-curva" text-anchor="end">E</text>
        <text x={CW - 10} y={CH - 6} class="rot-curva" text-anchor="end">distância →</text>
        <text x="34" y={cy(0) - 4} class="rot-curva">átomos separados</text>
        <path d={curvaDe('ligante')} class="c-lig" />
        {#if par !== 'pzpx'}<path d={curvaDe('antiligante')} class="c-anti" />{/if}
        <line x1={cx(R)} x2={cx(R)} y1="8" y2={CH - 20} class="agora" />
        {#if vLig <= Y_MAX}<circle cx={cx(R)} cy={cy(vLig)} r="4.5" class="p-lig" />{/if}
        {#if par !== 'pzpx' && vAnti <= Y_MAX}<circle cx={cx(R)} cy={cy(vAnti)} r="4.5" class="p-anti" />{/if}
        {#if par !== 'pzpx'}
          <text x={cx(faixa.min) + 6} y={cy(1.25)} class="rot-curva">antiligante (tracejada)</text>
          <text x={cx(Re)} y={cy(-1) + 16} class="rot-curva" text-anchor="middle">ligante</text>
        {:else}
          <text x={CW - 12} y={cy(0) + 14} class="rot-curva" text-anchor="end">não ligante: nada muda</text>
        {/if}
      </svg>
      <figcaption class="legenda">Esquema qualitativo (forma de Morse), <strong>sem unidade e sem valores</strong>: mostra só que o ligante tem um mínimo e o antiligante não.</figcaption>
    </figure>
  {/if}

  <p class="legenda">
    Cortes no plano que contém o eixo da ligação (horizontal). Azul com "+" e traço cheio = ψ positiva; cinza com "−" e tracejado = negativa
    (fase, não carga). Funções hidrogenoides com Z = 1: forma qualitativa. No s + s a distância de ligação é a do H₂ real
    ({fmt(distanciaDoDesenho('ss') * RAIO_DE_BOHR_PM, 1)} pm, CRC); nos pares de 2p é a de maior sobreposição pz–pz (calculada).
    Soma e diferença estão <strong>normalizadas</strong> (divididas por √(2 ± 2S)): o tamanho dos contornos compara formas, não "quantidade".
    {#if par === 'pzpz'}<br /><strong>Convenção de sinal:</strong> aqui o pz de B aponta para A e a soma dá o σ; com os eixos z no mesmo sentido
      (Miessler, p. 120, nota III) é a diferença. O sinal global de um orbital é arbitrário.{/if}
  </p>

  {#if TIPO_3D[par]}
    <div class="tres-d">
      <span class="rotulo">Ver em 3D (baixa só ao tocar):</span>
      <button type="button" class="pilula mono" aria-pressed={ver3D === TIPO_3D[par]![0]} onclick={() => abrir3D(TIPO_3D[par]![0])}>{TIPO_3D[par]![0]}</button>
      <button type="button" class="pilula mono" aria-pressed={ver3D === TIPO_3D[par]![1]} onclick={() => abrir3D(TIPO_3D[par]![1])}>{TIPO_3D[par]![1]}</button>
    </div>
    {#if ver3D && carregar3D}
      {#await carregar3D}
        <p class="legenda" role="status">Carregando o 3D…</p>
      {:then mod}
        <mod.default tipo={ver3D} descricao={`Orbital ${ver3D} em 3D (forma do catálogo, distância fixa). Arraste para girar.`} />
        <p class="legenda">3D do catálogo de formas: a distância entre os núcleos é fixa, diferente do controle acima.</p>
      {:catch}
        <p class="legenda" role="status">O 3D não carregou neste aparelho. Os cortes acima mostram o mesmo.</p>
      {/await}
    {/if}
  {/if}

  <CartaoItem bind:this={cartao} rotulo="Explicação do quadro" titulo={quadroAberto === 'antes' ? 'Antes de combinar' : quadroAberto === 'soma' ? 'Soma ψA + ψB' : 'Diferença ψA − ψB'}>
    <p>{textoDoQuadro}</p>
    {#if quadroAberto !== 'antes'}<p class="legenda">Agora: S = {fmt(S)} na distância {fmt(R)} a₀.</p>{/if}
  </CartaoItem>
</section>

<style>
  .sobreposicao {
    display: grid;
    gap: var(--espaco-3);
    min-width: 0;
  }
  .topo {
    display: grid;
    gap: var(--espaco-2);
  }
  .topo h3 {
    margin: 0;
  }
  .pilulas,
  .acoes,
  .tres-d {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: var(--espaco-1) var(--espaco-2);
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
  .quadros {
    display: grid;
    gap: var(--espaco-2);
    grid-template-columns: minmax(0, 1fr);
  }
  @media (min-width: 720px) {
    .quadros {
      grid-template-columns: repeat(3, minmax(0, 1fr));
    }
  }
  .quadro {
    margin: 0;
    display: grid;
    align-content: start;
    gap: var(--espaco-1);
    min-width: 0;
  }
  .figura {
    display: block;
    width: 100%;
    max-width: 340px;
    margin-inline: auto;
    border: var(--borda-fina) solid var(--borda);
    border-radius: var(--raio-sm);
    background: var(--superficie);
  }
  .controle {
    cursor: ew-resize;
    touch-action: none; /* o dedo arrasta a distância, não a página */
  }
  .controle:focus-visible {
    outline: var(--contorno-foco) solid var(--destaque);
  }
  .painel {
    display: block;
    width: 100%;
    padding: 0;
    border: 0;
    background: none;
    cursor: pointer;
    border-radius: var(--raio-sm);
  }
  .painel:hover .figura {
    border-color: var(--destaque-texto);
  }
  .painel:focus-visible {
    outline: var(--contorno-foco) solid var(--destaque);
  }
  .botao-quadro {
    justify-self: center;
    min-height: var(--altura-toque);
    border: 0;
    background: none;
    color: var(--destaque-texto);
    text-decoration: underline;
    cursor: pointer;
  }
  .eixo {
    stroke: var(--borda);
    stroke-width: 1.2;
  }
  .mais {
    fill: var(--destaque);
    fill-opacity: 0.32;
    stroke: var(--destaque);
    stroke-width: 1.6;
  }
  .menos {
    fill: var(--texto-secundario);
    fill-opacity: 0.22;
    stroke: var(--texto-secundario);
    stroke-width: 1.6;
    stroke-dasharray: 5 3;
  }
  .leve {
    fill-opacity: 0.18;
  }
  .nucleo {
    fill: var(--texto);
  }
  .alca {
    fill: var(--destaque-suave);
    stroke: var(--destaque-texto);
    stroke-width: 1.5;
  }
  .sinal {
    fill: var(--texto);
    font-family: var(--fonte-mono);
    font-size: 16px;
    font-weight: 700;
    pointer-events: none;
  }
  .titulo-quadro {
    fill: var(--texto-secundario);
    font-family: var(--fonte-texto);
    font-size: 10px;
  }
  .leituras {
    display: grid;
    gap: var(--espaco-1);
  }
  .leituras p {
    margin: 0;
  }
  .barra-s {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: var(--espaco-2);
  }
  .trilho {
    position: relative;
    flex: 0 1 18rem;
    height: 10px;
    border-radius: var(--raio-pilula);
    background: linear-gradient(90deg, var(--fundo), var(--destaque-suave));
    border: var(--borda-fina) solid var(--borda);
  }
  .zero {
    position: absolute;
    left: 50%;
    top: -4px;
    bottom: -4px;
    width: 2px;
    background: var(--texto-secundario);
  }
  .valor-s {
    position: absolute;
    top: 50%;
    width: 16px;
    height: 16px;
    border-radius: 50%;
    background: var(--destaque);
    transform: translate(-50%, -50%);
  }
  .curva {
    margin: 0;
    display: grid;
    gap: var(--espaco-1);
  }
  .curva svg {
    width: 100%;
    max-width: 420px;
  }
  .c-lig,
  .c-anti {
    fill: none;
    stroke: var(--texto);
    stroke-width: 2;
  }
  .c-anti {
    stroke-dasharray: 6 4;
  }
  .agora {
    stroke: var(--destaque-texto);
    stroke-width: 1;
    stroke-dasharray: 2 3;
  }
  .p-lig,
  .p-anti {
    fill: var(--destaque);
  }
  .p-anti {
    fill: var(--superficie);
    stroke: var(--destaque);
    stroke-width: 2;
  }
  .rot-curva {
    fill: var(--texto-secundario);
    font-family: var(--fonte-texto);
    font-size: 11px;
  }
</style>

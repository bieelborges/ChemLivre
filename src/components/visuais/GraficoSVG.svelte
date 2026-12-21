<script module lang="ts">
  // ============================================================
  // GraficoSVG.svelte — gráfico de linhas e pontos GENÉRICO, dirigido por dados (docs/arquivo/PLANO_VISUAL.md, seção 4).
  // Serve a: tendências periódicas e EI (módulo 1), diagrama de Frost (7), curvas de espectro (11), distribuição de
  // espécies (12), saturação (16)... Nenhuma química aqui: o componente só desenha o que recebe.
  //
  // ---------- PROPS ----------
  //   series     (obrigatório) SerieGrafico[]: { id, rotulo, pontos, traco?, marcador?, cor?, ligar? }
  //                · pontos: PontoGrafico[] = { x, y (null = SEM DADO), rotulo?, nota?, destaque?, semDado?, chave? }
  //                    - y null NUNCA vira zero: aparece um "×" no pé do eixo, e o cartão diz por quê (semDado)
  //                    - rotulo: texto curto escrito junto do ponto ("B", "Na⁺") e usado no cartão
  //                    - destaque: anel em volta (anomalia, ponto a discutir)
  //                    - chave: identificador livre que volta no aoEscolherPonto (ex.: o símbolo do elemento)
  //                · traco: 'cheio' | 'tracejado' | 'pontilhado'; marcador: 'circulo' | 'quadrado' | 'triangulo' | 'losango'
  //                  (padrão: um diferente por série, para a cor NÃO ser a única pista)
  //                · cor: valor CSS (padrão: var(--area), var(--elementos), var(--redox), var(--texto-secundario), em ciclo)
  //                · ligar: liga os pontos com linha (padrão true)
  //   eixoX, eixoY (obrigatório) EixoGrafico: { rotulo, unidade?, min?, max?, escala?: 'linear'|'log', marcas?, casas? }
  //                · no rotulo, "_" marca subscrito: 'Z_ef' é desenhado como Z com "ef" embaixo
  //                · marcas: [{ valor, rotulo }] para eixo de categorias (ex.: grupos 1, 2, 13...); sem elas, marcas redondas
  //   descricao  (obrigatório) frase para leitor de tela (o que o gráfico mostra e a tendência principal)
  //   titulo     (opcional) título curto acima do gráfico
  //   fonte      (opcional) fonte dos dados, mostrada em cada cartão
  //   altura     (opcional, 300) altura em px
  //   rotulosNosPontos (opcional, true) escreve o `rotulo` de cada ponto junto dele
  //   faixasX    (opcional) regiões sombreadas no eixo x: [{ de, ate, rotulo? }]
  //   linhasY    (opcional) linhas de referência horizontais: [{ valor, rotulo? }]
  //   cartao     (opcional, snippet) conteúdo extra no cartão do ponto: {#snippet cartao({ serie, ponto })}…{/snippet}
  //   aoEscolherPonto (opcional) avisa (serie, ponto) quando o aluno toca num ponto
  //   area       família de cor (data-area), padrão 'estrutura'
  //
  // ---------- INTERAÇÃO ----------
  // Tocar num ponto (ou Enter/espaço) abre o CARTÃO colado ao ponto (CartaoItem): valor, unidade, nota e fonte.
  // Teclado: Tab entra no gráfico (um ponto só recebe Tab: foco "itinerante"); ← → andam na série; ↑ ↓ trocam de série
  // (para o ponto de x mais próximo); Home/End vão às pontas. Largura medida pelo navegador: o texto fica legível a 390 px.
  // ============================================================
  export interface PontoGrafico {
    x: number;
    y: number | null;
    rotulo?: string;
    nota?: string;
    destaque?: boolean;
    semDado?: string;
    chave?: string;
  }
  export interface SerieGrafico {
    id: string;
    rotulo: string;
    pontos: PontoGrafico[];
    traco?: 'cheio' | 'tracejado' | 'pontilhado';
    marcador?: 'circulo' | 'quadrado' | 'triangulo' | 'losango';
    cor?: string;
    ligar?: boolean;
  }
  export interface EixoGrafico {
    rotulo: string;
    unidade?: string;
    min?: number;
    max?: number;
    escala?: 'linear' | 'log';
    marcas?: { valor: number; rotulo: string }[];
    casas?: number;
  }
</script>

<script lang="ts">
  import type { Snippet } from 'svelte';
  import CartaoItem from './CartaoItem.svelte';
  import { dominioRedondo, escalaLinear, escalaLog, extremos, marcasLineares, marcasLog, passoRedondo } from '../../lib/grafico-escala';
  import { formatar, textoComSubscrito } from '../../lib/estrutura-atomica';

  interface Props {
    series: SerieGrafico[];
    eixoX: EixoGrafico;
    eixoY: EixoGrafico;
    descricao: string;
    titulo?: string;
    fonte?: string;
    altura?: number;
    rotulosNosPontos?: boolean;
    faixasX?: { de: number; ate: number; rotulo?: string }[];
    linhasY?: { valor: number; rotulo?: string }[];
    cartao?: Snippet<[{ serie: SerieGrafico; ponto: PontoGrafico }]>;
    aoEscolherPonto?: (serie: SerieGrafico, ponto: PontoGrafico) => void;
    area?: string;
  }
  let {
    series,
    eixoX,
    eixoY,
    descricao,
    titulo,
    fonte,
    altura = 300,
    rotulosNosPontos = true,
    faixasX = [],
    linhasY = [],
    cartao,
    aoEscolherPonto,
    area = 'estrutura',
  }: Props = $props();

  const uid = $props.id();
  const CORES = ['var(--area)', 'var(--elementos)', 'var(--redox)', 'var(--texto-secundario)'];
  const TRACOS = ['cheio', 'tracejado', 'pontilhado', 'cheio'] as const;
  const MARCADORES = ['circulo', 'quadrado', 'triangulo', 'losango'] as const;
  const DASH = { cheio: '', tracejado: '7 4', pontilhado: '2 4' };

  // ---------- medidas ----------
  let largura = $state(0);
  const W = $derived(Math.max(300, largura || 640));
  const M = { esq: 60, dir: 16, topo: 18, baixo: 48 };
  const x0 = M.esq;
  const x1 = $derived(W - M.dir);
  const y0 = $derived(altura - M.baixo);
  const y1 = M.topo;

  // ---------- escalas ----------
  const todosX = $derived(series.flatMap((s) => s.pontos.map((p) => p.x)));
  const todosY = $derived(series.flatMap((s) => s.pontos.map((p) => p.y)));
  const domX = $derived.by((): [number, number] => {
    const e = extremos(todosX) ?? [0, 1];
    if (eixoX.marcas?.length) {
      const m = extremos(eixoX.marcas.map((k) => k.valor))!;
      return [eixoX.min ?? Math.min(m[0], e[0]) - 0.5, eixoX.max ?? Math.max(m[1], e[1]) + 0.5];
    }
    if (eixoX.escala === 'log') return [eixoX.min ?? 10 ** Math.floor(Math.log10(e[0])), eixoX.max ?? 10 ** Math.ceil(Math.log10(e[1]))];
    const r = dominioRedondo(e[0], e[1]);
    return [eixoX.min ?? r[0], eixoX.max ?? r[1]];
  });
  const domY = $derived.by((): [number, number] => {
    const e = extremos([...todosY, ...linhasY.map((l) => l.valor)]) ?? [0, 1];
    if (eixoY.escala === 'log') return [eixoY.min ?? 10 ** Math.floor(Math.log10(e[0])), eixoY.max ?? 10 ** Math.ceil(Math.log10(e[1]))];
    const r = dominioRedondo(e[0], e[1]);
    return [eixoY.min ?? r[0], eixoY.max ?? r[1]];
  });
  const ex = $derived(eixoX.escala === 'log' ? escalaLog(domX, [x0, x1]) : escalaLinear(domX, [x0, x1]));
  const ey = $derived(eixoY.escala === 'log' ? escalaLog(domY, [y0, y1]) : escalaLinear(domY, [y0, y1]));

  const marcasX = $derived(
    eixoX.marcas ??
      (eixoX.escala === 'log' ? marcasLog(domX[0], domX[1]) : marcasLineares(domX[0], domX[1], W < 480 ? 4 : 6)).map((v) => ({ valor: v, rotulo: '' })),
  );
  const marcasY = $derived(
    eixoY.marcas ?? (eixoY.escala === 'log' ? marcasLog(domY[0], domY[1]) : marcasLineares(domY[0], domY[1], 5)).map((v) => ({ valor: v, rotulo: '' })),
  );
  /** casas decimais do rótulo de uma marca: as do passo (0,2 → 1 casa) */
  const casasDoPasso = (dom: [number, number]) => Math.max(0, -Math.floor(Math.log10(passoRedondo(dom[0], dom[1], 5))));
  const textoMarca = (m: { valor: number; rotulo: string }, eixo: EixoGrafico, dom: [number, number]) =>
    m.rotulo || (eixo.escala === 'log' ? String(m.valor).replace('.', ',') : formatar(m.valor, casasDoPasso(dom)));

  // ---------- estilo de cada série ----------
  const estilo = (s: SerieGrafico, k: number) => ({
    cor: s.cor ?? CORES[k % CORES.length],
    traco: s.traco ?? TRACOS[k % TRACOS.length],
    marcador: s.marcador ?? MARCADORES[k % MARCADORES.length],
  });

  /** Caminho da linha, QUEBRADO onde falta dado (null): a linha não inventa o valor que falta. */
  function caminho(s: SerieGrafico): string {
    let d = '';
    let novo = true;
    for (const p of s.pontos) {
      if (p.y === null || !(eixoY.escala !== 'log' || p.y > 0)) {
        novo = true;
        continue;
      }
      d += `${novo ? 'M' : 'L'}${ex(p.x).toFixed(1)} ${ey(p.y).toFixed(1)}`;
      novo = false;
    }
    return d;
  }

  /** Desenho do marcador (centro em 0,0). */
  function forma(m: string, r = 5.5): string {
    if (m === 'quadrado') return `M${-r} ${-r}h${2 * r}v${2 * r}h${-2 * r}Z`;
    if (m === 'triangulo') return `M0 ${-r * 1.2}L${r * 1.1} ${r * 0.8}L${-r * 1.1} ${r * 0.8}Z`;
    if (m === 'losango') return `M0 ${-r * 1.3}L${r * 1.3} 0L0 ${r * 1.3}L${-r * 1.3} 0Z`;
    return `M${-r} 0a${r} ${r} 0 1 0 ${2 * r} 0a${r} ${r} 0 1 0 ${-2 * r} 0`;
  }

  // ---------- foco itinerante e cartão ----------
  let foco = $state({ s: 0, i: 0 });
  let cartaoEl: CartaoItem | undefined = $state();
  let noCartao = $state<{ serie: SerieGrafico; ponto: PontoGrafico } | null>(null);
  const alvos: Record<string, SVGGElement> = $state({});
  const chave = (s: number, i: number) => `${s}-${i}`;

  function abrir(s: number, i: number) {
    foco = { s, i };
    const serie = series[s];
    const ponto = serie.pontos[i];
    noCartao = { serie, ponto };
    aoEscolherPonto?.(serie, ponto);
    const el = alvos[chave(s, i)];
    if (el) cartaoEl?.abrir(el as unknown as HTMLElement);
  }

  function mover(s: number, i: number) {
    foco = { s, i };
    alvos[chave(s, i)]?.focus();
  }
  function tecla(ev: KeyboardEvent, s: number, i: number) {
    const n = series[s].pontos.length;
    if (ev.key === 'Enter' || ev.key === ' ') {
      ev.preventDefault();
      abrir(s, i);
      return;
    }
    let ns = s, ni = i;
    if (ev.key === 'ArrowRight') ni = Math.min(n - 1, i + 1);
    else if (ev.key === 'ArrowLeft') ni = Math.max(0, i - 1);
    else if (ev.key === 'Home') ni = 0;
    else if (ev.key === 'End') ni = n - 1;
    else if (ev.key === 'ArrowUp' || ev.key === 'ArrowDown') {
      ns = (s + (ev.key === 'ArrowDown' ? 1 : -1) + series.length) % series.length;
      const x = series[s].pontos[i].x;
      const pts = series[ns].pontos;
      ni = pts.reduce((m, p, k) => (Math.abs(p.x - x) < Math.abs(pts[m].x - x) ? k : m), 0);
    } else return;
    ev.preventDefault();
    if (ns !== s || ni !== i) mover(ns, ni);
  }

  const unidade = (e: EixoGrafico) => (e.unidade ? ` ${e.unidade}` : '');
  const valorTexto = (v: number) => formatar(v, eixoY.casas ?? 2);
  const rotuloDoPonto = (s: SerieGrafico, p: PontoGrafico) =>
    `${p.rotulo ?? formatar(p.x, eixoX.casas ?? 0)}${series.length > 1 ? ` (${s.rotulo})` : ''}: ${p.y === null ? `sem dado${p.semDado ? `, ${p.semDado}` : ''}` : `${valorTexto(p.y)}${unidade(eixoY)}`}${p.destaque ? ', ponto em destaque' : ''}`;
  const mostrarLegenda = $derived(series.length > 1);
</script>

<figure class="grafico" data-area={area} bind:clientWidth={largura}>
  {#if titulo}<figcaption class="titulo rotulo">{titulo}</figcaption>{/if}
  <svg
    viewBox={`0 0 ${W} ${altura}`}
    width="100%"
    height={altura}
    role="group"
    aria-labelledby={`${uid}-desc`}
  >
    <desc id={`${uid}-desc`}>{descricao}</desc>

    <!-- regiões sombreadas no eixo x -->
    {#each faixasX as f}
      <rect class="faixa" x={ex(f.de)} y={y1} width={Math.max(0, ex(f.ate) - ex(f.de))} height={y0 - y1} />
      {#if f.rotulo}<text class="texto-faixa" x={(ex(f.de) + ex(f.ate)) / 2} y={y1 + 12} text-anchor="middle">{f.rotulo}</text>{/if}
    {/each}

    <!-- grade e eixos -->
    {#each marcasY as m}
      <line class="grade" x1={x0} x2={x1} y1={ey(m.valor)} y2={ey(m.valor)} />
      <text class="texto-marca" x={x0 - 6} y={ey(m.valor)} text-anchor="end" dominant-baseline="middle">{textoMarca(m, eixoY, domY)}</text>
    {/each}
    {#each marcasX as m}
      <line class="tique" x1={ex(m.valor)} x2={ex(m.valor)} y1={y0} y2={y0 + 5} />
      <text class="texto-marca" x={ex(m.valor)} y={y0 + 18} text-anchor="middle">{textoMarca(m, eixoX, domX)}</text>
    {/each}
    <line class="eixo" x1={x0} x2={x1} y1={y0} y2={y0} />
    <line class="eixo" x1={x0} x2={x0} y1={y0} y2={y1} />
    <text class="texto-eixo" x={(x0 + x1) / 2} y={altura - 8} text-anchor="middle">{#each textoComSubscrito(eixoX.rotulo) as p}{#if p.sub}<tspan class="sub" baseline-shift="sub">{p.t}</tspan>{:else}<tspan>{p.t}</tspan>{/if}{/each}{eixoX.unidade ? ` (${eixoX.unidade})` : ''}</text>
    <text class="texto-eixo" transform={`translate(12 ${(y0 + y1) / 2}) rotate(-90)`} text-anchor="middle">{#each textoComSubscrito(eixoY.rotulo) as p}{#if p.sub}<tspan class="sub" baseline-shift="sub">{p.t}</tspan>{:else}<tspan>{p.t}</tspan>{/if}{/each}{eixoY.unidade ? ` (${eixoY.unidade})` : ''}</text>

    {#each linhasY as l}
      <line class="referencia" x1={x0} x2={x1} y1={ey(l.valor)} y2={ey(l.valor)} />
      {#if l.rotulo}<text class="texto-faixa" x={x1 - 4} y={ey(l.valor) - 5} text-anchor="end">{l.rotulo}</text>{/if}
    {/each}

    <!-- séries -->
    {#each series as s, k (s.id)}
      {@const e = estilo(s, k)}
      <g class="serie" style={`--cor: ${e.cor}`} role="group" aria-label={`Série: ${s.rotulo}`}>
        {#if s.ligar !== false}
          <path class="linha" d={caminho(s)} stroke-dasharray={DASH[e.traco]} />
        {/if}
        {#each s.pontos as p, i}
          {@const temValor = p.y !== null && (eixoY.escala !== 'log' || p.y > 0)}
          {@const cx = ex(p.x)}
          {@const cy = temValor ? ey(p.y as number) : y0 - 8}
          <g
            class="ponto"
            class:sem-dado={!temValor}
            class:focado={foco.s === k && foco.i === i}
            transform={`translate(${cx} ${cy})`}
            role="button"
            tabindex={foco.s === k && foco.i === i ? 0 : -1}
            aria-label={rotuloDoPonto(s, p)}
            bind:this={alvos[chave(k, i)]}
            onclick={() => abrir(k, i)}
            onkeydown={(ev) => tecla(ev, k, i)}
            onfocus={() => (foco = { s: k, i })}
          >
            <circle class="alvo-toque" r="22" />
            {#if temValor}
              {#if p.destaque}<circle class="anel" r="11" />{/if}
              <path class="marcador" d={forma(e.marcador)} />
            {:else}
              <path class="xis" d="M-4 -4L4 4M4 -4L-4 4" />
            {/if}
            {#if rotulosNosPontos && p.rotulo}
              <text class="texto-ponto" y={temValor ? -12 : -10} text-anchor="middle">{p.rotulo}</text>
            {/if}
          </g>
        {/each}
      </g>
    {/each}
  </svg>

  {#if mostrarLegenda}
    <ul class="legenda-series" aria-label="Legenda das séries">
      {#each series as s, k (s.id)}
        {@const e = estilo(s, k)}
        <li style={`--cor: ${e.cor}`}>
          <svg width="40" height="14" aria-hidden="true">
            <line x1="2" x2="38" y1="7" y2="7" class="linha" stroke-dasharray={DASH[e.traco]} />
            <path class="marcador" d={forma(e.marcador, 4.5)} transform="translate(20 7)" />
          </svg>
          {s.rotulo}
        </li>
      {/each}
    </ul>
  {/if}
  {#if series.some((s) => s.pontos.some((p) => p.y === null))}
    <p class="legenda nota-sem-dado"><span class="xis-texto" aria-hidden="true">×</span> no pé do gráfico = sem dado (não é zero); toque para ver o motivo.</p>
  {/if}
</figure>

<CartaoItem bind:this={cartaoEl} rotulo={noCartao ? `Ponto: ${noCartao.ponto.rotulo ?? ''}` : 'Ponto do gráfico'} titulo={noCartao ? (noCartao.ponto.rotulo ?? noCartao.serie.rotulo) : undefined}>
  {#if noCartao}
    {@const p = noCartao.ponto}
    {#if series.length > 1}<p class="legenda">{noCartao.serie.rotulo}</p>{/if}
    {#if p.y === null}
      <p><strong>Sem dado.</strong> {p.semDado ?? 'A fonte consultada não traz este valor.'}</p>
    {:else}
      <p class="mono"><span>{#each textoComSubscrito(eixoY.rotulo) as q}{#if q.sub}<sub>{q.t}</sub>{:else}{q.t}{/if}{/each}:</span> <strong>{valorTexto(p.y)}{unidade(eixoY)}</strong></p>
    {/if}
    {#if p.nota}<p>{p.nota}</p>{/if}
    {#if cartao}{@render cartao(noCartao)}{/if}
    {#if fonte}<p class="legenda">Fonte: {fonte}</p>{/if}
  {/if}
</CartaoItem>

<style>
  .grafico {
    display: grid;
    gap: var(--espaco-2);
    margin: 0;
    min-width: 0;
  }
  .titulo {
    color: var(--texto);
  }
  svg {
    display: block;
    overflow: visible;
  }
  .grade {
    stroke: var(--borda);
    stroke-width: 1;
  }
  .eixo,
  .tique {
    stroke: var(--texto-secundario);
    stroke-width: 1.2;
  }
  .referencia {
    stroke: var(--texto-secundario);
    stroke-dasharray: 4 4;
  }
  .faixa {
    fill: var(--area-suave);
  }
  .texto-marca,
  .texto-faixa {
    fill: var(--texto-secundario);
    font-family: var(--fonte-mono);
    font-size: 12px;
  }
  .texto-eixo {
    fill: var(--texto);
    font-family: var(--fonte-texto);
    font-size: 13px;
  }
  .sub {
    font-size: 10px;
  }
  .linha {
    fill: none;
    stroke: var(--cor);
    stroke-width: 2.4;
    stroke-linejoin: round;
    stroke-linecap: round;
  }
  .marcador {
    fill: var(--cor);
    stroke: var(--superficie);
    stroke-width: 1.5;
  }
  .anel {
    fill: none;
    stroke: var(--aviso);
    stroke-width: 2.2;
  }
  .xis {
    stroke: var(--texto-secundario);
    stroke-width: 2;
  }
  .alvo-toque {
    fill: transparent;
  }
  .ponto {
    cursor: pointer;
    outline: none;
  }
  .ponto:hover .marcador,
  .ponto:focus-visible {
    outline: var(--contorno-foco) solid var(--destaque);
    outline-offset: 2px;
  }
  .ponto.focado:focus-visible .marcador {
    stroke: var(--texto);
  }
  .ponto:focus-visible .alvo-toque {
    stroke: var(--destaque);
    stroke-width: var(--contorno-foco);
  }
  .texto-ponto {
    fill: var(--texto);
    font-family: var(--fonte-mono);
    font-size: 12px;
    font-weight: 600;
    paint-order: stroke;
    stroke: var(--superficie);
    stroke-width: 3px;
  }
  .sem-dado .texto-ponto {
    fill: var(--texto-secundario);
    font-weight: 400;
  }
  .legenda-series {
    display: flex;
    flex-wrap: wrap;
    gap: var(--espaco-1) var(--espaco-3);
    margin: 0;
    padding: 0;
    list-style: none;
    font-size: var(--tamanho-rotulo);
  }
  .legenda-series li {
    display: inline-flex;
    align-items: center;
    gap: var(--espaco-1);
  }
  .nota-sem-dado {
    margin: 0;
  }
  .xis-texto {
    font-family: var(--fonte-mono);
    font-weight: 700;
  }
</style>

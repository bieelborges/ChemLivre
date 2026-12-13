<script lang="ts">
  // ============================================================
  // FerrocenoOM.svelte — cena "ferroceno: o diagrama de OM" (Miessler 5ª ed., p. 494–497, Fig. 13.27 a 13.29),
  // redesenhado por código.
  //
  // ESQUEMA QUALITATIVO (a tela avisa): o livro não dá energias, então as alturas só respeitam a ORDEM que o
  // livro descreve. Três colunas: orbitais do Fe (3d, 4s, 4p) | OM do ferroceno | grupos de orbitais dos dois
  // anéis C₅H₅ (0, 1 e 2 nódulos, Fig. 13.27, conformação eclipsada D5h).
  //  • OM de caráter de ligante, do mais baixo ao mais alto: (dz², s), pz, (dyz, dxz), (px, py): 12 e⁻ (p. 496).
  //  • OM de caráter d (quadro da Fig. 13.28 e Fig. 13.29): (dxy, dx²−y²) fracamente ligantes, cheios; dz²
  //    essencialmente não ligante, cheio; (dxz, dyz) com caráter antiligante, vazios: 6 e⁻ do Fe(II) d⁶ (p. 495–496).
  //    A ordem dos dois mais baixos é controversa (nota XVIII, p. 495): o cartão avisa.
  //  • O que fica acima (antiligantes e o resto dos grupos de 2 nódulos) aparece só como faixa "vazios".
  // Escolher um grupo de orbitais destaca com quais orbitais do Fe ele interage (dados do JSON) e os OM formados.
  // Tocar num OM abre o cartão colado a ele.
  //
  // Teclado: o seletor de grupo usa ← →; os OM são focáveis (Tab) e Enter abre o cartão.
  // Props: descricao (obrigatório).
  // ============================================================
  import CartaoItem from '../visuais/CartaoItem.svelte';
  import { FERROCENO_OM } from '../../lib/organometalica';

  interface Props {
    descricao: string;
  }
  let { descricao }: Props = $props();

  type Nodos = 0 | 1 | 2;
  // ---------- colunas (viewBox 560 × 470) ----------
  const XF = 95; // Fe
  const XM = 280; // OM
  const XL = 490; // ligantes
  const SEG = 26; // largura de um nível
  const GAP = 6;

  // orbitais do Fe: id → (y, quantos, rótulo)
  const FE = [
    { id: 'pxpy', y: 70, n: 2, rot: 'px py', nome: '4p' },
    { id: 'pz', y: 70, n: 1, rot: 'pz', nome: '' },
    { id: 's', y: 130, n: 1, rot: '4s', nome: '' },
    { id: 'dxy', y: 225, n: 2, rot: 'dxy dx²−y²', nome: '3d' },
    { id: 'dxz', y: 225, n: 2, rot: 'dxz dyz', nome: '' },
    { id: 'dz2', y: 225, n: 1, rot: 'dz²', nome: '' },
  ];
  // posição x de cada orbital do Fe dentro da coluna (lado a lado no mesmo nível)
  const FE_X: Record<string, number> = { pxpy: 70, pz: 125, s: 95, dxy: 50, dxz: 116, dz2: 168 };
  // nomes dos orbitais do Fe no JSON → id do desenho
  const DO_JSON: Record<string, string> = { dz2: 'dz2', s: 's', pz: 'pz', dxz: 'dxz', dyz: 'dxz', px: 'pxpy', py: 'pxpy', dxy: 'dxy', 'dx2−y2': 'dxy' };

  // grupos dos anéis (Fig. 13.27): 2, 4 e 4 orbitais
  const GRUPOS = [
    { nodos: 0 as Nodos, y: 395, n: 2 },
    { nodos: 1 as Nodos, y: 300, n: 4 },
    { nodos: 2 as Nodos, y: 150, n: 4 },
  ];

  interface OM {
    id: string;
    rot: string;
    y: number;
    n: number;
    cheio: boolean;
    carater: 'ligante' | 'd';
    fe: string[];
    grupo: Nodos;
    texto: string;
  }
  const OMS: OM[] = [
    { id: 'a-dz2s', rot: 'dz², s', y: 430, n: 1, cheio: true, carater: 'ligante', fe: ['dz2', 's'], grupo: 0, texto: 'Ligante, de caráter dos anéis: o grupo de 0 nódulos com dz² e s do Fe. O mais baixo dos OM ocupados.' },
    { id: 'a-pz', rot: 'pz', y: 410, n: 1, cheio: true, carater: 'ligante', fe: ['pz'], grupo: 0, texto: 'Ligante: o outro grupo de 0 nódulos com o pz do Fe.' },
    { id: 'e-dxz', rot: 'dyz, dxz  (1)', y: 352, n: 2, cheio: true, carater: 'ligante', fe: ['dxz'], grupo: 1, texto: 'Ligante: grupos de 1 nódulo com dyz e dxz. É o orbital "1" do livro, com um par de elétrons em cada.' },
    { id: 'e-pxpy', rot: 'px, py', y: 332, n: 2, cheio: true, carater: 'ligante', fe: ['pxpy'], grupo: 1, texto: 'Ligante: os outros grupos de 1 nódulo com px e py do Fe.' },
    { id: 'd-e2', rot: 'dxy, dx²−y²', y: 258, n: 2, cheio: true, carater: 'd', fe: ['dxy'], grupo: 2, texto: 'Caráter d, fracamente ligantes: os grupos de 2 nódulos com dxy e dx²−y². Cheios (4 dos 6 e⁻ do Fe(II)).' },
    { id: 'd-a1', rot: 'dz²', y: 240, n: 1, cheio: true, carater: 'd', fe: ['dz2'], grupo: 0, texto: 'Caráter d, essencialmente não ligante: a superfície nodal em cone do dz² aponta para os lóbulos do grupo, a sobreposição é pequena. Cheio (2 e⁻).' },
    { id: 'd-e1', rot: 'dxz, dyz  (2)', y: 200, n: 2, cheio: false, carater: 'd', fe: ['dxz'], grupo: 1, texto: 'Caráter d antiligante: o par do orbital "1". Vazio no ferroceno; é nele que entram o 19º e o 20º elétrons do cobaltoceno e do niqueloceno (p. 497).' },
  ];

  let grupo = $state<Nodos | null>(null);
  const feDoGrupo = $derived.by(() => {
    if (grupo === null) return new Set<string>();
    const g = FERROCENO_OM.grupos_de_orbitais_dos_Cp.find((x) => x.nodos === grupo)!;
    return new Set(g.orbitais_Fe_que_interagem.map((o) => DO_JSON[o]));
  });
  const ativo = (om: OM) => grupo === null || om.grupo === grupo;

  // x inicial de um nível com n segmentos centrado em cx
  const xs = (cx: number, n: number) => Array.from({ length: n }, (_, i) => cx - (n * SEG + (n - 1) * GAP) / 2 + i * (SEG + GAP));
  const larg = (n: number) => n * SEG + (n - 1) * GAP;

  let cartao: CartaoItem | undefined = $state();
  let sel = $state<OM | null>(null);
  function abrir(el: Element, om: OM) {
    sel = om;
    cartao?.abrir(el as HTMLElement);
  }
  function teclaOM(ev: KeyboardEvent, om: OM) {
    if (ev.key === 'Enter' || ev.key === ' ') {
      ev.preventDefault();
      abrir(ev.currentTarget as Element, om);
    }
  }
  const OPCOES: { v: Nodos | null; t: string }[] = [
    { v: null, t: 'todos' },
    { v: 0, t: '0 nódulos' },
    { v: 1, t: '1 nódulo' },
    { v: 2, t: '2 nódulos' },
  ];
  function teclaGrupo(ev: KeyboardEvent) {
    const i = OPCOES.findIndex((o) => o.v === grupo);
    let n = i;
    if (ev.key === 'ArrowRight' || ev.key === 'ArrowDown') n = (i + 1) % OPCOES.length;
    else if (ev.key === 'ArrowLeft' || ev.key === 'ArrowUp') n = (i - 1 + OPCOES.length) % OPCOES.length;
    else return;
    ev.preventDefault();
    grupo = OPCOES[n].v;
    const pai = (ev.currentTarget as HTMLElement).parentElement;
    queueMicrotask(() => pai?.querySelector<HTMLElement>('[aria-checked="true"]')?.focus());
  }
</script>

<section class="ferroceno cartao" data-area="elementos" aria-label={descricao}>
  <div class="grupos" role="radiogroup" aria-label="Destacar um grupo de orbitais dos anéis">
    <span class="rot">Grupo dos anéis:</span>
    {#each OPCOES as o}
      <button type="button" role="radio" aria-checked={grupo === o.v} tabindex={grupo === o.v ? 0 : -1} onclick={() => (grupo = o.v)} onkeydown={teclaGrupo}>{o.t}</button>
    {/each}
  </div>

  <div class="rolagem">
    <svg viewBox="0 0 560 470" role="group" aria-label="Diagrama qualitativo de OM do ferroceno">
      <!-- cabeçalhos -->
      <text class="cab" x={XF} y="22">Fe</text>
      <text class="cab" x={XM} y="22">Fe(C₅H₅)₂</text>
      <text class="cab" x={XL} y="22">2 C₅H₅</text>
      <text class="sec-t" x="8" y="460">energia sem escala (o livro não dá valores)</text>
      <line class="eixo" x1="6" y1="445" x2="6" y2="40" marker-end="url(#fe-seta)" />
      <defs>
        <marker id="fe-seta" viewBox="0 0 10 10" refX="7" refY="5" markerWidth="5" markerHeight="5" orient="auto">
          <path d="M0 0 L10 5 L0 10 z" class="ponta" />
        </marker>
      </defs>

      <!-- faixa dos OM vazios de maior energia -->
      <rect class="faixa" x={XM - 70} y="44" width="140" height="110" rx="6" />
      <text class="faixa-t" x={XM} y="96">outros OM, vazios</text>
      <text class="faixa-t" x={XM} y="114">(antiligantes e 2 nódulos)</text>

      <!-- quadro dos OM de caráter d (Fig. 13.28/13.29) -->
      <rect class="quadro" x={XM - 40} y="184" width="178" height="88" rx="6" />
      <text class="quadro-t" x={XM - 36} y="178">caráter d</text>

      <!-- linhas de correlação: Fe → OM e grupo → OM -->
      {#each OMS as om}
        {@const on = ativo(om)}
        {#each om.fe as f}
          {@const o = FE.find((x) => x.id === f)!}
          <line class="corr" class:on={grupo !== null && on} class:apaga={!on} x1={FE_X[f] + larg(o.n) / 2} y1={o.y} x2={XM - larg(om.n) / 2} y2={om.y} />
        {/each}
        {#if !(om.id === 'd-a1')}
          {@const g = GRUPOS.find((x) => x.nodos === om.grupo)!}
          <line class="corr" class:on={grupo !== null && on} class:apaga={!on} x1={XL - larg(g.n) / 2} y1={g.y} x2={XM + larg(om.n) / 2} y2={om.y} />
        {/if}
      {/each}

      <!-- orbitais do Fe -->
      {#each FE as o}
        {@const realce = feDoGrupo.has(o.id)}
        {#each xs(FE_X[o.id], o.n) as x}
          <line class="nivel" class:realce class:apaga={grupo !== null && !realce} x1={x} x2={x + SEG} y1={o.y} y2={o.y} />
        {/each}
        <text class="rot-n" x={FE_X[o.id]} y={o.y + 18}>{o.rot}</text>
      {/each}

      <!-- grupos dos anéis -->
      {#each GRUPOS as g}
        {@const realce = grupo === g.nodos}
        {#each xs(XL, g.n) as x}
          <line class="nivel" class:realce class:apaga={grupo !== null && !realce} x1={x} x2={x + SEG} y1={g.y} y2={g.y} />
        {/each}
        <text class="rot-n" x={XL} y={g.y + 18}>{g.nodos} {g.nodos === 1 ? 'nódulo' : 'nódulos'}</text>
      {/each}

      <!-- OM do ferroceno (focáveis) -->
      {#each OMS as om}
        {@const on = ativo(om)}
        <g
          class="om"
          class:apaga={!on}
          role="button"
          tabindex="0"
          aria-label={`OM ${om.rot}: ${om.carater === 'd' ? 'caráter d' : 'caráter de ligante'}, ${om.cheio ? 'cheio' : 'vazio'}`}
          onclick={(ev) => abrir(ev.currentTarget, om)}
          onkeydown={(ev) => teclaOM(ev, om)}
        >
          <rect class="alvo" x={XM - larg(om.n) / 2 - 6} y={om.y - 10} width={larg(om.n) + 12} height="18" />
          {#each xs(XM, om.n) as x}
            <line class="nivel om-l" class:vazio={!om.cheio} x1={x} x2={x + SEG} y1={om.y} y2={om.y} />
            {#if om.cheio}
              <text class="eletrons" x={x + SEG / 2} y={om.y - 2}>↑↓</text>
            {/if}
          {/each}
          <text class="rot-om" x={XM + larg(om.n) / 2 + 8} y={om.y + 4}>{om.rot}</text>
        </g>
      {/each}
    </svg>
  </div>
  <p class="leitura">12 e⁻ nos OM de caráter dos anéis + 6 e⁻ do Fe(II), d⁶, nos OM de caráter d = <strong>18 e⁻</strong>; os (dxz, dyz) antiligantes ficam vazios.</p>
  <p class="sec">Esquema qualitativo redesenhado de Miessler 5ª ed., p. 494–497 (Fig. 13.27 a 13.29), conformação eclipsada. Linha tracejada = OM vazio.</p>

  <CartaoItem bind:this={cartao} rotulo={sel ? `OM ${sel.rot}` : 'OM'} titulo={sel ? `OM ${sel.rot}` : ''}>
    {#if sel}
      <p>{sel.texto}</p>
      {#if sel.id === 'd-e2' || sel.id === 'd-a1'}
        <p class="sec">{FERROCENO_OM.ressalva} ({FERROCENO_OM.ressalva_fonte})</p>
      {/if}
    {/if}
  </CartaoItem>
</section>

<style>
  .ferroceno {
    display: grid;
    gap: var(--espaco-3);
    min-width: 0;
  }
  .grupos {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: var(--espaco-1);
  }
  .rot {
    font-weight: 600;
    font-size: var(--tamanho-rotulo);
    margin-right: var(--espaco-2);
  }
  .grupos button {
    min-height: var(--altura-toque);
    min-width: 6.5rem;
    padding: 0 var(--espaco-3);
    font: inherit;
    font-size: var(--tamanho-rotulo);
    color: var(--texto);
    background: var(--superficie);
    border: var(--borda-fina) solid var(--borda);
    border-radius: var(--raio-pilula);
    cursor: pointer;
  }
  .grupos button[aria-checked='true'] {
    background: var(--area-suave);
    border: 2px solid var(--area);
    font-weight: 700;
  }
  .grupos button:focus-visible {
    outline: var(--contorno-foco) solid var(--destaque);
    outline-offset: 2px;
  }
  /* o diagrama tem largura mínima legível; em tela estreita rola DENTRO do cartão */
  .rolagem {
    overflow-x: auto;
  }
  svg {
    display: block;
    width: 100%;
    min-width: 520px;
    max-width: 760px;
    height: auto;
    margin: 0 auto;
  }
  .cab {
    fill: var(--texto);
    font-family: var(--fonte-texto);
    font-size: 15px;
    font-weight: 700;
    text-anchor: middle;
  }
  .sec-t {
    fill: var(--texto-secundario);
    font-family: var(--fonte-texto);
    font-size: 13px;
  }
  .eixo {
    stroke: var(--texto-secundario);
  }
  .ponta {
    fill: var(--texto-secundario);
  }
  .nivel {
    stroke: var(--texto);
    stroke-width: 2.5;
  }
  .nivel.realce {
    stroke: var(--area);
    stroke-width: 4;
  }
  .nivel.vazio {
    stroke-dasharray: 4 3;
  }
  .apaga {
    opacity: 0.25;
  }
  .corr {
    stroke: var(--texto-secundario);
    stroke-width: 1;
    stroke-dasharray: 3 3;
  }
  .corr.on {
    stroke: var(--area);
    stroke-width: 2;
  }
  .rot-n {
    fill: var(--texto-secundario);
    font-family: var(--fonte-texto);
    font-size: 13px;
    text-anchor: middle;
  }
  .rot-om {
    fill: var(--texto);
    font-family: var(--fonte-texto);
    font-size: 13px;
    text-anchor: start;
  }
  .eletrons {
    fill: var(--texto);
    font-family: var(--fonte-mono);
    font-size: 13px;
    text-anchor: middle;
  }
  .faixa {
    fill: var(--fundo);
    stroke: var(--borda);
    stroke-dasharray: 4 3;
  }
  .faixa-t {
    fill: var(--texto-secundario);
    font-family: var(--fonte-texto);
    font-size: 13px;
    text-anchor: middle;
  }
  .quadro {
    fill: none;
    stroke: var(--area);
    stroke-width: 1.5;
  }
  .quadro-t {
    fill: var(--area);
    font-family: var(--fonte-texto);
    font-size: 13px;
    font-weight: 600;
  }
  .alvo {
    fill: transparent;
  }
  .om {
    cursor: pointer;
    outline: none;
  }
  .om:focus-visible .alvo {
    stroke: var(--destaque);
    stroke-width: 2;
  }
  .om:hover .rot-om {
    text-decoration: underline;
  }
  .leitura {
    margin: 0;
  }
  .sec {
    margin: 0;
    color: var(--texto-secundario);
    font-size: var(--tamanho-legenda);
  }
  @media (prefers-reduced-motion: no-preference) {
    .apaga,
    .nivel,
    .corr {
      transition: opacity 0.2s, stroke 0.2s;
    }
  }
</style>

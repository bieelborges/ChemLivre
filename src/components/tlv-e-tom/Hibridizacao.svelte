<script lang="ts">
  // ============================================================
  // Hibridizacao.svelte — apoio LEVE do módulo 4 (só SVG, sem 3D).
  // Mostra os híbridos sp, sp² e sp³ do átomo central e os orbitais p que
  // sobram (que ficam para as ligações π; Miessler, p. 160).
  // Os lóbulos são ESQUEMÁTICOS (o contrato pede um apoio leve): um lóbulo
  // grande para a frente e um pequeno para trás, de fase oposta. O tamanho do
  // lóbulo de trás segue a regra qualitativa: quanto mais caráter s, menor ele
  // (sp: 50% s; sp²: 33%; sp³: 25%). As formas exatas, calculadas, estão no Orbital3D.
  // Os dados (geometria, ângulo, exemplos) vêm de src/data/tlv-e-tom.json pelo modelo (src/lib/tom.ts).
  //
  // Ajustes "visual primeiro" (09/12/2026): cada lóbulo é clicável (cartão colado ao lóbulo, CartaoItem; pelo
  // teclado, Tab até o lóbulo e Enter); uma faixa "antes → depois" mostra 1 s + n p virando n + 1 híbridos
  // iguais; sp³d e sp³d² ficam só como rótulo de geometria, sem lóbulos d (decisão padrão até o Gabriel confirmar).
  // ============================================================
  import { hibrido, composicao, pQueSobram, HIBRIDOS } from '../../lib/tom';
  import CartaoItem from '../visuais/CartaoItem.svelte';

  interface Props {
    tipo?: 'sp' | 'sp2' | 'sp3';
    descricao: string;
  }
  let { tipo = 'sp3', descricao }: Props = $props();
  // svelte-ignore state_referenced_locally
  let atual = $state<'sp' | 'sp2' | 'sp3'>(tipo);

  type V3 = [number, number, number];
  const r3 = Math.sqrt(3) / 2;
  // direções dos híbridos (y = para cima) e dos p que sobram; geometria ideal, não medida
  const GEOMETRIA: Record<string, { n: 1 | 2 | 3; hibridos: V3[]; sobram: V3[] }> = {
    sp: { n: 1, hibridos: [[1, 0, 0], [-1, 0, 0]], sobram: [[0, 1, 0], [0, 0, 1]] },
    sp2: { n: 2, hibridos: [[1, 0, 0], [-0.5, 0, r3], [-0.5, 0, -r3]], sobram: [[0, 1, 0]] },
    sp3: { n: 3, hibridos: [[0, 1, 0], [0.9428, -0.3333, 0], [-0.4714, -0.3333, 0.8165], [-0.4714, -0.3333, -0.8165]], sobram: [] },
  };

  // vista de três quartos: gira em y e inclina em x (projeção ortográfica). O ângulo muda
  // por geometria para nada ficar escondido: com a vista errada, o tetraedro do sp³
  // parecia uma cruz plana (erro conceitual!), por isso o sp³ usa 10° e 15°.
  const VISTA: Record<string, [number, number]> = { sp: [25, 30], sp2: [20, 35], sp3: [10, 15] };
  function projetar([x, y, z]: V3, [ga, gb]: [number, number]): { sx: number; sy: number; prof: number } {
    const a = (ga * Math.PI) / 180;
    const b = (gb * Math.PI) / 180;
    const x1 = x * Math.cos(a) + z * Math.sin(a);
    const z1 = -x * Math.sin(a) + z * Math.cos(a);
    const y2 = y * Math.cos(b) - z1 * Math.sin(b);
    const z2 = y * Math.sin(b) + z1 * Math.cos(b);
    return { sx: x1, sy: y2, prof: z2 };
  }

  // caminhos esquemáticos, apontando para +x (depois giram para cada direção)
  const FRENTE = 'M0 0 C 18 -30 86 -34 88 0 C 86 34 18 30 0 0 Z';
  const tras = (n: 1 | 2 | 3) => {
    const c = 12 + 4 * n; // sp 16, sp² 20, sp³ 24: cresce com o caráter p
    return `M0 0 C ${-c * 0.25} ${-c * 0.55} ${-c} ${-c * 0.6} ${-c} 0 C ${-c} ${c * 0.6} ${-c * 0.25} ${c * 0.55} 0 0 Z`;
  };
  // o p que sobra: dois lóbulos iguais, de fases opostas (só contorno tracejado)
  const P_SOBRA = 'M0 0 C 10 -22 62 -24 64 0 C 62 24 10 22 0 0 Z M0 0 C -10 -22 -62 -24 -64 0 C -62 24 -10 22 0 0 Z';

  const g = $derived(GEOMETRIA[atual]);
  const h = $derived(hibrido(atual));
  const comp = $derived(composicao(h));
  const sobram = $derived(pQueSobram(h));
  // cada peça desenhada: ângulo na tela, encurtamento (perspectiva) e profundidade (de trás para frente)
  const pecas = $derived(
    [
      ...g.hibridos.map((d) => ({ d, tipo: 'hibrido' as const })),
      ...g.sobram.map((d) => ({ d, tipo: 'p' as const })),
    ]
      .map((p) => {
        const q = projetar(p.d, VISTA[atual]);
        return { ...p, angulo: (-Math.atan2(q.sy, q.sx) * 180) / Math.PI, encurta: Math.max(Math.hypot(q.sx, q.sy), 0.18), prof: q.prof };
      })
      .sort((a, b) => a.prof - b.prof),
  );
  const extras = HIBRIDOS.filter((x) => x.id === 'sp3d' || x.id === 'sp3d2');
  // caráter s e p de cada híbrido: conta da composição (1 s em n + 1 orbitais), não um número digitado
  const carater = $derived({ s: comp.s / h.numero_de_orbitais, p: comp.p / h.numero_de_orbitais });
  const pct = (x: number) => `${Math.round(x * 100)}%`;

  // ---------- cartão colado ao lóbulo ----------
  let cartao: CartaoItem | undefined = $state();
  let pecaAberta = $state<{ tipo: 'hibrido' | 'p'; k: number } | null>(null);
  function abrirPeca(tipo: 'hibrido' | 'p', k: number, el: HTMLElement | SVGElement) {
    pecaAberta = { tipo, k };
    cartao?.abrir(el as HTMLElement);
  }
  function teclaPeca(e: KeyboardEvent, tipo: 'hibrido' | 'p', k: number) {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      abrirPeca(tipo, k, e.currentTarget as SVGElement);
    }
  }
  // trocar de híbrido fecha o cartão (a peça aberta deixou de existir)
  function trocar(x: 'sp' | 'sp2' | 'sp3') {
    cartao?.fechar();
    atual = x;
  }

  // ---------- faixa "antes → depois" (energias qualitativas, sem escala) ----------
  // antes: 1 caixa 2s embaixo e 3 caixas 2p em cima; depois: n + 1 caixas de híbridos no meio e os p que sobram em cima
  const CAIXA = 22;
  const caixasDepois = $derived([
    ...Array.from({ length: h.numero_de_orbitais }, (_, k) => ({ x: k * (CAIXA + 4), y: 30, tipo: 'hibrido' as const })),
    ...Array.from({ length: sobram }, (_, k) => ({ x: (h.numero_de_orbitais + k) * (CAIXA + 4) + 10, y: 6, tipo: 'p' as const })),
  ]);
  // em que índice das peças desenhadas está cada híbrido/p (para o cartão dizer "1 de 4")
  const indiceNaPeca = (p: { tipo: 'hibrido' | 'p'; d: V3 }) =>
    p.tipo === 'hibrido' ? g.hibridos.indexOf(p.d) : g.sobram.indexOf(p.d);
  const virgula = (x: number) => String(x).replace('.', ',');
  const nomeTela = (id: string) => id.replace('2', '²').replace('3', '³');
</script>

<section class="hibridizacao cartao" aria-labelledby="titulo-hib">
  <header class="topo">
    <h3 id="titulo-hib">Hibridização</h3>
    <div class="pilulas" role="group" aria-label="Escolha o híbrido">
      {#each ['sp', 'sp2', 'sp3'] as const as x}
        <button type="button" class="pilula mono" aria-pressed={atual === x} onclick={() => trocar(x)}>{nomeTela(x)}</button>
      {/each}
    </div>
  </header>

  <div class="corpo">
    <svg
      viewBox="-120 -120 240 240"
      role="group"
      aria-label={`${descricao} ${g.hibridos.length} híbridos ${nomeTela(atual)} em geometria ${h.geometria}, ângulo ideal ${h.angulo_ideal_graus.map(virgula).join(' e ')}°${sobram ? `; ${sobram} orbital(is) p sem hibridizar, tracejado(s)` : ''}.`}
    >
      {#each pecas as p}
        {@const k = indiceNaPeca(p)}
        {@const nome = p.tipo === 'hibrido' ? `Híbrido ${nomeTela(atual)} ${k + 1} de ${g.hibridos.length}` : `Orbital p que sobrou${sobram > 1 ? ` (${k + 1} de ${sobram})` : ''}`}
        <!-- cada lóbulo é um botão: clique ou Enter abre o cartão colado a ele -->
        <g
          class="peca"
          class:aberta={pecaAberta?.tipo === p.tipo && pecaAberta.k === k}
          role="button"
          tabindex="0"
          aria-label={`${nome}: abrir detalhes`}
          aria-haspopup="dialog"
          transform={`rotate(${p.angulo}) scale(${p.encurta} 1)`}
          opacity={p.prof < -0.2 ? 0.55 : 1}
          onclick={(e) => abrirPeca(p.tipo, k, e.currentTarget)}
          onkeydown={(e) => teclaPeca(e, p.tipo, k)}
        >
          {#if p.tipo === 'hibrido'}
            <path d={tras(g.n)} class="fase-menos" />
            <path d={FRENTE} class="fase-mais" />
          {:else}
            <path d={P_SOBRA} class="p-sobra" />
          {/if}
        </g>
      {/each}
      <!-- sinal da fase escrito no lóbulo grande (fora do grupo girado, para a letra não sair torta) -->
      {#each pecas.filter((x) => x.tipo === 'hibrido') as p}
        {@const a = (p.angulo * Math.PI) / 180}
        <text x={62 * p.encurta * Math.cos(a)} y={62 * p.encurta * Math.sin(a)} class="sinal" text-anchor="middle" dominant-baseline="central">+</text>
      {/each}
      <circle r="4" class="nucleo" />
    </svg>

    <dl>
      <dt>Orbitais atômicos</dt>
      <dd>{h.orbitais_atomicos} → {h.numero_de_orbitais} híbridos {nomeTela(atual)}</dd>
      <dt>Geometria</dt>
      <dd>{h.geometria}, {h.angulo_ideal_graus.map(virgula).join('° e ')}°</dd>
      <dt>Sobram</dt>
      <dd>
        {sobram === 0 ? 'nenhum orbital p: só ligações σ' : `${sobram === 1 ? '1 orbital p (tracejado): fica' : `${sobram} orbitais p (tracejados): ficam`} para as ligações π`}
        ({comp.p} dos 3 p entraram no híbrido)
      </dd>
      <dt>Exemplos</dt>
      <dd>{h.exemplos.join('; ')}</dd>
    </dl>
  </div>

  <!-- faixa "antes → depois": os orbitais atômicos se misturam em híbridos IGUAIS (energia qualitativa, sem escala) -->
  <figure class="antes-depois">
    <svg viewBox="0 0 330 66" role="img" aria-label={`Antes: 1 orbital 2s e 3 orbitais 2p. Depois: ${h.numero_de_orbitais} híbridos ${nomeTela(atual)} de mesma energia${sobram ? ` e ${sobram} orbital(is) p sem misturar` : ''}.`}>
      <g transform="translate(4 0)">
        <text x="0" y="60" class="rotulo-faixa">2s</text>
        <rect x="18" y="46" width={CAIXA} height="14" class="caixa" class:usada={comp.s > 0} />
        <text x="0" y="18" class="rotulo-faixa">2p</text>
        {#each [0, 1, 2] as k}
          <rect x={18 + k * (CAIXA + 4)} y="6" width={CAIXA} height="14" class="caixa" class:usada={k < comp.p} />
        {/each}
      </g>
      <text x="120" y="38" class="seta" text-anchor="middle">→</text>
      <g transform="translate(150 0)">
        {#each caixasDepois as c}
          <rect x={c.x} y={c.y} width={CAIXA} height="14" class={c.tipo === 'p' ? 'caixa sobra' : 'caixa hib'} />
        {/each}
        <text x="0" y="62" class="rotulo-faixa">{h.numero_de_orbitais} × {nomeTela(atual)}</text>
        {#if sobram}<text x={(h.numero_de_orbitais) * (CAIXA + 4) + 10} y="34" class="rotulo-faixa">{sobram} p</text>{/if}
      </g>
    </svg>
    <figcaption class="legenda">
      Antes → depois: {comp.s} s + {comp.p} p (caixas cheias) viram {h.numero_de_orbitais} híbridos de mesma energia, cada um com {pct(carater.s)} de caráter s.
      Alturas qualitativas, sem escala. O número de híbridos costuma ser igual ao número estéreo do VSEPR (Miessler, p. 160).
    </figcaption>
  </figure>

  <p class="legenda">
    Toque num lóbulo para ver o que ele é.
    {#if atual === 'sp3'}O lóbulo de cima aponta para cima; os outros três, para baixo e para os lados (um deles vem na sua direção): é o tetraedro, 109,5° entre cada par.{/if}
    Azul (+) e cinza (−) são o sinal de ψ. Lóbulos esquemáticos: quanto mais caráter s, menor o lóbulo de trás (aqui, {pct(carater.s)} de s em cada híbrido). Fonte: {h.fonte}.
  </p>
  <details>
    <summary class="rotulo">E sp³d e sp³d²?</summary>
    <p class="legenda">
      {#each extras as x}<span class="mono">{nomeTela(x.id)}</span> ({x.nome_no_livro} no livro): {x.geometria}, {x.angulo_ideal_graus.join('° e ')}°. {/each}
      Aqui esses nomes servem só para indicar a geometria. Este site não explica a "expansão do octeto" por orbitais d: o VSEPR dá a
      geometria, e, para a ligação, o Miessler propõe uma descrição de três centros e quatro elétrons para o XeF₂ (Exercício 8.43, p. 305).
      Para o PCl₅ e o SF₆ ainda falta uma fonte conferida.
    </p>
  </details>

  <CartaoItem bind:this={cartao} rotulo="Detalhe do lóbulo" titulo={pecaAberta?.tipo === 'p' ? 'Orbital p que sobrou' : `Híbrido ${nomeTela(atual)}`}>
    {#if pecaAberta?.tipo === 'hibrido'}
      <p>{pecaAberta.k + 1} de {h.numero_de_orbitais} híbridos {nomeTela(atual)} iguais: {pct(carater.s)} de caráter s e {pct(carater.p)} de caráter p (conta: {comp.s} s em {h.numero_de_orbitais} orbitais).</p>
      <p>Aponta para um vizinho e forma com ele uma ligação σ{h.exemplos[0] ? ` (ex.: ${h.exemplos[0].split(' (')[0]})` : ''}. O lóbulo pequeno, de trás, tem a fase oposta.</p>
      <p class="legenda">Modelo: o híbrido não é um orbital "real" medido; é uma forma útil de descrever ligações localizadas (Miessler, p. 159).</p>
    {:else if pecaAberta?.tipo === 'p'}
      <p>Não entrou na mistura: continua um orbital p puro, perpendicular aos híbridos. É ele que pode formar ligação π (Miessler, p. 160).</p>
    {/if}
    <p class="legenda">Fonte: {h.fonte}.</p>
  </CartaoItem>
</section>

<style>
  .hibridizacao {
    display: grid;
    gap: var(--espaco-3);
    min-width: 0;
  }
  .topo {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    justify-content: space-between;
    gap: var(--espaco-2);
  }
  .pilulas {
    display: flex;
    flex-wrap: wrap;
    gap: var(--espaco-1);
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
  .corpo {
    display: grid;
    gap: var(--espaco-3);
  }
  @media (min-width: 768px) {
    .corpo {
      grid-template-columns: minmax(0, 1fr) minmax(0, 1fr);
      align-items: center;
    }
  }
  svg {
    width: 100%;
    max-width: 360px;
    margin-inline: auto;
  }
  .fase-mais {
    fill: var(--destaque);
    fill-opacity: 0.35;
    stroke: var(--destaque);
    stroke-width: 1.2;
    vector-effect: non-scaling-stroke;
  }
  .fase-menos {
    fill: var(--texto-secundario);
    fill-opacity: 0.25;
    stroke: var(--texto-secundario);
    stroke-width: 1.2;
    stroke-dasharray: 3 2;
    vector-effect: non-scaling-stroke;
  }
  .p-sobra {
    fill: none;
    stroke: var(--texto-secundario);
    stroke-width: 1.2;
    stroke-dasharray: 4 3;
    vector-effect: non-scaling-stroke;
  }
  .nucleo {
    fill: var(--texto);
  }
  .peca {
    cursor: pointer;
  }
  .peca:focus-visible {
    outline: none;
  }
  .peca:focus-visible .fase-mais,
  .peca:focus-visible .p-sobra,
  .peca.aberta .fase-mais,
  .peca.aberta .p-sobra {
    stroke-width: 3;
    stroke: var(--destaque-texto);
  }
  .peca:hover .fase-mais {
    fill-opacity: 0.5;
  }
  .sinal {
    fill: var(--texto);
    font-family: var(--fonte-mono);
    font-size: 16px;
    font-weight: 700;
    pointer-events: none;
  }
  .antes-depois {
    margin: 0;
    display: grid;
    gap: var(--espaco-1);
  }
  .antes-depois svg {
    max-width: 420px;
    margin-inline: 0;
  }
  .caixa {
    fill: var(--superficie);
    stroke: var(--texto);
    stroke-width: 1.2;
  }
  .caixa.usada,
  .caixa.hib {
    fill: var(--destaque-suave);
    stroke: var(--destaque-texto);
  }
  .caixa:not(.usada):not(.hib) {
    stroke-dasharray: 3 2;
  }
  .caixa.sobra {
    stroke-dasharray: 3 2;
    fill: none;
    stroke: var(--texto-secundario);
  }
  .rotulo-faixa {
    fill: var(--texto-secundario);
    font-family: var(--fonte-mono);
    font-size: 11px;
  }
  .seta {
    fill: var(--texto);
    font-size: 20px;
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

<script module lang="ts">
  // ============================================================
  // DistribuicaoRadial.svelte — o gráfico de probabilidade radial P(r) = r²R(r)² de orbitais hidrogenoides.
  // GENÉRICO (n, ℓ, Z): módulo 1 (penetração 2s × 2p, 3s × 3p × 3d), módulo 4 (forma dos orbitais),
  // módulo 15 (4f × 5s, 5d). A matemática mora em src/lib/funcoes-radiais.ts (testada: área = 1, nós = n − ℓ − 1).
  //
  // ---------- PROPS ----------
  //   curvas     lista de orbitais: '2s' ou { orbital: '2s', Z?: número, rotulo?: texto } (padrão ['1s', '2s', '2p'])
  //   Z          carga usada nas curvas sem Z próprio (padrão 1 = hidrogênio; pode ser uma Z_ef)
  //   rMax       fim do eixo r, em a₀ (padrão: calculado pelo maior n)
  //   marcador   posição inicial do marcador de r, em a₀ (padrão 1)
  //   (fonte: Miessler 5ª ed., Tab. 2.4, p. 20 e Fig. 2.7, p. 22, via FONTE_RADIAL; o 2s usado é o normalizado)
  //   prever     nome de um orbital (ex.: '2s'): as curvas começam SEM nome ("curva A, B...") e o aluno
  //              escolhe qual é esse orbital antes de ver (prever antes de ver)
  //   camadaInterna  nome de um orbital interno (ex.: '1s'): ativa o botão que sombreia a região onde está 90% dele
  //   descricao  (obrigatório) frase para leitor de tela
  //   area       família de cor (data-area), padrão 'estrutura'
  //
  // ---------- INTERAÇÃO ----------
  //   · arrastar o marcador de r (ou tocar em qualquer ponto do gráfico); teclado no marcador: ← → (0,1 a₀),
  //     PageUp/PageDown (1 a₀), Home/End. O quadro COLADO ao marcador mostra P(r) e a probabilidade de estar
  //     DENTRO de r para cada curva (é aí que a penetração aparece: dentro de 1 a₀ há muito mais 2s que 2p).
  //   · botões de cada curva (legenda) ligam/desligam a curva.
  //   · "prever": tocar numa curva (ou no botão "Curva A") escolhe; a resposta e o porquê aparecem.
  // A legenda escreve, para cada curva, onde fica o pico principal e a distância MÉDIA ⟨r⟩ (calculados): assim fica
  // visível que o 2p, em média, NÃO está mais longe que o 2s; o que o 2s tem a mais é o pico pequeno interno.
  // ============================================================
  export type CurvaRadial = string | { orbital: string; Z?: number; rotulo?: string };
</script>

<script lang="ts">
  import { untrack } from 'svelte';
  import { escalaLinear, marcasLineares } from '../../lib/grafico-escala';
  import {
    FONTE_RADIAL,
    curvaRadial,
    lerOrbital,
    maximos,
    nosRadiais,
    picoPrincipal,
    probabilidadeDentro,
    probabilidadeRadial,
    raioMedio,
  } from '../../lib/funcoes-radiais';
  import { formatar } from '../../lib/estrutura-atomica';

  interface Props {
    curvas?: CurvaRadial[];
    Z?: number;
    rMax?: number;
    marcador?: number;
    prever?: string;
    camadaInterna?: string;
    descricao: string;
    area?: string;
  }
  let { curvas = ['1s', '2s', '2p'], Z = 1, rMax, marcador = 1, prever, camadaInterna, descricao, area = 'estrutura' }: Props = $props();
  const uid = $props.id();

  const CORES = ['var(--texto-secundario)', 'var(--area)', 'var(--elementos)', 'var(--redox)', 'var(--acidos)'];
  const TRACOS = ['2 4', '', '8 5', '12 4 2 4', '4 3'];
  const LETRAS_PREVER = 'ABCDEFG';

  // ---------- as curvas, já com tudo calculado (picos, nós, ⟨r⟩) ----------
  const lista = $derived(
    curvas.map((c, k) => {
      const spec = typeof c === 'string' ? { orbital: c } : c;
      const o = lerOrbital(spec.orbital);
      const z = spec.Z ?? Z;
      return {
        ...o,
        Z: z,
        rotulo: spec.rotulo ?? o.nome,
        cor: CORES[k % CORES.length],
        traco: TRACOS[k % TRACOS.length],
        maximos: maximos(o.n, o.l, z),
        pico: picoPrincipal(o.n, o.l, z),
        nos: nosRadiais(o.n, o.l, z),
        medio: raioMedio(o.n, o.l, z),
      };
    }),
  );
  const fim = $derived(rMax ?? Math.max(...lista.map((c) => (2.5 * c.n * c.n + 2) / c.Z)));

  // ---------- liga/desliga ----------
  let visiveis = $state<Record<string, boolean>>({});
  const visivel = (nome: string) => visiveis[nome] !== false;

  // ---------- medidas e escalas ----------
  let largura = $state(0);
  const W = $derived(Math.max(300, largura || 640));
  const ALTURA = 300;
  const M = { esq: 60, dir: 14, topo: 16, baixo: 46 };
  const ex = $derived(escalaLinear([0, fim], [M.esq, W - M.dir]));
  const pMax = $derived(Math.max(...lista.filter((c) => visivel(c.nome)).map((c) => c.maximos.reduce((m, x) => Math.max(m, x.p), 0)), 0.05) * 1.1);
  const ey = $derived(escalaLinear([0, pMax], [ALTURA - M.baixo, M.topo]));
  const marcasX = $derived(marcasLineares(0, fim, W < 480 ? 4 : 8));
  const marcasY = $derived(marcasLineares(0, pMax, 4));

  const caminho = (c: (typeof lista)[number]) =>
    curvaRadial(c.n, c.l, c.Z, fim, 260)
      .map(([r, p], i) => `${i ? 'L' : 'M'}${ex(r).toFixed(1)} ${ey(p).toFixed(1)}`)
      .join('');

  // ---------- camada interna (90% do orbital interno) ----------
  let mostrarCamada = $state(false);
  const raio90 = $derived.by(() => {
    if (!camadaInterna) return null;
    const o = lerOrbital(camadaInterna);
    // bissecção: o raio que contém 90% do orbital interno
    let a = 0, b = 20 / Z;
    for (let k = 0; k < 40; k++) {
      const m = (a + b) / 2;
      if (probabilidadeDentro(o.n, o.l, Z, m) < 0.9) a = m; else b = m;
    }
    return (a + b) / 2;
  });

  // ---------- marcador de r ----------
  let r = $state(untrack(() => marcador));
  const limitar = (v: number) => Math.min(fim, Math.max(0, Math.round(v * 100) / 100));
  let svgEl: SVGSVGElement | undefined = $state();
  let arrastando = false;
  function rDoPonteiro(ev: PointerEvent) {
    if (!svgEl) return;
    const b = svgEl.getBoundingClientRect();
    const x = ((ev.clientX - b.left) / b.width) * W;
    r = limitar(((x - M.esq) / (W - M.esq - M.dir)) * fim);
  }
  function aoApertar(ev: PointerEvent) {
    if (ev.button !== 0) return;
    arrastando = true;
    (ev.currentTarget as Element).setPointerCapture(ev.pointerId);
    rDoPonteiro(ev);
  }
  function teclaMarcador(ev: KeyboardEvent) {
    const passos: Record<string, number> = { ArrowRight: 0.1, ArrowUp: 0.1, ArrowLeft: -0.1, ArrowDown: -0.1, PageUp: 1, PageDown: -1 };
    if (ev.key in passos) r = limitar(r + passos[ev.key]);
    else if (ev.key === 'Home') r = 0;
    else if (ev.key === 'End') r = fim;
    else return;
    ev.preventDefault();
  }
  const leituras = $derived(
    lista.filter((c) => visivel(c.nome)).map((c) => ({ c, p: probabilidadeRadial(c.n, c.l, c.Z, r), dentro: probabilidadeDentro(c.n, c.l, c.Z, r) })),
  );
  const pct = (x: number) => `${formatar(x * 100, x < 0.1 ? 1 : 0)}%`;
  // quadro de leitura: à direita do marcador, ou à esquerda se não couber
  const LARGURA_QUADRO = 196;
  const estreito = $derived(W < 560);
  const quadroX = $derived(ex(r) + 10 + LARGURA_QUADRO > W - M.dir ? ex(r) - 10 - LARGURA_QUADRO : ex(r) + 10);
  const alturaQuadro = $derived(22 + leituras.length * 17);
  /** Em cima ou embaixo? Conta quantos pontos das curvas cairiam dentro do quadro em cada posição e fica com a que cobre menos. */
  const quadroY = $derived.by(() => {
    const cima = M.topo + 4;
    const baixo = ALTURA - M.baixo - alturaQuadro - 6;
    const cobre = (y: number) => {
      let k = 0;
      for (const l of leituras)
        for (let i = 0; i <= 40; i++) {
          const xx = quadroX + (i / 40) * LARGURA_QUADRO;
          const rr = ((xx - M.esq) / (W - M.esq - M.dir)) * fim;
          if (rr < 0) continue;
          const yy = ey(probabilidadeRadial(l.c.n, l.c.l, l.c.Z, rr));
          if (yy >= y && yy <= y + alturaQuadro) k++;
        }
      return k;
    };
    return cobre(baixo) < cobre(cima) ? baixo : cima;
  });
  /** Rótulos das curvas no pico; se dois ficam perto, o segundo sobe uma linha (não se sobrepõem). */
  const posRotulos = $derived.by(() => {
    const usados: { x: number; y: number }[] = [];
    return lista.map((c) => {
      const x = ex(c.pico.r);
      let y = ey(c.pico.p) - 8;
      while (usados.some((u) => Math.abs(u.x - x) < 70 && Math.abs(u.y - y) < 15)) y -= 15;
      y = Math.max(M.topo + 10, y);
      usados.push({ x, y });
      return { x, y };
    });
  });

  // ---------- prever ----------
  let escolha = $state<string | null>(null);
  const revelado = $derived(!prever || escolha !== null);
  const nomeNaTela = (c: (typeof lista)[number], k: number) => (revelado ? c.rotulo : `Curva ${LETRAS_PREVER[k]}`);
  const acertou = $derived(escolha !== null && escolha === prever);
  const alvoPrever = $derived(prever ? lista.find((c) => c.nome === prever) : undefined);
  function escolher(nome: string) {
    if (!prever || escolha !== null) return;
    escolha = nome;
  }

  const a0 = (v: number) => `${formatar(v, v < 10 ? 2 : 1)} a₀`;
</script>

<figure class="radial" data-area={area} bind:clientWidth={largura}>
  <svg
    bind:this={svgEl}
    viewBox={`0 0 ${W} ${ALTURA}`}
    width="100%"
    height={ALTURA}
    role="group"
    aria-labelledby={`${uid}-desc`}
    onpointerdown={aoApertar}
    onpointermove={(ev) => arrastando && rDoPonteiro(ev)}
    onpointerup={() => (arrastando = false)}
    onpointercancel={() => (arrastando = false)}
  >
    <desc id={`${uid}-desc`}>{descricao}</desc>

    {#if mostrarCamada && raio90 !== null}
      <rect class="camada" x={ex(0)} y={M.topo} width={ex(raio90) - ex(0)} height={ALTURA - M.baixo - M.topo} />
      <text class="texto-pequeno" x={ex(raio90) - 4} y={M.topo + 12} text-anchor="end">90% do {camadaInterna}</text>
    {/if}

    {#each marcasY as m}
      <line class="grade" x1={M.esq} x2={W - M.dir} y1={ey(m)} y2={ey(m)} />
      <text class="texto-marca" x={M.esq - 6} y={ey(m)} text-anchor="end" dominant-baseline="middle">{formatar(m, 2)}</text>
    {/each}
    {#each marcasX as m}
      <line class="eixo" x1={ex(m)} x2={ex(m)} y1={ALTURA - M.baixo} y2={ALTURA - M.baixo + 5} />
      <text class="texto-marca" x={ex(m)} y={ALTURA - M.baixo + 18} text-anchor="middle">{formatar(m, 0)}</text>
    {/each}
    <line class="eixo" x1={M.esq} x2={W - M.dir} y1={ALTURA - M.baixo} y2={ALTURA - M.baixo} />
    <line class="eixo" x1={M.esq} x2={M.esq} y1={ALTURA - M.baixo} y2={M.topo} />
    <text class="texto-eixo" x={(M.esq + W - M.dir) / 2} y={ALTURA - 8} text-anchor="middle">distância ao núcleo, r (a₀)</text>
    <text class="texto-eixo" transform={`translate(12 ${(ALTURA - M.baixo + M.topo) / 2}) rotate(-90)`} text-anchor="middle">P(r) = r²R² (1/a₀)</text>
    <!-- o núcleo, em r = 0 -->
    <circle class="nucleo" cx={M.esq} cy={ALTURA - M.baixo} r="4" />

    {#each lista as c, k (c.nome + k)}
      {#if visivel(c.nome)}
        <g style={`--cor: ${c.cor}`}>
          <path class="curva" d={caminho(c)} stroke-dasharray={c.traco} />
          <!-- alvo largo e invisível: no modo prever, tocar na curva escolhe -->
          {#if prever && !revelado}
            <path class="alvo-curva" d={caminho(c)} role="presentation" onpointerdown={(ev) => { ev.stopPropagation(); escolher(c.nome); }} />
          {/if}
        </g>
      {/if}
    {/each}

    <!-- o marcador de r: linha vertical + alça (slider) + quadro de leitura colado a ele -->
    <line class="marcador" x1={ex(r)} x2={ex(r)} y1={M.topo} y2={ALTURA - M.baixo} />
    <g
      class="alca"
      transform={`translate(${ex(r)} ${ALTURA - M.baixo})`}
      role="slider"
      tabindex="0"
      aria-label="Marcador da distância r ao núcleo"
      aria-valuemin={0}
      aria-valuemax={fim}
      aria-valuenow={r}
      aria-valuetext={`r = ${a0(r)}. ${leituras.map((l) => `${nomeNaTela(l.c, lista.indexOf(l.c))}: ${pct(l.dentro)} dentro de r`).join('; ')}`}
      onkeydown={teclaMarcador}
    >
      <circle r="16" class="alvo-toque" />
      <path d="M0 -2L-8 10H8Z" class="seta-alca" />
    </g>
    {#if !estreito}
    <g class="quadro" transform={`translate(${quadroX} ${quadroY})`} aria-hidden="true">
      <rect width={LARGURA_QUADRO} height={alturaQuadro} rx="6" />
      <text x="8" y="16" class="texto-quadro forte">r = {a0(r)} · dentro de r:</text>
      {#each leituras as l, i}
        <g transform={`translate(8 ${33 + i * 17})`} style={`--cor: ${l.c.cor}`}>
          <line x1="0" x2="16" y1="-4" y2="-4" class="curva fina" stroke-dasharray={l.c.traco} />
          <text x="22" y="0" class="texto-quadro">{nomeNaTela(l.c, lista.indexOf(l.c))}: {pct(l.dentro)}</text>
        </g>
      {/each}
    </g>
    {/if}

    <!-- nomes das curvas por último: ficam por cima de tudo -->
    {#each lista as c, k (c.nome + k)}
      {#if visivel(c.nome)}
        <text class="nome-curva" style={`--cor: ${c.cor}`} x={posRotulos[k].x} y={posRotulos[k].y} text-anchor={posRotulos[k].x < M.esq + 40 ? 'start' : 'middle'} dx={posRotulos[k].x < M.esq + 40 ? 8 : 0}>{nomeNaTela(c, k)}</text>
      {/if}
    {/each}
  </svg>
  {#if estreito}
    <!-- tela estreita: a leitura do marcador fica logo abaixo do gráfico (dentro dele cobriria as curvas) -->
    <p class="leitura mono" aria-hidden="true">
      r = {a0(r)} · dentro de r: {#each leituras as l, i}<span style={`--cor: ${l.c.cor}`} class="item-leitura">{nomeNaTela(l.c, lista.indexOf(l.c))} {pct(l.dentro)}</span>{i < leituras.length - 1 ? ' · ' : ''}{/each}
    </p>
  {/if}

  <!-- legenda: liga/desliga cada curva; diz onde fica o pico principal e a distância média -->
  <ul class="legenda-curvas" aria-label="Curvas: toque para mostrar ou esconder">
    {#each lista as c, k (c.nome + k)}
      <li style={`--cor: ${c.cor}`}>
        <button type="button" class="chave" aria-pressed={visivel(c.nome)} onclick={() => (visiveis[c.nome] = !visivel(c.nome))}>
          <svg width="30" height="12" aria-hidden="true"><line x1="1" x2="29" y1="6" y2="6" class="curva" stroke-dasharray={c.traco} /></svg>
          <strong class="mono">{nomeNaTela(c, k)}</strong>
        </button>
        {#if revelado}
          <span class="numeros">
            pico principal em {a0(c.pico.r)}{c.maximos.length > 1 ? ` (mais ${c.maximos.length - 1} pico${c.maximos.length > 2 ? 's' : ''} menor${c.maximos.length > 2 ? 'es' : ''} por dentro)` : ''} · média ⟨r⟩ = {a0(c.medio)} · {c.nos.length} nó{c.nos.length === 1 ? '' : 's'} radia{c.nos.length === 1 ? 'l' : 'is'}
          </span>
        {/if}
      </li>
    {/each}
  </ul>

  {#if prever && alvoPrever}
    <div class="prever" aria-live="polite">
      {#if escolha === null}
        <p><strong>Antes de ver os nomes:</strong> qual curva é a do {prever}?</p>
        <div class="botoes">
          {#each lista as c, k (c.nome + k)}
            <button type="button" class="botao botao-secundario" onclick={() => escolher(c.nome)}>Curva {LETRAS_PREVER[k]}</button>
          {/each}
        </div>
      {:else}
        <p class:certo={acertou} class:quase={!acertou}>
          <strong>{acertou ? 'Isso.' : `Não: essa é a ${lista.find((c) => c.nome === escolha)?.rotulo}.`}</strong>
          A do {prever} tem {alvoPrever.maximos.length > 1 ? `${alvoPrever.maximos.length - 1} pico${alvoPrever.maximos.length > 2 ? 's' : ''} pequeno${alvoPrever.maximos.length > 2 ? 's' : ''} perto do núcleo, separado${alvoPrever.maximos.length > 2 ? 's' : ''} do principal por ${alvoPrever.nos.length === 1 ? 'um nó' : `${alvoPrever.nos.length} nós`} (P = 0 em ${alvoPrever.nos.map(a0).join(' e ')})` : 'um pico só'}.
        </p>
      {/if}
    </div>
  {/if}

  <div class="rodape">
    {#if camadaInterna}
      <button type="button" class="botao botao-secundario" aria-pressed={mostrarCamada} onclick={() => (mostrarCamada = !mostrarCamada)}>
        {mostrarCamada ? 'Esconder' : 'Mostrar'} a região do {camadaInterna}
      </button>
    {/if}
    <p class="legenda">
      Átomo de um elétron (hidrogenoide){lista.every((c) => c.Z === Z) ? `, Z = ${formatar(Z, Number.isInteger(Z) ? 0 : 2)}` : ''}; em átomos com vários elétrons, é uma aproximação.
      {FONTE_RADIAL}
    </p>
  </div>
</figure>

<style>
  .radial {
    display: grid;
    gap: var(--espaco-2);
    margin: 0;
    min-width: 0;
  }
  svg {
    display: block;
    touch-action: pan-y; /* arrastar na horizontal move o marcador; na vertical, a página rola */
    user-select: none;
  }
  .grade {
    stroke: var(--borda);
  }
  .eixo {
    stroke: var(--texto-secundario);
    stroke-width: 1.2;
  }
  .texto-marca,
  .texto-pequeno {
    fill: var(--texto-secundario);
    font-family: var(--fonte-mono);
    font-size: 12px;
  }
  .texto-eixo {
    fill: var(--texto);
    font-size: 13px;
  }
  .nucleo {
    fill: var(--texto);
  }
  .camada {
    fill: var(--area-suave);
  }
  .curva {
    fill: none;
    stroke: var(--cor);
    stroke-width: 2.6;
    stroke-linecap: round;
  }
  .curva.fina {
    stroke-width: 2;
  }
  .alvo-curva {
    fill: none;
    stroke: transparent;
    stroke-width: 18;
    cursor: pointer;
  }
  .nome-curva {
    fill: var(--cor);
    font-family: var(--fonte-mono);
    font-size: 13px;
    font-weight: 700;
    paint-order: stroke;
    stroke: var(--superficie);
    stroke-width: 3px;
  }
  .marcador {
    stroke: var(--texto);
    stroke-width: 1.2;
    stroke-dasharray: 3 3;
  }
  .alca {
    cursor: ew-resize;
    outline: none;
  }
  .alvo-toque {
    fill: transparent;
  }
  .alca:focus-visible .alvo-toque {
    stroke: var(--destaque);
    stroke-width: var(--contorno-foco);
  }
  .seta-alca {
    fill: var(--texto);
  }
  .quadro rect {
    fill: var(--superficie);
    stroke: var(--borda);
  }
  .texto-quadro {
    fill: var(--texto);
    font-family: var(--fonte-mono);
    font-size: 12px;
  }
  .texto-quadro.forte {
    font-weight: 700;
  }
  .leitura {
    margin: 0;
    font-size: var(--tamanho-rotulo);
  }
  .item-leitura {
    color: var(--cor);
    font-weight: 700;
  }
  .legenda-curvas {
    display: grid;
    gap: var(--espaco-1);
    margin: 0;
    padding: 0;
    list-style: none;
    font-size: var(--tamanho-rotulo);
  }
  .legenda-curvas li {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: var(--espaco-1) var(--espaco-2);
  }
  .chave {
    display: inline-flex;
    align-items: center;
    gap: var(--espaco-1);
    min-height: var(--altura-toque);
    padding: 0 var(--espaco-2);
    font: inherit;
    color: var(--texto);
    background: var(--superficie);
    border: var(--borda-fina) solid var(--borda);
    border-radius: var(--raio-pilula);
    cursor: pointer;
  }
  .chave[aria-pressed='false'] {
    opacity: 0.55;
    text-decoration: line-through;
  }
  .chave:focus-visible {
    outline: var(--contorno-foco) solid var(--destaque);
    outline-offset: 2px;
  }
  .numeros {
    color: var(--texto-corpo);
  }
  .prever p {
    margin: 0;
  }
  .prever .botoes {
    display: flex;
    flex-wrap: wrap;
    gap: var(--espaco-2);
    margin-top: var(--espaco-2);
  }
  .certo {
    color: var(--destaque-texto);
  }
  .quase {
    color: var(--aviso);
  }
  .rodape {
    display: grid;
    gap: var(--espaco-2);
    justify-items: start;
  }
  .rodape p {
    margin: 0;
  }
</style>

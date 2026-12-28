<script lang="ts">
  // Cenas 1 e 2: tetraedro girável. modo="espelho": molécula e imagem especular, quiral ou não.
  // modo="cip": o aluno ordena as prioridades, põe o grupo 4 atrás e lê R/S. R/S sai do modelo (produto misto).
  import dados from '../../data/organica-03-estereoquimica.json';
  import { ordenarPrioridadesCIP, ehEstereocentro, determinarRS, type Vec3, type LiganteCIP } from '../../lib/organica-03-estereoquimica';

  let { modo, descricao }: { modo: 'espelho' | 'cip'; descricao: string } = $props();
  const EXEMPLOS = dados.ligantes_exemplos.filter((e) => (modo === 'espelho' ? e.id !== 'hidroxipropanal' : e.id !== 'isopropanol'));
  const S3 = Math.sqrt(3);
  const VERT: Vec3[] = [[1, 1, 1], [1, -1, -1], [-1, 1, -1], [-1, -1, 1]].map((v) => v.map((x) => x / S3) as Vec3);
  const PERM = [1, 3, 0, 2]; // vértice k mostra o ligante PERM[k], para a ordem na tela não entregar a resposta

  type M = number[][];
  const I3: M = [[1, 0, 0], [0, 1, 0], [0, 0, 1]];
  const mul = (a: M, b: M): M => a.map((_, i) => [0, 1, 2].map((j) => a[i][0] * b[0][j] + a[i][1] * b[1][j] + a[i][2] * b[2][j]));
  const apl = (m: M, v: Vec3): Vec3 => [0, 1, 2].map((i) => m[i][0] * v[0] + m[i][1] * v[1] + m[i][2] * v[2]) as Vec3;
  const rotY = (g: number): M => { const c = Math.cos(g), s = Math.sin(g); return [[c, 0, s], [0, 1, 0], [-s, 0, c]]; };
  const rotX = (g: number): M => { const c = Math.cos(g), s = Math.sin(g); return [[1, 0, 0], [0, c, -s], [0, s, c]]; };
  const PASSO = Math.PI / 6;

  let ex = $state(0);
  let rot = $state<M>(I3);
  let previu = $state<string | null>(null);
  let cliques = $state<number[]>([]);
  let espelhado = $state(false);
  let atras = $state(false);

  const mol = $derived(EXEMPLOS[ex]);
  const ligs = $derived(mol.ligantes as LiganteCIP[]);
  const quiral = $derived(ehEstereocentro(ligs));
  const cip = $derived(ordenarPrioridadesCIP(ligs));
  // prioridade (1–4) de cada ligante; os dados listam já em ordem de prioridade, mas o cálculo vem do modelo
  const prio = $derived(cip.ordem.map((_, r) => r).reduce<number[]>((a, r) => { a[cip.ordem[r]] = r + 1; return a; }, []));

  function base(k: number, esp: boolean): Vec3 { const v = VERT[k]; return esp ? [-v[0], v[1], v[2]] : v; }
  const vetores = (esp: boolean) => VERT.map((_, k) => apl(rot, base(k, esp)));
  const ligDoVertice = (k: number) => PERM[k];

  function config(esp: boolean) {
    if (!quiral) return null;
    const vs = VERT.map((_, k) => base(k, esp));
    const porPrio = [0, 1, 2].map((r) => vs[PERM.indexOf(cip.ordem[r])]);
    return determinarRS(porPrio[0], porPrio[1], porPrio[2]);
  }

  function alinhar4() {
    const k4 = PERM.indexOf(cip.ordem[3]);
    const v = apl(rot, base(k4, espelhado));
    const t: Vec3 = [0, 0, -1];
    const eixo: Vec3 = [v[1] * t[2] - v[2] * t[1], v[2] * t[0] - v[0] * t[2], v[0] * t[1] - v[1] * t[0]];
    const n = Math.hypot(...eixo);
    const cosA = v[0] * t[0] + v[1] * t[1] + v[2] * t[2];
    if (n < 1e-9) { rot = cosA > 0 ? mul(rotX(Math.PI), rot) : rot; atras = true; return; }
    const u = eixo.map((x) => x / n); const a = Math.acos(Math.max(-1, Math.min(1, cosA)));
    const c = Math.cos(a), s = Math.sin(a), C = 1 - c;
    const R: M = [
      [c + u[0] * u[0] * C, u[0] * u[1] * C - u[2] * s, u[0] * u[2] * C + u[1] * s],
      [u[1] * u[0] * C + u[2] * s, c + u[1] * u[1] * C, u[1] * u[2] * C - u[0] * s],
      [u[2] * u[0] * C - u[1] * s, u[2] * u[1] * C + u[0] * s, c + u[2] * u[2] * C],
    ];
    rot = mul(R, rot); atras = true;
  }
  const girar = (m: M) => { rot = mul(m, rot); atras = false; };
  function tecla(e: KeyboardEvent) {
    const mapa: Record<string, M> = { ArrowLeft: rotY(-PASSO), ArrowRight: rotY(PASSO), ArrowUp: rotX(-PASSO), ArrowDown: rotX(PASSO) };
    if (mapa[e.key]) { e.preventDefault(); girar(mapa[e.key]); }
  }
  function escolher(i: number) { ex = i; rot = mul(rotY(0.5), rotX(-0.3)); previu = null; cliques = []; espelhado = false; atras = false; }
  escolher(0);
  function clicar(i: number) { if (cliques.includes(i) || cliques.length >= 4) return; cliques = [...cliques, i]; }
  const completou = $derived(cliques.length === 4);
  const primeiroErro = $derived(cliques.findIndex((l, r) => prio[l] !== r + 1));

  const px = (v: Vec3, cx: number): [number, number] => [cx + 62 * v[0], 95 - 62 * v[1]];
  function desenho(esp: boolean, cx: number) {
    const vs = vetores(esp);
    return vs.map((v, k) => ({ k, v, p: px(v, cx), lig: ligDoVertice(k) })).sort((a, b) => a.v[2] - b.v[2]);
  }
  const fmtp = (l: number) => (cliques.indexOf(l) >= 0 ? `${cliques.indexOf(l) + 1}` : '');
  const sentido = $derived.by(() => {
    if (!atras || modo !== 'cip' || !quiral) return null;
    const vs = vetores(espelhado);
    const P = [0, 1, 2].map((r) => vs[PERM.indexOf(cip.ordem[r])]);
    const z = (P[1][0] - P[0][0]) * (P[2][1] - P[1][1]) - (P[1][1] - P[0][1]) * (P[2][0] - P[1][0]);
    return z > 0 ? 'anti-horário' : 'horário';
  });
  const CURTO: Record<string, string> = { lactico: 'Ác. láctico', hidroxipropanal: '2-OH-propanal', butanol: '2-butanol', isopropanol: '2-propanol', clorofluorobromo: 'CHBrClF' };
  const W = 380, OY = 40;
  const CX1 = $derived(modo === 'espelho' ? 95 : 150);
  let svgN: SVGSVGElement;
  let ultimo: [number, number] | null = null;
  let andou = 0;
  let alvo: number | null = null;
  const pSvg = (e: PointerEvent): [number, number] => {
    const m = svgN.getScreenCTM();
    if (!m) return [0, 0];
    const q = new DOMPoint(e.clientX, e.clientY).matrixTransform(m.inverse());
    return [q.x, q.y];
  };
  function baixo(e: PointerEvent) {
    const el = (e.target as Element).closest('[data-palco]');
    if (!el) return;
    const l = (e.target as Element).closest('[data-lig]');
    alvo = l ? Number(l.getAttribute('data-lig')) : null;
    ultimo = pSvg(e); andou = 0;
    svgN.setPointerCapture(e.pointerId);
  }
  function move(e: PointerEvent) {
    if (!ultimo) return;
    const p = pSvg(e);
    const dx = p[0] - ultimo[0], dy = p[1] - ultimo[1];
    andou += Math.abs(dx) + Math.abs(dy);
    if (andou > 4) { rot = mul(rotX(dy * 0.02), mul(rotY(dx * 0.02), rot)); atras = false; }
    ultimo = p;
  }
  function solta() {
    if (ultimo && andou <= 4 && alvo !== null && modo === 'cip' && !completouOk) clicar(alvo);
    ultimo = null; alvo = null;
  }
  const completouOk = $derived(cliques.length === 4 && primeiroErro === -1);
  const ativar = (e: KeyboardEvent, f: () => void) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); f(); } };
</script>

<section role="group" class="cq" data-area="estrutura" aria-label={modo === 'espelho' ? 'Molécula e imagem especular' : 'Prioridades CIP e configuração R ou S'}>
  <svg bind:this={svgN} viewBox={`0 0 ${W} 280`} role="group" aria-label={descricao} onpointerdown={baixo} onpointermove={move} onpointerup={solta} onpointercancel={solta}>
    <!-- fichas das moléculas -->
    {#each EXEMPLOS as m, i}
      <g class:marcada={ex === i}><rect x={6 + i * 93} y="4" width="88" height="28" rx="6" class="ficha" /><text x={50 + i * 93} y="22" text-anchor="middle" class="mini forte">{CURTO[m.id] ?? m.nome}</text></g>
      <rect x={6 + i * 93} y="-12" width="88" height="52" class="toque" role="button" tabindex="0" aria-label={`Molécula: ${m.nome}`} aria-pressed={ex === i} onclick={() => escolher(i)} onkeydown={(e) => ativar(e, () => escolher(i))} />
    {/each}

    <!-- palco girável -->
    <g data-palco>
      <rect x="2" y={OY} width={W - 4} height="190" rx="8" class="fundo-palco" role="slider" tabindex="0" aria-label="Modelo girável: arraste para girar ou use as setas" aria-valuetext={atras ? 'grupo 4 atrás' : 'girando livre'} aria-valuenow={0} onkeydown={tecla} />
      {#each modo === 'espelho' ? [false, true] : [espelhado] as esp, n}
        {@const cx = modo === 'espelho' ? 95 + n * 190 : CX1}
        <g transform={`translate(0 ${OY})`}>
          {#if modo === 'espelho'}<text x={cx} y="14" text-anchor="middle" class="tit">{esp ? 'Imagem no espelho' : 'Molécula'}</text>{/if}
          {#each desenho(esp, cx) as a}
            <line x1={cx} y1="95" x2={a.p[0]} y2={a.p[1]} class="lig" class:fundo={a.v[2] < 0} />
          {/each}
          {#each [...desenho(esp, cx).filter((a) => a.v[2] < 0), null, ...desenho(esp, cx).filter((a) => a.v[2] >= 0)] as a}
            {#if a === null}<circle cx={cx} cy="95" r="9" class="c" /><text x={cx} y="99" text-anchor="middle" class="rot claro">C</text>{:else}
            {@const r = 15 + 4 * a.v[2]}
            <!-- área de toque: até 44 px, sem passar da metade do caminho ao átomo vizinho -->
            {@const folga = Math.min(23.4, ...desenho(esp, cx).filter((o) => o.k !== a.k).map((o) => { const d = Math.hypot(o.p[0] - a.p[0], o.p[1] - a.p[1]); return Math.min(d / 2, d - (15 + 4 * o.v[2])); }))}
            <g data-lig={a.lig} class:clicavel={modo === 'cip'} role={modo === 'cip' ? 'button' : undefined} tabindex={modo === 'cip' ? 0 : undefined} aria-label={modo === 'cip' ? `Escolher ${ligs[a.lig].rotulo} como próximo grupo` : undefined} onkeydown={(e) => modo === 'cip' && !completouOk && ativar(e, () => clicar(a.lig))}>
              {#if modo === 'cip'}<circle cx={a.p[0]} cy={a.p[1]} r={Math.max(r, folga)} fill="transparent" />{/if}
              <circle cx={a.p[0]} cy={a.p[1]} r={r} class="atomo" class:quatro={atras && prio[a.lig] === 4 && modo === 'cip'} class:ordenado={modo === 'cip' && cliques.includes(a.lig)} />
              <text x={a.p[0]} y={a.p[1] + 4} text-anchor="middle" class="rot">{ligs[a.lig].rotulo}</text>
              {#if modo === 'cip' && fmtp(a.lig)}<circle cx={a.p[0] + r} cy={a.p[1] - r} r="8" class="selo" /><text x={a.p[0] + r} y={a.p[1] - r + 4} text-anchor="middle" class="mini claro">{fmtp(a.lig)}</text>{/if}
            </g>
            {/if}
          {/each}
        </g>
      {/each}
      {#if modo === 'espelho'}<line x1="190" y1={OY + 22} x2="190" y2={OY + 178} class="espelho" />{/if}
      {#if modo === 'cip'}
        <text x="262" y={OY + 30} class="mini">{completou ? (primeiroErro === -1 ? 'Ordem certa.' : `Posição ${primeiroErro + 1} errada.`) : 'Toque nos grupos,'}</text>
        <text x="262" y={OY + 44} class="mini">{completou ? '' : 'do 1 (maior Z) ao 4.'}</text>
        {#if atras && sentido}<text x="262" y={OY + 70} class="rot">1 → 2 → 3: {sentido}</text><text x="262" y={OY + 96} class="grande">{config(espelhado)}</text>{/if}
      {/if}
    </g>

    <!-- fichas de ação, embaixo -->
    {#if modo === 'espelho'}
      {#if !previu}
        <text x="10" y="250" class="mini">Tem imagem especular diferente?</text>
        {#each [['sim', 'Sim, quiral'], ['nao', 'Não, aquiral']] as [k, t], j}
          <rect x={196 + j * 92} y="236" width="86" height="28" rx="6" class="ficha" /><text x={239 + j * 92} y="254" text-anchor="middle" class="mini forte">{t}</text>
          <rect x={194 + j * 92} y="228" width="90" height="52" class="toque" role="button" tabindex="0" aria-label={`Prever: ${t}`} onclick={() => (previu = k)} onkeydown={(e) => ativar(e, () => (previu = k))} />
        {/each}
      {/if}
    {:else}
      {@const acoes = [
        { t: 'Recomeçar', f: () => { cliques = []; atras = false; }, on: cliques.length > 0 },
        { t: 'Enantiômero', f: () => { espelhado = !espelhado; atras = false; }, on: espelhado },
        ...(completouOk ? [{ t: 'Pôr o 4 atrás', f: alinhar4, on: atras }] : []),
      ]}
      {#each acoes as a, j}
        <g class:marcada={a.on}><rect x={6 + j * 124} y="236" width="118" height="28" rx="6" class="ficha" /><text x={65 + j * 124} y="254" text-anchor="middle" class="mini forte">{a.t}</text></g>
        <rect x={6 + j * 124} y="228" width="118" height="52" class="toque" role="button" tabindex="0" aria-label={a.t} onclick={a.f} onkeydown={(e) => ativar(e, a.f)} />
      {/each}
    {/if}
  </svg>

  <div class="resultado" role="status" aria-live="polite">
    {#if modo === 'espelho'}
      {#if !previu}<span><strong>{mol.nome}</strong> · {mol.formula}. Arraste o desenho para girar; depois preveja embaixo.</span>
      {:else}
        <strong>{(previu === 'sim') === quiral ? 'Acertou. ' : 'Não era isso. '}{quiral ? `Quiral: a molécula é ${config(false)} e a imagem é ${config(true)}.` : 'Aquiral: a molécula e a imagem são idênticas.'}</strong>
        <span>{quiral ? 'Os quatro grupos são diferentes: gire as duas à vontade e uma nunca cobre a outra (enantiômeros).' : 'Dois grupos são iguais (CH₃): há um plano de simetria e a imagem no espelho é a mesma molécula.'}</span>
      {/if}
    {:else if !completou}
      <span><strong>{mol.nome}</strong> · {mol.formula}. Toque nos grupos do mais prioritário ao menos; arraste fora deles para girar.</span>
    {:else if primeiroErro === -1}
      <strong>Ordem certa.</strong><span>{cip.arvoreComparacao.join('; ')}.</span>
      {#if atras}<span>Com o 4 atrás, 1 → 2 → 3 gira no sentido <strong>{sentido}</strong>: configuração <strong>{config(espelhado)}</strong> (regras CIP).</span>{:else}<span>Toque em “Pôr o 4 atrás” e leia o sentido de 1 → 2 → 3.</span>{/if}
    {:else}
      <strong>A posição {primeiroErro + 1} não está certa.</strong>
      <span>Compare os átomos ligados diretamente ao centro (Z); se empatar, olhe os seguintes. Dica: {cip.arvoreComparacao[Math.min(primeiroErro, 2)]}. Toque em Recomeçar.</span>
    {/if}
  </div>
</section>

<style>
  .cq { display: grid; gap: var(--espaco-3); min-width: 0; }
  svg { overflow: visible; width: 100%; height: auto; max-height: 460px; touch-action: none; user-select: none; }
  .fundo-palco { fill: var(--area-suave); stroke: var(--area); stroke-width: 2; cursor: grab; }
  .fundo-palco:focus-visible, .clicavel:focus-visible { outline: var(--contorno-foco, 2px) solid var(--destaque); }
  .lig { stroke: var(--texto); stroke-width: 3; pointer-events: none; }
  .lig.fundo { stroke-dasharray: 5 4; stroke: var(--texto-secundario); }
  .c { fill: var(--texto); pointer-events: none; }
  .claro { fill: var(--fundo) !important; }
  .atomo { fill: var(--fundo); stroke: var(--area); stroke-width: 2.5; }
  .atomo.quatro { stroke-dasharray: 4 3; }
  .atomo.ordenado { fill: var(--area-suave); }
  .clicavel { cursor: pointer; }
  .selo { fill: var(--area); }
  .rot { font-size: 11px; fill: var(--texto); font-weight: 600; pointer-events: none; }
  .mini { font-size: 10px; fill: var(--texto-secundario); pointer-events: none; }
  .forte { font-weight: 600; fill: var(--texto); }
  .grande { font-size: 30px; font-weight: 700; fill: var(--area); }
  .tit { font-size: 11px; fill: var(--texto-secundario); }
  .espelho { stroke: var(--texto-secundario); stroke-width: 2; stroke-dasharray: 2 5; }
  .ficha { fill: var(--superficie); stroke: var(--texto-secundario); stroke-width: 1.5; }
  .marcada .ficha { fill: var(--area-suave); stroke: var(--area); stroke-width: 3; }
  .toque { fill: transparent; cursor: pointer; }
  .toque:focus-visible { outline: var(--contorno-foco, 2px) solid var(--destaque); outline-offset: -2px; }
  .resultado { display: grid; gap: 4px; padding: var(--espaco-3); border: 2px solid var(--area); background: var(--area-suave); border-radius: var(--raio-md); font-size: var(--tamanho-rotulo); line-height: var(--linha-rotulo); }
</style>

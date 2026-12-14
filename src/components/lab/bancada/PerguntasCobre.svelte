<script lang="ts">
  // ============================================================
  // PerguntasCobre.svelte — as 5 perguntas do fim da bancada de cobre, como AÇÕES.
  // Nada de caixa de texto nem alternativa: o aluno arrasta marcadores sobre
  // gráficos feitos com os dados DELE (massas da estufa e da mufla) e com os
  // modelos testados. Cada pergunta confere o resultado e tem dicas em passos.
  // Tudo funciona pelo teclado: os marcadores são "sliders" (setas).
  // ============================================================
  import { ENTRADA, SIM, type BancadaCobre } from '../../../lab/motor/cobre.svelte';
  import { avaliarFormula, cicloMassaConstante, fatorGravimetrico, fracaoAguaPrevista, fracaoCuPrevista, teoricoSintese } from '../../../lab/modelos/cobre-carboxilato';

  let { b }: { b: BancadaCobre } = $props();
  const fmt = (x: number, c: number) => x.toFixed(c).replace('.', ',').replace('-', '−');

  const W = 320, H = 190, E = 44, D = 12, T = 12, B = 34;
  const escala = (v: number, a: number, z: number, p: number, q: number) => p + ((v - a) / (z - a || 1)) * (q - p);
  const inversa = (px: number, a: number, z: number, p: number, q: number) => a + ((px - p) / (q - p)) * (z - a);
  const lim = (v: number, a: number, z: number) => Math.min(z, Math.max(a, v));

  function arrastar(e: PointerEvent, mover: (x: number, y: number) => void) {
    const svg = (e.currentTarget as Element).closest('svg') as SVGSVGElement;
    const pt = (ev: PointerEvent) => {
      const r = svg.getBoundingClientRect();
      mover(((ev.clientX - r.left) / r.width) * W, ((ev.clientY - r.top) / r.height) * H);
    };
    (e.currentTarget as Element).setPointerCapture(e.pointerId);
    pt(e);
    const mv = (ev: PointerEvent) => pt(ev);
    const up = () => {
      window.removeEventListener('pointermove', mv);
      window.removeEventListener('pointerup', up);
    };
    window.addEventListener('pointermove', mv);
    window.addEventListener('pointerup', up);
  }
  const setas = (e: KeyboardEvent, passo: number, f: (d: number) => void) => {
    if (e.key === 'ArrowRight' || e.key === 'ArrowUp') f(passo);
    else if (e.key === 'ArrowLeft' || e.key === 'ArrowDown') f(-passo);
    else return;
    e.preventDefault();
  };

  let dicas = $state([0, 0, 0, 0, 0]);
  const DICAS: string[][] = [
    ['A massa se divide em Cu, água e o resto (citrato).', 'Arraste os dois marcadores até a barra "prevista" ter o mesmo Cu e a mesma água da barra "medida".', 'Cada x a mais soma 18 g/mol de água; cada Cu a mais soma 63,5 g/mol de Cu.'],
    ['A reta passa pela origem se a amostra só perde massa ao queimar.', 'Arraste as duas alças até a linha passar no meio dos seus pontos.', 'A inclinação é m(CuO)/m(amostra); %Cu = 100 · F · inclinação, com F = M(Cu)/M(CuO).'],
    ['Compare cada pesagem com a anterior: a diferença cai a cada ciclo.', 'Massa constante: a diferença entre duas pesagens seguidas fica menor que 0,0005 g.', 'Marque o primeiro ciclo em que isso acontece.'],
    ['O filtrado azul tem Cu²⁺ dissolvido: é metal pesado.', 'Metal pesado não vai para a pia nem para a bombona de solventes.', 'Primeiro tire o cobre da solução (carbonato ou hidróxido) e recolha o sólido como metal pesado.'],
    ['n(produto) = n(reagente) ÷ coeficiente; o limitante dá o menor n.', 'Com 2 Cu por citrato, cada produto consome 2 Cu²⁺.', 'Compare n(ácido) com n(Cu²⁺) ÷ 2 e arraste o marcador até a menor das duas barras.'],
  ];

  // ================= 1. fechar o balanço: n (Cu por citrato) e x (águas) =================
  const wCu = $derived(b.wCuMedida);
  const fA = $derived(b.fAguaMedida);
  let nPerg = $state(1);
  let xPerg = $state(0);
  const prevCu = $derived(fracaoCuPrevista(nPerg, xPerg));
  const prevAg = $derived(fracaoAguaPrevista(nPerg, xPerg));
  const ok1 = $derived(wCu !== null && fA !== null && avaliarFormula(nPerg, xPerg, wCu, fA, SIM.tolerancia_formula).confere);
  const BX0 = E, BX1 = W - D;
  const bx = (f: number) => BX0 + f * (BX1 - BX0);

  // ================= 2. reta m(CuO) × m(amostra) =================
  const xMax2 = $derived(Math.max(1.2, ...b.pontos.map((p) => p.amostra_g)) + 0.1);
  const yMax2 = $derived(Math.max(0.5, ...b.pontos.map((p) => p.cuo_g)) + 0.05);
  let alca = $state([{ m: 0.2, c: 0.1 }, { m: 1.0, c: 0.4 }]);
  const incl2 = $derived((alca[1].c - alca[0].c) / (alca[1].m - alca[0].m || 1e-9));
  const g = $derived(b.gravimetria);
  const ok2 = $derived(!!g && Math.abs(incl2 - g.reta.inclinacao) <= 0.05 * g.reta.inclinacao);

  // ================= 3. massa constante: primeiro ciclo =================
  const ciclos = $derived(b.pesagens.length);
  const kCerto = $derived(ciclos >= 2 ? cicloMassaConstante(b.pesagens, SIM.tolerancia_massa_constante_g) : -1);
  let k3 = $state(1);
  const ok3 = $derived(kCerto !== -1 && k3 === kCerto);
  const yMin3 = $derived(ciclos ? Math.min(...b.pesagens) - 0.01 : 0);
  const yMax3 = $derived(ciclos ? Math.max(...b.pesagens) + 0.01 : 1);

  // ================= 4. destino do Cu²⁺ do filtrado =================
  const DEST = [
    { id: 'pia', nome: 'Pia' },
    { id: 'solvente', nome: 'Bombona de solventes' },
    { id: 'aquoso', nome: 'Bombona de aquosos' },
    { id: 'precipitar', nome: 'Precipitar (carbonato) e recolher como metal pesado' },
  ];
  let d4 = $state(0);
  const ok4 = $derived(DEST[d4].id === 'precipitar');

  // ================= 5. reagente limitante =================
  const nAc = $derived(teoricoSintese({ ...ENTRADA, nCuPorCitrato: b.nCu, x: b.xAgua }).nAcido * 1000);
  const nCuProd = $derived((ENTRADA.nCu_mol * 1000) / b.nCu);
  const minimo = $derived(Math.min(nAc, nCuProd));
  const maxBarra = $derived(Math.max(nAc, nCuProd) * 1.25);
  let v5 = $state(0);
  const fy = (v: number) => escala(v, 0, maxBarra, H - B, T);
  const ok5 = $derived(Math.abs(v5 - minimo) <= 0.03 * minimo);
  const feitas = $derived([ok1, ok2, ok3, ok4, ok5].filter(Boolean).length);
</script>

<p class="legenda" aria-live="polite">{feitas} de 5 resolvidas. Arraste os marcadores (ou use as setas do teclado depois de focar neles).</p>

<ol class="perguntas">
  <!-- 1 -->
  <li class:certa={ok1}>
    <p><strong>Feche o balanço.</strong> Arraste os marcadores (Cu por citrato e águas x) até a barra prevista ter o mesmo Cu e a mesma água que você mediu.</p>
    {#if wCu === null || fA === null}
      <p class="legenda">Meça a água (estufa) e calcine ao menos 3 massas (mufla) na bancada primeiro.</p>
    {:else}
      <svg viewBox={`0 0 ${W} ${H}`} role="group" aria-label="Duas barras de composição: medida e prevista, com marcadores de n e de x">
        <text class="marca" x={E} y="16">medida: Cu {fmt(100 * wCu, 1)}% · água {fmt(100 * fA, 1)}%</text>
        <rect class="bar-cu" x={bx(0)} y="22" width={bx(wCu) - bx(0)} height="22" />
        <rect class="bar-ag" x={bx(wCu)} y="22" width={bx(wCu + fA) - bx(wCu)} height="22" />
        <rect class="bar-rs" x={bx(wCu + fA)} y="22" width={bx(1) - bx(wCu + fA)} height="22" />
        <text class="marca" x={E} y="68">prevista (n = {nPerg}, x = {xPerg}): Cu {fmt(100 * prevCu, 1)}% · água {fmt(100 * prevAg, 1)}%</text>
        <rect class="bar-cu" x={bx(0)} y="74" width={bx(prevCu) - bx(0)} height="22" />
        <rect class="bar-ag" x={bx(prevCu)} y="74" width={bx(prevCu + prevAg) - bx(prevCu)} height="22" />
        <rect class="bar-rs" x={bx(prevCu + prevAg)} y="74" width={bx(1) - bx(prevCu + prevAg)} height="22" />
        <text class="marca" x={E} y="118">Cu por citrato</text>
        <line class="eixo" x1={bx(0.1)} y1="132" x2={bx(0.9)} y2="132" />
        {#each [1, 2] as n}<circle class="alvo" cx={bx(0.1 + (n - 1) * 0.8)} cy="132" r="4" /><text class="marca" x={bx(0.1 + (n - 1) * 0.8)} y="150" text-anchor="middle">{n}</text>{/each}
        <circle
          class="alca" cx={bx(0.1 + (nPerg - 1) * 0.8)} cy="132" r="9" tabindex="0" role="slider"
          aria-label={`Cu por citrato: ${nPerg}`} aria-valuenow={nPerg} aria-valuemin={1} aria-valuemax={2}
          onpointerdown={(e) => arrastar(e, (x) => (nPerg = x > bx(0.5) ? 2 : 1))}
          onkeydown={(e) => setas(e, 1, (d) => (nPerg = lim(nPerg + d, 1, 2)))}
        />
        <text class="marca" x={E} y="168">águas de hidratação x (0 a 8)</text>
        <line class="eixo" x1={bx(0.05)} y1="180" x2={bx(0.95)} y2="180" />
        <circle
          class="alca" cx={bx(0.05 + (xPerg / 8) * 0.9)} cy="180" r="9" tabindex="0" role="slider"
          aria-label={`Águas x: ${xPerg}`} aria-valuenow={xPerg} aria-valuemin={0} aria-valuemax={8}
          onpointerdown={(e) => arrastar(e, (x) => (xPerg = lim(Math.round(((x - bx(0.05)) / (bx(0.95) - bx(0.05))) * 8), 0, 8)))}
          onkeydown={(e) => setas(e, 1, (d) => (xPerg = lim(xPerg + d, 0, 8)))}
        />
      </svg>
      {#if ok1}<p class="certo" role="status">Certo: Cu {fmt(100 * prevCu, 1)}% e água {fmt(100 * prevAg, 1)}% fecham com o que você mediu (tolerância de {fmt(100 * SIM.tolerancia_formula, 0)}%). Confirme também na bancada, no produto seco.</p>{/if}
    {/if}
    {@render dica(0)}
  </li>

  <!-- 2 -->
  <li class:certa={ok2}>
    <p><strong>Ajuste a reta do CuO.</strong> Arraste as duas alças até a linha passar pelos seus pontos: qual é o % de Cu?</p>
    {#if !g}
      <p class="legenda">Calcine ao menos 3 massas diferentes na mufla primeiro.</p>
    {:else}
      {@const fx = (m: number) => escala(m, 0, xMax2, E, W - D)}
      {@const fy = (c: number) => escala(c, 0, yMax2, H - B, T)}
      <svg viewBox={`0 0 ${W} ${H}`} role="group" aria-label="Gráfico: seus pontos de calcinação e uma reta com duas alças">
        <line class="eixo" x1={E} y1={H - B} x2={W - D} y2={H - B} /><line class="eixo" x1={E} y1={T} x2={E} y2={H - B} />
        <text class="marca" x={(W + E) / 2} y={H - 6} text-anchor="middle">m(amostra) (g)</text>
        <text class="marca" x={6} y={T + 8}>m(CuO)</text>
        {#each b.pontos as p}<circle class="ponto" cx={fx(p.amostra_g)} cy={fy(p.cuo_g)} r="4" />{/each}
        <line class="reta-aluno" x1={fx(0)} y1={fy(alca[0].c - incl2 * alca[0].m)} x2={fx(xMax2)} y2={fy(alca[0].c + incl2 * (xMax2 - alca[0].m))} />
        {#each alca as h, k}
          <circle
            class="alca" cx={fx(h.m)} cy={fy(h.c)} r="9" tabindex="0" role="slider"
            aria-label={`Alça ${k + 1}: amostra ${fmt(h.m, 2)} g, CuO ${fmt(h.c, 3)} g (setas mudam a altura)`}
            aria-valuenow={h.c} aria-valuemin={0} aria-valuemax={yMax2}
            onpointerdown={(e) => arrastar(e, (x, y) => { alca[k] = { m: lim(inversa(x, 0, xMax2, E, W - D), 0.05, xMax2), c: lim(inversa(y, 0, yMax2, H - B, T), 0, yMax2) }; })}
            onkeydown={(e) => setas(e, 0.005, (d) => (alca[k].c = lim(alca[k].c + d, 0, yMax2)))}
          />
        {/each}
      </svg>
      <p class="mono">sua inclinação: {fmt(incl2, 4)} · %Cu = 100 · {fmt(fatorGravimetrico, 4)} · {fmt(incl2, 4)} = {fmt(100 * fatorGravimetrico * incl2, 1)}%</p>
      {#if ok2}<p class="certo" role="status">Certo: bate com a regressão (inclinação {fmt(g.reta.inclinacao, 4)}, R² {fmt(g.reta.r2, 4)}). O cobre todo vira CuO, então {fmt(g.percentCu, 1)}% da amostra é Cu.</p>{/if}
    {/if}
    {@render dica(1)}
  </li>

  <!-- 3 -->
  <li class:certa={ok3}>
    <p><strong>Quando a massa ficou constante?</strong> Arraste o marcador até o primeiro ciclo de estufa em que a diferença para o anterior ficou abaixo de {fmt(SIM.tolerancia_massa_constante_g, 4)} g.</p>
    {#if ciclos < 2}
      <p class="legenda">Faça ao menos dois ciclos de estufa com o pesa-filtro primeiro.</p>
    {:else}
      {@const fx = (k: number) => escala(k, 0, Math.max(5, ciclos - 1), E, W - D)}
      {@const fy = (m: number) => escala(m, yMin3, yMax3, H - B, T)}
      <svg viewBox={`0 0 ${W} ${H}`} role="group" aria-label="Gráfico: massa do pesa-filtro por ciclo e um marcador de ciclo">
        <line class="eixo" x1={E} y1={H - B} x2={W - D} y2={H - B} /><line class="eixo" x1={E} y1={T} x2={E} y2={H - B} />
        <text class="marca" x={(W + E) / 2} y={H - 6} text-anchor="middle">ciclo</text>
        <text class="marca" x={6} y={T + 8}>m (g)</text>
        <polyline class="reta" points={b.pesagens.map((m, k) => `${fx(k)},${fy(m)}`).join(' ')} />
        {#each b.pesagens as m, k}<circle class="ponto" cx={fx(k)} cy={fy(m)} r="4" />{/each}
        <line class="vertical" x1={fx(k3)} y1={H - B} x2={fx(k3)} y2={T} />
        <circle
          class="alca" cx={fx(k3)} cy={H - B} r="9" tabindex="0" role="slider"
          aria-label={`Ciclo ${k3}`} aria-valuenow={k3} aria-valuemin={1} aria-valuemax={ciclos - 1}
          onpointerdown={(e) => arrastar(e, (x) => (k3 = lim(Math.round(inversa(x, 0, Math.max(5, ciclos - 1), E, W - D)), 1, ciclos - 1)))}
          onkeydown={(e) => setas(e, 1, (d) => (k3 = lim(k3 + d, 1, ciclos - 1)))}
        />
      </svg>
      <p class="mono">ciclo {k3}: Δm = {fmt(Math.abs(b.pesagens[k3] - b.pesagens[k3 - 1]), 4)} g</p>
      {#if ok3}<p class="certo" role="status">Certo: no ciclo {kCerto} a diferença caiu abaixo de {fmt(SIM.tolerancia_massa_constante_g, 4)} g. Parar antes dá água de menos e fórmula errada.</p>{/if}
    {/if}
    {@render dica(2)}
  </li>

  <!-- 4 -->
  <li class:certa={ok4}>
    <p><strong>Para onde vai o Cu²⁺ do filtrado?</strong> Arraste o marcador até o destino certo.</p>
    <svg viewBox={`0 0 ${W} 150`} role="group" aria-label="Quatro destinos possíveis para o filtrado com cobre e um marcador">
      {#each DEST as t, i}
        <rect class="caixa" class:sel={d4 === i} x={8 + i * 77} y="30" width="72" height="62" rx="6" />
        <text class="marca" x={8 + i * 77 + 36} y="58" text-anchor="middle">{t.nome.split(' ')[0]}</text>
        <text class="marca" x={8 + i * 77 + 36} y="72" text-anchor="middle">{t.nome.split(' ').slice(1, 3).join(' ')}</text>
      {/each}
      <text class="marca" x="8" y="20">Cu²⁺ (filtrado azul) →</text>
      <circle
        class="alca" cx={8 + d4 * 77 + 36} cy="118" r="10" tabindex="0" role="slider"
        aria-label={`Destino: ${DEST[d4].nome}`} aria-valuenow={d4} aria-valuemin={0} aria-valuemax={3}
        onpointerdown={(e) => arrastar(e, (x) => (d4 = lim(Math.floor((x - 8) / 77), 0, 3)))}
        onkeydown={(e) => setas(e, 1, (d) => (d4 = lim(d4 + d, 0, 3)))}
      />
    </svg>
    <p class="mono">destino: {DEST[d4].nome}</p>
    {#if ok4}<p class="certo" role="status">Certo: o Cu²⁺ precipita como hidróxido/carbonato, o sólido vai ao frasco de metais pesados e o líquido sem cobre segue a norma da instituição.</p>
    {:else if d4 === 0}<p class="legenda" role="status">Cobre na pia contamina a rede de esgoto e a água.</p>{/if}
    {@render dica(3)}
  </li>

  <!-- 5 -->
  <li class:certa={ok5}>
    <p><strong>Quem limita?</strong> Arraste a linha até o máximo de produto que as duas barras permitem (com {b.nCu} Cu por citrato).</p>
    <svg viewBox={`0 0 ${W} ${H}`} role="group" aria-label="Duas barras: mols de produto possíveis a partir do ácido e a partir do cobre; um marcador de altura">
      <line class="eixo" x1={E} y1={H - B} x2={W - D} y2={H - B} /><line class="eixo" x1={E} y1={T} x2={E} y2={H - B} />
      <rect class="bar-cu" x={E + 40} y={fy(nAc)} width="60" height={H - B - fy(nAc)} /><text class="marca" x={E + 70} y={H - 18} text-anchor="middle">ácido</text>
      <rect class="bar-ag" x={E + 150} y={fy(nCuProd)} width="60" height={H - B - fy(nCuProd)} /><text class="marca" x={E + 180} y={H - 18} text-anchor="middle">Cu²⁺ ÷ {b.nCu}</text>
      <text class="marca" x="6" y={T + 8}>n produto (mmol)</text>
      <line class="guia" x1={E} y1={fy(v5)} x2={W - D} y2={fy(v5)} />
      <circle
        class="alca" cx={W - D - 14} cy={fy(v5)} r="9" tabindex="0" role="slider"
        aria-label={`Máximo de produto: ${fmt(v5, 2)} mmol`} aria-valuenow={v5} aria-valuemin={0} aria-valuemax={maxBarra}
        onpointerdown={(e) => arrastar(e, (_x, y) => (v5 = lim(inversa(y, 0, maxBarra, H - B, T), 0, maxBarra)))}
        onkeydown={(e) => setas(e, 0.1, (d) => (v5 = lim(v5 + d, 0, maxBarra)))}
      />
    </svg>
    <p class="mono">n(ácido) = {fmt(nAc, 2)} mmol · n(Cu²⁺)/{b.nCu} = {fmt(nCuProd, 2)} mmol · sua linha: {fmt(v5, 2)} mmol</p>
    {#if ok5}<p class="certo" role="status">Certo: limita {nAc < nCuProd ? 'o ácido cítrico' : 'o Cu²⁺'} ({fmt(minimo, 2)} mmol de produto). O resto do outro reagente sobra.</p>{/if}
    {@render dica(4)}
  </li>
</ol>

{#snippet dica(k: number)}
  <div class="dicas">
    {#each DICAS[k].slice(0, dicas[k]) as d, i}<p class="legenda">Dica {i + 1}: {d}</p>{/each}
    {#if dicas[k] < DICAS[k].length}
      <button type="button" class="mini" onclick={() => dicas[k]++}>{dicas[k] ? 'Mais uma dica' : 'Dica'}</button>
    {/if}
  </div>
{/snippet}

<style>
  .perguntas { display: grid; gap: var(--espaco-5); margin: 0; padding-left: var(--espaco-4); }
  li { display: grid; gap: var(--espaco-2); }
  li p { margin: 0; }
  li.certa::marker { color: var(--destaque); }
  svg { width: 100%; max-width: 520px; height: auto; touch-action: none; background: var(--fundo); border-radius: var(--raio-sm); }
  .eixo { stroke: var(--texto-secundario); stroke-width: 1.5; }
  .marca { fill: var(--texto-secundario); font-family: var(--fonte-mono); font-size: 10px; }
  .ponto { fill: var(--superficie); stroke: var(--texto); stroke-width: 2; }
  .reta { fill: none; stroke: var(--destaque); stroke-width: 2; }
  .reta-aluno { stroke: var(--aviso); stroke-width: 2; }
  .guia { stroke: var(--aviso); stroke-dasharray: 4 4; }
  .vertical { stroke: var(--texto); stroke-dasharray: 3 3; }
  .alca { fill: var(--destaque); stroke: var(--superficie); stroke-width: 3; cursor: grab; }
  .alca:focus-visible { outline: none; stroke: var(--texto); }
  .alvo { fill: var(--superficie); stroke: var(--texto-secundario); }
  .bar-cu { fill: var(--redox); }
  .bar-ag { fill: var(--destaque); opacity: 0.7; }
  .bar-rs { fill: var(--borda); }
  .caixa { fill: var(--superficie); stroke: var(--borda); stroke-width: 1.5; }
  .caixa.sel { stroke: var(--destaque); stroke-width: 3; }
  .certo { color: var(--destaque-texto); }
  .dicas { display: grid; gap: var(--espaco-1); justify-items: start; }
  .mini { min-height: var(--altura-toque); padding: 0 var(--espaco-3); border: var(--borda-fina) solid var(--borda); border-radius: var(--raio-pilula); background: var(--superficie); color: var(--texto); font: inherit; font-size: var(--tamanho-rotulo); cursor: pointer; }
</style>

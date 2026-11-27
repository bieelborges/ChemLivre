<script lang="ts">
  // ============================================================
  // Perguntas.svelte — as 5 perguntas do fim da bancada 1, como AÇÕES.
  // Nada de caixa de texto nem alternativa: o aluno arrasta marcadores
  // sobre gráficos feitos com os dados DELE (a curva, a leitura do
  // produto) e com os modelos testados (ε(λ) do Barnum; Eq. 13-13 do
  // Skoog). Cada pergunta confere o resultado e tem dicas em passos.
  // Tudo funciona pelo teclado: os marcadores são "sliders" (setas).
  // ============================================================
  import co from '../../../data/co-acac3.json';
  import dados from '../../../data/lab/co-acac3-bancada.json';
  import { epsilonEm } from '../../../lab/modelos/cor';
  import { erroSemBranco, incertezaRelativa } from '../../../lab/modelos/instrumento';
  import type { Bancada } from '../../../lab/motor/bancada.svelte';

  let { b }: { b: Bancada } = $props();
  const fmt = (x: number, c: number) => x.toFixed(c).replace('.', ',').replace('-', '−');
  const curva = co.curva_visivel_etanol.pontos;
  const perda = dados.espectrofotometro.perda_por_reflexao.fracao;
  const sT = dados.espectrofotometro.ruido.sT;
  // pergunta 4: só a banda d–d do visível (no UV, abaixo de ~450 nm, sobe a banda de transferência de carga)
  const l1 = (dados.espectrofotometro.faixa_nm as [number, number])[1];
  const l0 = 450;

  // ---------- geometria comum dos gráficos ----------
  const W = 320, H = 190, E = 44, D = 12, T = 12, B = 34;
  const escala = (v: number, a: number, z: number, p: number, q: number) => p + ((v - a) / (z - a)) * (q - p);
  const inversa = (px: number, a: number, z: number, p: number, q: number) => a + ((px - p) / (q - p)) * (z - a);

  /** arrasto de um marcador num <svg>: devolve x e y no sistema do viewBox */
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
  const lim = (v: number, a: number, z: number) => Math.min(z, Math.max(a, v));

  // ---------- dicas em passos ----------
  let dicas = $state([0, 0, 0, 0, 0]);
  const DICAS: string[][] = [
    ['A reta é A = (ε·b)·c + intercepto.', 'Arraste as duas alças até a linha passar no meio dos seus pontos.', 'A inclinação é ΔA/Δc: compare com ε·b ≈ 126 L/mol (b = 1 cm).'],
    ['Comece na absorbância do produto (linha tracejada).', 'Arraste o marcador até a linha vertical cruzar a reta exatamente na altura da leitura.', 'c = (A − intercepto)/inclinação.'],
    ['Branco feito: o aparelho compara com a cubeta só com etanol.', 'Sem o branco, a luz refletida nas paredes parece "absorvida".', 'Chegam ao detector 100% − 8,5% = 91,5% da luz.'],
    ['Olhe a curva de ε(λ): onde a medida muda mais com a concentração?', 'No topo, a curva é plana: um erro de ±2,5 nm no seletor quase não muda ε.', 'O máximo da banda d–d está perto de 595 nm.'],
    ['Com ruído fixo em T (0,3%), o erro relativo em c depende de T.', 'Muito diluído (T → 1) ou muito concentrado (T → 0): o erro cresce.', 'O mínimo da Eq. 13-13 fica perto de T ≈ 0,37 (A ≈ 0,43).'],
  ];

  // ================= 1. inclinação: ajustar a reta à mão =================
  const cMax1 = $derived(Math.max(10, ...b.medicoes.map((m) => m.c_mmol)) + 0.5);
  const aMax1 = $derived(Math.max(1.1, ...b.medicoes.map((m) => m.A)) + 0.05);
  let alca = $state([{ c: 1, A: 0.45 }, { c: 8, A: 0.55 }]);
  const incl1 = $derived(((alca[1].A - alca[0].A) / (alca[1].c - alca[0].c)) * 1000); // L/mol
  const inter1 = $derived(alca[0].A - (incl1 / 1000) * alca[0].c);
  const ok1 = $derived(!!b.reta && Math.abs(incl1 - b.reta.inclinacao) <= 0.05 * b.reta.inclinacao && Math.abs(inter1 - b.reta.intercepto) <= 0.03);

  // ================= 2. concentração do produto pela curva =================
  let c2 = $state(1);
  const aNaReta2 = $derived(b.reta ? b.reta.intercepto + (b.reta.inclinacao / 1000) * c2 : 0);
  const ok2 = $derived(b.cAmostraMedida !== null && Math.abs(c2 - b.cAmostraMedida) <= 0.03 * b.cAmostraMedida);

  // ================= 3. sem o branco: quanta luz chega? =================
  let t3 = $state(1); // fração que chega ao detector
  const a3 = $derived(-Math.log10(Math.max(1e-3, t3)));
  const ok3 = $derived(Math.abs(t3 - (1 - perda)) <= 0.005);

  // ================= 4. onde medir: ε(λ) =================
  const lambdas = Array.from({ length: (l1 - l0) / 5 + 1 }, (_, k) => l0 + 5 * k);
  const eps = lambdas.map((l) => epsilonEm(l, curva));
  const epsMax = Math.max(...eps);
  const lambdaMax = co.escolha_bancada.lambda_nm; // λmáx da banda d–d em etanol (Barnum 1961, Tab. 2)
  let l4 = $state(450);
  const ok4 = $derived(Math.abs(l4 - lambdaMax) <= 5);
  const sens4 = $derived(Math.abs(epsilonEm(l4 + 2.5, curva) - epsilonEm(l4 - 2.5, curva)) / epsilonEm(l4, curva)); // variação relativa em ±2,5 nm

  // ================= 5. faixa de absorbância: Eq. 13-13 =================
  const as = Array.from({ length: 120 }, (_, k) => 0.02 + k * 0.016);
  const erros = as.map((a) => 100 * incertezaRelativa(10 ** -a, sT));
  const aMin5 = as[erros.indexOf(Math.min(...erros))];
  let a5 = $state(1.6);
  const e5 = $derived(100 * incertezaRelativa(10 ** -a5, sT));
  const ok5 = $derived(Math.abs(a5 - aMin5) <= 0.08);
  const caminho = (xs: number[], ys: number[], fx: (v: number) => number, fy: (v: number) => number) => xs.map((x, k) => `${k ? 'L' : 'M'}${fx(x).toFixed(1)},${fy(ys[k]).toFixed(1)}`).join(' ');

  const fx4 = (l: number) => escala(l, l0, l1, E, W - D);
  const fy4 = (e: number) => escala(e, 0, epsMax * 1.1, H - B, T);
  const fx5 = (a: number) => escala(a, 0, 2, E, W - D);
  const fy5 = (e: number) => escala(Math.min(e, 6), 0, 6, H - B, T);

  const feitas = $derived([ok1, ok2, ok3, ok4, ok5].filter(Boolean).length);
</script>

<p class="legenda" aria-live="polite">{feitas} de 5 resolvidas. Arraste os marcadores (ou use as setas do teclado depois de focar neles).</p>

<ol class="perguntas">
  <!-- 1 -->
  <li class:certa={ok1}>
    <p><strong>Ajuste a reta à mão.</strong> Arraste as duas alças até a linha passar pelos seus padrões: qual é a inclinação?</p>
    {#if !b.reta}
      <p class="legenda">Meça ao menos 2 padrões na bancada primeiro.</p>
    {:else}
      {@const fx = (c: number) => escala(c, 0, cMax1, E, W - D)}
      {@const fy = (a: number) => escala(a, 0, aMax1, H - B, T)}
      <svg viewBox={`0 0 ${W} ${H}`} role="group" aria-label="Gráfico: seus padrões e uma reta com duas alças">
        <line class="eixo" x1={E} y1={H - B} x2={W - D} y2={H - B} /><line class="eixo" x1={E} y1={T} x2={E} y2={H - B} />
        <text class="marca" x={(W + E) / 2} y={H - 6} text-anchor="middle">c (mmol/L)</text>
        <text class="marca" x={6} y={T + 8}>A</text>
        {#each b.medicoes as m}<circle class="ponto" cx={fx(m.c_mmol)} cy={fy(m.A)} r="4" />{/each}
        <line class="reta-aluno" x1={fx(0)} y1={fy(inter1)} x2={fx(cMax1)} y2={fy(inter1 + (incl1 / 1000) * cMax1)} />
        {#each alca as h, k}
          <circle
            class="alca" cx={fx(h.c)} cy={fy(h.A)} r="9" tabindex="0" role="slider"
            aria-label={`Alça ${k + 1}: c ${fmt(h.c, 1)} mmol/L, A ${fmt(h.A, 2)} (setas mudam A)`}
            aria-valuenow={h.A} aria-valuemin={0} aria-valuemax={aMax1}
            onpointerdown={(e) => arrastar(e, (x, y) => { alca[k] = { c: lim(inversa(x, 0, cMax1, E, W - D), 0, cMax1), A: lim(inversa(y, 0, aMax1, H - B, T), 0, aMax1) }; })}
            onkeydown={(e) => setas(e, 0.01, (d) => (alca[k].A = lim(alca[k].A + d, 0, aMax1)))}
          />
        {/each}
      </svg>
      <p class="mono">sua inclinação: {fmt(incl1, 1)} L/mol · intercepto {fmt(inter1, 3)}</p>
      {#if ok1}<p class="certo" role="status">Certo: bate com a regressão ({fmt(b.reta.inclinacao, 1)} L/mol). Como b = 1 cm, ε ≈ {fmt(b.reta.inclinacao, 0)} L mol⁻¹ cm⁻¹; o Barnum dá 126.</p>{/if}
    {/if}
    {@render dica(0)}
  </li>

  <!-- 2 -->
  <li class:certa={ok2}>
    <p><strong>Leia a concentração do produto na curva.</strong> Arraste o marcador até a reta cruzar a absorbância do produto.</p>
    {#if !b.reta || b.leituraAmostra === null}
      <p class="legenda">Meça os padrões e o produto na bancada primeiro.</p>
    {:else}
      {@const fx = (c: number) => escala(c, 0, cMax1, E, W - D)}
      {@const fy = (a: number) => escala(a, 0, aMax1, H - B, T)}
      <svg viewBox={`0 0 ${W} ${H}`} role="group" aria-label="Gráfico: sua reta, a leitura do produto e um marcador de concentração">
        <line class="eixo" x1={E} y1={H - B} x2={W - D} y2={H - B} /><line class="eixo" x1={E} y1={T} x2={E} y2={H - B} />
        <text class="marca" x={(W + E) / 2} y={H - 6} text-anchor="middle">c (mmol/L)</text>
        <line class="reta" x1={fx(0)} y1={fy(b.reta.intercepto)} x2={fx(cMax1)} y2={fy(b.reta.intercepto + (b.reta.inclinacao / 1000) * cMax1)} />
        <line class="guia" x1={E} y1={fy(b.leituraAmostra)} x2={W - D} y2={fy(b.leituraAmostra)} />
        <text class="marca" x={E + 4} y={fy(b.leituraAmostra) - 4}>A do produto = {fmt(b.leituraAmostra, 3)}</text>
        <line class="vertical" x1={fx(c2)} y1={H - B} x2={fx(c2)} y2={fy(aNaReta2)} />
        <circle class="ponto-reta" cx={fx(c2)} cy={fy(aNaReta2)} r="4" />
        <circle
          class="alca" cx={fx(c2)} cy={H - B} r="9" tabindex="0" role="slider"
          aria-label={`Marcador de concentração: ${fmt(c2, 2)} mmol/L`} aria-valuenow={c2} aria-valuemin={0} aria-valuemax={cMax1}
          onpointerdown={(e) => arrastar(e, (x) => (c2 = lim(inversa(x, 0, cMax1, E, W - D), 0, cMax1)))}
          onkeydown={(e) => setas(e, 0.02, (d) => (c2 = lim(c2 + d, 0, cMax1)))}
        />
      </svg>
      <p class="mono">c = {fmt(c2, 2)} mmol/L → A na reta = {fmt(aNaReta2, 3)}</p>
      {#if ok2}<p class="certo" role="status">Certo: {fmt(b.cAmostraMedida!, 2)} mmol/L pela curva (o verdadeiro é {fmt(b.cAmostraVerdadeira, 2)} mmol/L).</p>{/if}
    {/if}
    {@render dica(1)}
  </li>

  <!-- 3 -->
  <li class:certa={ok3}>
    <p><strong>Sem o branco.</strong> As paredes da cubeta refletem ≈ 8,5% da luz (Skoog, pp. 276–277). Arraste a barra até a luz que chega ao detector: quanto isso soma à absorbância?</p>
    <svg viewBox={`0 0 ${W} 90`} role="group" aria-label="Barra da luz que chega ao detector">
      <rect class="trilho" x={E} y="30" width={W - E - D} height="22" rx="6" />
      <rect class="luz" x={E} y="30" width={(W - E - D) * t3} height="22" rx="6" />
      <text class="marca" x={E} y="22">0%</text><text class="marca" x={W - D} y="22" text-anchor="end">100% da luz</text>
      <circle
        class="alca" cx={E + (W - E - D) * t3} cy="41" r="11" tabindex="0" role="slider"
        aria-label={`Luz no detector: ${fmt(t3 * 100, 1)}%`} aria-valuenow={t3 * 100} aria-valuemin={0} aria-valuemax={100}
        onpointerdown={(e) => arrastar(e, (x) => (t3 = lim(Math.round(inversa(x, 0, 1, E, W - D) * 1000) / 1000, 0.5, 1)))}
        onkeydown={(e) => setas(e, 0.005, (d) => (t3 = lim(Math.round((t3 + d) * 1000) / 1000, 0.5, 1)))}
      />
      <text class="marca" x={E} y="78">T = {fmt(t3 * 100, 1)}% → A = −log T = {fmt(a3, 4)}</text>
    </svg>
    {#if ok3}<p class="certo" role="status">Certo: −log 0,915 ≈ {fmt(erroSemBranco(perda), 3)}. Sem o branco, toda leitura sobe ≈ 0,039: a reta ganha esse intercepto. Por isso o 100% T se ajusta com a cubeta só com etanol.</p>{/if}
    {@render dica(2)}
  </li>

  <!-- 4 -->
  <li class:certa={ok4}>
    <p><strong>Onde medir?</strong> Leve o seletor ao comprimento de onda em que a medida é mais sensível e menos afetada por um erro de ±2,5 nm.</p>
    <svg viewBox={`0 0 ${W} ${H}`} role="group" aria-label="Gráfico de ε em função de λ com um seletor">
      <line class="eixo" x1={E} y1={H - B} x2={W - D} y2={H - B} /><line class="eixo" x1={E} y1={T} x2={E} y2={H - B} />
      <text class="marca" x={(W + E) / 2} y={H - 6} text-anchor="middle">λ (nm): banda d–d em etanol (Barnum, 1961)</text>
      <text class="marca" x={6} y={T + 8}>ε</text>
      <path class="espectro" d={caminho(lambdas, eps, fx4, fy4)} />
      <rect class="faixa" x={fx4(l4 - 10)} y={T} width={fx4(l4 + 10) - fx4(l4 - 10)} height={H - B - T} />
      <line class="vertical" x1={fx4(l4)} y1={H - B} x2={fx4(l4)} y2={fy4(epsilonEm(l4, curva))} />
      <circle
        class="alca" cx={fx4(l4)} cy={H - B} r="9" tabindex="0" role="slider"
        aria-label={`Seletor: ${l4} nm`} aria-valuenow={l4} aria-valuemin={l0} aria-valuemax={l1}
        onpointerdown={(e) => arrastar(e, (x) => (l4 = lim(Math.round(inversa(x, l0, l1, E, W - D) / 5) * 5, l0, l1)))}
        onkeydown={(e) => setas(e, 5, (d) => (l4 = lim(l4 + d, l0, l1)))}
      />
    </svg>
    <p class="mono">λ = {l4} nm · ε ≈ {fmt(epsilonEm(l4, curva), 0)} L mol⁻¹ cm⁻¹ · ±2,5 nm muda ε em {fmt(100 * sens4, 1)}%</p>
    <p class="legenda">Faixa sombreada: a largura de banda de 20 nm que passa pela fenda de saída.</p>
    {#if ok4}<p class="certo" role="status">Certo: no máximo ({lambdaMax} nm), ε é o maior (mais sinal por mol/L) e a variação de ε com λ é a menor da banda, então o erro do seletor pesa menos. (A curva vem de leitura manual da figura do Barnum: o topo real é mais arredondado.)</p>{/if}
    {@render dica(3)}
  </li>

  <!-- 5 -->
  <li class:certa={ok5}>
    <p><strong>Que faixa de absorbância?</strong> Arraste o marcador para onde o erro relativo na concentração é menor.</p>
    <svg viewBox={`0 0 ${W} ${H}`} role="group" aria-label="Gráfico do erro relativo em função da absorbância">
      <line class="eixo" x1={E} y1={H - B} x2={W - D} y2={H - B} /><line class="eixo" x1={E} y1={T} x2={E} y2={H - B} />
      <text class="marca" x={(W + E) / 2} y={H - 6} text-anchor="middle">absorbância</text>
      <text class="marca" x={6} y={T + 8}>erro %</text>
      {#if ok5}<rect class="faixa boa" x={fx5(0.1)} y={T} width={fx5(1) - fx5(0.1)} height={H - B - T} />{/if}
      <path class="espectro" d={caminho(as, erros, fx5, fy5)} />
      <line class="vertical" x1={fx5(a5)} y1={H - B} x2={fx5(a5)} y2={fy5(e5)} />
      <circle
        class="alca" cx={fx5(a5)} cy={H - B} r="9" tabindex="0" role="slider"
        aria-label={`Absorbância ${fmt(a5, 2)}, erro ${fmt(e5, 2)}%`} aria-valuenow={a5} aria-valuemin={0.02} aria-valuemax={2}
        onpointerdown={(e) => arrastar(e, (x) => (a5 = lim(inversa(x, 0, 2, E, W - D), 0.02, 1.98)))}
        onkeydown={(e) => setas(e, 0.02, (d) => (a5 = lim(a5 + d, 0.02, 1.98)))}
      />
    </svg>
    <p class="mono">A = {fmt(a5, 2)} → s_c/c ≈ {fmt(e5, 2)}% (s_T = 0,3%, Skoog, Eq. 13-13)</p>
    {#if ok5}<p class="certo" role="status">Certo: o mínimo fica perto de A ≈ {fmt(aMin5, 2)}, e entre 0,1 e 1 (faixa verde) o erro fica pequeno. Por isso os padrões miram essa faixa.</p>{/if}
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
  .perguntas {
    display: grid;
    gap: var(--espaco-5);
    margin: 0;
    padding-left: var(--espaco-4);
  }
  li {
    display: grid;
    gap: var(--espaco-2);
  }
  li p {
    margin: 0;
  }
  li.certa::marker {
    color: var(--destaque);
  }
  svg {
    width: 100%;
    max-width: 520px;
    height: auto;
    touch-action: none;
    background: var(--fundo);
    border-radius: var(--raio-sm);
  }
  .eixo {
    stroke: var(--texto-secundario);
    stroke-width: 1.5;
  }
  .marca {
    fill: var(--texto-secundario);
    font-family: var(--fonte-mono);
    font-size: 10px;
  }
  .ponto {
    fill: var(--superficie);
    stroke: var(--texto);
    stroke-width: 2;
  }
  .reta,
  .espectro {
    fill: none;
    stroke: var(--destaque);
    stroke-width: 2;
  }
  .reta-aluno {
    stroke: var(--aviso);
    stroke-width: 2;
  }
  .guia {
    stroke: var(--aviso);
    stroke-dasharray: 4 4;
  }
  .vertical {
    stroke: var(--texto);
    stroke-dasharray: 3 3;
  }
  .ponto-reta {
    fill: var(--aviso);
  }
  .alca {
    fill: var(--destaque);
    stroke: var(--superficie);
    stroke-width: 3;
    cursor: grab;
  }
  .alca:focus-visible {
    outline: none;
    stroke: var(--texto);
  }
  .trilho {
    fill: var(--superficie);
    stroke: var(--borda);
  }
  .luz {
    fill: var(--aviso-suave);
    stroke: var(--aviso);
  }
  .faixa {
    fill: var(--destaque-suave);
    opacity: 0.6;
  }
  .faixa.boa {
    fill: var(--acidos-suave);
    opacity: 1;
  }
  .certo {
    color: var(--destaque-texto);
  }
  .dicas {
    display: grid;
    gap: var(--espaco-1);
    justify-items: start;
  }
  .mini {
    min-height: var(--altura-toque);
    padding: 0 var(--espaco-3);
    border: var(--borda-fina) solid var(--borda);
    border-radius: var(--raio-pilula);
    background: var(--superficie);
    color: var(--texto);
    font: inherit;
    font-size: var(--tamanho-rotulo);
    cursor: pointer;
  }
</style>

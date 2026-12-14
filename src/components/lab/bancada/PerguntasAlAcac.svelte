<script lang="ts">
  // ============================================================
  // PerguntasAlAcac.svelte — 4 perguntas do fim da bancada [Al(acac)3], como AÇÕES.
  // Sem caixa de texto e sem alternativas: o aluno arrasta marcadores sobre
  // gráficos feitos com os dados DELE (curva pH × V do pHmetro, rendimento)
  // e com o modelo de equilíbrio. Cada pergunta confere o resultado e tem
  // dicas em passos. Tudo funciona pelo teclado: marcadores = sliders (setas).
  // ============================================================
  import { C_NH3, PH_99, ETAPAS, SIM, type BancadaAlAcac } from '../../../lab/motor/al-acac.svelte';
  import { COMPARACAO, eecc, ocupacaoOctaedrica } from '../../../lab/modelos/al-acac-comparacao';
  import { MM } from '../../../lab/modelos/al-acac-sintese';

  let { b }: { b: BancadaAlAcac } = $props();
  void ETAPAS;
  const fmt = (x: number, c: number) => x.toFixed(c).replace('.', ',').replace('-', '−');

  const W = 320, H = 190, E = 44, D = 12, T = 12, B = 34;
  const escala = (v: number, a: number, z: number, p: number, q: number) => p + ((v - a) / (z - a)) * (q - p);
  const inversa = (px: number, a: number, z: number, p: number, q: number) => a + ((px - p) / (q - p)) * (z - a);
  const lim = (v: number, a: number, z: number) => Math.min(z, Math.max(a, v));
  const caminho = (xs: number[], ys: number[], fx: (v: number) => number, fy: (v: number) => number) => xs.map((x, k) => `${k ? 'L' : 'M'}${fx(x).toFixed(1)},${fy(ys[k]).toFixed(1)}`).join(' ');

  function arrastar(e: PointerEvent, mover: (x: number, y: number) => void, fim?: () => void) {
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
      fim?.();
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

  let dicas = $state([0, 0, 0, 0]);
  const DICAS: string[][] = [
    ['A curva mostra a fração do Al que é [Al(acac)₃] em cada pH.', 'Arraste o marcador até a curva cruzar a linha de 99%.', 'O Hacac é ácido fraco: só com pH alto sobra acac⁻ para o Al³⁺.'],
    ['O salto de pH é onde a curva dispara.', 'Na reação, cada Al libera 3 H⁺ (Al³⁺ + 3 Hacac ⇌ [Al(acac)₃] + 3 H⁺).', 'V(NH₃) = 3 · n(Al) ÷ c(NH₃): use a SUA massa de sal.'],
    ['Rendimento = massa obtida ÷ massa teórica × 100.', 'A massa teórica vem do reagente LIMITANTE (Al ou Hacac, ×3).', 'Se houve erro de bancada, o produto ficou abaixo do teórico: compare com o que a conta prevê.'],
    ['Em octaedro, os d se dividem em t₂g (3 orbitais, mais baixos) e e_g (2, mais altos).', 'EECC = −0,4 por elétron em t₂g e +0,6 por elétron em e_g (em Δo).', 'Com o ligante de campo forte, os 6 elétrons do Co(III) cabem todos em t₂g.'],
  ];

  // ================= 1. pH em que 99% do Al é complexo =================
  const pHs = Array.from({ length: 101 }, (_, k) => k * 0.1);
  const fr = pHs.map((p) => b.fracaoEmPh(p));
  const fx1 = (p: number) => escala(p, 0, 10, E, W - D);
  const fy1 = (f: number) => escala(f, 0, 1, H - B, T);
  let ph1 = $state(3);
  const f1 = $derived(b.fracaoEmPh(ph1));
  const ok1 = $derived(b.phOk);

  // ================= 2. volume do salto na SUA curva =================
  const vMax2 = $derived(Math.max(14, ...b.pontos.map((p) => p.v)) + 0.5);
  let v2 = $state(5);
  const ok2 = $derived(b.saltoOk && Math.abs(v2 - b.vEq) <= 0.4);
  const fx2 = (v: number) => escala(v, 0, vMax2, E, W - D);
  const fy2 = (p: number) => escala(p, 0, 12, H - B, T);

  // ================= 3. rendimento =================
  let r3 = $state(50);
  const ok3 = $derived(b.rendimentoPct !== null && Math.abs(r3 - b.rendimentoPct) <= 1.5);
  const fx3 = (r: number) => escala(r, 0, 100, E, W - D);

  // ================= 4. d⁰ × d⁶ =================
  let t2g = $state(3); // dos 6 elétrons d do Co(III): quantos em t₂g
  const e4 = $derived(6 - t2g);
  const eecc4 = $derived(-0.4 * t2g + 0.6 * e4);
  const ok4 = $derived(b.respostaComp === 'Co');
  const co = COMPARACAO.find((x) => x.id === 'Co')!;
  void ocupacaoOctaedrica; void eecc;
  const chips = $derived(Array.from({ length: 6 }, (_, k) => ({ k, em: k < t2g ? 't2g' : 'eg' })));

  const t = $derived(b.teoricoReal);
  const feitas = $derived([ok1, ok2, ok3, ok4].filter(Boolean).length);
</script>

<p class="legenda" aria-live="polite">{feitas} de 4 resolvidas. Arraste os marcadores (ou use as setas do teclado depois de focar neles).</p>

<ol class="perguntas">
  <!-- 1 -->
  <li class:certa={ok1}>
    <p><strong>Quando o complexo se forma?</strong> Arraste o marcador de pH até a curva atingir 99% do Al como [Al(acac)₃].</p>
    <svg viewBox={`0 0 ${W} ${H}`} role="group" aria-label="Gráfico: fração de Al como complexo em função do pH, com um marcador de pH">
      <line class="eixo" x1={E} y1={H - B} x2={W - D} y2={H - B} /><line class="eixo" x1={E} y1={T} x2={E} y2={H - B} />
      <text class="marca" x={(W + E) / 2} y={H - 6} text-anchor="middle">pH</text>
      <text class="marca" x={6} y={T + 8}>fração</text>
      {#each [0, 2, 4, 6, 8, 10] as p}<text class="marca" x={fx1(p)} y={H - B + 13} text-anchor="middle">{p}</text>{/each}
      <line class="guia" x1={E} y1={fy1(0.99)} x2={W - D} y2={fy1(0.99)} /><text class="marca" x={W - D - 2} y={fy1(0.99) - 3} text-anchor="end">99%</text>
      <path class="espectro" d={caminho(pHs, fr, fx1, fy1)} />
      <line class="vertical" x1={fx1(ph1)} y1={H - B} x2={fx1(ph1)} y2={fy1(f1)} />
      <circle class="ponto-reta" cx={fx1(ph1)} cy={fy1(f1)} r="4" />
      <circle
        class="alca" cx={fx1(ph1)} cy={H - B} r="9" tabindex="0" role="slider"
        aria-label={`Marcador de pH: ${fmt(ph1, 1)}, fração de complexo ${fmt(f1 * 100, 0)}%`} aria-valuenow={ph1} aria-valuemin={0} aria-valuemax={10}
        onpointerdown={(e) => arrastar(e, (x) => (ph1 = lim(Math.round(inversa(x, 0, 10, E, W - D) * 10) / 10, 0, 10)), () => b.marcarPh(ph1))}
        onkeydown={(e) => setas(e, 0.1, (d) => { ph1 = lim(Math.round((ph1 + d) * 10) / 10, 0, 10); b.marcarPh(ph1); })}
      />
    </svg>
    <p class="mono">pH {fmt(ph1, 1)} → {fmt(f1 * 100, 1)}% do Al como complexo</p>
    {#if ok1}<p class="certo" role="status">Certo: perto de pH {fmt(PH_99, 1)} (modelo didático, constantes provisórias). Abaixo disso o Hacac quase não solta H⁺; acima, a amônia mantém o acac⁻ disponível.</p>{/if}
    {@render dica(0)}
  </li>

  <!-- 2 -->
  <li class:certa={ok2}>
    <p><strong>Onde está o salto?</strong> Arraste o marcador até o volume de amônia em que o pH da SUA curva dispara.</p>
    {#if b.pontos.length < 6}
      <p class="legenda">Meça a curva na bancada primeiro (pHmetro calibrado e eletrodo na solução, gotejando a amônia).</p>
    {:else}
      <svg viewBox={`0 0 ${W} ${H}`} role="group" aria-label="Gráfico: pH lido pelo pHmetro em função do volume de amônia, com um marcador de volume">
        <line class="eixo" x1={E} y1={H - B} x2={W - D} y2={H - B} /><line class="eixo" x1={E} y1={T} x2={E} y2={H - B} />
        <text class="marca" x={(W + E) / 2} y={H - 6} text-anchor="middle">V de NH₃ (mL)</text>
        <text class="marca" x={6} y={T + 8}>pH</text>
        {#each [0, 4, 8, 12] as v}<text class="marca" x={fx2(v)} y={H - B + 13} text-anchor="middle">{v}</text>{/each}
        {#each [0, 4, 8, 12] as p}<text class="marca" x={E - 4} y={fy2(p) + 3} text-anchor="end">{p}</text>{/each}
        <path class="espectro" d={caminho(b.pontos.map((p) => p.v), b.pontos.map((p) => p.pH), fx2, fy2)} />
        {#each b.pontos as p}<circle class="ponto" cx={fx2(p.v)} cy={fy2(p.pH)} r="2" />{/each}
        <line class="vertical" x1={fx2(v2)} y1={H - B} x2={fx2(v2)} y2={T} />
        <circle
          class="alca" cx={fx2(v2)} cy={H - B} r="9" tabindex="0" role="slider"
          aria-label={`Marcador de volume: ${fmt(v2, 2)} mL`} aria-valuenow={v2} aria-valuemin={0} aria-valuemax={vMax2}
          onpointerdown={(e) => arrastar(e, (x) => (v2 = lim(Math.round(inversa(x, 0, vMax2, E, W - D) * 20) / 20, 0, vMax2)))}
          onkeydown={(e) => setas(e, 0.05, (d) => (v2 = lim(Math.round((v2 + d) * 100) / 100, 0, vMax2)))}
        />
      </svg>
      <p class="mono">3 × n(Al) ÷ c(NH₃) = 3 × {fmt(t.nAl * 1000, 2)} mmol ÷ {fmt(C_NH3, 1)} mol/L = {fmt(b.vEq, 2)} mL · seu marcador: {fmt(v2, 2)} mL</p>
      {#if ok2}<p class="certo" role="status">Certo: o salto fica perto de {fmt(b.vEq, 1)} mL, onde a base já consumiu os 3 H⁺ por Al. Medido: {fmt(b.saltoMedido ?? 0, 2)} mL.</p>
      {:else if !b.saltoOk}<p class="legenda">Antes, use "Analisar a curva anotada" no pHmetro 3D.</p>{/if}
    {/if}
    {@render dica(1)}
  </li>

  <!-- 3 -->
  <li class:certa={ok3}>
    <p><strong>Seu rendimento.</strong> Arraste a barra até a % de rendimento que a SUA conta dá.</p>
    {#if b.rendimentoPct === null}
      <p class="legenda">Pese o produto seco na bancada primeiro.</p>
    {:else}
      <svg viewBox={`0 0 ${W} 90`} role="group" aria-label="Barra de rendimento de 0 a 100%">
        <rect class="trilho" x={E} y="30" width={W - E - D} height="22" rx="6" />
        <rect class="luz" x={E} y="30" width={fx3(r3) - E} height="22" rx="6" />
        <text class="marca" x={E} y="22">0%</text><text class="marca" x={W - D} y="22" text-anchor="end">100%</text>
        <circle
          class="alca" cx={fx3(r3)} cy="41" r="11" tabindex="0" role="slider"
          aria-label={`Rendimento: ${fmt(r3, 1)}%`} aria-valuenow={r3} aria-valuemin={0} aria-valuemax={100}
          onpointerdown={(e) => arrastar(e, (x) => (r3 = lim(Math.round(inversa(x, 0, 100, E, W - D) * 2) / 2, 0, 100)))}
          onkeydown={(e) => setas(e, 0.5, (d) => (r3 = lim(r3 + d, 0, 100)))}
        />
        <text class="marca" x={E} y="78">{fmt(b.massaProduto ?? 0, 3)} g ÷ {fmt(t.teorico_g, 3)} g × 100 = {fmt(r3, 1)}%</text>
      </svg>
      <p class="mono">n(Al) = {fmt(t.nAl * 1000, 2)} mmol · n(Hacac)/3 = {fmt((t.nHacac / 3) * 1000, 2)} mmol → limitante: {t.limitante} → teórico = {fmt(t.nProduto * 1000, 2)} mmol × {fmt(MM.AlAcac3, 2)} g/mol = {fmt(t.teorico_g, 3)} g</p>
      {#if ok3}
        <p class="certo" role="status">Certo: {fmt(b.rendimentoPct, 1)}%.
          {#if b.erros.length}Erros de bancada neste experimento: {b.erros.join(', ')}; cada um tira uma fatia do produto.{:else}Sem erros de bancada, o modelo didático dá ≈ {fmt(SIM.rendimento_didatico * 100, 0)}%.{/if}</p>
      {/if}
    {/if}
    {@render dica(2)}
  </li>

  <!-- 4 -->
  <li class:certa={ok4}>
    <p><strong>d⁰ × d⁶.</strong> O Co(III) tem 6 elétrons d. Arraste o marcador para distribuir os 6 entre t₂g e e_g e veja a energia de estabilização (EECC). Qual é a ocupação do [Co(acac)₃]?</p>
    <svg viewBox={`0 0 ${W} 150`} role="group" aria-label="Diagrama de orbitais d do Co(III): 6 elétrons entre t₂g e e_g, com um marcador">
      <!-- Al(III) d⁰ -->
      <text class="marca" x="10" y="14">[Al(acac)₃] d⁰: EECC = 0</text>
      {#each [0, 1] as i}<rect class="orb" x={40 + i * 26} y="24" width="22" height="7" />{/each}
      {#each [0, 1, 2] as i}<rect class="orb" x={27 + i * 26} y="52" width="22" height="7" />{/each}
      <rect class="cor-al" x="140" y="30" width="26" height="26" rx="4" /><text class="marca" x="172" y="47">branco (sem d–d)</text>
      <!-- Co(III) d⁶ -->
      <text class="marca" x="10" y="82">[Co(acac)₃] d⁶: EECC = {fmt(eecc4, 1)} Δo</text>
      {#each [0, 1] as i}<rect class="orb" x={40 + i * 26} y="92" width="22" height="7" />{/each}
      {#each [0, 1, 2] as i}<rect class="orb" x={27 + i * 26} y="120" width="22" height="7" />{/each}
      <!-- elétrons: t₂g (6 vagas) recebe os primeiros; o resto vai para e_g (4 vagas) -->
      {#each chips as c}
        {#if c.em === 't2g'}
          <circle class="eletron" cx={27 + (c.k % 3) * 26 + (c.k >= 3 ? 15 : 7)} cy="115" r="3" />
        {:else}
          <circle class="eletron" cx={40 + ((c.k - t2g) % 2) * 26 + (c.k - t2g >= 2 ? 15 : 7)} cy="87" r="3" />
        {/if}
      {/each}
      <rect class="cor-co" x="140" y="98" width="26" height="26" rx="4" /><text class="marca" x="172" y="115">verde (d–d)</text>
      <!-- marcador: nº de elétrons em t₂g -->
      <line class="trilho-l" x1="200" y1="140" x2="300" y2="140" />
      <text class="marca" x="200" y="132">elétrons em t₂g: {t2g}</text>
      {#each [2, 3, 4, 5, 6] as n}<circle class="tic" cx={200 + ((n - 2) / 4) * 100} cy="140" r="2" />{/each}
      <circle
        class="alca" cx={200 + ((t2g - 2) / 4) * 100} cy="140" r="9" tabindex="0" role="slider"
        aria-label={`Elétrons em t₂g: ${t2g} de 6 (EECC ${fmt(eecc4, 1)} Δo)`} aria-valuenow={t2g} aria-valuemin={2} aria-valuemax={6}
        onpointerdown={(e) => arrastar(e, (x) => (t2g = lim(Math.round(((x - 200) / 100) * 4) + 2, 2, 6)), () => { if (t2g === 6) b.responder('Co'); })}
        onkeydown={(e) => setas(e, 1, (d) => { t2g = lim(t2g + d, 2, 6); if (t2g === 6) b.responder('Co'); })}
      />
    </svg>
    <p class="mono">t₂g^{t2g} e_g^{e4} → EECC = −0,4 × {t2g} + 0,6 × {e4} = {fmt(eecc4, 1)} Δo</p>
    {#if ok4}<p class="certo" role="status">Certo: t₂g⁶, EECC = {fmt(co.eecc_Do, 1)} Δo, diamagnético; a banda d–d absorve no visível (cor). O Al(III) d⁰ não tem nada a estabilizar nem transição d–d: incolor.</p>{/if}
    {@render dica(3)}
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
    stroke-width: 1;
  }
  .espectro {
    fill: none;
    stroke: var(--destaque);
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
  .orb {
    fill: var(--texto-secundario);
  }
  .eletron {
    fill: var(--destaque);
  }
  .cor-al {
    fill: #f4f4ee;
    stroke: var(--texto-secundario);
  }
  .cor-co {
    fill: #2f6b3f;
    stroke: var(--texto-secundario);
  }
  .trilho-l {
    stroke: var(--borda);
    stroke-width: 4;
    stroke-linecap: round;
  }
  .tic {
    fill: var(--texto-secundario);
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

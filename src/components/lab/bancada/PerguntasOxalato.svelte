<script lang="ts">
  // ============================================================
  // PerguntasOxalato.svelte — as 3 perguntas do fim da bancada do oxalato, como AÇÕES.
  // Sem caixa de texto nem alternativa: o aluno arrasta marcadores sobre gráficos
  // feitos com os dados DELE (curva E × V da amostra, reta V × massa do padrão,
  // pesagens da estufa). Cada pergunta confere o resultado e tem dicas em passos.
  // Teclado: os marcadores são "sliders" (setas).
  // ============================================================
  import { cicloMassaConstante } from '../../../lab/modelos/formula-hidratacao';
  import { curva as curvaEV } from '../../../lab/modelos/permanganometria';
  import { MM } from '../../../lab/modelos/oxalato-sintese';
  import { SIM, type BancadaOxalato } from '../../../lab/motor/oxalato.svelte';

  let { b }: { b: BancadaOxalato } = $props();
  const fmt = (x: number, c: number) => x.toFixed(c).replace('.', ',').replace('-', '−');
  const W = 320, H = 190, E = 44, Dr = 12, T = 12, B = 34;
  const esc = (v: number, a: number, z: number, p: number, q: number) => p + ((v - a) / (z - a)) * (q - p);
  const inv = (px: number, a: number, z: number, p: number, q: number) => a + ((px - p) / (q - p)) * (z - a);
  const lim = (v: number, a: number, z: number) => Math.min(z, Math.max(a, v));
  function arrastar(e: PointerEvent, mover: (x: number, y: number) => void) {
    const svg = (e.currentTarget as Element).closest('svg') as SVGSVGElement;
    const pt = (ev: PointerEvent) => { const r = svg.getBoundingClientRect(); mover(((ev.clientX - r.left) / r.width) * W, ((ev.clientY - r.top) / r.height) * H); };
    (e.currentTarget as Element).setPointerCapture(e.pointerId);
    pt(e);
    const mv = (ev: PointerEvent) => pt(ev);
    const up = () => { window.removeEventListener('pointermove', mv); window.removeEventListener('pointerup', up); };
    window.addEventListener('pointermove', mv);
    window.addEventListener('pointerup', up);
  }
  const setas = (e: KeyboardEvent, passo: number, f: (d: number) => void) => {
    if (e.key === 'ArrowRight' || e.key === 'ArrowUp') f(passo);
    else if (e.key === 'ArrowLeft' || e.key === 'ArrowDown') f(-passo);
    else return;
    e.preventDefault();
  };

  let dicas = $state([0, 0, 0]);
  const DICAS: string[][] = [
    ['A curva sobe devagar, dispara e depois fica quase plana.', 'O ponto final é onde o potencial mais muda com o volume (a parte mais íngreme).', 'Esse volume é o que você leu na bureta no ponto rosa: 5 C₂O₄²⁻ para cada 2 MnO₄⁻.'],
    ['A reta passa perto da origem: sem oxalato, sem volume gasto.', 'Arraste as duas alças até a linha passar no meio dos seus pontos.', 'Inclinação = V/m (mL por g); c = 400 / (M·inclinação), com M = 134,0 g/mol do Na₂C₂O₄.'],
    ['A cada ciclo a massa cai menos, até quase não mudar.', 'Massa constante: duas pesagens seguidas que diferem menos que 0,5 mg.', 'Arraste o marcador até o primeiro ciclo em que isso acontece.'],
  ];

  // ================= 1. ponto final na curva E × V da amostra =================
  const am = $derived(b.amostras.length ? b.amostras[b.amostras.length - 1] : null);
  const par1 = $derived.by(() => {
    if (!am || b.cKMnO4 === null) return null;
    const c = b.cKMnO4;
    return { nOxalato_mol: (2.5 * c * am.volume_mL) / 1000, volumeInicial_mL: 38, cKMnO4: c, h: (2 * 8 * 2) / 38 };
  });
  const vMax1 = $derived(am ? Math.ceil(am.volume_mL * 1.5) : 40);
  const pts1 = $derived(par1 ? curvaEV(par1, vMax1, 160) : []);
  const eMin1 = 0.3, eMax1 = 1.6;
  let v1 = $state(5);
  const ok1 = $derived(!!am && Math.abs(v1 - am.volume_mL) <= 0.04 * am.volume_mL + 0.3);
  const fx1 = (v: number) => esc(v, 0, vMax1, E, W - Dr);
  const fy1 = (e: number) => esc(Math.min(eMax1, Math.max(eMin1, e)), eMin1, eMax1, H - B, T);

  // ================= 2. reta V × massa do padrão =================
  const mMax2 = $derived(Math.max(0.2, ...b.padroes.map((p) => p.massa_g)) * 1.15);
  const vMax2 = $derived(Math.max(30, ...b.padroes.map((p) => p.volume_mL)) * 1.15);
  let alca = $state([{ m: 0.02, v: 3 }, { m: 0.18, v: 25 }]);
  const incl2 = $derived((alca[1].v - alca[0].v) / (alca[1].m - alca[0].m)); // mL/g
  const inter2 = $derived(alca[0].v - incl2 * alca[0].m);
  const regr = $derived(b.padronizadoPorReta?.reta ?? null);
  const ok2 = $derived(!!regr && Math.abs(incl2 - regr.inclinacao) <= 0.05 * regr.inclinacao && Math.abs(inter2) <= 0.06 * vMax2);
  const c2 = $derived(400 / (MM.oxalatoDeSodio * incl2));
  const fx2 = (m: number) => esc(m, 0, mMax2, E, W - Dr);
  const fy2 = (v: number) => esc(v, 0, vMax2, H - B, T);

  // ================= 3. massa constante =================
  const n3 = $derived(b.pesagens.length);
  const alvo3 = $derived(n3 >= 2 ? cicloMassaConstante(b.pesagens, SIM.tolerancia_massa_constante_g) : -1);
  let k3 = $state(1);
  const ok3 = $derived(alvo3 >= 1 && k3 === alvo3);
  const mMin3 = $derived(n3 ? Math.min(...b.pesagens) : 0);
  const mMax3 = $derived(n3 ? Math.max(...b.pesagens) : 1);
  const fx3 = (k: number) => esc(k, 0, Math.max(n3 - 1, 1), E, W - Dr);
  const fy3 = (m: number) => esc(m, mMin3 - 0.02, mMax3 + 0.02, H - B, T);

  const feitas = $derived([ok1, ok2, ok3].filter(Boolean).length);
</script>

<p class="legenda" aria-live="polite">{feitas} de 3 resolvidas. Arraste os marcadores (ou use as setas depois de focar neles).</p>

<ol class="perguntas">
  <li class:certa={ok1}>
    <p><strong>Onde o potencial dispara?</strong> Esta é a curva E × V da sua titulação do produto (potencial de equilíbrio). Arraste o marcador até o ponto final.</p>
    {#if !am || !par1}
      <p class="legenda">Padronize o KMnO₄ e titule o produto na bancada primeiro.</p>
    {:else}
      <svg viewBox={`0 0 ${W} ${H}`} role="group" aria-label="Curva do potencial em função do volume de KMnO4 e um marcador de volume">
        <line class="eixo" x1={E} y1={H - B} x2={W - Dr} y2={H - B} /><line class="eixo" x1={E} y1={T} x2={E} y2={H - B} />
        <text class="marca" x={(W + E) / 2} y={H - 6} text-anchor="middle">V (KMnO₄) / mL</text>
        <text class="marca" x={4} y={T + 8}>E / V</text>
        <path class="reta" d={pts1.map((p, k) => `${k ? 'L' : 'M'}${fx1(p.v).toFixed(1)},${fy1(p.E).toFixed(1)}`).join(' ')} />
        <line class="vertical" x1={fx1(v1)} y1={H - B} x2={fx1(v1)} y2={T + 4} />
        <circle class="alca" cx={fx1(v1)} cy={H - B} r="9" tabindex="0" role="slider" aria-label={`Volume do ponto final: ${fmt(v1, 1)} mL`} aria-valuenow={v1} aria-valuemin={0} aria-valuemax={vMax1}
          onpointerdown={(e) => arrastar(e, (x) => (v1 = lim(Math.round(inv(x, 0, vMax1, E, W - Dr) * 10) / 10, 0, vMax1)))} onkeydown={(e) => setas(e, 0.5, (d) => (v1 = lim(v1 + d, 0, vMax1)))} />
      </svg>
      <p class="mono">V = {fmt(v1, 1)} mL</p>
      {#if ok1}<p class="certo" role="status">Certo: o salto fica em ≈ {fmt(am.volume_mL, 2)} mL, o que você leu. Aí n(C₂O₄²⁻) = 2,5 · c · V = {fmt(1000 * 2.5 * (b.cKMnO4 ?? 0) * am.volume_mL / 1000, 3)} mmol. Antes, o potencial é do par do oxalato; depois, do par MnO₄⁻/Mn²⁺.</p>{/if}
    {/if}
    {@render dica(0)}
  </li>

  <li class:certa={ok2}>
    <p><strong>Ajuste a reta da padronização.</strong> Arraste as duas alças até a linha passar pelos seus pontos (volume gasto × massa de Na₂C₂O₄). Qual é a concentração do KMnO₄?</p>
    {#if !regr}
      <p class="legenda">Titule o padrão com ao menos 3 massas diferentes primeiro.</p>
    {:else}
      <svg viewBox={`0 0 ${W} ${H}`} role="group" aria-label="Gráfico: volume gasto por massa de oxalato de sódio, com uma reta de duas alças">
        <line class="eixo" x1={E} y1={H - B} x2={W - Dr} y2={H - B} /><line class="eixo" x1={E} y1={T} x2={E} y2={H - B} />
        <text class="marca" x={(W + E) / 2} y={H - 6} text-anchor="middle">massa de Na₂C₂O₄ / g</text>
        <text class="marca" x={4} y={T + 8}>V / mL</text>
        {#each b.padroes as p}<circle class="ponto" cx={fx2(p.massa_g)} cy={fy2(p.volume_mL)} r="4" />{/each}
        <line class="reta-aluno" x1={fx2(0)} y1={fy2(inter2)} x2={fx2(mMax2)} y2={fy2(inter2 + incl2 * mMax2)} />
        {#each alca as h, k}
          <circle class="alca" cx={fx2(h.m)} cy={fy2(h.v)} r="9" tabindex="0" role="slider" aria-label={`Alça ${k + 1}: m ${fmt(h.m, 3)} g, V ${fmt(h.v, 1)} mL (setas mudam V)`} aria-valuenow={h.v} aria-valuemin={0} aria-valuemax={vMax2}
            onpointerdown={(e) => arrastar(e, (x, y) => { alca[k] = { m: lim(inv(x, 0, mMax2, E, W - Dr), 0.001, mMax2), v: lim(inv(y, 0, vMax2, H - B, T), 0, vMax2) }; })}
            onkeydown={(e) => setas(e, 0.2, (d) => (alca[k].v = lim(alca[k].v + d, 0, vMax2)))} />
        {/each}
      </svg>
      <p class="mono">inclinação {fmt(incl2, 1)} mL/g · c = {fmt(c2, 4)} mol/L</p>
      {#if ok2}<p class="certo" role="status">Certo: a regressão dá {fmt(regr.inclinacao, 1)} mL/g, isto é, c = {fmt(400 / (MM.oxalatoDeSodio * regr.inclinacao), 4)} mol/L (R² = {fmt(regr.r2, 4)}). Várias massas diluem o erro de uma única pesagem.</p>{/if}
    {/if}
    {@render dica(1)}
  </li>

  <li class:certa={ok3}>
    <p><strong>Quando a massa ficou constante?</strong> Estas são as suas pesagens depois de cada ciclo na estufa. Arraste o marcador até o primeiro ciclo em que a massa deixou de mudar.</p>
    {#if n3 < 3 || alvo3 < 1}
      <p class="legenda">Faça os ciclos da estufa até a massa ficar constante primeiro.</p>
    {:else}
      <svg viewBox={`0 0 ${W} ${H}`} role="group" aria-label="Massa do pesa-filtro depois de cada ciclo na estufa, com um marcador de ciclo">
        <line class="eixo" x1={E} y1={H - B} x2={W - Dr} y2={H - B} /><line class="eixo" x1={E} y1={T} x2={E} y2={H - B} />
        <text class="marca" x={(W + E) / 2} y={H - 6} text-anchor="middle">ciclo na estufa (0 = antes)</text>
        <text class="marca" x={4} y={T + 8}>m / g</text>
        <path class="reta" d={b.pesagens.map((m, k) => `${k ? 'L' : 'M'}${fx3(k).toFixed(1)},${fy3(m).toFixed(1)}`).join(' ')} />
        {#each b.pesagens as m, k}<circle class="ponto" cx={fx3(k)} cy={fy3(m)} r="3.5" /><text class="marca" x={fx3(k)} y={H - B + 12} text-anchor="middle">{k}</text>{/each}
        <line class="vertical" x1={fx3(k3)} y1={H - B} x2={fx3(k3)} y2={fy3(b.pesagens[k3] ?? b.pesagens[0])} />
        <circle class="alca" cx={fx3(k3)} cy={H - B} r="9" tabindex="0" role="slider" aria-label={`Ciclo ${k3}: ${fmt(b.pesagens[k3] ?? 0, 4)} g`} aria-valuenow={k3} aria-valuemin={1} aria-valuemax={n3 - 1}
          onpointerdown={(e) => arrastar(e, (x) => (k3 = lim(Math.round(inv(x, 0, Math.max(n3 - 1, 1), E, W - Dr)), 1, n3 - 1)))} onkeydown={(e) => setas(e, 1, (d) => (k3 = lim(k3 + d, 1, n3 - 1)))} />
      </svg>
      <p class="mono">ciclo {k3}: {fmt(b.pesagens[k3] ?? 0, 4)} g · variação desde o anterior: {fmt(Math.abs((b.pesagens[k3] ?? 0) - (b.pesagens[k3 - 1] ?? 0)) * 1000, 2)} mg</p>
      {#if ok3 && b.fAguaMedida !== null}<p class="certo" role="status">Certo: a partir do ciclo {alvo3} a variação cabe em 0,5 mg. Água = (m₀ − m_final)/m₀ = {fmt(100 * b.fAguaMedida, 1)}% da massa.</p>{/if}
    {/if}
    {@render dica(2)}
  </li>
</ol>

{#snippet dica(k: number)}
  <div class="dicas">
    {#each DICAS[k].slice(0, dicas[k]) as d, i}<p class="legenda">Dica {i + 1}: {d}</p>{/each}
    {#if dicas[k] < DICAS[k].length}<button type="button" class="mini" onclick={() => dicas[k]++}>{dicas[k] ? 'Mais uma dica' : 'Dica'}</button>{/if}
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
  .vertical { stroke: var(--texto); stroke-dasharray: 3 3; }
  .alca { fill: var(--destaque); stroke: var(--superficie); stroke-width: 3; cursor: grab; }
  .alca:focus-visible { outline: none; stroke: var(--texto); }
  .certo { color: var(--destaque-texto); }
  .dicas { display: grid; gap: var(--espaco-1); justify-items: start; }
  .mini { min-height: var(--altura-toque); padding: 0 var(--espaco-3); border: var(--borda-fina) solid var(--borda); border-radius: var(--raio-pilula); background: var(--superficie); color: var(--texto); font: inherit; font-size: var(--tamanho-rotulo); cursor: pointer; }
</style>

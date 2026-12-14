<script lang="ts">
  // ============================================================
  // LupaOxalato.svelte — "lupa molecular" da bancada do oxalato, DIRIGIDA PELO MODELO.
  //  • modo 'titulacao' (presa ao Erlenmeyer): 10 C2O4²⁻ no começo; cada 5 C2O4²⁻
  //    gastam 2 MnO4⁻ e dão 10 CO2 e 2 Mn²⁺ (5 : 2). Os números desenhados seguem o
  //    consumo do modelo; depois do ponto de equivalência sobra MnO4⁻ (rosa).
  //  • modo 'complexo' (presa ao funil): [Al(C2O4)3]³⁻, octaedro com três oxalatos
  //    bidentados em hélice; Δ e Λ são imagens de espelho (sal racêmico).
  // Quantidade reduzida: o aviso de escala vem da constante de Avogadro (SI 2019).
  // ============================================================
  interface Props {
    modo: 'titulacao' | 'complexo';
    /** fração do oxalato já consumido (0–1) */
    consumo?: number;
    /** excesso de MnO4⁻ depois do equivalente (0–1; 1 ≈ 0,4 mL) */
    excesso?: number;
    /** mol de oxalato no Erlenmeyer (para o aviso de escala) */
    nOxMol?: number;
    quente?: boolean;
  }
  let { modo, consumo = 0, excesso = 0, nOxMol = 0, quente = true }: Props = $props();

  const NA = 6.02214076e23; // mol⁻¹, valor exato (SI 2019)
  const exp10 = (x: number) => {
    if (x <= 0) return '0';
    const e = Math.floor(Math.log10(x));
    return `${(x / 10 ** e).toFixed(1).replace('.', ',')} × 10^${e}`;
  };
  const N_OX = 10;
  const gastos = $derived(Math.round(N_OX * Math.min(1, Math.max(0, consumo))));
  const mn2 = $derived(Math.round((2 * gastos) / 5)); // 2 Mn²⁺ para cada 5 oxalatos
  const mno4 = $derived(excesso > 0 ? Math.max(1, Math.round(4 * Math.min(1, excesso))) : 0);
  const pos = Array.from({ length: 24 }, (_, k) => ({ x: 52 + ((k * 61) % 190), y: 36 + ((k * 47) % 120) }));
  const co2 = $derived(gastos); // 10 CO2 por 10 oxalatos

  let enantiomero = $state<'Δ' | 'Λ'>('Δ');
  // octaedro visto pelo eixo C3: 3 O de cima (r maior) e 3 de baixo; cada oxalato liga um de cima a um de baixo vizinho
  const ang = (g: number) => (g * Math.PI) / 180;
  const R = 62, cx = 150, cy = 100;
  const topo = [90, 210, 330].map((g) => ({ x: cx + R * Math.cos(ang(g)), y: cy - R * Math.sin(ang(g)) }));
  const base = [30, 150, 270].map((g) => ({ x: cx + R * 0.7 * Math.cos(ang(g)), y: cy - R * 0.7 * Math.sin(ang(g)) }));
  const lig = $derived([0, 1, 2].map((i) => ({ a: topo[i], b: base[enantiomero === 'Δ' ? i : (i + 2) % 3] })));
</script>

{#if modo === 'titulacao'}
  <figure class="lupa">
    <svg viewBox="0 0 300 190" role="img" aria-label={`Lupa molecular: ${N_OX - gastos} de ${N_OX} oxalatos ainda sem reagir, ${gastos} CO2 e ${mn2} íons Mn2+ formados${mno4 ? `, ${mno4} permanganatos em excesso (rosa)` : ''}.`}>
      <rect class="vaso" x="40" y="14" width="220" height="150" rx="8" style={`fill: ${mno4 ? '#f3d4e8' : '#e9f0f5'}`} />
      {#each pos.slice(0, N_OX) as m, k}
        {#if k >= gastos}<g class="ox"><circle cx={m.x} cy={m.y} r="7" /><text x={m.x} y={m.y + 3} text-anchor="middle">C₂O₄</text></g>{/if}
      {/each}
      {#each pos.slice(10, 10 + mn2) as m}<g class="mn2"><circle cx={m.x} cy={m.y} r="5" /><text x={m.x} y={m.y + 3} text-anchor="middle">Mn²⁺</text></g>{/each}
      {#each pos.slice(14, 14 + mno4) as m}<g class="mno4"><circle cx={m.x} cy={m.y} r="8" /><text x={m.x} y={m.y + 3} text-anchor="middle">MnO₄⁻</text></g>{/each}
      {#each pos.slice(0, co2) as m, k}<circle class="co2" cx={m.x + 14} cy={24 + (k % 3) * 8} r="2.6" />{/each}
      <text class="cap" x="150" y="182" text-anchor="middle">{quente ? 'a ≈ 60 °C, com Mn²⁺ catalisando' : 'frio: reação muito lenta'}</text>
    </svg>
    <figcaption class="legenda">
      5 C₂O₄²⁻ + 2 MnO₄⁻ + 16 H⁺ → 10 CO₂ + 2 Mn²⁺ + 8 H₂O. Aqui: {gastos} de {N_OX} oxalatos consumidos, {mn2} Mn²⁺ e {gastos} CO₂ formados{mno4 ? `; sobram ${mno4} MnO₄⁻ (rosa persistente)` : ''}.
      {#if nOxMol > 0}Cada oxalato desenhado representa ≈ {exp10((nOxMol * NA) / N_OX)} íons reais; quantidade reduzida, proporções mantidas.{/if}
    </figcaption>
  </figure>
{:else}
  <figure class="lupa">
    <svg viewBox="0 0 300 200" role="img" aria-label={`[Al(C2O4)3]3-: alumínio central e seis oxigênios em octaedro, três oxalatos bidentados em hélice; isômero ${enantiomero}.`}>
      {#each lig as l}
        <path class="anel" d={`M${l.a.x},${l.a.y} Q${(l.a.x + l.b.x) / 2 + (cx - (l.a.x + l.b.x) / 2) * -0.5},${(l.a.y + l.b.y) / 2 + (cy - (l.a.y + l.b.y) / 2) * -0.5} ${l.b.x},${l.b.y}`} />
        <line class="lig" x1={cx} y1={cy} x2={l.a.x} y2={l.a.y} /><line class="lig" x1={cx} y1={cy} x2={l.b.x} y2={l.b.y} />
      {/each}
      {#each topo as t}<circle class="o" cx={t.x} cy={t.y} r="7" />{/each}
      {#each base as t}<circle class="o fundo" cx={t.x} cy={t.y} r="6" />{/each}
      <circle class="al" cx={cx} cy={cy} r="11" /><text class="alt" x={cx} y={cy + 4} text-anchor="middle">Al</text>
      <text class="cap" x="150" y="192" text-anchor="middle">isômero {enantiomero} (visto pelo eixo C₃)</text>
    </svg>
    <div class="linha">
      <button type="button" class="mini" aria-pressed={enantiomero === 'Δ'} onclick={() => (enantiomero = 'Δ')}>Δ</button>
      <button type="button" class="mini" aria-pressed={enantiomero === 'Λ'} onclick={() => (enantiomero = 'Λ')}>Λ</button>
    </div>
    <figcaption class="legenda">[Al(C₂O₄)₃]³⁻: Al(III) octaédrico, cada oxalato prende por dois O (anel de 5 membros). Δ e Λ são imagens de espelho; o sal sai como mistura dos dois.</figcaption>
  </figure>
{/if}

<style>
  .lupa { margin: 0; display: grid; gap: var(--espaco-1); }
  svg { width: 100%; height: auto; }
  .vaso { stroke: var(--texto-secundario); stroke-width: 2; opacity: 0.9; }
  .ox circle { fill: var(--superficie); stroke: var(--texto); stroke-width: 1; }
  .ox text, .mn2 text, .mno4 text { font-size: 5.5px; fill: var(--texto); font-family: var(--fonte-mono); }
  .mn2 circle { fill: var(--superficie); stroke: var(--redox); stroke-width: 1.5; }
  .mno4 circle { fill: #8a1f8c; stroke: var(--texto); stroke-width: 1; }
  .mno4 text { fill: #fff; }
  .co2 { fill: var(--texto-secundario); opacity: 0.7; }
  .cap { font-size: 9px; fill: var(--texto-secundario); font-family: var(--fonte-mono); }
  .lig { stroke: var(--texto-secundario); stroke-width: 1.5; }
  .anel { fill: none; stroke: var(--destaque); stroke-width: 2.5; }
  .o { fill: var(--erro); stroke: var(--superficie); stroke-width: 2; }
  .o.fundo { opacity: 0.65; }
  .al { fill: var(--redox); stroke: var(--superficie); stroke-width: 2; }
  .alt { font-size: 9px; fill: #fff; font-weight: 700; }
  .linha { display: flex; gap: var(--espaco-1); }
  .mini { min-height: var(--altura-toque); min-width: var(--altura-toque); border: var(--borda-fina) solid var(--borda); border-radius: var(--raio-pilula); background: var(--superficie); color: var(--texto); font: inherit; cursor: pointer; }
  .mini[aria-pressed='true'] { outline: var(--contorno-foco) solid var(--destaque); }
</style>

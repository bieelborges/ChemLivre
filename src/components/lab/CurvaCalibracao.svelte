<script lang="ts">
  // ============================================================
  // CurvaCalibracao.svelte — prévia da curva de calibração do
  // [Co(acac)3] em etanol (595 nm). Usa o modelo src/lab/modelos/espectro.ts
  // e os dados de src/data/co-acac3.json (Barnum 1961). Valores IDEAIS,
  // sem ruído: o ruído do instrumento entra depois, com fonte.
  // ============================================================
  import dados from '../../data/co-acac3.json';
  import { absorbancia, concentracaoPelaCurva, epsilonDeLog, regressaoLinear } from '../../lab/modelos/espectro';

  const b = dados.escolha_bancada;
  const epsilon = epsilonDeLog(b.log_epsilon);

  // Concentrações dos padrões, em mmol/L (o aluno ajusta).
  let padroes = $state([1, 2, 4, 6, 8]);
  let absAmostra = $state(0.6);

  const pontos = $derived(padroes.map((mm) => ({ x: mm / 1000, y: absorbancia(epsilon, b.caminho_cm, mm / 1000) })));
  const reta = $derived(regressaoLinear(pontos));
  const cAmostra = $derived(concentracaoPelaCurva(absAmostra, reta) * 1000); // mmol/L

  // ---------- gráfico (SVG) ----------
  const L = 320;
  const H = 220;
  const m = { e: 44, d: 12, t: 12, b: 36 };
  const cMax = 10; // mmol/L no eixo
  const aMax = 1.4;
  const px = (mm: number) => m.e + (mm / cMax) * (L - m.e - m.d);
  const py = (a: number) => H - m.b - (a / aMax) * (H - m.t - m.b);
  // vírgula decimal, sinal de menos tipográfico e sem "−0,0000" (zero com sinal vindo do arredondamento)
  const fmt = (x: number, casas: number) => {
    const s = (Math.abs(x) < 0.5 * 10 ** -casas ? 0 : x).toFixed(casas);
    return s.replace('.', ',').replace('-', '−');
  };
</script>

<div class="curva">
  <svg viewBox={`0 0 ${L} ${H}`} role="img" aria-label={`Curva de calibração: absorbância contra concentração, ${padroes.length} padrões, inclinação ${fmt(reta.inclinacao, 1)} L por mol, R² ${fmt(reta.r2, 4)}.`}>
    <!-- eixos -->
    <line class="eixo" x1={m.e} y1={H - m.b} x2={L - m.d} y2={H - m.b} />
    <line class="eixo" x1={m.e} y1={m.t} x2={m.e} y2={H - m.b} />
    {#each [0, 2, 4, 6, 8, 10] as t}
      <text class="marca" x={px(t)} y={H - m.b + 16} text-anchor="middle">{t}</text>
    {/each}
    {#each [0, 0.4, 0.8, 1.2] as t}
      <text class="marca" x={m.e - 6} y={py(t) + 4} text-anchor="end">{fmt(t, 1)}</text>
    {/each}
    <text class="titulo-eixo" x={(L + m.e) / 2} y={H - 4} text-anchor="middle">c (mmol/L)</text>
    <text class="titulo-eixo" x="12" y={(H - m.b) / 2} text-anchor="middle" transform={`rotate(-90 12 ${(H - m.b) / 2})`}>A (595 nm)</text>
    <!-- reta de calibração -->
    <line class="reta" x1={px(0)} y1={py(reta.intercepto)} x2={px(cMax)} y2={py(reta.intercepto + (reta.inclinacao * cMax) / 1000)} />
    <!-- padrões -->
    {#each pontos as p}<circle class="ponto" cx={px(p.x * 1000)} cy={py(p.y)} r="4.5" />{/each}
    <!-- amostra -->
    {#if cAmostra >= 0 && cAmostra <= cMax}
      <line class="guia" x1={m.e} y1={py(absAmostra)} x2={px(cAmostra)} y2={py(absAmostra)} />
      <line class="guia" x1={px(cAmostra)} y1={py(absAmostra)} x2={px(cAmostra)} y2={H - m.b} />
      <circle class="amostra" cx={px(cAmostra)} cy={py(absAmostra)} r="5" />
    {/if}
  </svg>

  <div class="controles">
    <fieldset>
      <legend class="rotulo">Padrões (mmol/L)</legend>
      {#each padroes as _, k}
        <label class="mono">
          {k + 1}
          <input type="number" min="0.5" max="10" step="0.5" bind:value={padroes[k]} />
        </label>
      {/each}
    </fieldset>
    <dl class="mono resultado" aria-live="polite">
      <dt>inclinação (ε·b)</dt><dd>{fmt(reta.inclinacao, 1)} L/mol</dd>
      <dt>intercepto</dt><dd>{fmt(reta.intercepto, 4)}</dd>
      <dt>R²</dt><dd>{fmt(reta.r2, 4)}</dd>
    </dl>
    <label class="amostra-campo">
      <span class="rotulo">Absorbância da amostra</span>
      <input type="range" min="0.05" max="1.2" step="0.01" bind:value={absAmostra} aria-label="Absorbância da amostra" />
      <span class="mono">A = {fmt(absAmostra, 2)} → c = {fmt(cAmostra, 2)} mmol/L</span>
    </label>
    <p class="legenda">
      Valores ideais, sem ruído. ε(595 nm, etanol) = 10<sup>2,10</sup> ≈ {Math.round(epsilon)} L mol⁻¹ cm⁻¹ (Barnum, J. Inorg. Nucl.
      Chem. 1961, 21, p. 223); cubeta de {fmt(b.caminho_cm, 0)} cm.
    </p>
  </div>
</div>

<style>
  .curva {
    display: grid;
    gap: var(--espaco-4);
  }
  @media (min-width: 768px) {
    .curva {
      grid-template-columns: minmax(0, 1.2fr) minmax(0, 1fr);
      align-items: start;
    }
  }
  svg {
    width: 100%;
    height: auto;
  }
  .eixo {
    stroke: var(--texto-secundario);
    stroke-width: 1.5;
  }
  .marca,
  .titulo-eixo {
    fill: var(--texto-secundario);
    font-family: var(--fonte-mono);
    font-size: var(--tamanho-legenda);
  }
  .reta {
    stroke: var(--destaque);
    stroke-width: 2;
  }
  .ponto {
    fill: var(--superficie);
    stroke: var(--texto);
    stroke-width: 2;
  }
  .amostra {
    fill: var(--coordenacao);
  }
  .guia {
    stroke: var(--coordenacao);
    stroke-width: 1.5;
    stroke-dasharray: 4 3;
  }
  .controles {
    display: grid;
    gap: var(--espaco-3);
  }
  fieldset {
    border: 0;
    padding: 0;
    margin: 0;
    display: flex;
    flex-wrap: wrap;
    gap: var(--espaco-2);
  }
  fieldset label {
    display: inline-flex;
    align-items: center;
    gap: var(--espaco-1);
  }
  input[type='number'] {
    width: calc(var(--espaco-6) + var(--espaco-3));
    min-height: var(--altura-toque);
    padding: 0 var(--espaco-2);
    border: var(--borda-fina) solid var(--borda);
    border-radius: var(--raio-sm);
    background: var(--superficie);
    color: var(--texto);
    font: inherit;
  }
  .resultado {
    display: grid;
    grid-template-columns: auto 1fr;
    gap: var(--espaco-1) var(--espaco-3);
    margin: 0;
  }
  .resultado dd {
    margin: 0;
    color: var(--texto);
  }
  .amostra-campo {
    display: grid;
    gap: var(--espaco-1);
  }
  .amostra-campo input {
    accent-color: var(--destaque);
    min-height: var(--altura-toque);
  }
</style>

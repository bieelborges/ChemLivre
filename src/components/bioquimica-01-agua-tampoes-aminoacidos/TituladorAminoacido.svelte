<script lang="ts">
  // Cenas 4 e 5: carga líquida de um aminoácido contra o pH (curva), pI e estado de cada grupo.
  import './estilo.css';
  import { aminoacidoPorTres, gruposDoAminoacido, cargaLiquida, pontoIsoeletrico, fracaoProtonada, curvaCarga } from '../../lib/bioquimica-01-agua-tampoes-aminoacidos';
  import { linear, polilinha, fmt } from '../fisico-quimica-01-gases-reais/grafico';
  let { descricao }: { descricao: string } = $props();
  const LISTA = ['Gly', 'Ala', 'Asp', 'Cys', 'Tyr', 'His', 'Lys', 'Arg'];
  let ai = $state(5); let pH = $state(7.4); let palpite = $state<string | null>(null);
  const aa = $derived(aminoacidoPorTres(LISTA[ai]));
  const g = $derived(gruposDoAminoacido(aa));
  const Z = $derived(cargaLiquida(pH, g));
  const pI = $derived(pontoIsoeletrico(g));
  const curva = $derived(curvaCarga(g));
  const W = 320, H = 150, x = linear(0, 14, 34, W - 12), y = linear(2.2, -2.2, 10, H - 24);
  const sinal = (z: number) => (z > 0.1 ? 'positiva' : z < -0.1 ? 'negativa' : 'nula');
  const real = $derived(sinal(cargaLiquida(7.4, g)));
  const passo = (d: number) => (pH = Math.min(14, Math.max(0, Math.round((pH + d) * 10) / 10)));
  function trocar(i: number) { ai = i; palpite = null; pH = 7.4; }
</script>

<section class="bloco bq1" data-area="acidos" aria-label="Titulação de aminoácido">
  <div class="grupo" role="group" aria-label="Aminoácido"><span class="et">Aminoácido</span>{#each LISTA as t, i}<button type="button" class="botao botao-secundario" aria-pressed={ai === i} onclick={() => trocar(i)}>{t}</button>{/each}</div>
  {#if palpite === null}
    <div class="grupo" role="group" aria-label="Prever"><span class="et">Antes de ver: em pH 7,4, a carga líquida de {aa.nome.toLowerCase()} livre é…</span>
      {#each [['positiva', 'positiva'], ['nula', 'nula (≈ 0)'], ['negativa', 'negativa']] as o}<button type="button" class="botao botao-secundario" onclick={() => (palpite = o[0])}>{o[1]}</button>{/each}</div>
  {:else}
    <div class="grupo" role="group" aria-label="pH"><span class="et">pH {fmt(pH, 1)}</span>
      <button type="button" class="botao botao-secundario" onclick={() => passo(-1)} aria-label="Diminuir o pH em 1">−1</button>
      <button type="button" class="botao botao-secundario" onclick={() => passo(-0.5)} aria-label="Diminuir o pH em 0,5">−0,5</button>
      <button type="button" class="botao botao-secundario" onclick={() => passo(0.5)} aria-label="Aumentar o pH em 0,5">+0,5</button>
      <button type="button" class="botao botao-secundario" onclick={() => passo(1)} aria-label="Aumentar o pH em 1">+1</button>
      <button type="button" class="botao botao-secundario" onclick={() => (pH = Math.round(pI * 10) / 10)}>Ir ao pI</button></div>
    <svg viewBox="0 0 {W} {H}" role="img" aria-label={descricao}>
      <line x1="34" y1={y(0)} x2={W - 12} y2={y(0)} class="ref" /><line x1="34" y1="10" x2="34" y2={H - 24} class="eixo" /><line x1="34" y1={H - 24} x2={W - 12} y2={H - 24} class="eixo" />
      {#each [-2, -1, 0, 1, 2] as t}<text x="30" y={y(t) + 3} text-anchor="end" class="rot">{t > 0 ? '+' : ''}{t}</text>{/each}
      {#each [0, 2, 4, 6, 8, 10, 12, 14] as t}<text x={x(t)} y={H - 10} text-anchor="middle" class="rot">{t}</text>{/each}
      <polyline points={polilinha(curva.map((p) => ({ x: p.pH, y: p.Z })), x, y)} class="curva" />
      {#each g as q}<line x1={x(q.pKa)} y1={H - 24} x2={x(q.pKa)} y2={H - 30} class="eixo" />{/each}
      <line x1={x(pI)} y1="10" x2={x(pI)} y2={H - 24} class="ref" /><text x={x(pI) + 3} y="20" class="rot">pI {fmt(pI, 2)}</text>
      <circle cx={x(pH)} cy={y(Z)} r="5" class="ponto" />
    </svg>
    <div class="resultado" role="status" aria-live="polite">
      <strong>{palpite === real ? 'Acertou: ' : 'Em pH 7,4 a carga é '}{palpite === real ? '' : real + '. '}Em pH {fmt(pH, 1)}, carga líquida = {fmt(Z, 2)} ({sinal(Z)}).</strong>
      <span>{#each g as q, k}{k ? ' · ' : ''}{q.rotulo} (pKa {fmt(q.pKa, 2)}): {fmt(q.tipo === 'base' ? fracaoProtonada(pH, q.pKa) * 100 : (1 - fracaoProtonada(pH, q.pKa)) * 100, 0)} % {q.tipo === 'base' ? 'protonado (+)' : 'desprotonado (−)'}{/each}.
      O pI é o pH em que Z = 0; com um só grupo R, é a média dos dois pKa que flanqueiam a espécie neutra.</span>
    </div>
  {/if}
</section>

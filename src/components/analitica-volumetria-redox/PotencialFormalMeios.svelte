<script lang="ts">
  // ============================================================
  // PotencialFormalMeios.svelte — cena 2 do módulo 9: o mesmo par muda de E°′ conforme o ácido.
  // Quatro colunas (meios); em cada uma, o E°′ do Fe³⁺/Fe²⁺ (círculo) e do Ce⁴⁺/Ce³⁺ (quadrado) contra o E° do Fe (linha tracejada).
  // Dados: Skoog et al., 8ª ed., p. 523–524 (Fe), p. 575 e Ap. 5 (Ce). Onde o livro não dá o número, a coluna diz "sem dado".
  // O salto (±0,1 %) vem do modelo exato; é critério nosso. Props: descricao (obrigatório). Sem movimento.
  // ============================================================
  import { MEIOS, potencialEfetivo, temDado, saltoDePotencial, potencialEquivalencia, fmt, type EntradaTitulacao } from '../../lib/analitica-volumetria-redox';
  import { escala, marcas } from '../analitica-calibracao/escala';
  import Passo from '../analitica-estatistica/Passo.svelte';

  interface Props { descricao: string }
  let { descricao }: Props = $props();

  const E0_FE = potencialEfetivo('fe')!;
  const Y0 = 0.2, Y1 = 1.9;
  let i = $state(1);
  let larg = $state(560);
  const W = $derived(Math.max(300, larg));
  const H = 280, ML = 46, MR = 10, MT = 12, MB = 44;
  const Y = $derived(escala(Y0, Y1, H - MB, MT));
  const largCol = $derived((W - ML - MR) / MEIOS.length);
  const cx = (k: number) => ML + largCol * (k + 0.5);
  const ticks = marcas(Y0, Y1, 6);

  const dado = MEIOS.map((m) => ({
    id: m.id, rotulo: m.rotulo,
    fe: potencialEfetivo('fe', 0, m.id), ce: temDado('ce', m.id) ? potencialEfetivo('ce', 0, m.id) : null,
  }));
  const base = (m: string, t: string, c: number): EntradaTitulacao => ({ analito: 'fe', titulante: t, cAnalito: 0.05, vAnalito: 50, cTitulante: c, ph: 0, meio: m });
  const saltos = dado.map((d) => (d.ce !== null ? saltoDePotencial(base(d.id, 'ce', 0.1)) : null));
  const sel = $derived(dado[i]);
  const selSalto = $derived(saltos[i]);
  const saltoMn = $derived(saltoDePotencial(base(sel.id, 'mno4', 0.02)));
  const pe = $derived(sel.ce !== null ? potencialEquivalencia(base(sel.id, 'ce', 0.1)) : null);
  const leitura = $derived(
    `${sel.rotulo}: Fe³⁺/Fe²⁺ E°′ = ${fmt(sel.fe!, 3)} V (E° = ${fmt(E0_FE, 3)} V; desvio ${fmt(sel.fe! - E0_FE, 3)} V). ` +
      (sel.ce !== null ? `Ce⁴⁺/Ce³⁺ E°′ = ${fmt(sel.ce, 2)} V; com Ce⁴⁺ o PE fica em ${fmt(pe!, 3)} V e o salto vai de ${fmt(selSalto!.antes, 2)} a ${fmt(selSalto!.depois, 2)} V. ` : 'O livro não dá o E°′ do Ce⁴⁺ neste meio. ') +
      `Com MnO₄⁻ (E° 1,51 V, pH 0) o salto começa em ${fmt(saltoMn.antes, 2)} V.` +
      (sel.id === 'HCl' ? ' Em HCl o MnO₄⁻ oxida o Cl⁻ lentamente (p. 576): só com cuidados.' : '')
  );
</script>

<section class="fig" data-area="redox" aria-label="Potencial formal por meio ácido">
  <Passo rotulo="Meio em destaque" valor={sel.rotulo} indice={i} total={MEIOS.length} aoMudar={(k) => (i = k)} />
  <div class="quadro" bind:clientWidth={larg}>
    <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} role="img" aria-label={descricao}>
      {#each ticks as t (t)}
        <line x1={ML} x2={W - MR} y1={Y(t)} y2={Y(t)} class="grade" />
        <text x={ML - 6} y={Y(t) + 4} text-anchor="end" class="eixo">{fmt(t, 1)}</text>
      {/each}
      <line x1={ML} x2={W - MR} y1={Y(E0_FE)} y2={Y(E0_FE)} class="e0" />
      <text x={W - MR - 2} y={Y(E0_FE) - 4} text-anchor="end" class="rot">E° do Fe³⁺/Fe²⁺ = {fmt(E0_FE, 3)} V</text>
      {#each dado as d, k (d.id)}
        {#if k === i}<rect x={ML + largCol * k + 2} y={MT} width={largCol - 4} height={H - MB - MT} class="sel" />{/if}
        {#if saltos[k]}
          <line x1={cx(k) + largCol * 0.28} x2={cx(k) + largCol * 0.28} y1={Y(saltos[k]!.antes)} y2={Y(saltos[k]!.depois)} class="salto" />
          <text x={cx(k) + largCol * 0.28} y={Y(saltos[k]!.depois) - 6} text-anchor="middle" class="rot">salto</text>
        {/if}
        <line x1={cx(k)} x2={cx(k)} y1={Y(d.fe!)} y2={Y(E0_FE)} class="desvio" />
        <circle cx={cx(k)} cy={Y(d.fe!)} r="7" class="fe" />
        <text x={cx(k) - 12} y={Y(d.fe!) + 4} text-anchor="end" class="rot">{fmt(d.fe!, 2)}</text>
        {#if d.ce !== null}
          <rect x={cx(k) - 7} y={Y(d.ce) - 7} width="14" height="14" class="ce" />
          <text x={cx(k) - 12} y={Y(d.ce) + 4} text-anchor="end" class="rot">{fmt(d.ce, 2)}</text>
        {:else}
          <text x={cx(k)} y={Y(1.5)} text-anchor="middle" class="rot">Ce⁴⁺: sem dado</text>
        {/if}
        <text x={cx(k)} y={H - MB + 18} text-anchor="middle" class="eixo">{d.rotulo}</text>
      {/each}
      <text x="4" y="11" class="rotulo-eixo">E°′ (V vs EPH)</text>
    </svg>
    <ul class="chave">
      <li><svg width="16" height="16" aria-hidden="true"><circle cx="8" cy="8" r="6" class="fe" /></svg> Fe³⁺/Fe²⁺ (E°′)</li>
      <li><svg width="16" height="16" aria-hidden="true"><rect x="2" y="2" width="12" height="12" class="ce" /></svg> Ce⁴⁺/Ce³⁺ (E°′)</li>
      <li><svg width="30" height="16" aria-hidden="true"><line x1="15" x2="15" y1="1" y2="15" class="salto" /></svg> salto Fe²⁺/Ce⁴⁺ (±0,1 %)</li>
    </ul>
  </div>
  <p class="leitura" aria-live="polite">{leitura}</p>
  <p class="rodape">Fe: p. 523–524 (HCl 0,70; H₂SO₄ 0,68; H₃PO₄ 2 M 0,46; HClO₄ ≈ 0,73). Ce: p. 575 (1,70; 1,61; 1,44). Fe em HClO₄ = 0,732 do Apêndice 5 (a conferir).</p>
</section>

<style>
  .fig { display: grid; grid-template-columns: minmax(0, 1fr); gap: var(--espaco-3); min-width: 0; }
  .quadro { display: grid; gap: var(--espaco-2); min-width: 0; max-width: 46rem; }
  svg { display: block; overflow: visible; max-width: 100%; }
  .grade { stroke: var(--borda); stroke-width: 1; stroke-dasharray: 2 4; }
  .eixo, .rot, .rotulo-eixo { font-size: 12px; fill: var(--texto); }
  .eixo { font-family: var(--fonte-mono); }
  .rotulo-eixo { fill: var(--texto-secundario); }
  .e0 { stroke: var(--texto-secundario); stroke-width: 1.5; stroke-dasharray: 6 4; }
  .sel { fill: var(--area-suave); stroke: var(--area); stroke-width: 1; }
  .desvio { stroke: var(--texto-secundario); stroke-width: 1.5; }
  .fe { fill: var(--area); stroke: var(--texto); stroke-width: 1.5; }
  .ce { fill: var(--superficie); stroke: var(--texto); stroke-width: 2; }
  .salto { stroke: var(--texto); stroke-width: 4; }
  .chave { display: flex; flex-wrap: wrap; gap: var(--espaco-3); margin: 0; padding: 0; list-style: none; font-size: var(--tamanho-rotulo); }
  .chave li { display: flex; align-items: center; gap: var(--espaco-2); }
  .leitura, .rodape { margin: 0; font-size: var(--tamanho-rotulo); line-height: var(--linha-rotulo); }
  .leitura { min-height: 6em; }
  .rodape { color: var(--texto-secundario); }
</style>

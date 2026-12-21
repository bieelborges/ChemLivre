<script lang="ts">
  // ============================================================
  // GasDeArrasteCG.svelte — cena 2 do M20: a fase móvel gasosa só transporta (inerte) e dita a velocidade ótima. Curva de van Deemter de um capilar aberto
  //   (A = 0; B = 2D, C_M = ωd²/D; Inst5, Tab. 26-3, p. 607; Fund8, Eq. 30.27, p. 944–945). O D_M do gás e os coeficientes ω e C_S são os do M19 (EXEMPLO NOSSO).
  //   O fator de difusão (×0,5, ×1, ×2) NÃO é de He, N₂ ou H₂: u ótimo típico por gás consta em u_otimo_numerico (Shimadzu Nexis GC-2030, p. 309–310).
  // Interação: dois passos (difusão relativa do gás e diâmetro interno). Sem formulário. Props: descricao.
  // ============================================================
  import Passo from '../analitica-estatistica/Passo.svelte';
  import { DADOS, fmt, escala, vanDeemterCapilar, vazoesDoCapilar } from '../../lib/instrumental-cg';

  interface Props { descricao: string }
  let { descricao }: Props = $props();
  const uid = $props.id();
  const V = DADOS.gases_arraste.van_deemter_capilar;
  const NOMES_D = ['gás que difunde menos (×0,5)', 'difusão de referência (×1)', 'gás que difunde mais (×2)'];
  let iD = $state(V.passos_fator_d.indexOf(V.padrao_fator_d));
  let iDi = $state(V.passos_d_mm.indexOf(V.padrao_d_mm));
  const fator = $derived(V.passos_fator_d[iD]);
  const dMm = $derived(V.passos_d_mm[iDi]);
  const ref = vanDeemterCapilar(30, V.padrao_fator_d, V.padrao_d_mm);

  const us = vazoesDoCapilar();
  const W = 330, H = 232, X0 = 38, X1 = 318, Y0 = 14, Y1 = 170;
  const LU0 = Math.log10(us[0]), LU1 = Math.log10(us[us.length - 1]);
  const LH0 = Math.log10(0.1), LH1 = Math.log10(10);
  const xs = escala(LU0, LU1, X0, X1);
  const ys = escala(LH0, LH1, Y1, Y0);
  const X = (u: number) => xs(Math.log10(u));
  const Y = (h: number) => ys(Math.log10(Math.max(h, 0.1)));
  const linha = (f: (u: number) => number) => us.map((u, i) => `${i ? 'L' : 'M'}${X(u).toFixed(1)} ${Y(f(u)).toFixed(1)}`).join(' ');
  const total = $derived(linha((u) => vanDeemterCapilar(u, fator, dMm).H));
  const termoB = $derived(linha((u) => vanDeemterCapilar(u, fator, dMm).termoDifusaoLongitudinal));
  const termoC = $derived(linha((u) => vanDeemterCapilar(u, fator, dMm).termoTransferenciaMassa));
  const referencia = linha((u) => vanDeemterCapilar(u, V.padrao_fator_d, V.padrao_d_mm).H);
  const r = $derived(vanDeemterCapilar(30, fator, dMm));
  const marcasU = [3, 10, 30, 100, 300, 1000];
  const marcasH = [0.1, 1, 10];
  const leitura = $derived(
    `${NOMES_D[iD]}, capilar de ${fmt(dMm, 2)} mm: velocidade ótima ${fmt(r.uOtimo, 0)} mm/s (referência: ${fmt(ref.uOtimo, 0)} mm/s) e altura de prato mínima ${fmt(r.hMinimo, 2)} mm (referência: ${fmt(ref.hMinimo, 2)} mm). ` +
      'Abaixo do ótimo pesa a difusão longitudinal B/u (a banda se espalha enquanto espera); acima, a transferência de massa C·u (o equilíbrio entre as fases não acompanha). ' +
      (iD === 1 ? '' : iD === 2 ? 'Gás que difunde mais: a curva inteira corre para a direita; dá para ir mais rápido com a mesma eficiência.' : 'Gás que difunde menos: o mínimo anda para a esquerda; pede vazão menor.'),
  );
</script>

<section class="painel" data-area="solidos" aria-label="Gás de arraste e velocidade ótima" aria-describedby={`${uid}-d`}>
  <Passo rotulo="Difusão do gás" valor={`×${fmt(fator, 1)}`} indice={iD} total={V.passos_fator_d.length} aoMudar={(i) => (iD = i)} />
  <Passo rotulo="Diâmetro interno" valor={`${fmt(dMm, 2)} mm`} indice={iDi} total={V.passos_d_mm.length} aoMudar={(i) => (iDi = i)} />
  <figure>
    <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label={`Altura de prato H contra a velocidade linear do gás u, em escala logarítmica, para um capilar aberto. ${leitura}`}>
      <line x1={X0} x2={X1} y1={Y1} y2={Y1} class="eixo" /><line x1={X0} x2={X0} y1={Y0} y2={Y1} class="eixo" />
      {#each marcasU as v (v)}<line x1={X(v)} x2={X(v)} y1={Y1} y2={Y1 + 3} class="eixo" /><text x={X(v)} y={Y1 + 15} text-anchor="middle" class="rot">{v}</text>{/each}
      {#each marcasH as v (v)}<line x1={X0 - 3} x2={X0} y1={Y(v)} y2={Y(v)} class="eixo" /><text x={X0 - 6} y={Y(v) + 4} text-anchor="end" class="rot">{fmt(v, v < 1 ? 1 : 0)}</text>{/each}
      <text x={X1} y={Y1 + 30} text-anchor="end" class="rot">u, velocidade linear (mm/s, exemplo nosso)</text>
      <text x="4" y={Y0 + 4} class="rot">H (mm)</text>
      <path d={referencia} class="ref" />
      <path d={termoB} class="tb" />
      <path d={termoC} class="tc" />
      <path d={total} class="soma" />
      <line x1={X(r.uOtimo)} x2={X(r.uOtimo)} y1={Y(r.hMinimo)} y2={Y1} class="otimo" />
      <circle cx={X(r.uOtimo)} cy={Y(r.hMinimo)} r="5" class="ponto" />
      <text x={X(r.uOtimo) + 8} y={Y(r.hMinimo) - 8} class="rot forte">ótimo</text>
      <g transform={`translate(${X0 + 8} ${Y1 + 44})`}>
        <line x1="0" x2="22" y1="0" y2="0" class="soma" /><text x="27" y="4" class="rot">H total</text>
        <line x1="86" x2="108" y1="0" y2="0" class="tb" /><text x="113" y="4" class="rot">B/u</text>
        <line x1="148" x2="170" y1="0" y2="0" class="tc" /><text x="175" y="4" class="rot">C·u</text>
        <line x1="212" x2="234" y1="0" y2="0" class="ref" /><text x="239" y="4" class="rot">referência</text>
      </g>
    </svg>
  </figure>
  <p class="leitura" aria-live="polite">{leitura}</p>
  <p class="rodape">Os valores são de exemplo (D e coeficientes do M19); o livro não dá u ótimo nem H mínimo de He, N₂ ou H₂. O capilar aberto não tem o termo A. A difusão no gás é muito maior que no líquido (Inst5, p. 621).</p>
  <p class="oculto" id={`${uid}-d`}>{descricao}</p>
</section>

<style>
  .painel { display: grid; grid-template-columns: minmax(0, 1fr); gap: var(--espaco-3); min-width: 0; max-width: 46rem; }
  figure { margin: 0; min-width: 0; }
  svg { display: block; width: 100%; height: auto; }
  .eixo { stroke: var(--texto-secundario); stroke-width: 1.2; }
  .soma { fill: none; stroke: var(--area); stroke-width: 3.2; }
  .tb { fill: none; stroke: var(--texto); stroke-width: 1.6; stroke-dasharray: 5 3; }
  .tc { fill: none; stroke: var(--texto); stroke-width: 1.6; stroke-dasharray: 1.5 3; stroke-linecap: round; }
  .ref { fill: none; stroke: var(--texto-secundario); stroke-width: 1.2; opacity: 0.7; }
  .otimo { stroke: var(--texto); stroke-width: 1.2; stroke-dasharray: 2 3; }
  .ponto { fill: var(--fundo); stroke: var(--texto); stroke-width: 2.2; }
  .rot { font-size: 11.5px; fill: var(--texto); }
  .rot.forte { font-weight: 700; }
  .leitura { margin: 0; min-height: 9em; font-size: var(--tamanho-rotulo); line-height: var(--linha-rotulo); color: var(--texto); }
  .rodape { margin: 0; font-size: var(--tamanho-rotulo); line-height: var(--linha-rotulo); color: var(--texto-secundario); }
  .oculto { position: absolute; width: 1px; height: 1px; overflow: hidden; clip-path: inset(50%); }
</style>

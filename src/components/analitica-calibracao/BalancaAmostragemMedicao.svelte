<script lang="ts">
  // ============================================================
  // BalancaAmostragemMedicao.svelte — cena 2: so² = ss² + sm² (Skoog et al., 8ª ed., Eq. 8.1, p. 184).
  // Duas barras de variância empilhadas (amostragem e medição) formam a variância total. Quando sm < ss/3 (Youden, p. 184),
  // a barra da medição some dentro da total: melhorar o instrumento quase não muda so. Analisar mais amostras divide por √N (p. 185).
  // Química: varianciaAmostragem / desvioDaMediaDeAmostras (src/lib/analitica-calibracao.ts). Props: descricao (obrigatório)
  // ============================================================
  import { desvioDaMediaDeAmostras, fmt, varianciaAmostragem } from '../../lib/analitica-calibracao';
  import Passo from '../analitica-estatistica/Passo.svelte';

  interface Props {
    descricao: string;
  }
  let { descricao }: Props = $props();

  const SS = [0.5, 1, 2, 4]; // desvio relativo da amostragem, %
  const SM = [0.1, 0.25, 0.5, 1, 2, 4]; // desvio relativo do método, %
  const NA = [1, 2, 4, 8];
  let iSs = $state(2);
  let iSm = $state(3);
  let iN = $state(0);

  const v = $derived(varianciaAmostragem(SS[iSs], SM[iSm]));
  const soMedia = $derived(desvioDaMediaDeAmostras(SS[iSs], SM[iSm], NA[iN]));
  const VMAX = 32; // 4² + 4²
  let largura = $state(560);
  const W = $derived(Math.max(280, largura));
  const ML = 90;
  const MR = 16;
  const bx = (var2: number) => ((W - ML - MR) * var2) / VMAX;
  const texto = $derived(
    v.gargalo === 'amostragem'
      ? `sm = ${fmt(SM[iSm], 2)} é menor que ss/3 = ${fmt(SS[iSs] / 3, 2)}: o gargalo é a amostragem; um método mais preciso mal muda so.`
      : v.gargalo === 'medicao'
        ? `ss = ${fmt(SS[iSs], 2)} é menor que sm/3: aqui vale melhorar o método.`
        : 'Nenhum dos dois é pelo menos 3 vezes maior que o outro: os dois pesam em so.'
  );
  const descricaoDesenho = $derived(`${descricao} Agora: ss = ${fmt(SS[iSs], 2)}%, sm = ${fmt(SM[iSm], 2)}%, so = ${fmt(v.so, 2)}%. ${texto}`);
</script>

<section class="balanca" data-area="quimiometria" aria-label="Amostragem e medição">
  <div class="figura" bind:clientWidth={largura}>
    <svg width={W} height="162" viewBox={`0 0 ${W} 162`} role="img" aria-label={descricaoDesenho}>
      <defs>
        <pattern id="hachura-bam" width="6" height="6" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
          <rect width="6" height="6" class="fundo-hachura" />
          <line x1="0" y1="0" x2="0" y2="6" class="traco-hachura" />
        </pattern>
      </defs>
      <text x={ML - 8} y="26" class="rotulo" text-anchor="end">ss²</text>
      <rect x={ML} y="10" width={Math.max(2, bx(SS[iSs] ** 2))} height="24" class="barra-s" />
      <text x={ML - 8} y="66" class="rotulo" text-anchor="end">sm²</text>
      <rect x={ML} y="50" width={Math.max(2, bx(SM[iSm] ** 2))} height="24" class="barra-m" />
      <text x={ML - 8} y="106" class="rotulo" text-anchor="end">so²</text>
      <rect x={ML} y="90" width={Math.max(2, bx(SS[iSs] ** 2))} height="24" class="barra-s" />
      <rect x={ML + bx(SS[iSs] ** 2)} y="90" width={Math.max(2, bx(SM[iSm] ** 2))} height="24" class="barra-m" />
      <text x={ML} y="134" class="valor">so = {fmt(v.so, 2)}%</text>
      <text x={ML} y="154" class="rotulo-eixo">cheio: amostragem · hachurado: medição (variâncias em %²)</text>
    </svg>
  </div>
  <p class="leitura" aria-live="polite">{texto} {NA[iN] > 1 ? `Média de ${NA[iN]} amostras: ±${fmt(soMedia, 2)}%.` : ''}</p>
  <div class="controles">
    <Passo rotulo="Amostragem ss" valor={`${fmt(SS[iSs], 2)}%`} indice={iSs} total={SS.length} aoMudar={(i) => (iSs = i)} />
    <Passo rotulo="Método sm" valor={`${fmt(SM[iSm], 2)}%`} indice={iSm} total={SM.length} aoMudar={(i) => (iSm = i)} />
    <Passo rotulo="Amostras analisadas" valor={String(NA[iN])} indice={iN} total={NA.length} aoMudar={(i) => (iN = i)} />
  </div>
</section>

<style>
  .balanca {
    display: grid;
    gap: var(--espaco-3);
    min-width: 0;
  }
  .figura {
    min-width: 0;
  }
  svg {
    display: block;
    overflow: visible;
  }
  .rotulo,
  .valor {
    font-family: var(--fonte-mono);
    font-size: 13px;
    fill: var(--texto);
  }
  .rotulo-eixo {
    font-size: 12px;
    fill: var(--texto-secundario);
  }
  .barra-s {
    fill: var(--area);
  }
  .barra-m {
    fill: url(#hachura-bam);
    stroke: var(--area);
    stroke-width: 1.5;
  }
  .fundo-hachura {
    fill: var(--area-suave);
  }
  .traco-hachura {
    stroke: var(--area);
    stroke-width: 2;
  }
  .leitura {
    margin: 0;
    min-height: 3.5em;
    font-size: var(--tamanho-rotulo);
    line-height: var(--linha-rotulo);
    color: var(--texto);
  }
  .controles {
    display: grid;
    gap: var(--espaco-2);
    max-width: 34rem;
  }
</style>

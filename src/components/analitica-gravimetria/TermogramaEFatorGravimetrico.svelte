<script lang="ts">
  // ============================================================
  // TermogramaEFatorGravimetrico.svelte — cena 5 do módulo 5 da Analítica.
  // Termograma do CaC₂O₄·H₂O (temperaturas: Skoog et al., Princípios de Análise Instrumental, 5ª ed., Fig. 31-5, p. 707; massas: estequiometria
  // com massas atômicas IUPAC) ligado à fórmula viva do fator gravimétrico FG = (a/b)·MM(analito)/MM(forma pesada) (Fund8, Ex. 12.1 e 12.2, p. 329–330).
  // A curva entre os degraus é um S suave desenhado por nós. Modelo: perdaMassaOxalatoCalcio, patamares (src/lib/analitica-gravimetria.ts).
  // Sem movimento. Props: descricao (obrigatório)
  // ============================================================
  import { DOMINIO_C, T_FINAL_PATAMAR, TRANSICOES, composto, fatorGravimetrico, fmt, massaMolarDe, patamares, perdaMassaOxalatoCalcio } from '../../lib/analitica-gravimetria';
  import FormulaViva from '../visuais/FormulaViva.svelte';
  import Passo from '../analitica-estatistica/Passo.svelte';
  import { escala } from '../analitica-calibracao/escala';

  interface Props {
    descricao: string;
  }
  let { descricao }: Props = $props();

  const PASSO_C = 20;
  const N = Math.round((DOMINIO_C[1] - DOMINIO_C[0]) / PASSO_C) + 1;
  const PAT = patamares();
  const meio = (esp: string) => {
    const p = PAT.find((x) => x.especie === esp)!;
    return Math.round((p.de + p.ate) / 2 / PASSO_C);
  };
  let idx = $state(meio('CaO'));
  const T = $derived(idx * PASSO_C);
  const est = $derived(perdaMassaOxalatoCalcio(T));
  const rotulo = (id: string) => composto(id).rotulo;
  const MA = massaMolarDe('Ca');
  const MP = $derived(est.emTransicao ? null : massaMolarDe(est.especieDominante));
  const fg = $derived(MP === null ? null : fatorGravimetrico(MA, MP, 1, 1));
  const AMOSTRA_G = 0.25; // exemplo nosso: massa da forma pesada
  const mCa = $derived(fg === null ? null : AMOSTRA_G * fg);

  const W = 360;
  const H = 214;
  const ML = 40;
  const MR = 10;
  const MT = 14;
  const MB = 38;
  const X = escala(DOMINIO_C[0], DOMINIO_C[1], ML, W - MR);
  const Y = escala(30, 105, H - MB, MT);
  const curva = (() => {
    const pts: string[] = [];
    for (let t = DOMINIO_C[0]; t <= T_FINAL_PATAMAR; t += 5) pts.push(`${X(t).toFixed(1)},${Y(perdaMassaOxalatoCalcio(t).fracaoMassaRestante * 100).toFixed(1)}`);
    return pts.join(' ');
  })();
  const ticks = [TRANSICOES[0].de, TRANSICOES[0].ate, TRANSICOES[1].de, TRANSICOES[1].ate, TRANSICOES[2].de, TRANSICOES[2].ate, T_FINAL_PATAMAR];
  const yMarca = $derived(Y(est.fracaoMassaRestante * 100));
  const emPatamar = $derived(PAT.find((p) => T >= p.de && T <= p.ate && !est.emTransicao));

  const termos = $derived([
    { id: 'fg', simbolo: 'FG', nome: 'Fator gravimétrico', explicacao: 'Converte a massa da forma pesada na massa do analito: m(analito) = FG × m(pesada).', valor: fg === null ? '—' : fmt(fg, 4), fonte: 'Fund8, Ex. 12.1, p. 329' },
    '=',
    { id: 'ab', simbolo: 'a/b', nome: 'Razão estequiométrica', explicacao: 'Quantos mols do analito correspondem a quantos mols da forma pesada. Para Ca em CaCO₃, CaO ou CaC₂O₄, é 1/1.', valor: '1/1', fonte: 'Fund8, Ex. 12.2, p. 330', italico: false },
    '·',
    { id: 'mma', simbolo: 'MM(Ca)', nome: 'Massa molar do analito', explicacao: 'Massa molar do cálcio, pelas massas atômicas IUPAC.', valor: `${fmt(MA, 3)} g/mol`, fonte: 'CRC Handbook, 84ª ed., p. 1-12 a 1-14' },
    '÷',
    { id: 'mmp', simbolo: 'MM(pesada)', nome: 'Massa molar da forma pesada', explicacao: 'Do composto estável no patamar escolhido; muda com a temperatura de calcinação.', valor: MP === null ? '—' : `${fmt(MP, 3)} g/mol`, fonte: 'IUPAC (CRC, 84ª ed.)' },
  ]);

  const leitura = $derived(
    est.emTransicao
      ? `${T} °C: em decomposição, ${fmt(est.fracaoMassaRestante * 100, 1)}% da massa. Não pese aqui: composição indefinida.`
      : `${T} °C: patamar de ${rotulo(est.especieDominante)}, ${fmt(est.fracaoMassaRestante * 100, 2)}% da massa. FG do Ca = ${fmt(fg!, 4)}; ${fmt(AMOSTRA_G, 4)} g pesados (exemplo) = ${fmt(mCa! * 1000, 1)} mg de Ca.`
  );
</script>

<section class="tg" data-area="solidos" aria-label="Termograma do oxalato de cálcio e fator gravimétrico">
  <div class="botoes" role="group" aria-label="Forma de pesagem">
    <button type="button" class="botao botao-secundario" aria-pressed={emPatamar?.especie === 'CaCO3'} onclick={() => (idx = meio('CaCO3'))}>Pesar como CaCO₃</button>
    <button type="button" class="botao botao-secundario" aria-pressed={emPatamar?.especie === 'CaO'} onclick={() => (idx = meio('CaO'))}>Pesar como CaO</button>
  </div>
  <div class="controles"><Passo rotulo="Temperatura" valor={`${T} °C`} indice={idx} total={N} aoMudar={(i) => (idx = i)} /></div>

  <svg viewBox={`0 0 ${W} ${H}`} width="100%" role="img" aria-label={`${descricao} Agora: ${leitura}`} class="fig">
    <line x1={ML} x2={W - MR} y1={H - MB} y2={H - MB} class="eixo" />
    <line x1={ML} x2={ML} y1={MT} y2={H - MB} class="eixo" />
    {#each [40, 60, 80, 100] as v (v)}
      <line x1={ML - 3} x2={W - MR} y1={Y(v)} y2={Y(v)} class="grade" />
      <text x={ML - 6} y={Y(v) + 4} text-anchor="end" class="num">{v}</text>
    {/each}
    <text x="4" y="10" class="num">massa (% da inicial)</text>
    {#each PAT as p (p.especie)}
      <rect x={X(p.de)} y={MT} width={X(p.ate) - X(p.de)} height={H - MB - MT} class={`banda ${emPatamar?.especie === p.especie ? 'sel' : ''}`} />
    {/each}
    {#each ticks as t, k (t)}
      <line x1={X(t)} x2={X(t)} y1={H - MB} y2={H - MB + 4} class="eixo" />
      <text x={X(t)} y={H - MB + 15 + (k % 2) * 11} text-anchor="middle" class="num">{t}</text>
    {/each}
    <text x={W - MR} y={H - 2} text-anchor="end" class="num">temperatura (°C)</text>
    <polyline points={curva} class="curva" />
    {#each PAT as p (p.especie)}
      <text x={(X(p.de) + X(p.ate)) / 2} y={Y(perdaMassaOxalatoCalcio((p.de + p.ate) / 2).fracaoMassaRestante * 100) - 8} text-anchor="middle" class="esp">{rotulo(p.especie)}</text>
    {/each}
    <line x1={X(T)} x2={X(T)} y1={MT} y2={H - MB} class="atual" />
    <circle cx={X(T)} cy={yMarca} r="5" class="ponto" />
  </svg>
  <p class="leitura" aria-live="polite">{leitura}</p>

  <FormulaViva
    area="solidos"
    descricao="Fator gravimétrico: FG é igual à razão a sobre b vezes a massa molar do analito dividida pela massa molar da forma pesada. Os valores mostrados são os do cálcio e da forma de pesagem escolhida no termograma."
    {termos}
    mostrarValores
    tamanho="normal"
  />
</section>

<style>
  .tg {
    display: grid;
    gap: var(--espaco-3);
    min-width: 0;
  }
  .botoes {
    display: flex;
    flex-wrap: wrap;
    gap: var(--espaco-2);
  }
  .controles {
    max-width: 34rem;
  }
  .botao[aria-pressed='true'] {
    background: var(--area-suave);
    color: var(--area);
    outline: 2px solid var(--area);
    outline-offset: 1px;
  }
  .botao:focus-visible {
    outline: var(--contorno-foco, 2px) solid var(--destaque);
    outline-offset: 2px;
  }
  .fig {
    max-width: 36rem;
    height: auto;
    overflow: visible;
  }
  .eixo {
    stroke: var(--texto-secundario);
    stroke-width: 1;
  }
  .grade {
    stroke: var(--borda);
    stroke-width: 1;
    stroke-dasharray: 2 4;
  }
  .num {
    font-size: 10px;
    fill: var(--texto-secundario);
  }
  .banda {
    fill: var(--area-suave);
    fill-opacity: 0.35;
  }
  .banda.sel {
    fill-opacity: 1;
    stroke: var(--area);
    stroke-width: 1.5;
  }
  .curva {
    fill: none;
    stroke: var(--texto);
    stroke-width: 2.5;
  }
  .esp {
    font-size: 11px;
    font-weight: 700;
    fill: var(--texto);
  }
  .atual {
    stroke: var(--destaque);
    stroke-width: 2;
    stroke-dasharray: 4 2;
  }
  .ponto {
    fill: var(--destaque);
    stroke: var(--texto);
    stroke-width: 1.5;
  }
  .leitura {
    margin: 0;
    min-height: 4.5em;
    font-size: var(--tamanho-rotulo);
    line-height: var(--linha-rotulo);
  }
</style>

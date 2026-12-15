<script lang="ts">
  // ============================================================
  // LiganteAuxiliarZinco.svelte — cena 3 do módulo 8: Zn²⁺ em tampão de NH₃ a pH 9,0 (Skoog et al., 8ª ed., Recuadro 17.5, p. 481–483; Fig. 17.10, p. 480).
  // Cada linha é um NH₃ (0; 0,010; 0,100; 0,500 M): um ponto em 20,0 mL e outro em 30,0 mL de EDTA; o fio entre eles é o salto.
  // 0,100 M é o exemplo do livro (pZn = 8,08 e 14,51); 0,010 M é a outra curva da Fig. 17.10; 0 e 0,500 M são nossos.
  // Química: src/lib/analitica-volumetria-complexacao.ts. Sem movimento. Props: descricao (obrigatório)
  // ============================================================
  import { EXEMPLOS, kmy, alfaMNh3, constanteCondicional, pMEmVolume, saltoDePM, fmt, cientifico } from '../../lib/analitica-volumetria-complexacao';

  interface Props { descricao: string }
  let { descricao }: Props = $props();

  const R = EXEMPLOS.recuadro_17_5;
  const NH3S = [0, 0.01, 0.1, 0.5];
  const linhas = NH3S.map((n) => {
    const aM = alfaMNh3('Zn', n);
    const k = constanteCondicional(kmy('Zn'), R.pH, aM);
    return { n, aM, k, antes: pMEmVolume(R.cZn, R.vZn, R.cEdta, k, 20, aM), depois: pMEmVolume(R.cZn, R.vZn, R.cEdta, k, 30, aM), salto: saltoDePM(R.cZn, R.vZn, R.cEdta, k, aM) };
  });
  const ML = 150, W = 560, LO = 0, HI = 16;
  const X = (y: number) => ML + ((y - LO) / (HI - LO)) * (W - ML - 16);
  let sel = $state(2);
  const L = $derived(linhas[sel]);
</script>

<section class="aux" data-area="coordenacao" aria-label="Efeito do NH₃ sobre o salto do zinco">
  <svg viewBox={`0 0 ${W} 190`} width="100%" role="img" aria-label={descricao}>
    {#each [0, 4, 8, 12, 16] as t (t)}
      <line x1={X(t)} x2={X(t)} y1="10" y2="150" class="grade" />
      <text x={X(t)} y="168" text-anchor="middle" class="eixo">{t}</text>
    {/each}
    <text x={W - 16} y="186" text-anchor="end" class="rotulo-eixo">pZn</text>
    {#each linhas as l, i (l.n)}
      <g transform={`translate(0 ${24 + i * 36})`}>
        <text x="4" y="4" class="rot" font-weight={sel === i ? '700' : '400'}>NH₃ {l.n === 0 ? 'ausente' : `${fmt(l.n, 3)} M`}</text>
        <line x1={X(l.antes)} x2={X(l.depois)} y1="0" y2="0" class="fio" />
        <circle cx={X(l.antes)} cy="0" r="6" class="ponto-a" />
        <rect x={X(l.depois) - 6} y="-6" width="12" height="12" class="ponto-d" />
        <text x={(X(l.antes) + X(l.depois)) / 2} y="-9" text-anchor="middle" class="rot">{fmt(l.salto, 1)}</text>
      </g>
    {/each}
  </svg>
  <div class="botoes" role="group" aria-label="Concentração de NH₃">
    {#each linhas as l, i (l.n)}
      <button type="button" class="botao botao-secundario" aria-pressed={sel === i} onclick={() => (sel = i)}>{l.n === 0 ? 'sem NH₃' : `${fmt(l.n, 3)} M`}</button>
    {/each}
  </div>
  <p class="leitura" aria-live="polite">
    NH₃ {L.n === 0 ? 'ausente' : `${fmt(L.n, 3)} M`}: αM = {cientifico(L.aM, 2)}; K'' = {cientifico(L.k, 2)}. pZn = {fmt(L.antes, 2)} com 20,0 mL e {fmt(L.depois, 2)} com 30,0 mL; salto em ±0,1 % do PE: {fmt(L.salto, 1)}.
    {L.n === 0 ? 'Sem NH₃ o Zn(OH)₂ precipitaria em pH 9 (Kps do Apêndice 2).' : ''}
  </p>
  <p class="rodape">Círculo: 20,0 mL (antes do PE); quadrado: 30,0 mL (depois); número: salto. Zn²⁺ 0,00500 M, 50,0 mL, EDTA 0,0100 M, pH 9,00. Só os pontos 8,08 e 14,51 (0,100 M) são do livro.</p>
</section>

<style>
  .aux { display: grid; gap: var(--espaco-3); min-width: 0; }
  .grade { stroke: var(--borda); stroke-width: 1; stroke-dasharray: 2 4; }
  .eixo, .rot, .rotulo-eixo { font-size: 12px; fill: var(--texto); }
  .eixo { font-family: var(--fonte-mono); }
  .rotulo-eixo { fill: var(--texto-secundario); }
  .fio { stroke: var(--texto-secundario); stroke-width: 3; }
  .ponto-a { fill: var(--superficie); stroke: var(--area); stroke-width: 3; }
  .ponto-d { fill: var(--area); stroke: var(--area); }
  .botoes { display: flex; flex-wrap: wrap; gap: var(--espaco-2); }
  .botao[aria-pressed='true'] { background: var(--area-suave); color: var(--area); outline: 2px solid var(--area); outline-offset: 1px; }
  .botao:focus-visible { outline: var(--contorno-foco, 2px) solid var(--destaque); outline-offset: 2px; }
  .leitura, .rodape { margin: 0; font-size: var(--tamanho-rotulo); line-height: var(--linha-rotulo); }
  .leitura { min-height: 4.5em; }
  .rodape { color: var(--texto-secundario); }
</style>

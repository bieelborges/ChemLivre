<script lang="ts">
  // ============================================================
  // TrocaNoEriocromo.svelte — cena 5 do módulo 8: Negro de Eriocromo T em pH 10 (Skoog et al., 8ª ed., Seção 17D.6, p. 483–485; Ex. 17.5, p. 485; métodos, p. 486–487).
  // 50,0 mL de M 0,00500 M com EDTA 0,0100 M (exemplo do livro). Três casos: Mg²⁺ (K'MgY = 1,7 × 10⁸), Ca²⁺ sozinho e Ca²⁺ com um pouco de MgY²⁻ no titulante (p. 486–487).
  // A fração vermelha vem de K2 e Kf do Ex. 17.5; a cor do frasco é ILUSTRAÇÃO nossa (vinho/azul), com o nome escrito. A dose de MgY²⁻ (0,2 mM) é exemplo nosso.
  // Química: src/lib/analitica-volumetria-complexacao.ts. Sem movimento. Props: descricao (obrigatório)
  // ============================================================
  import { kmy, constanteCondicional, curvaTitulacaoEdta, pMEmVolume, metaisLivresNaMistura, coresEriocromo, vEquivalencia, fmt } from '../../lib/analitica-volumetria-complexacao';
  import Passo from '../analitica-estatistica/Passo.svelte';
  import CurvaPM from './CurvaPM.svelte';

  interface Props { descricao: string }
  let { descricao }: Props = $props();

  type Caso = 'mg' | 'ca' | 'camg';
  const CASOS: { id: Caso; rotulo: string; metal: string }[] = [
    { id: 'mg', rotulo: 'Mg²⁺', metal: 'Mg' },
    { id: 'ca', rotulo: 'Ca²⁺', metal: 'Ca' },
    { id: 'camg', rotulo: 'Ca²⁺ + MgY²⁻', metal: 'Ca' },
  ];
  const PH = 10, C = 0.005, V0 = 50, CY = 0.01, X_MGY = 0.0002;
  const kMg = constanteCondicional(kmy('Mg'), PH);
  const kCa = constanteCondicional(kmy('Ca'), PH);
  const vEq = vEquivalencia(C, V0, CY);

  let caso = $state<Caso>('mg');
  let iV = $state(0);
  const VOLS = [0, 5, 10, 15, 20, 22, 23, 24, 24.5, 25, 25.5, 26, 27, 30, 35, 40];
  const v = $derived(VOLS[Math.min(iV, VOLS.length - 1)]);
  const info = $derived(CASOS.find((c) => c.id === caso) ?? CASOS[0]);

  function cores(vv: number) {
    if (caso === 'mg') return coresEriocromo(PH, metaisLivresNaMistura([{ id: 'Mg', c: C, k: kMg }], V0, vv, CY).Mg, 0);
    if (caso === 'ca') return coresEriocromo(PH, 0, metaisLivresNaMistura([{ id: 'Ca', c: C, k: kCa }], V0, vv, CY).Ca);
    const l = metaisLivresNaMistura([{ id: 'Ca', c: C, k: kCa }], V0, vv, CY, { x: X_MGY, k: kMg });
    return coresEriocromo(PH, l.MgExtra, l.Ca);
  }
  const vFinal = $derived.by(() => {
    let a = 0, b = 1.4 * vEq;
    for (let i = 0; i < 60; i++) { const m = (a + b) / 2; if (cores(m).vermelho > 0.5) a = m; else b = m; }
    return (a + b) / 2;
  });
  const erro = $derived(((vFinal - vEq) / vEq) * 100);
  const cor = $derived(cores(v));
  const vinho = $derived(cor.vermelho > 0.5);
  const kCaso = $derived(caso === 'mg' ? kMg : kCa);
  const curva = $derived(curvaTitulacaoEdta(C, V0, CY, kCaso, 1, 1.6 * vEq));
  const serie = $derived([{ id: 'c', rotulo: `p${info.metal}`, pontos: curva.map((p) => ({ x: p.v, y: p.pM })), marca: { x: v, y: pMEmVolume(C, V0, CY, kCaso, v) } }]);
  const faixa = $derived(caso === 'mg' ? { de: 4.4, ate: 6.4, rotulo: 'faixa do indicador: pMg 5,4 ± 1' } : caso === 'ca' ? { de: 2.8, ate: 4.8, rotulo: 'faixa do indicador: pCa 3,8 ± 1' } : null);
  const nome = $derived(vinho ? 'vermelho-vinho (MIn⁻)' : cor.azul > cor.laranja ? 'azul (HIn²⁻)' : 'alaranjado (In³⁻)');
  const escolher = (c: Caso) => () => { caso = c; iV = 0; };
</script>

<section class="eri" data-area="coordenacao" aria-label="Viragem do Negro de Eriocromo T">
  <div class="botoes" role="group" aria-label="Cátion titulado">
    {#each CASOS as c (c.id)}
      <button type="button" class="botao botao-secundario" aria-pressed={caso === c.id} onclick={escolher(c.id)}>{c.rotulo}</button>
    {/each}
  </div>
  <Passo rotulo="Volume de EDTA" valor={`${fmt(v, 2)} mL`} indice={iV} total={VOLS.length} aoMudar={(i) => (iV = i)} />

  <div class="duas">
    <CurvaPM series={serie} xMax={1.6 * vEq} veqs={[vEq]} {vFinal} {faixa} yRotuloEixo={`p${info.metal}`} {descricao} />
    <figure class="frasco">
      <svg viewBox="0 0 160 150" width="100%" role="img" aria-label={`Frasco: ${nome}`}>
        <path d="M 40 10 L 40 40 L 14 130 Q 10 142 24 142 L 136 142 Q 150 142 146 130 L 120 40 L 120 10" class="vidro" />
        <path d="M 30 80 L 130 80 L 146 130 Q 150 142 136 142 L 24 142 Q 10 142 14 130 Z" class={vinho ? 'liq vinho' : 'liq azul'} />
        <text x="80" y="118" text-anchor="middle" class="rot-frasco">{vinho ? 'vinho' : 'azul'}</text>
      </svg>
      <figcaption class="legenda-frasco">
        {vinho ? 'MIn⁻ (vermelho)' : 'HIn²⁻ (azul)'}: {fmt(100 * (vinho ? cor.vermelho : cor.azul), 0)} % do indicador
      </figcaption>
    </figure>
  </div>

  <p class="leitura" aria-live="polite">
    Com {fmt(v, 2)} mL: {nome}. O indicador vira (50 %) em {fmt(vFinal, 2)} mL; a equivalência é em {fmt(vEq, 2)} mL: erro de {fmt(erro, 1)} %.
    {caso === 'ca' ? 'Kf(CaIn⁻) é 1/40 do Kf(MgIn⁻): a cor muda cedo e devagar (p. 485).' : ''}
    {caso === 'camg' ? 'O Ca²⁺ desloca o Mg²⁺ do MgY²⁻; só no fim o EDTA toma o Mg²⁺ do indicador (p. 486–487).' : ''}
  </p>
  <p class="rodape">pH 10; K2 = 2,8 × 10⁻¹², Kf(MgIn⁻) = 1,0 × 10⁷, Kf(CaIn⁻) = 2,5 × 10⁵ (Ex. 17.5, p. 485). Dose de MgY²⁻ de 0,2 mM no titulante: exemplo nosso. Cor do frasco: ilustração.</p>
</section>

<style>
  .eri { display: grid; gap: var(--espaco-3); min-width: 0; }
  .botoes { display: flex; flex-wrap: wrap; gap: var(--espaco-2); }
  .botao[aria-pressed='true'] { background: var(--area-suave); color: var(--area); outline: 2px solid var(--area); outline-offset: 1px; }
  .botao:focus-visible { outline: var(--contorno-foco, 2px) solid var(--destaque); outline-offset: 2px; }
  .duas { display: grid; gap: var(--espaco-3); grid-template-columns: minmax(0, 1fr); align-items: start; }
  @media (min-width: 760px) { .duas { grid-template-columns: minmax(0, 1fr) 11rem; } }
  .frasco { margin: 0; display: grid; gap: var(--espaco-2); }
  .vidro { fill: none; stroke: var(--texto-secundario); stroke-width: 2; }
  .liq.vinho { fill: var(--erro-suave); stroke: var(--erro); stroke-width: 1.5; }
  .liq.azul { fill: var(--acidos-suave); stroke: var(--acidos); stroke-width: 1.5; stroke-dasharray: 5 3; }
  .rot-frasco { font-size: 13px; font-weight: 700; fill: var(--texto); }
  .legenda-frasco, .leitura, .rodape { margin: 0; font-size: var(--tamanho-rotulo); line-height: var(--linha-rotulo); }
  .leitura { min-height: 4.5em; }
  .rodape { color: var(--texto-secundario); }
</style>

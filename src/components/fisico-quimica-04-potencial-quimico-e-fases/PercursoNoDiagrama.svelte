<script lang="ts">
  // Cena 2: ler o diagrama p–T percorrendo um caminho (isóbara ou isoterma) e listar as fases atravessadas.
  import './estilo.css';
  import { ATM, gerarDiagramaPT, temperaturaFusao, pontoTriplo, pontoCritico, sequenciaDeFases, type ChaveSubstancia, type Fase } from '../../lib/fisico-quimica-04-potencial-quimico-e-fases';
  import { linear, logaritmica, polilinha } from '../fisico-quimica-01-gases-reais/grafico';
  let { descricao }: { descricao: string } = $props();
  interface Rota { id: string; r: string; c: ChaveSubstancia; de: [number, number]; ate: [number, number] } // [T, p/atm]
  const ROTAS: Rota[] = [
    { id: 'co2-1', r: 'CO₂ a 1 atm, de 180 a 298 K', c: 'co2', de: [180, 1], ate: [298, 1] },
    { id: 'co2-10', r: 'CO₂ a 10 atm, de 180 a 320 K', c: 'co2', de: [180, 10], ate: [320, 10] },
    { id: 'co2-sc', r: 'CO₂ a 310 K, de 1 a 90 atm', c: 'co2', de: [310, 1], ate: [310, 90] },
    { id: 'agua-1', r: 'Água a 1 atm, de 250 a 450 K', c: 'agua', de: [250, 1], ate: [450, 1] },
  ];
  const NOME: Record<Fase, string> = { solido: 'sólido', liquido: 'líquido', gas: 'gás', supercritico: 'fluido supercrítico' };
  const AMP: Record<ChaveSubstancia, number> = { agua: 8, co2: 3 };
  const AXES: Record<ChaveSubstancia, { T: [number, number]; p: [number, number] }> = { agua: { T: [200, 700], p: [1e2, 1e9] }, co2: { T: [150, 350], p: [1e4, 1e9] } };
  let ri = $state(0); let palpite = $state<string | null>(null);
  const rota = $derived(ROTAS[ri]); const c = $derived(rota.c);
  const diag = $derived(gerarDiagramaPT(c)); const ax = $derived(AXES[c]);
  const W = 300, H = 200, M = 34;
  const fx = $derived(linear(ax.T[0], ax.T[1], M, W - 10)); const fy = $derived(logaritmica(ax.p[0], ax.p[1], H - 26, 10));
  const triplo = $derived(pontoTriplo(c)); const crit = $derived(pontoCritico(c));
  const caminho = $derived(Array.from({ length: 200 }, (_, i) => { const f = i / 199; return { T: rota.de[0] + f * (rota.ate[0] - rota.de[0]), p: ATM * rota.de[1] * Math.pow(rota.ate[1] / rota.de[1], f) }; }));
  const seq = $derived(sequenciaDeFases(c, caminho));
  const temLiquido = $derived(seq.includes('liquido'));
  function escolher(i: number) { ri = i; palpite = null; }
</script>

<section class="bloco fq4" data-area="redox" aria-label="Percorrer o diagrama de fases">
  <div class="grupo" role="group" aria-label="Caminho">{#each ROTAS as r, i}<button type="button" class="botao botao-secundario" aria-pressed={ri === i} onclick={() => escolher(i)}>{r.r}</button>{/each}</div>
  {#if palpite === null}
    <div class="grupo" role="group" aria-label="Prever"><span class="et">Antes de ver: neste caminho, aparece fase líquida?</span>
      {#each [['sim', 'sim'], ['nao', 'não']] as o}<button type="button" class="botao botao-secundario" onclick={() => (palpite = o[0])}>{o[1]}</button>{/each}</div>
  {:else}
    <svg viewBox="0 0 {W} {H}" role="img" aria-label={descricao}>
      <line x1={M} y1={H - 26} x2={W - 6} y2={H - 26} class="eixo" /><line x1={M} y1="6" x2={M} y2={H - 26} class="eixo" />
      <text x={W - 8} y={H - 12} text-anchor="end" class="rot">T (K) →</text><text x={M + 3} y="14" class="rot">p (log)</text>
      <polyline points={polilinha(diag.vaporizacao.map((q) => ({ x: q.T, y: q.p })), fx, fy)} class="curva sec" />
      <polyline points={polilinha(diag.sublimacao.map((q) => ({ x: q.T, y: q.p })), fx, fy)} class="curva sec" />
      <polyline points="{fx(triplo.T)},{fy(triplo.p)} {fx(temperaturaFusao(c, ax.p[1], AMP[c]))},{fy(ax.p[1])}" class="curva sec" />
      <polyline points={polilinha(caminho.map((q) => ({ x: q.T, y: q.p })), fx, fy)} class="curva" />
      <circle cx={fx(rota.de[0])} cy={fy(rota.de[1] * ATM)} r="4" class="ponto" />
      <circle cx={fx(triplo.T)} cy={fy(triplo.p)} r="3" class="ponto" /><circle cx={fx(crit.T)} cy={fy(crit.p)} r="3" class="ponto" />
    </svg>
    <div class="resultado" role="status" aria-live="polite">
      <strong>{(palpite === 'sim') === temLiquido ? 'Acertou. ' : 'Não era isso. '}Fases em ordem: {seq.map((f) => NOME[f]).join(' → ')}.</strong>
      <span>O ponto triplo é o único (T, p) com três fases em equilíbrio; a linha de vaporização termina no ponto crítico, e acima dele há <strong>fluido supercrítico</strong> (sem menisco). Fusão desenhada com inclinação exagerada (a real é bem mais íngreme). CO₂: triplo 216,8 K e 5,11 atm, crítico 304,2 K e 72,9 atm (Fig. 4.4).</span>
    </div>
  {/if}
</section>
